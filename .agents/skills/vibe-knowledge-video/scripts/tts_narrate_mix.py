#!/usr/bin/env python3
"""
tts_narrate_mix.py — Vibe 知识大赏 v6.0 广播级纪录片三轨音画同步流水线

能力：
  1. 复用 prepare_bgm.py 的 ffmpeg 查找、无损解码与 We Never 等长无缝循环拼接；
  2. 调用开源 Edge Neural TTS（支持单句动态 rate/pitch 韵律抑扬顿挫与稳重纪录片音色），
     支持为数字/外文缩写配置自然口播文本 ttsText，避免机器读错；
  3. 广播级立体声人声母带链 _broadcast_vocal_master：75Hz 高通 + 165Hz 温暖胸腔 + 340Hz 去闷
     + 3kHz 字头清晰度 + 8.5kHz 空气感 + 光学级平稳压缩 + 微弱立体声播音棚空间早期反射；
  4. 自动裁剪首尾数字静音、按剧本留白拼接并反推出零漂移 timeline.ts 与无抽吸 BGM 侧链闪避；
  5. 遵循 sfx-sync 原则合成帧级程序化立体声移动 SFX（含深海涌浪、声呐脉冲、水下气泡、极地冰裂、
     流体浪墙扫屏、低频大鼓、风沙/季风/寒潮/甩镜等），输出零削波双声道母带（总峰 <= 0.89）。
"""

from __future__ import annotations

import asyncio
import json
import math
import os
import subprocess
import sys
import tempfile
import wave
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Tuple

import numpy as np
from scipy import ndimage, signal

# 复用同目录 prepare_bgm.py，避免重复实现 ffmpeg 搜索、解码、BGM 拼接与 WAV 写入
THIS_DIR = Path(__file__).resolve().parent
if str(THIS_DIR) not in sys.path:
    sys.path.insert(0, str(THIS_DIR))

import prepare_bgm  # noqa: E402

try:
    import edge_tts  # type: ignore
except ImportError as exc:
    raise ImportError(
        "未检测到 edge-tts，请先运行 `python -m pip install edge-tts`"
    ) from exc


SR = 44100


@dataclass
class NarrationCue:
    id: str
    act: int
    zh: str
    en: str = ""
    tts_text: Optional[str] = None
    highlight: Optional[str] = None
    annotation: Optional[str] = None
    pre_gap_sec: float = 0.28
    post_hold_sec: float = 0.0
    rate: Optional[str] = None
    pitch: Optional[str] = None
    sfx: List[Dict[str, Any]] = field(default_factory=list)


@dataclass
class SynthesizedCue:
    cue: NarrationCue
    pcm: np.ndarray
    start_sec: float
    end_sec: float


def decode_mono_float(path: Path, sr: int, ffmpeg_bin: str) -> np.ndarray:
    """借助 ffmpeg 解码音频为指定采样率单声道 float64 [-1, 1]。"""
    stereo, _ = prepare_bgm.decode_audio(path, sr, ffmpeg_bin)
    if stereo.ndim == 2:
        return np.mean(stereo, axis=1)
    return stereo.astype(np.float64)


def trim_tts_edges(
    audio: np.ndarray,
    sr: int,
    thresh: float = 0.008,
    pre_pad_sec: float = 0.025,
    post_pad_sec: float = 0.055,
    fade_sec: float = 0.015,
) -> np.ndarray:
    """裁剪 TTS 生成 MP3 首尾长静音，保留极短自然起音与尾音缓冲并施加淡入淡出。"""
    abs_x = np.abs(audio)
    # 使用 10ms 滑动最大值避免辅音被误裁
    win = max(1, int(0.01 * sr))
    kernel = np.ones(win)
    smooth = np.convolve(abs_x, kernel / win, mode="same")
    idx = np.flatnonzero(smooth > thresh)
    if len(idx) == 0:
        idx = np.flatnonzero(abs_x > thresh * 0.5)
    if len(idx) == 0:
        return audio

    i0 = max(0, int(idx[0]) - int(round(pre_pad_sec * sr)))
    i1 = min(len(audio), int(idx[-1]) + 1 + int(round(post_pad_sec * sr)))
    seg = audio[i0:i1].copy()

    # 归一化单句响度至一致目标 RMS（约 -16 dBFS，峰值 <= 0.88）防止句间音量漂移
    rms = float(np.sqrt(np.mean(seg**2)))
    if rms > 1e-4:
        target_rms = 0.175
        gain = min(2.4, target_rms / rms)
        seg *= gain
    pk = float(np.max(np.abs(seg)))
    if pk > 0.88:
        seg *= 0.88 / pk

    fn = min(len(seg) // 4, int(round(fade_sec * sr)))
    if fn > 0:
        seg[:fn] *= prepare_bgm.cosine_fade_in(fn)
        seg[-fn:] *= prepare_bgm.cosine_fade_out(fn)
    return seg


async def _synth_one_cue(
    cue_id: str,
    text: str,
    voice: str,
    rate: str,
    pitch: str,
    out_mp3: Path,
    retries: int = 4,
) -> None:
    """带指数退避的异步 Edge TTS 单句合成。"""
    last_err: Optional[Exception] = None
    for attempt in range(retries):
        try:
            comm = edge_tts.Communicate(
                text=text, voice=voice, rate=rate, pitch=pitch
            )
            await comm.save(str(out_mp3))
            if out_mp3.is_file() and out_mp3.stat().st_size > 256:
                return
            raise RuntimeError(f"Empty MP3 for cue {cue_id}")
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            await asyncio.sleep(0.8 * (attempt + 1))
    raise RuntimeError(f"Edge TTS failed on {cue_id}: {last_err}")


async def synthesize_all_cues(
    cues: List[NarrationCue],
    voice: str,
    rate: str,
    pitch: str,
    cache_dir: Path,
    ffmpeg_bin: str,
    sr: int = SR,
) -> List[Tuple[NarrationCue, np.ndarray]]:
    """逐句合成并缓存 MP3，限并发为 3 防止微软接口限流。"""
    cache_dir.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(3)
    results: List[Optional[Tuple[NarrationCue, np.ndarray]]] = [None] * len(cues)

    async def worker(idx: int, cue: NarrationCue) -> None:
        spoken = (cue.tts_text or cue.zh).strip()
        cue_rate = cue.rate or rate
        cue_pitch = cue.pitch or pitch
        mp3_path = cache_dir / f"{idx:03d}_{cue.id}.mp3"
        # 用文本+音色+语速+音高校验缓存，改动即精准重新合成
        meta_path = cache_dir / f"{idx:03d}_{cue.id}.meta.json"
        meta = {"text": spoken, "voice": voice, "rate": cue_rate, "pitch": cue_pitch}
        need_gen = True
        if mp3_path.is_file() and mp3_path.stat().st_size > 256 and meta_path.is_file():
            try:
                old_meta = json.loads(meta_path.read_text(encoding="utf-8"))
                if old_meta == meta:
                    need_gen = False
            except Exception:
                need_gen = True
        if need_gen:
            async with sem:
                await _synth_one_cue(cue.id, spoken, voice, cue_rate, cue_pitch, mp3_path)
            meta_path.write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")

        raw_mono = decode_mono_float(mp3_path, sr, ffmpeg_bin)
        trimmed = trim_tts_edges(raw_mono, sr)
        results[idx] = (cue, trimmed)

    await asyncio.gather(*(worker(i, c) for i, c in enumerate(cues)))
    return [r for r in results if r is not None]


# ==============================================================================
# 程序化 SFX 合成库（遵循 sfx-sync 原则：对齐耳闻点 + 手机中频存在感）
# ==============================================================================


def _bandpass(x: np.ndarray, lo: float, hi: float, sr: int, order: int = 3) -> np.ndarray:
    nyq = 0.5 * sr
    lo_n = max(0.001, min(0.95, lo / nyq))
    hi_n = max(lo_n + 0.01, min(0.98, hi / nyq))
    sos = signal.butter(order, [lo_n, hi_n], btype="bandpass", output="sos")
    return signal.sosfilt(sos, x)


def _lowpass(x: np.ndarray, cutoff: float, sr: int, order: int = 3) -> np.ndarray:
    nyq = 0.5 * sr
    wn = max(0.002, min(0.98, cutoff / nyq))
    sos = signal.butter(order, wn, btype="lowpass", output="sos")
    return signal.sosfilt(sos, x)


def _peaking_eq(
    x: np.ndarray, f0: float, q: float, gain_db: float, sr: int = SR
) -> np.ndarray:
    a_amp = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * f0 / sr
    alpha = math.sin(w0) / (2.0 * q)
    b0 = 1.0 + alpha * a_amp
    b1 = -2.0 * math.cos(w0)
    b2 = 1.0 - alpha * a_amp
    a0 = 1.0 + alpha / a_amp
    a1 = -2.0 * math.cos(w0)
    a2 = 1.0 - alpha / a_amp
    b = np.array([b0 / a0, b1 / a0, b2 / a0], dtype=np.float64)
    a = np.array([1.0, a1 / a0, a2 / a0], dtype=np.float64)
    return signal.lfilter(b, a, x)


def _high_shelf_eq(
    x: np.ndarray, f0: float, gain_db: float, slope: float = 0.85, sr: int = SR
) -> np.ndarray:
    a_amp = 10.0 ** (gain_db / 40.0)
    w0 = 2.0 * math.pi * f0 / sr
    cos_w0 = math.cos(w0)
    sin_w0 = math.sin(w0)
    alpha = (sin_w0 / 2.0) * math.sqrt((a_amp + 1.0 / a_amp) * (1.0 / slope - 1.0) + 2.0)
    two_sqrt_a_alpha = 2.0 * math.sqrt(a_amp) * alpha
    b0 = a_amp * ((a_amp + 1.0) + (a_amp - 1.0) * cos_w0 + two_sqrt_a_alpha)
    b1 = -2.0 * a_amp * ((a_amp - 1.0) + (a_amp + 1.0) * cos_w0)
    b2 = a_amp * ((a_amp + 1.0) + (a_amp - 1.0) * cos_w0 - two_sqrt_a_alpha)
    a0 = (a_amp + 1.0) - (a_amp - 1.0) * cos_w0 + two_sqrt_a_alpha
    a1 = 2.0 * ((a_amp - 1.0) - (a_amp + 1.0) * cos_w0)
    a2 = (a_amp + 1.0) - (a_amp - 1.0) * cos_w0 - two_sqrt_a_alpha
    b = np.array([b0 / a0, b1 / a0, b2 / a0], dtype=np.float64)
    a = np.array([1.0, a1 / a0, a2 / a0], dtype=np.float64)
    return signal.lfilter(b, a, x)


def _broadcast_vocal_master(mono: np.ndarray, sr: int = SR) -> np.ndarray:
    """
    v6.0 广播级纪录片人声母带链（输出细腻有空间感的立体声 N x 2 人声轨）：
    1) 75 Hz 二阶巴特沃斯高通：清出海洋/地质亚低频净空；
    2) +1.4 dB @ 165 Hz (Q=0.9)：温和男声胸腔磁性厚重感；
    3) -1.8 dB @ 340 Hz (Q=1.4)：消除 TTS 合成纸箱闷浊声；
    4) +2.1 dB @ 3.0 kHz (Q=1.1)：手机/笔记本外放齿音字头清晰可闻；
    5) +1.0 dB @ 8.5 kHz High-Shelf：丝滑纪录片空气感；
    6) 光学风格柔和压缩器（阈值 -18 dBFS，比 2.6:1）：字尾不断气且抑爆音；
    7) 极微弱广播棚立体声早期反射（15ms / 23ms, -27 dB），告别干瘪纸片人声。
    """
    nyq = 0.5 * sr
    hp_wn = max(0.001, min(0.25, 75.0 / nyq))
    sos_hp = signal.butter(2, hp_wn, btype="highpass", output="sos")
    x = signal.sosfilt(sos_hp, mono.astype(np.float64))

    x = _peaking_eq(x, 165.0, 0.9, 1.4, sr)
    x = _peaking_eq(x, 340.0, 1.4, -1.8, sr)
    x = _peaking_eq(x, 3000.0, 1.1, 2.1, sr)
    x = _high_shelf_eq(x, 8500.0, 1.0, 0.85, sr)

    # Smooth RMS optical-style vocal leveling + makeup to crisp broadcast loudness
    win = max(5, int(0.025 * sr))
    rms_env = np.sqrt(ndimage.uniform_filter1d(x**2, size=win, mode="nearest") + 1e-12)
    rel_win = max(7, int(0.11 * sr))
    env = ndimage.uniform_filter1d(rms_env, size=rel_win, mode="nearest")
    thresh = 0.126  # ~ -18 dBFS
    ratio = 2.6
    over = env > thresh
    gain = np.ones_like(env)
    gain[over] = (thresh * ((env[over] / thresh) ** (1.0 / ratio))) / env[over]
    x = x * gain

    # Normalize active speech body (ignoring silent gaps) to crisp broadcast RMS (~ -15 dBFS active)
    active = np.abs(x) > 0.02
    if np.any(active):
        act_rms = float(np.sqrt(np.mean(x[active] ** 2)))
        if act_rms > 1e-4:
            x *= min(2.2, 0.195 / act_rms)

    # Gentle soft-knee consonant peak limiter instead of whole-phrase peak attenuation!
    x = np.tanh(x / 0.85) * 0.84
    pk = float(np.max(np.abs(x)))
    if pk > 0.86:
        x *= 0.86 / pk

    # Subtle stereo studio early reflections (-27 dB)
    room_src = _bandpass(x, 300.0, 4500.0, sr, order=2)
    d_l = int(round(0.015 * sr))
    d_r = int(round(0.023 * sr))
    l_ch = x.copy()
    r_ch = x.copy()
    refl_gain = 0.045  # ~ -27 dB
    if d_l < len(x):
        l_ch[d_l:] += room_src[:-d_l] * refl_gain
    if d_r < len(x):
        r_ch[d_r:] += room_src[:-d_r] * refl_gain
    return np.column_stack([l_ch, r_ch])


def _voice_presence_eq(mono: np.ndarray, sr: int = SR) -> np.ndarray:
    """兼容旧调用的立体声转单声道清晰化封装。"""
    st = _broadcast_vocal_master(mono, sr)
    return 0.5 * (st[:, 0] + st[:, 1])


def _to_stereo_pan(mono: np.ndarray, pan: float = 0.0, pan_end: Optional[float] = None) -> np.ndarray:
    """Equal-power stereo pan (static or linear sweep over duration) in [-1, 1]."""
    if pan_end is None or abs(pan_end - pan) < 1e-4:
        p = max(-1.0, min(1.0, pan))
        ang = (p + 1.0) * (math.pi * 0.25)
        return np.column_stack([mono * math.cos(ang), mono * math.sin(ang)])
    n = len(mono)
    p_curve = np.linspace(max(-1.0, min(1.0, pan)), max(-1.0, min(1.0, pan_end)), n)
    ang = (p_curve + 1.0) * (math.pi * 0.25)
    return np.column_stack([mono * np.cos(ang), mono * np.sin(ang)])


def synth_sfx(
    kind: str,
    duration: float,
    intensity: float,
    pan: float,
    rng: np.random.Generator,
    sr: int = SR,
    pan_end: Optional[float] = None,
) -> Tuple[np.ndarray, float]:
    """
    合成一条立体声电影音效（支持动态声像移动 pan -> pan_end），并返回 (stereo_pcm, audible_anchor_offset_sec)。
    audible_anchor_offset_sec 表示耳朵感知到“主重音/峰值/起音”的位置在样本内部的秒数，
    放置时用 target_event_sec - audible_anchor_offset_sec，即可严丝合缝卡准帧点。
    """
    dur = max(0.18, float(duration))
    n = int(round(dur * sr))
    t = np.linspace(0.0, dur, n, endpoint=False)
    gain = max(0.05, min(1.2, float(intensity)))
    stereo_wide: Optional[np.ndarray] = None

    if kind == "whoosh":
        # 气流扫频，峰值落在 58% 处（用于转场切点前 150ms）
        noise = rng.standard_normal(n)
        peak_pos = 0.58
        env = np.exp(-0.5 * ((t / dur - peak_pos) / 0.16) ** 2)
        lo_band = _bandpass(noise, 180, 950, sr)
        hi_band = _bandpass(noise, 700, 2900, sr)
        sweep = (0.45 + 0.55 * np.sin(math.pi * t / dur)) * hi_band + 0.65 * lo_band
        mono = sweep * env
        anchor = dur * peak_pos

    elif kind == "whip_whoosh":
        # 甩镜专配高速声效：锐利短促、自带方向甩动声像 + 1.4-3.8kHz 明亮切风质感
        noise = rng.standard_normal(n)
        peak_pos = 0.52
        env = np.exp(-0.5 * ((t / dur - peak_pos) / 0.14) ** 2)
        core = _bandpass(noise, 320, 1400, sr) * 0.72
        air = _bandpass(rng.standard_normal(n), 1300, 4200, sr) * 0.85
        pitch_sweep = np.sin(2.0 * math.pi * np.cumsum((180.0 + 520.0 * (t / dur)) / sr)) * 0.25
        mono = (core + air + pitch_sweep) * env
        anchor = dur * peak_pos

    elif kind == "riser_impact":
        # sfx-sync: riser 在撞击前 80ms 收束，随后零延迟爆发亚低频+中频清脆撞击（手机扬声器可闻）
        riser_end = max(0.35, dur - 0.85)
        breath = 0.08
        impact_t0 = riser_end + breath
        mono = np.zeros(n, dtype=np.float64)

        rn = int(round(riser_end * sr))
        if rn > 64:
            rt = np.linspace(0.0, 1.0, rn, endpoint=False)
            r_noise = _bandpass(rng.standard_normal(rn), 280, 2400, sr)
            freq_mod = np.sin(2.0 * math.pi * np.cumsum((65.0 + 360.0 * rt**2.1) / sr))
            r_env = rt**1.8
            r_sig = (0.65 * r_noise + 0.35 * freq_mod) * r_env
            fade_tail = min(rn // 6, int(0.03 * sr))
            r_sig[-fade_tail:] *= prepare_bgm.cosine_fade_out(fade_tail)
            mono[:rn] += 0.55 * r_sig

        i0 = min(n - 1, int(round(impact_t0 * sr)))
        rem = n - i0
        if rem > 64:
            it = np.linspace(0.0, rem / sr, rem, endpoint=False)
            f_drop = 38.0 + 78.0 * np.exp(-it * 14.0)
            sub = np.sin(2.0 * math.pi * np.cumsum(f_drop / sr)) * np.exp(-it * 3.1)
            mid_snap = _bandpass(rng.standard_normal(rem), 600, 2600, sr) * np.exp(-it * 16.0)
            low_body = _lowpass(rng.standard_normal(rem), 420, sr) * np.exp(-it * 5.2)
            atk = min(rem, int(0.006 * sr))
            imp = 0.85 * sub + 0.72 * mid_snap + 0.55 * low_body
            imp[:atk] *= prepare_bgm.cosine_fade_in(atk)
            mono[i0:] += imp
        anchor = impact_t0

    elif kind == "sub_drop":
        # 纪录片反转重音：干脆亚低频下潜 + 手机外放中频木石瞬态
        f_drop = 34.0 + 82.0 * np.exp(-t * 11.5)
        sub = np.sin(2.0 * math.pi * np.cumsum(f_drop / sr)) * np.exp(-t * 2.4)
        snap = _bandpass(rng.standard_normal(n), 580, 2100, sr) * np.exp(-t * 24.0)
        body = _lowpass(rng.standard_normal(n), 320, sr) * np.exp(-t * 7.5)
        mono = 0.90 * sub + 0.62 * snap + 0.40 * body
        atk = min(n, int(0.005 * sr))
        mono[:atk] *= prepare_bgm.cosine_fade_in(atk)
        anchor = 0.008

    elif kind == "plateau_collapse":
        # 高原夷平沉降：前段地壳崩裂脆响 + 沉降亚低频坠落 + 宽广碎砾沙尘尾迹
        noise_l = rng.standard_normal(n)
        noise_r = rng.standard_normal(n)
        f_sub = 30.0 + 75.0 * np.exp(-t * 2.1)
        sub = np.sin(2.0 * math.pi * np.cumsum(f_sub / sr)) * np.exp(-t * 1.15)
        crack = _bandpass(noise_l, 700, 3400, sr) * np.exp(-t * 9.5)
        rubble_l = _bandpass(noise_l, 120, 950, sr) * np.sin(math.pi * np.clip(t / dur, 0, 1)) ** 0.6
        rubble_r = _bandpass(noise_r, 140, 1100, sr) * np.sin(math.pi * np.clip(t / dur, 0, 1)) ** 0.65
        env_dust = np.exp(-0.5 * ((t / dur - 0.38) / 0.25) ** 2)
        dust = _bandpass(rng.standard_normal(n), 1100, 3200, sr) * env_dust * 0.42
        l_ch = 0.85 * sub + 0.72 * crack + 0.65 * rubble_l + dust
        r_ch = 0.85 * sub + 0.68 * crack + 0.65 * rubble_r + dust * 0.95
        atk = min(n, int(0.012 * sr))
        l_ch[:atk] *= prepare_bgm.cosine_fade_in(atk)
        r_ch[:atk] *= prepare_bgm.cosine_fade_in(atk)
        stereo_wide = np.column_stack([l_ch, r_ch])
        mono = 0.5 * (l_ch + r_ch)
        anchor = 0.04

    elif kind == "monsoon_gush":
        # 暖湿季风/奔涌雨带：左右声道去相关浪涌 + 柔和温暖气流谐波
        n1 = rng.standard_normal(n)
        n2 = rng.standard_normal(n)
        env = np.sin(math.pi * np.clip(t / dur, 0.0, 1.0)) ** 0.75
        gust_mod = 0.68 + 0.32 * np.sin(2.0 * math.pi * 0.7 * t)
        rain_l = _bandpass(n1, 650, 3600, sr) * 0.58 + _bandpass(n1, 180, 620, sr) * 0.70
        rain_r = _bandpass(n2, 680, 3800, sr) * 0.58 + _bandpass(n2, 170, 600, sr) * 0.70
        warm_pad = 0.16 * (
            np.sin(2.0 * math.pi * 220.0 * t) + 0.6 * np.sin(2.0 * math.pi * 329.63 * t)
        )
        l_ch = (rain_l * gust_mod + warm_pad) * env
        r_ch = (rain_r * gust_mod + warm_pad) * env
        stereo_wide = np.column_stack([l_ch, r_ch])
        mono = 0.5 * (l_ch + r_ch)
        anchor = 0.36 * dur

    elif kind == "arctic_blizzard":
        # 寒潮南下：高频凛冽风啸 + 晶莹冰凌泛音（突出北风肃杀对比暖湿雨带）
        noise = rng.standard_normal(n)
        env = np.sin(math.pi * np.clip(t / dur, 0.0, 1.0)) ** 0.7
        howl_freq = 780.0 + 280.0 * np.sin(2.0 * math.pi * 0.65 * t)
        howl = np.sin(2.0 * math.pi * np.cumsum(howl_freq / sr)) * 0.34
        icy_hiss = _bandpass(noise, 1800, 5200, sr) * (0.6 + 0.4 * np.sin(2.0 * math.pi * 1.3 * t)) * 0.72
        chill_wind = _bandpass(rng.standard_normal(n), 280, 1100, sr) * 0.60
        mono = (howl + icy_hiss + chill_wind) * env
        anchor = 0.38 * dur

    elif kind == "river_dryup":
        # 大河断流消退：流水声渐弱为干涸沙响 + 下行孤独水滴共鸣 (G5 -> D5 -> A4)
        noise = rng.standard_normal(n)
        flow_env = np.exp(-2.6 * t / dur) * prepare_bgm.cosine_fade_in(min(n // 4, int(0.08 * sr))) if False else np.exp(-2.3 * t / dur)
        flow = _bandpass(noise, 420, 2600, sr) * flow_env * 0.75
        dry_wind = _bandpass(rng.standard_normal(n), 320, 1200, sr) * (t / dur) * 0.45
        drops = np.zeros(n, dtype=np.float64)
        for k, freq in enumerate([783.99, 587.33, 440.0]):
            pos = int(round((0.18 + k * 0.25) * dur * sr))
            if pos < n - 128:
                rem = n - pos
                lt = np.linspace(0.0, rem / sr, rem, endpoint=False)
                drops[pos:] += 0.48 * np.sin(2.0 * math.pi * (freq * (1 + 0.14 * np.exp(-lt * 32.0))) * lt) * np.exp(-lt * 9.0)
        mono = flow + dry_wind + drops
        atk = min(n, int(0.025 * sr))
        mono[:atk] *= prepare_bgm.cosine_fade_in(atk)
        anchor = 0.08

    elif kind == "sandstorm_sweep":
        # 副热带荒漠热风砂砾扫过
        noise_l = rng.standard_normal(n)
        noise_r = rng.standard_normal(n)
        env = np.sin(math.pi * np.clip(t / dur, 0.0, 1.0)) ** 0.85
        grit_l = _bandpass(noise_l, 520, 3100, sr) * 0.65 + _bandpass(noise_l, 160, 520, sr) * 0.55
        grit_r = _bandpass(noise_r, 560, 3300, sr) * 0.65 + _bandpass(noise_r, 160, 520, sr) * 0.55
        stereo_wide = np.column_stack([grit_l * env, grit_r * env])
        mono = 0.5 * (grit_l + grit_r) * env
        anchor = 0.42 * dur

    elif kind == "arrival_chime":
        # sfx-sync 指标落位三连和弦清响（温暖木琴/钟琴泛音 D5 - A5 - E6）
        mono = np.zeros(n, dtype=np.float64)
        notes = [587.33, 880.0, 1318.51]
        step = min(0.11, dur * 0.18)
        for k, f0 in enumerate(notes):
            pos = int(round(k * step * sr))
            if pos >= n - 64:
                break
            rem = n - pos
            lt = np.linspace(0.0, rem / sr, rem, endpoint=False)
            voice = (
                0.70 * np.sin(2.0 * math.pi * f0 * lt) * np.exp(-lt * 6.5)
                + 0.25 * np.sin(2.0 * math.pi * f0 * 2.0 * lt) * np.exp(-lt * 12.0)
            )
            atk_v = min(rem, int(0.005 * sr))
            voice[:atk_v] *= prepare_bgm.cosine_fade_in(atk_v)
            mono[pos:] += voice * (1.0 - 0.10 * k)
        anchor = 0.008

    elif kind == "tectonic_rumble":
        noise = rng.standard_normal(n)
        sub_lfo = 0.65 + 0.35 * np.sin(2.0 * math.pi * 1.6 * t)
        low = _bandpass(noise, 45, 210, sr) * 0.85
        mid = _bandpass(noise, 260, 1100, sr) * 0.38
        drone = 0.30 * np.sin(2.0 * math.pi * 56.0 * t)
        env = np.sin(math.pi * np.clip(t / dur, 0.0, 1.0)) ** 0.75
        mono = (low + mid + drone) * sub_lfo * env
        anchor = 0.25 * dur

    elif kind == "mountain_crack":
        noise = rng.standard_normal(n)
        snap = _bandpass(noise, 550, 3200, sr) * np.exp(-t * 14.0)
        thud = np.sin(2.0 * math.pi * np.cumsum((45 + 90 * np.exp(-t * 18)) / sr)) * np.exp(-t * 4.5)
        gravel = _bandpass(rng.standard_normal(n), 900, 3600, sr) * np.exp(-t * 5.8) * 0.45
        mono = 0.75 * thud + 0.65 * snap + gravel
        atk = min(n, int(0.005 * sr))
        mono[:atk] *= prepare_bgm.cosine_fade_in(atk)
        anchor = 0.01

    elif kind == "heat_wind":
        noise = rng.standard_normal(n)
        wind_lo = _bandpass(noise, 220, 920, sr)
        wind_whistle = _bandpass(noise, 800, 2100, sr) * (0.5 + 0.5 * np.sin(2.0 * math.pi * 0.45 * t))
        env = np.sin(math.pi * t / dur) ** 0.85
        mono = (0.72 * wind_lo + 0.42 * wind_whistle) * env
        anchor = 0.4 * dur

    elif kind == "hurricane_swell":
        noise = rng.standard_normal(n)
        lfo = 0.55 + 0.45 * np.sin(2.0 * math.pi * 0.85 * t)
        gale = _bandpass(noise, 140, 1450, sr) * lfo
        surf = _lowpass(rng.standard_normal(n), 320, sr) * 0.65
        env = np.sin(math.pi * t / dur) ** 0.7
        mono = (gale + surf) * env
        anchor = 0.45 * dur

    elif kind == "rail_pass":
        noise = rng.standard_normal(n)
        center = 0.52 * dur
        sigma = 0.14 * dur
        doppler_env = np.exp(-0.5 * ((t - center) / sigma) ** 2)
        f_hum = 145.0 - 52.0 * np.tanh((t - center) / (0.10 * dur))
        hum = np.sin(2.0 * math.pi * np.cumsum(f_hum / sr)) * 0.45
        air = _bandpass(noise, 450, 3200, sr) * 0.90
        mono = (hum + air) * doppler_env
        anchor = center

    elif kind == "clock_tick":
        mono = np.zeros(n, dtype=np.float64)
        step = min(0.45, dur / 3.2)
        for k in range(3):
            pos = int(round(k * step * sr))
            if pos >= n - 64:
                break
            rem = n - pos
            lt = np.linspace(0.0, rem / sr, rem, endpoint=False)
            tick = (
                0.65 * np.sin(2.0 * math.pi * 1380.0 * lt) * np.exp(-lt * 42.0)
                + 0.45 * np.sin(2.0 * math.pi * 620.0 * lt) * np.exp(-lt * 28.0)
            )
            mono[pos:] += tick * (1.0 - 0.12 * k)
        anchor = 0.01

    elif kind == "shimmer":
        freqs = [440.0, 554.37, 659.25, 987.77]
        mono = np.zeros(n, dtype=np.float64)
        for idx_f, f0 in enumerate(freqs):
            mono += (0.36 / (1.0 + 0.3 * idx_f)) * np.sin(2.0 * math.pi * f0 * t + idx_f * 0.7)
        atk = min(n // 3, int(0.35 * sr))
        env = np.ones(n, dtype=np.float64)
        env[:atk] = prepare_bgm.cosine_fade_in(atk)
        env[atk:] = np.exp(-2.2 * (t[atk:] - t[atk]) / max(0.3, dur - t[atk]))
        fade_end = min(n // 5, int(0.25 * sr))
        env[-fade_end:] *= prepare_bgm.cosine_fade_out(fade_end)
        mono *= env
        anchor = 0.18

    elif kind == "bronze_bell":
        strike_snap = _bandpass(rng.standard_normal(n), 900, 3200, sr) * np.exp(-t * 38.0)
        modes = [(196.0, 1.0, 1.3), (392.0, 0.68, 1.8), (587.3, 0.52, 2.4), (912.0, 0.34, 3.6)]
        bell = np.zeros(n, dtype=np.float64)
        for f0, amp, dec in modes:
            beat = 1.0 + 0.08 * np.sin(2.0 * math.pi * 2.2 * t)
            bell += amp * np.sin(2.0 * math.pi * f0 * t) * beat * np.exp(-t * dec)
        mono = 0.82 * bell + 0.38 * strike_snap
        atk = min(n, int(0.008 * sr))
        mono[:atk] *= prepare_bgm.cosine_fade_in(atk)
        anchor = 0.01

    elif kind == "seal_slam":
        noise = rng.standard_normal(n)
        f_drop = 38.0 + 48.0 * np.exp(-t * 20.0)
        desk_thud = np.sin(2.0 * math.pi * np.cumsum(f_drop / sr)) * np.exp(-t * 5.2)
        jade_clack = _bandpass(noise, 780, 2900, sr) * np.exp(-t * 28.0)
        wood_body = _lowpass(noise, 380, sr) * np.exp(-t * 9.5)
        mono = 0.85 * desk_thud + 0.72 * jade_clack + 0.45 * wood_body
        atk = min(n, int(0.005 * sr))
        mono[:atk] *= prepare_bgm.cosine_fade_in(atk)
        anchor = 0.006

    elif kind == "ocean_surge":
        # 深海滚涌浪潮 + 立体声碎浪拍岸（v6.0 海洋专题）
        n1 = rng.standard_normal(n)
        n2 = rng.standard_normal(n)
        env = np.sin(math.pi * np.clip(t / dur, 0.0, 1.0)) ** 0.75
        deep_swell = _bandpass(n1 + n2, 55, 240, sr) * (0.65 + 0.35 * np.sin(2.0 * math.pi * 0.45 * t))
        foam_l = _bandpass(n1, 550, 3400, sr) * (0.45 + 0.55 * (t / dur))
        foam_r = _bandpass(n2, 600, 3600, sr) * (0.45 + 0.55 * (t / dur))
        l_ch = (0.72 * deep_swell + 0.56 * foam_l) * env
        r_ch = (0.72 * deep_swell + 0.56 * foam_r) * env
        stereo_wide = np.column_stack([l_ch, r_ch])
        mono = 0.5 * (l_ch + r_ch)
        anchor = 0.45 * dur

    elif kind == "sonar_ping":
        # 深海测深声呐余韵脉冲（1040 Hz + 2080 Hz 微弱泛音拖尾）
        f0 = 1040.0
        ping = (
            0.78 * np.sin(2.0 * math.pi * f0 * t) * np.exp(-t * 3.6)
            + 0.24 * np.sin(2.0 * math.pi * (f0 * 2.0) * t) * np.exp(-t * 6.5)
        )
        echo_pos = int(round(0.32 * sr))
        if echo_pos < n - 64:
            rem = n - echo_pos
            et = np.linspace(0.0, rem / sr, rem, endpoint=False)
            ping[echo_pos:] += 0.28 * np.sin(2.0 * math.pi * f0 * et) * np.exp(-et * 4.2)
        atk = min(n, int(0.006 * sr))
        ping[:atk] *= prepare_bgm.cosine_fade_in(atk)
        mono = ping
        anchor = 0.01

    elif kind == "water_submerge":
        # 低通潜入水下 + 随机上升气泡晶莹碎响
        noise = rng.standard_normal(n)
        under = _lowpass(noise, 340, sr) * np.sin(math.pi * np.clip(t / dur, 0.0, 1.0)) ** 0.6 * 0.72
        bubbles = np.zeros(n, dtype=np.float64)
        for _ in range(9):
            pos = int(rng.uniform(0.08, 0.72) * n)
            if pos >= n - 128:
                continue
            rem = n - pos
            blen = min(rem, int(0.09 * sr))
            lt = np.linspace(0.0, blen / sr, blen, endpoint=False)
            bf0 = rng.uniform(520.0, 1180.0)
            freq_up = bf0 + 480.0 * (lt / max(0.02, blen / sr))
            bubbles[pos : pos + blen] += (
                0.38 * np.sin(2.0 * math.pi * np.cumsum(freq_up / sr)) * np.exp(-lt * 28.0)
            )
        mono = under + bubbles
        anchor = 0.14

    elif kind == "ice_calving":
        # 极地冰架脆裂 + 巨型落水深海轰鸣
        noise_l = rng.standard_normal(n)
        noise_r = rng.standard_normal(n)
        crack = _bandpass(noise_l, 1100, 4800, sr) * np.exp(-t * 14.0) * 0.92
        splash_t0 = min(n - 64, int(round(min(0.24, dur * 0.2) * sr)))
        rem = n - splash_t0
        sub_part = np.zeros(n, dtype=np.float64)
        body_l = np.zeros(n, dtype=np.float64)
        body_r = np.zeros(n, dtype=np.float64)
        if rem > 64:
            st = np.linspace(0.0, rem / sr, rem, endpoint=False)
            sub_part[splash_t0:] = (
                np.sin(2.0 * math.pi * np.cumsum((32.0 + 70.0 * np.exp(-st * 6.5)) / sr))
                * np.exp(-st * 1.45)
                * 0.90
            )
            body_l[splash_t0:] = _bandpass(noise_l[splash_t0:], 140, 1250, sr) * np.exp(-st * 2.1) * 0.72
            body_r[splash_t0:] = _bandpass(noise_r[splash_t0:], 150, 1300, sr) * np.exp(-st * 2.1) * 0.72
        l_ch = crack + sub_part + body_l
        r_ch = crack * 0.92 + sub_part + body_r
        stereo_wide = np.column_stack([l_ch, r_ch])
        mono = 0.5 * (l_ch + r_ch)
        anchor = min(0.24, dur * 0.2)

    elif kind == "wave_wipe_sfx":
        # 流体涌浪扫屏转场声（峰值提前 140ms 到达）
        n1 = rng.standard_normal(n)
        n2 = rng.standard_normal(n)
        peak_pos = 0.52
        env = np.exp(-0.5 * ((t / dur - peak_pos) / 0.17) ** 2)
        foam_l = _bandpass(n1, 480, 3600, sr) * 0.85
        foam_r = _bandpass(n2, 480, 3600, sr) * 0.85
        bass = _lowpass(n1, 320, sr) * 0.65
        l_ch = (foam_l + bass) * env
        r_ch = (foam_r + bass) * env
        stereo_wide = np.column_stack([l_ch, r_ch])
        mono = 0.5 * (l_ch + r_ch)
        anchor = dur * peak_pos

    elif kind == "cinematic_boom":
        # 纪录片低频大鼓 + 亚低音冲击 + 铜质微泛音尾韵
        f_drop = 34.0 + 96.0 * np.exp(-t * 16.0)
        boom = np.sin(2.0 * math.pi * np.cumsum(f_drop / sr)) * np.exp(-t * 2.1)
        snap = _bandpass(rng.standard_normal(n), 450, 2200, sr) * np.exp(-t * 18.0) * 0.58
        shimmer_tail = np.sin(2.0 * math.pi * 164.81 * t) * np.exp(-t * 1.4) * 0.22
        mono = 0.92 * boom + snap + shimmer_tail
        atk = min(n, int(0.005 * sr))
        mono[:atk] *= prepare_bgm.cosine_fade_in(atk)
        anchor = 0.007

    elif kind == "war_drum":
        # v9.0 古代沙场战鼓：低频皮面猛击 + 鼓腔木振 + 雄浑低频尾韵
        f_drum = 44.0 + 115.0 * np.exp(-t * 22.0)
        skin = np.sin(2.0 * math.pi * np.cumsum(f_drum / sr)) * np.exp(-t * 3.4)
        mallet = _bandpass(rng.standard_normal(n), 280, 1450, sr) * np.exp(-t * 24.0) * 0.52
        wood_body = np.sin(2.0 * math.pi * 112.0 * t) * np.exp(-t * 6.0) * 0.25
        mono = 0.94 * skin + mallet + wood_body
        atk = min(n, int(0.004 * sr))
        mono[:atk] *= prepare_bgm.cosine_fade_in(atk)
        anchor = 0.006

    elif kind == "sword_chime":
        # v9.0 金戈青铜剑鸣：清越泛音金属颤振 + 短促出鞘刮擦起音
        sheath = _bandpass(rng.standard_normal(n), 2200, 6200, sr) * np.exp(-t * 22.0) * 0.35
        blade = (
            0.58 * np.sin(2.0 * math.pi * 1180.0 * t) * np.exp(-t * 3.2)
            + 0.36 * np.sin(2.0 * math.pi * 1765.0 * t) * np.exp(-t * 4.5)
            + 0.22 * np.sin(2.0 * math.pi * 2640.0 * t) * np.exp(-t * 6.5)
        )
        mono = sheath + blade
        atk = min(n, int(0.006 * sr))
        mono[:atk] *= prepare_bgm.cosine_fade_in(atk)
        anchor = 0.008

    else:  # data_ping
        mono = (
            0.7 * np.sin(2.0 * math.pi * 880.0 * t) * np.exp(-t * 14.0)
            + 0.35 * np.sin(2.0 * math.pi * 1760.0 * t) * np.exp(-t * 22.0)
        )
        atk = min(n, int(0.005 * sr))
        mono[:atk] *= prepare_bgm.cosine_fade_in(atk)
        anchor = 0.008

    tail_fade = min(n // 6, int(0.025 * sr))
    if stereo_wide is not None:
        pk = float(np.max(np.abs(stereo_wide)))
        if pk > 1e-6:
            stereo_wide = stereo_wide / pk
        stereo_wide *= 0.44 * gain
        if tail_fade > 0:
            stereo_wide[-tail_fade:] *= prepare_bgm.cosine_fade_out(tail_fade)[:, None]
        if abs(pan) > 0.02 and pan_end is None:
            w = _to_stereo_pan(np.ones(n, dtype=np.float64), pan, pan)
            stereo_wide *= w * 1.414
        return stereo_wide, anchor

    pk = float(np.max(np.abs(mono)))
    if pk > 1e-6:
        mono = mono / pk
    mono *= 0.44 * gain
    if tail_fade > 0:
        mono[-tail_fade:] *= prepare_bgm.cosine_fade_out(tail_fade)
    return _to_stereo_pan(mono, pan, pan_end), anchor


def build_ducking_envelope(
    n_samples: int,
    sr: int,
    speech_spans: List[Tuple[float, float]],
    speech_gain: float = 0.21,
    idle_gain: float = 0.64,
    opening_boost_sec: float = 14.0,
    attack_sec: float = 0.26,
    release_sec: float = 0.48,
) -> np.ndarray:
    """
    构建平滑、无抽吸感（Zero-pumping）的 BGM 侧链闪避曲线：
    - 说话区间提前 0.12s 预降、说完延后 0.18s 保持，防止字间换气音乐忽大忽小；
    - 通过高斯滑动窗 + 余弦平滑形成自然音乐呼吸感。
    """
    # 合并相邻间隔 < 0.70s 的话语块，消灭每句话之间频繁抽吸
    merged: List[Tuple[float, float]] = []
    for s, e in sorted(speech_spans):
        s_pad = max(0.0, s - 0.14)
        e_pad = e + 0.22
        if merged and s_pad - merged[-1][1] < 0.72:
            merged[-1] = (merged[-1][0], max(merged[-1][1], e_pad))
        else:
            merged.append((s_pad, e_pad))

    env = np.full(n_samples, idle_gain, dtype=np.float64)
    # 开片黄金吸睛期稍微提神（但不抢旁白）
    open_n = min(n_samples, int(round(opening_boost_sec * sr)))
    if open_n > 0:
        env[:open_n] = idle_gain * 1.06

    for s, e in merged:
        i0 = max(0, int(round(s * sr)))
        i1 = min(n_samples, int(round(e * sr)))
        env[i0:i1] = speech_gain

    # 两次 O(N) C 级 boxcar 滤波等效三角/准高斯平滑，消除一切硬阶跃（既无相位失真又在数十毫秒内完成）
    win_atk = max(3, int(round(attack_sec * sr)))
    win_rel = max(3, int(round(release_sec * sr)))
    win = int(0.5 * (win_atk + win_rel))
    if win % 2 == 0:
        win += 1
    smooth = ndimage.uniform_filter1d(env, size=win, mode="nearest")
    smooth = ndimage.uniform_filter1d(smooth, size=win, mode="nearest")
    # 末尾自然收尾保留 prepare_bgm 自带的淡出
    return np.clip(smooth, speech_gain * 0.9, 1.0)


def mix_narrated_project(
    cues: List[NarrationCue],
    acts: List[Dict[str, Any]],
    out_wav: Path,
    out_ts: Path,
    cache_dir: Path,
    voice: str = "zh-CN-YunjianNeural",
    rate: str = "+4%",
    pitch: str = "+0Hz",
    bgm_source: Optional[Path] = None,
    outro_hold_sec: float = 3.8,
    initial_silence_sec: float = 0.12,
    ts_prefix: str = "SC",
    fps: int = 30,
    width: int = 1920,
    height: int = 1080,
    title_card_gap_cue_id: Optional[str] = None,
    title_card_duration_sec: float = 3.2,
    allow_delayed_start: bool = False,
    extra_sfx_events: Optional[List[Dict[str, Any]]] = None,
    seed: int = 42,
) -> Dict[str, Any]:
    """
    一键完成（v8.0 0秒直出开腔规范）：
      1) Edge TTS 配音合成与真时长测量（默认 initial_silence_sec=0.12s，开片即说不劝退）；
      2) 拦截把 title_card_gap_cue_id 误放在首句之前的静音片头失误；
      3) 生成精确零漂移的 timeline.ts；
      4) 生成无缝 We Never BGM + 侧链闪避；
      5) 合成并锚定全部电影 SFX，软限幅输出 44.1kHz 16-bit 立体声 WAV。
    """
    if not allow_delayed_start:
        if title_card_gap_cue_id and cues and title_card_gap_cue_id == cues[0].id:
            raise ValueError(
                f"v8.0 留存铁律拦截：严禁将 title_card_gap_cue_id 设在首句 ({cues[0].id}) 之前！"
                "这会导致开头数秒完全不说话直接流失观众。请先讲完 1–2 句黄金钩子后再落片名卡（例如设在 c03）。"
            )
        if initial_silence_sec > 0.35:
            print(
                f"[WARN][v8.0] initial_silence_sec={initial_silence_sec}s > 0.35s，建议压缩至 0.12s 实现 0 秒开腔留人！",
                file=sys.stderr,
            )
    ffmpeg_bin = prepare_bgm.find_ffmpeg(None)
    if not ffmpeg_bin:
        raise RuntimeError("未找到 Remotion 内置或系统 ffmpeg，无法运行混音管线")

    pairs = asyncio.run(
        synthesize_all_cues(
            cues=cues,
            voice=voice,
            rate=rate,
            pitch=pitch,
            cache_dir=cache_dir,
            ffmpeg_bin=ffmpeg_bin,
            sr=SR,
        )
    )

    # 串联时间轴（以真实语音波形长度决定一切时间节点）
    cursor_sec = initial_silence_sec
    synth_cues: List[SynthesizedCue] = []
    title_card_range: Optional[Tuple[float, float]] = None

    for idx, (cue, pcm) in enumerate(pairs):
        gap = cue.pre_gap_sec
        if idx == 0:
            gap = 0.0
        cursor_sec += gap
        if title_card_gap_cue_id and cue.id == title_card_gap_cue_id:
            t0 = cursor_sec
            cursor_sec += title_card_duration_sec
            title_card_range = (round(t0, 3), round(cursor_sec, 3))

        dur_sec = len(pcm) / SR
        start_sec = round(cursor_sec, 3)
        end_sec = round(cursor_sec + dur_sec, 3)
        synth_cues.append(
            SynthesizedCue(cue=cue, pcm=pcm, start_sec=start_sec, end_sec=end_sec)
        )
        cursor_sec = cursor_sec + dur_sec + cue.post_hold_sec

    total_sec = round(cursor_sec + outro_hold_sec, 2)
    # 保证帧数为整数且总采样严格对齐帧数
    total_frames = int(math.ceil(total_sec * fps))
    exact_duration_sec = total_frames / float(fps)
    n_samples = int(round(exact_duration_sec * SR))

    # 1. 组装配音轨（v6.0 广播级立体声人声母带链：75Hz 高通 + 胸腔/清晰度/空气感 + 光学压缩 + 微反射）
    voice_track = np.zeros((n_samples, 2), dtype=np.float64)
    speech_spans: List[Tuple[float, float]] = []
    for sc in synth_cues:
        i0 = int(round(sc.start_sec * SR))
        i1 = min(n_samples, i0 + len(sc.pcm))
        seg_st = _broadcast_vocal_master(sc.pcm[: i1 - i0], SR)
        voice_track[i0:i1] += seg_st * 0.96
        speech_spans.append((sc.start_sec, i1 / SR))

    # 2. 准备等长 We Never BGM 并施加侧链闪避（含片尾落版温和回升曲线）
    bgm_src = (bgm_source or prepare_bgm.resolve_default_source()).resolve()
    raw_bgm, bgm_sr = prepare_bgm.decode_audio(bgm_src, SR, ffmpeg_bin)
    bgm_body, _, _ = prepare_bgm.trim_digital_silence(raw_bgm, bgm_sr)
    bgm_full, seam_indices = prepare_bgm.build_exact_duration_bgm(
        body=bgm_body,
        sr=SR,
        duration_sec=exact_duration_sec,
        crossfade_sec=2.0,
        intro_swell_sec=0.65,
        fadein_sec=0.04,
        fadeout_sec=4.0,
        gain=1.0,
    )
    duck_env = build_ducking_envelope(n_samples, SR, speech_spans)
    # 末句播完进入片尾致谢落版，温柔微抬配乐情怀再顺滑归零
    if speech_spans and outro_hold_sec >= 2.5:
        outro_s = int(round((speech_spans[-1][1] + 0.35) * SR))
        outro_e = max(outro_s + 1, n_samples - int(round(1.6 * SR)))
        if outro_e < n_samples and outro_s < outro_e:
            swell_n = outro_e - outro_s
            duck_env[outro_s:outro_e] *= 1.0 + 0.18 * np.sin(
                math.pi * np.linspace(0.0, 1.0, swell_n, endpoint=False)
            )
    bgm_ducked = bgm_full * duck_env[:, None]

    # 3. 合成并按耳闻重音锚点放置所有立体声/动感 SFX
    sfx_track = np.zeros((n_samples, 2), dtype=np.float64)
    rng = np.random.default_rng(seed)
    sfx_log: List[Dict[str, Any]] = []

    all_events: List[Dict[str, Any]] = []
    for sc in synth_cues:
        for ev in sc.cue.sfx:
            base_anchor = sc.end_sec if ev.get("anchor") == "end" else sc.start_sec
            target_t = base_anchor + float(ev.get("offsetSec", 0.0))
            all_events.append({**ev, "targetSec": target_t, "cueId": sc.cue.id})
    if extra_sfx_events:
        all_events.extend(extra_sfx_events)

    for ev in all_events:
        kind = ev["kind"]
        dur = float(ev.get("duration", 1.2))
        intensity = float(ev.get("intensity", 0.65))
        pan = float(ev.get("pan", 0.0))
        pan_end = float(ev["panEnd"]) if "panEnd" in ev and ev["panEnd"] is not None else None
        target_t = float(ev["targetSec"])

        pcm_sfx, anchor_offset = synth_sfx(
            kind, dur, intensity, pan, rng, SR, pan_end=pan_end
        )
        place_sec = target_t - anchor_offset
        i0 = int(round(place_sec * SR))
        src0 = 0
        if i0 < 0:
            src0 = -i0
            i0 = 0
        i1 = min(n_samples, i0 + (len(pcm_sfx) - src0))
        if i1 > i0 and src0 < len(pcm_sfx):
            sfx_track[i0:i1] += pcm_sfx[src0 : src0 + (i1 - i0)]
            sfx_log.append(
                {
                    "kind": kind,
                    "cueId": ev.get("cueId", "extra"),
                    "audibleAt": round(target_t, 3),
                    "startSec": round(i0 / SR, 3),
                    "pan": [pan, pan_end] if pan_end is not None else pan,
                }
            )

    # 避免音效叠加超过合理动态
    sfx_peak = float(np.max(np.abs(sfx_track)))
    if sfx_peak > 0.72:
        sfx_track *= 0.72 / sfx_peak

    # 4. 三轨母带混音 + 温和双曲正切防削波软限幅
    mixed = 0.94 * voice_track + bgm_ducked + 0.86 * sfx_track
    # 末尾 0.25s 全局微弱防爆音收零
    end_fade_n = min(n_samples // 10, int(round(0.25 * SR)))
    mixed[-end_fade_n:] *= prepare_bgm.cosine_fade_out(end_fade_n)[:, None]

    # 温和总线限幅保证 -1 dBTP (<= 0.891) 零削波且保留动态
    mixed = np.tanh(mixed * 1.08) / math.tanh(1.08)
    raw_peak = float(np.max(np.abs(mixed)))
    if raw_peak > 0.89:
        mixed *= 0.89 / raw_peak

    if np.isnan(mixed).any() or np.isinf(mixed).any():
        raise RuntimeError("混音矩阵出现 NaN 或 Inf！")

    prepare_bgm.write_pcm16_wav(out_wav, mixed, SR)

    # 计算并校验三轨各自与混音最终 RMS / Peak 遥测
    def _stats(arr: np.ndarray) -> Tuple[float, float]:
        r = float(np.sqrt(np.mean(arr**2)))
        p = float(np.max(np.abs(arr)))
        return round(20.0 * math.log10(max(r, 1e-12)), 2), round(p, 4)

    v_db, v_pk = _stats(voice_track)
    b_db, b_pk = _stats(bgm_ducked)
    s_db, s_pk = _stats(sfx_track)
    m_db, m_pk = _stats(mixed)

    # 计算每一幕精准区间
    act_ranges: List[Dict[str, Any]] = []
    for idx_a, act_meta in enumerate(acts):
        act_id = act_meta["act"]
        act_cues = [sc for sc in synth_cues if sc.cue.act == act_id]
        if not act_cues:
            continue
        start_s = 0.0 if idx_a == 0 else act_ranges[-1]["endSec"]
        end_s = (
            exact_duration_sec
            if idx_a == len(acts) - 1
            else round(act_cues[-1].end_sec + 0.35, 3)
        )
        act_ranges.append(
            {
                **act_meta,
                "startSec": round(start_s, 3),
                "endSec": round(end_s, 3),
            }
        )

    # 5. 生成精准零漂移 TypeScript 时间轴文件
    subtitles_ts = []
    annotations_ts = []
    cue_map: Dict[str, Dict[str, float]] = {}

    for sc in synth_cues:
        cue_map[sc.cue.id] = {
            "startSec": sc.start_sec,
            "endSec": sc.end_sec,
            "midSec": round(0.5 * (sc.start_sec + sc.end_sec), 3),
        }
        sub_obj: Dict[str, Any] = {
            "id": sc.cue.id,
            "act": sc.cue.act,
            "startSec": sc.start_sec,
            "endSec": sc.end_sec,
            "zh": sc.cue.zh,
            "en": sc.cue.en,
        }
        if sc.cue.highlight:
            sub_obj["highlight"] = sc.cue.highlight
        subtitles_ts.append(sub_obj)
        if sc.cue.annotation:
            annotations_ts.append(
                {
                    "id": f"note_{sc.cue.id}",
                    "startSec": sc.start_sec,
                    "endSec": sc.end_sec,
                    "text": sc.cue.annotation,
                }
            )

    ts_lines = [
        "// Auto-generated by .agents/skills/vibe-knowledge-video/scripts/tts_narrate_mix.py",
        "// DO NOT HAND-EDIT TIMESTAMPS — derived directly from actual synthesized Neural TTS waveforms.",
        "",
        f"export const {ts_prefix}_WIDTH = {width};",
        f"export const {ts_prefix}_HEIGHT = {height};",
        f"export const {ts_prefix}_FPS = {fps};",
        f"export const {ts_prefix}_DURATION_SEC = {exact_duration_sec:.3f};",
        f"export const {ts_prefix}_TOTAL_FRAMES = {total_frames};",
        "",
        f"export interface {ts_prefix}Chapter {{",
        "  act: number;",
        "  label: string;",
        "  subLabel: string;",
        "  startSec: number;",
        "  endSec: number;",
        "}",
        "",
        f"export interface {ts_prefix}SubtitleCue {{",
        "  id: string;",
        "  act: number;",
        "  startSec: number;",
        "  endSec: number;",
        "  zh: string;",
        "  en: string;",
        "  highlight?: string;",
        "}",
        "",
        f"export interface {ts_prefix}AnnotationCue {{",
        "  id: string;",
        "  startSec: number;",
        "  endSec: number;",
        "  text: string;",
        "}",
        "",
        f"export const {ts_prefix}_TITLE_CARD_WINDOW = "
        + json.dumps(
            {
                "startSec": title_card_range[0] if title_card_range else 7.5,
                "endSec": title_card_range[1] if title_card_range else 10.7,
            },
            ensure_ascii=False,
        )
        + ";",
        "",
        f"export const {ts_prefix}_CHAPTERS: {ts_prefix}Chapter[] = "
        + json.dumps(act_ranges, ensure_ascii=False, indent=2)
        + ";",
        "",
        f"export const {ts_prefix}_CUE_TIMES: Record<string, {{ startSec: number; endSec: number; midSec: number }}> = "
        + json.dumps(cue_map, ensure_ascii=False, indent=2)
        + ";",
        "",
        f"export const {ts_prefix}_SUBTITLES: {ts_prefix}SubtitleCue[] = "
        + json.dumps(subtitles_ts, ensure_ascii=False, indent=2)
        + ";",
        "",
        f"export const {ts_prefix}_ANNOTATIONS: {ts_prefix}AnnotationCue[] = "
        + json.dumps(annotations_ts, ensure_ascii=False, indent=2)
        + ";",
        "",
    ]

    out_ts.parent.mkdir(parents=True, exist_ok=True)
    out_ts.write_text("\n".join(ts_lines), encoding="utf-8")

    min_audible = min((e["audibleAt"] for e in sfx_log), default=0.0)
    max_audible = max((e["audibleAt"] for e in sfx_log), default=0.0)
    stereo_sweeps = sum(1 for e in sfx_log if isinstance(e.get("pan"), list))

    report = {
        "durationSec": exact_duration_sec,
        "totalFrames": total_frames,
        "cueCount": len(synth_cues),
        "sfxCount": len(sfx_log),
        "bgmSeams": len(seam_indices),
        "titleCard": title_card_range,
        "levels": {
            "voice": {"rmsDb": v_db, "peak": v_pk},
            "bgmDucked": {"rmsDb": b_db, "peak": b_pk},
            "sfx": {"rmsDb": s_db, "peak": s_pk},
            "master": {"rmsDb": m_db, "peak": m_pk},
        },
        "sfxAudit": {
            "minAudibleSec": min_audible,
            "maxAudibleSec": max_audible,
            "withinDuration": max_audible <= exact_duration_sec + 0.05,
            "stereoSweepCount": stereo_sweeps,
            "peakLimitPass": m_pk <= 0.895,
        },
        "acts": act_ranges,
        "outWav": str(out_wav.resolve()),
        "outTs": str(out_ts.resolve()),
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return report
