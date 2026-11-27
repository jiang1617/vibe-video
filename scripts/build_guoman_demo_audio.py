#!/usr/bin/env python3
"""
build_guoman_demo_audio.py — 热血国漫竖屏 Demo《破妄》三轨音频与零漂移时间轴构建脚本

功能：
  1. 复用 prepare_bgm.find_ffmpeg / decode_audio / write_pcm16_wav 与 tts_narrate_mix.trim_tts_edges；
  2. 使用 Edge Neural TTS 生成双角色中文配音（反派「玄煞」zh-CN-YunyangNeural，主角「墨玄」zh-CN-YunjianNeural），
     并分别施加角色专属 EQ、激昂励声与空间早期反射混响；
  3. 依据真实台词时长与镜头呼吸节奏，反推出 6 个镜头与关键事件毫秒级切点，输出零漂移 src/guoman_demo/timeline.ts；
  4. 合成 4 段式 D 小调五声音阶热血国风战鼓燃曲 BGM（压迫蓄势 -> 战鼓滚奏与80ms真空抽空 -> Drop大招爆发 -> 战后余韵）；
  5. 遵循 sfx-sync 对齐规则合成帧级战斗音效（惊雷、甩镜风切、妖将重压、断剑锋鸣、龙焰爆燃、蓄力拉升、破妄斩击、片名古钟重击）；
  6. 侧链动态闪避 + 柔和 tanh 母带限幅（峰值 <= 0.94，零削波），输出 public/guoman_demo/guoman_demo_audio.wav。
"""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import math
import os
import shutil
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_DIR = Path(__file__).resolve().parent
SKILL_SCRIPTS = ROOT / ".agents" / "skills" / "vibe-knowledge-video" / "scripts"
sys.path.insert(0, str(SCRIPTS_DIR))
sys.path.insert(0, str(SKILL_SCRIPTS))

import prepare_bgm  # noqa: E402
import tts_narrate_mix  # noqa: E402
import indextts_client  # noqa: E402
import edge_tts  # type: ignore  # noqa: E402

SR = 44100
FPS = 30
WIDTH = 1080
HEIGHT = 1920


@dataclass
class AnimeCue:
    id: str
    shot_id: str
    speaker: str  # "xuansha" | "moxuan"
    speaker_name: str
    zh: str
    tts_text: str
    highlight: str
    mood: str
    voice: str
    rate: str
    pitch: str
    pre_gap_sec: float
    post_hold_sec: float
    # IndexTTS2 8维情绪向量: [happy, angry, sad, afraid, disgusted, melancholic, surprised, calm]
    emo_vector: List[float] = field(default_factory=lambda: [0.0] * 8)
    emo_text: str = ""
    emo_alpha: float = 0.56
    # 同声优情感参考音频名称（对应 --emo-ref-dir/<name>.wav）与音频情感混合权重
    emo_ref: str = ""
    emo_audio_alpha: float = 0.80


CUES: List[AnimeCue] = [
    AnimeCue(
        id="c01_boss1",
        shot_id="shot1",
        speaker="xuansha",
        speaker_name="玄煞",
        zh="「剑都断了……」",
        tts_text="剑都断了。",
        highlight="断了",
        mood="cold",
        voice="zh-CN-YunyangNeural",
        rate="-10%",
        pitch="-20Hz",
        pre_gap_sec=1.45,
        post_hold_sec=0.60,
        emo_vector=[0.0, 0.15, 0.0, 0.0, 0.72, 0.0, 0.0, 0.25],
        emo_text="真是可笑又让人反感厌恶的废物！",
        emo_alpha=0.52,
        emo_ref="xuansha_cold",
        emo_audio_alpha=0.78,
    ),
    AnimeCue(
        id="c02_boss2",
        shot_id="shot2",
        speaker="xuansha",
        speaker_name="玄煞",
        zh="「凭你这副残躯，也敢挡本座的路？」",
        tts_text="凭你这副残躯，也敢挡本座的路？",
        highlight="残躯",
        mood="pressure",
        voice="zh-CN-YunyangNeural",
        rate="-6%",
        pitch="-22Hz",
        pre_gap_sec=0.50,
        post_hold_sec=0.72,
        emo_vector=[0.0, 0.45, 0.0, 0.0, 0.65, 0.0, 0.0, 0.10],
        emo_text="太令我反感作呕了！竟敢惹怒本座，找死！",
        emo_alpha=0.56,
        emo_ref="xuansha_pressure",
        emo_audio_alpha=0.84,
    ),
    AnimeCue(
        id="c03_hero1",
        shot_id="shot3",
        speaker="moxuan",
        speaker_name="墨玄",
        zh="「谁告诉你……」",
        tts_text="谁告诉你，",
        highlight="谁告诉你",
        mood="defiant",
        voice="zh-CN-YunjianNeural",
        rate="-6%",
        pitch="-4Hz",
        pre_gap_sec=0.68,
        post_hold_sec=0.25,
        emo_vector=[0.0, 0.38, 0.25, 0.0, 0.0, 0.30, 0.0, 0.15],
        emo_text="浑身伤痛却绝不屈服，压抑低落中燃起愤怒！",
        emo_alpha=0.54,
        emo_ref="moxuan_defiant",
        emo_audio_alpha=0.76,
    ),
    AnimeCue(
        id="c04_hero2",
        shot_id="shot3",
        speaker="moxuan",
        speaker_name="墨玄",
        zh="「剑断了，人就输了？」",
        tts_text="剑断了，人就输了？",
        highlight="人就输了",
        mood="defiant",
        voice="zh-CN-YunjianNeural",
        rate="+2%",
        pitch="+0Hz",
        pre_gap_sec=0.22,
        post_hold_sec=0.62,
        emo_vector=[0.0, 0.72, 0.10, 0.0, 0.0, 0.0, 0.10, 0.0],
        emo_text="闭嘴！绝不认输！我愤怒得快要炸开了！",
        emo_alpha=0.58,
        emo_ref="moxuan_defiant",
        emo_audio_alpha=0.84,
    ),
    AnimeCue(
        id="c05_hero_awake",
        shot_id="shot4",
        speaker="moxuan",
        speaker_name="墨玄",
        zh="「以我残锋——燃尽八荒！！」",
        tts_text="以我残锋，燃尽八荒！",
        highlight="燃尽八荒",
        mood="awakening",
        voice="zh-CN-YunjianNeural",
        rate="+8%",
        pitch="+4Hz",
        pre_gap_sec=0.55,
        post_hold_sec=0.82,
        emo_vector=[0.0, 0.95, 0.0, 0.0, 0.0, 0.0, 0.18, 0.0],
        emo_text="极度愤怒爆发！彻底燃尽一切，给我毁灭吧！！",
        emo_alpha=0.60,
        emo_ref="moxuan_awakening",
        emo_audio_alpha=0.88,
    ),
    AnimeCue(
        id="c06_hero_slash",
        shot_id="shot5",
        speaker="moxuan",
        speaker_name="墨玄",
        zh="「破——妄——！！」",
        tts_text="破妄！",
        highlight="破——妄",
        mood="climax",
        voice="zh-CN-YunjianNeural",
        rate="-8%",
        pitch="+5Hz",
        pre_gap_sec=0.12,
        post_hold_sec=3.20,
        emo_vector=[0.0, 1.00, 0.0, 0.0, 0.0, 0.0, 0.25, 0.0],
        emo_text="拼尽全力的暴怒咆哮！给我彻底粉碎吧！！",
        emo_alpha=0.62,
        emo_ref="moxuan_climax",
        emo_audio_alpha=0.90,
    ),
]


def _biquad_peaking(x: np.ndarray, f0: float, gain_db: float, q: float, sr: int = SR) -> np.ndarray:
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


def _add_early_reflections(
    mono: np.ndarray,
    taps_lr: List[Tuple[float, float, float]],
    sr: int = SR,
    tail_pad_sec: float = 0.28,
) -> np.ndarray:
    """添加自然空间早期反射，返回立体声数组。"""
    pad_n = int(round(tail_pad_sec * sr))
    out = np.zeros((len(mono) + pad_n, 2), dtype=np.float64)
    out[: len(mono), 0] += mono
    out[: len(mono), 1] += mono
    for delay_sec, gain_l, gain_r in taps_lr:
        d = int(round(delay_sec * sr))
        if d < pad_n:
            out[d : d + len(mono), 0] += mono * gain_l
            out[d : d + len(mono), 1] += mono * gain_r
    return out


def process_character_voice(
    mono: np.ndarray,
    cue: AnimeCue,
    sr: int = SR,
    backend: str = "edge",
) -> np.ndarray:
    """按角色性格与情绪加工人声（反派威压低频共鸣，主角清亮爆发+热血空间）。"""
    # 85Hz 高通清除底噪隆隆声
    sos_hp = signal.butter(2, 85.0 / (0.5 * sr), btype="highpass", output="sos")
    x = signal.sosfilt(sos_hp, mono)
    is_indextts = backend == "indextts"

    if cue.speaker == "xuansha":
        # 反派玄煞：145Hz 胸腔威压，IndexTTS2 保留天然声优质感不过度饱和
        x = _biquad_peaking(x, 145.0, 2.0 if is_indextts else 3.2, 1.0, sr)
        x = _biquad_peaking(x, 2400.0, 1.0 if is_indextts else 1.4, 1.2, sr)
        if not is_indextts:
            x = np.tanh(x * 1.18) / math.tanh(1.18)
        stereo = _add_early_reflections(
            x,
            [
                (0.036, 0.22, 0.08),
                (0.049, 0.09, 0.21),
                (0.082, 0.13, 0.11),
                (0.118, 0.07, 0.09),
            ],
            sr=sr,
            tail_pad_sec=0.26,
        )
        gain_mult = 1.04
    else:
        # 主角墨玄：3.0kHz 临场明晰度
        x = _biquad_peaking(x, 3000.0, 1.6 if is_indextts else 2.2, 1.1, sr)
        if cue.mood == "awakening":
            x = _biquad_peaking(x, 1800.0, 1.2 if is_indextts else 1.6, 1.0, sr)
            if not is_indextts:
                x = np.tanh(x * 1.32) / math.tanh(1.32)
            stereo = _add_early_reflections(
                x,
                [(0.022, 0.18, 0.10), (0.044, 0.10, 0.18), (0.075, 0.09, 0.09)],
                sr=sr,
                tail_pad_sec=0.22,
            )
            gain_mult = 1.15
        elif cue.mood == "climax":
            x = _biquad_peaking(x, 2100.0, 1.8 if is_indextts else 2.4, 1.0, sr)
            if not is_indextts:
                x = np.tanh(x * 1.42) / math.tanh(1.42)
            stereo = _add_early_reflections(
                x,
                [
                    (0.032, 0.24, 0.12),
                    (0.058, 0.12, 0.24),
                    (0.105, 0.14, 0.14),
                    (0.165, 0.09, 0.10),
                ],
                sr=sr,
                tail_pad_sec=0.38,
            )
            gain_mult = 1.20
        else:
            stereo = _add_early_reflections(
                x,
                [(0.018, 0.12, 0.07), (0.035, 0.07, 0.12)],
                sr=sr,
                tail_pad_sec=0.14,
            )
            gain_mult = 1.04

    stereo *= gain_mult
    pk = float(np.max(np.abs(stereo)))
    if pk > 0.90:
        stereo *= 0.90 / pk
    return stereo


async def _synth_one(cue: AnimeCue, mp3_path: Path, retries: int = 4) -> None:
    last_err: Optional[Exception] = None
    for attempt in range(retries):
        try:
            comm = edge_tts.Communicate(
                text=cue.tts_text,
                voice=cue.voice,
                rate=cue.rate,
                pitch=cue.pitch,
            )
            await comm.save(str(mp3_path))
            if mp3_path.is_file() and mp3_path.stat().st_size > 256:
                return
            raise RuntimeError(f"Empty mp3 for {cue.id}")
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            await asyncio.sleep(0.8 * (attempt + 1))
    raise RuntimeError(f"Edge TTS failed on {cue.id}: {last_err}")


async def synthesize_cues(cache_dir: Path, ffmpeg_bin: str) -> List[Tuple[AnimeCue, np.ndarray, float]]:
    """合成并精修每句台词，返回 (cue, stereo_pcm, speech_core_duration_sec)。"""
    cache_dir.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(3)
    results: List[Optional[Tuple[AnimeCue, np.ndarray, float]]] = [None] * len(CUES)

    async def worker(idx: int, cue: AnimeCue) -> None:
        mp3_path = cache_dir / f"{idx:02d}_{cue.id}.mp3"
        meta_path = cache_dir / f"{idx:02d}_{cue.id}.meta.json"
        meta = {
            "text": cue.tts_text,
            "voice": cue.voice,
            "rate": cue.rate,
            "pitch": cue.pitch,
        }
        need = True
        if mp3_path.is_file() and mp3_path.stat().st_size > 256 and meta_path.is_file():
            try:
                if json.loads(meta_path.read_text(encoding="utf-8")) == meta:
                    need = False
            except Exception:
                need = True
        if need:
            async with sem:
                await _synth_one(cue, mp3_path)
            meta_path.write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")

        stereo_raw, _ = prepare_bgm.decode_audio(mp3_path, SR, ffmpeg_bin)
        raw_mono = np.mean(stereo_raw, axis=1)
        trimmed_mono = tts_narrate_mix.trim_tts_edges(raw_mono, SR)
        core_dur = len(trimmed_mono) / SR
        processed_stereo = process_character_voice(trimmed_mono, cue, SR)
        results[idx] = (cue, processed_stereo, core_dur)

    await asyncio.gather(*(worker(i, c) for i, c in enumerate(CUES)))
    return [r for r in results if r is not None]


def _find_ref_file(ref_dir: Path, speaker: str) -> Optional[Path]:
    for ext in (".wav", ".mp3", ".flac", ".m4a"):
        cand = ref_dir / f"{speaker}{ext}"
        if cand.is_file() and cand.stat().st_size > 1024:
            return cand
    return None


async def _generate_default_ref_voices(ref_dir: Path, ffmpeg_bin: str) -> Dict[str, Path]:
    """若参考音色目录尚无真人/声优干声，则用 Edge TTS 生成干净平直基线音色冷启动。"""
    ref_dir.mkdir(parents=True, exist_ok=True)
    specs = {
        "xuansha": {
            "voice": "zh-CN-YunyangNeural",
            "rate": "-6%",
            "pitch": "-16Hz",
            "text": "这片焦土之下，所有不甘与执念，终究都要化作尘埃。既然你执意找死，那便睁大眼睛看清楚。",
        },
        "moxuan": {
            "voice": "zh-CN-YunjianNeural",
            "rate": "+0%",
            "pitch": "+0Hz",
            "text": "哪怕黑夜再深、暴雨再狂，只要手中这口气息未绝，我也绝不会在任何人面前跪下半寸。",
        },
    }
    resolved: Dict[str, Path] = {}
    missing: List[str] = []
    for spk, cfg in specs.items():
        existing = _find_ref_file(ref_dir, spk)
        if existing is not None:
            resolved[spk] = existing
            continue
        missing.append(spk)
        tmp_mp3 = ref_dir / f"_{spk}_tmp.mp3"
        out_wav = ref_dir / f"{spk}.wav"
        comm = edge_tts.Communicate(
            text=cfg["text"],
            voice=cfg["voice"],
            rate=cfg["rate"],
            pitch=cfg["pitch"],
        )
        await comm.save(str(tmp_mp3))
        stereo, _ = prepare_bgm.decode_audio(tmp_mp3, SR, ffmpeg_bin)
        prepare_bgm.write_pcm16_wav(out_wav, stereo, SR)
        tmp_mp3.unlink(missing_ok=True)
        resolved[spk] = out_wav

    if missing:
        print(
            f"[guoman_audio] ℹ️ 已自动生成冷启动参考干声 ({', '.join(missing)}) -> {ref_dir}\n"
            "  提示：后续往该目录放入 5~12 秒的真人/声优干净干声 xuansha.wav / moxuan.wav，即可获得更惊艳的音色克隆！"
        )
    else:
        print(f"[guoman_audio] 使用现有参考干声目录: {ref_dir}")
    return resolved


def _file_sha16(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        while chunk := fh.read(65536):
            h.update(chunk)
    return h.hexdigest()[:16]


def synthesize_cues_remote(
    backend: str,
    cache_dir: Path,
    ref_dir: Path,
    ffmpeg_bin: str,
    api_url: str = "",
    api_key: str = "",
    emo_mode: str = "audio",
    emo_ref_dir: Optional[Path] = None,
    takes: int = 1,
    hf_space_url: str = indextts_client.DEFAULT_HF_SPACE_URL,
) -> List[Tuple[AnimeCue, np.ndarray, float]]:
    """通过云端 Colab IndexTTS2 API 或官方 HuggingFace Space 合成情感配音（支持 emo_audio 与多抽卡）。"""
    cache_dir.mkdir(parents=True, exist_ok=True)
    selected_dir = cache_dir / "selected"
    takes_dir = cache_dir / "takes"
    selected_dir.mkdir(parents=True, exist_ok=True)
    if takes > 1:
        takes_dir.mkdir(parents=True, exist_ok=True)

    if backend == "indextts":
        health = indextts_client.check_health(api_url, api_key=api_key, timeout=20)
        print(f"[guoman_audio] 云端 IndexTTS2 就绪: {health}")
    else:
        print(f"[guoman_audio] 使用官方免开机 HuggingFace Space: {hf_space_url}")

    refs = asyncio.run(_generate_default_ref_voices(ref_dir, ffmpeg_bin))
    ref_hashes = {spk: _file_sha16(path) for spk, path in refs.items()}
    results: List[Tuple[AnimeCue, np.ndarray, float]] = []

    for idx, cue in enumerate(CUES):
        spk_ref = refs[cue.speaker]
        wav_path = cache_dir / f"{idx:02d}_{cue.id}.wav"
        meta_path = cache_dir / f"{idx:02d}_{cue.id}.meta.json"
        selected_path = selected_dir / f"{idx:02d}_{cue.id}.wav"

        # 解析情感参考音频（仅 audio 模式生效，找不到则回退 text 模式）
        emo_ref_path: Optional[Path] = None
        if emo_mode == "audio" and emo_ref_dir is not None and cue.emo_ref:
            cand = _find_ref_file(emo_ref_dir, cue.emo_ref)
            if cand is not None:
                emo_ref_path = cand
            else:
                print(f"[guoman_audio] ⚠️ 未找到情感参考音 {cue.emo_ref}.wav，{cue.id} 自动回退到 text 模式")

        if backend == "hf_space":
            effective_mode = "audio" if (emo_mode == "audio" and emo_ref_path is not None) else "vector"
        elif emo_mode == "audio":
            effective_mode = "audio" if emo_ref_path is not None else "text"
        else:
            effective_mode = emo_mode

        effective_alpha = cue.emo_audio_alpha if effective_mode == "audio" else cue.emo_alpha
        emo_ref_hash = _file_sha16(emo_ref_path) if emo_ref_path is not None else None

        meta = {
            "backend": backend,
            "text": cue.tts_text,
            "speaker": cue.speaker,
            "ref_hash": ref_hashes[cue.speaker],
            "emo_mode": effective_mode,
            "emo_ref": cue.emo_ref if effective_mode == "audio" else None,
            "emo_ref_hash": emo_ref_hash,
            "emo_vector": cue.emo_vector if effective_mode == "vector" else None,
            "emo_text": cue.emo_text if effective_mode == "text" else None,
            "emo_alpha": effective_alpha,
        }

        if selected_path.is_file() and selected_path.stat().st_size > 512:
            print(f"[guoman_audio] 命中人工精选锁定版: {selected_path.name}")
            shutil.copy2(selected_path, wav_path)
            meta_path.write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")
        else:
            need = True
            if wav_path.is_file() and wav_path.stat().st_size > 512 and meta_path.is_file():
                try:
                    if json.loads(meta_path.read_text(encoding="utf-8")) == meta:
                        need = False
                except Exception:
                    need = True

            # 若开启多抽卡但 takes 中尚缺版本，则补全抽卡
            n_takes = max(1, int(takes))
            if not need and n_takes > 1:
                all_takes_exist = all(
                    (takes_dir / f"{idx:02d}_{cue.id}_t{t}.wav").is_file()
                    for t in range(n_takes)
                )
                if not all_takes_exist:
                    need = True

            if need:
                for t in range(n_takes):
                    target_out = wav_path if n_takes == 1 else (takes_dir / f"{idx:02d}_{cue.id}_t{t}.wav")
                    use_rnd = t > 0
                    take_tag = f" take {t + 1}/{n_takes} (random={use_rnd})" if n_takes > 1 else ""
                    print(
                        f"[guoman_audio] {backend} 合成 [{cue.speaker_name}] {cue.id}: {cue.tts_text} "
                        f"(mode={effective_mode}, alpha={effective_alpha:.2f}{take_tag})"
                    )
                    if backend == "hf_space":
                        indextts_client.synthesize_hf_space(
                            text=cue.tts_text,
                            spk_audio_path=spk_ref,
                            out_wav_path=target_out,
                            space_url=hf_space_url,
                            emo_vector=cue.emo_vector if effective_mode == "vector" else None,
                            emo_text=cue.emo_text if effective_mode == "text" else None,
                            emo_alpha=effective_alpha,
                            emo_audio_path=emo_ref_path if effective_mode == "audio" else None,
                            use_random=use_rnd,
                        )
                    else:
                        indextts_client.synthesize_indextts(
                            api_url=api_url,
                            text=cue.tts_text,
                            spk_audio_path=spk_ref,
                            out_wav_path=target_out,
                            api_key=api_key,
                            lang="ZH",
                            emo_audio_path=emo_ref_path if effective_mode == "audio" else None,
                            emo_vector=cue.emo_vector if effective_mode == "vector" else None,
                            emo_text=cue.emo_text if effective_mode == "text" else None,
                            use_emo_text=(effective_mode == "text"),
                            emo_alpha=effective_alpha,
                            use_random=use_rnd,
                        )
                if n_takes > 1:
                    shutil.copy2(takes_dir / f"{idx:02d}_{cue.id}_t0.wav", wav_path)
                meta_path.write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")
            else:
                print(f"[guoman_audio] 命中 {backend} 缓存: {cue.id} (mode={effective_mode})")

        stereo_raw, _ = prepare_bgm.decode_audio(wav_path, SR, ffmpeg_bin)
        raw_mono = np.mean(stereo_raw, axis=1)
        trimmed_mono = tts_narrate_mix.trim_tts_edges(raw_mono, SR)
        core_dur = len(trimmed_mono) / SR
        processed_stereo = process_character_voice(trimmed_mono, cue, SR, backend="indextts")
        results.append((cue, processed_stereo, core_dur))

    return results


# ==============================================================================
# 定制 4 段式国风热血燃曲 BGM（D 小调五声音阶）
# ==============================================================================

def _place_stereo(buf: np.ndarray, sig: np.ndarray, start_sec: float) -> None:
    i0 = int(round(start_sec * SR))
    if i0 >= len(buf) or i0 + len(sig) <= 0:
        return
    src_s = max(0, -i0)
    dst_s = max(0, i0)
    count = min(len(sig) - src_s, len(buf) - dst_s)
    if count > 0:
        buf[dst_s : dst_s + count] += sig[src_s : src_s + count]


def _taiko_hit(dur: float = 0.72, pitch_hz: float = 52.0, snap: float = 0.6, rng: Optional[np.random.Generator] = None) -> np.ndarray:
    if rng is None:
        rng = np.random.default_rng(101)
    n = int(round(dur * SR))
    t = np.linspace(0.0, dur, n, endpoint=False)
    f_sweep = pitch_hz + 86.0 * np.exp(-t * 28.0)
    body = np.sin(2.0 * math.pi * np.cumsum(f_sweep / SR)) * np.exp(-t * 5.2)
    skin = tts_narrate_mix._bandpass(rng.standard_normal(n), 180.0, 950.0, SR) * np.exp(-t * 17.0)
    click = tts_narrate_mix._bandpass(rng.standard_normal(n), 1100.0, 2800.0, SR) * np.exp(-t * 45.0)
    mono = 0.88 * body + 0.55 * snap * skin + 0.25 * snap * click
    atk = min(n, int(0.004 * SR))
    mono[:atk] *= prepare_bgm.cosine_fade_in(atk)
    tail = min(n // 5, int(0.04 * SR))
    mono[-tail:] *= prepare_bgm.cosine_fade_out(tail)
    return tts_narrate_mix._to_stereo_pan(mono, 0.0)


def _snare_bangzi(dur: float = 0.22, accent: float = 1.0, rng: Optional[np.random.Generator] = None) -> np.ndarray:
    if rng is None:
        rng = np.random.default_rng(202)
    n = int(round(dur * SR))
    t = np.linspace(0.0, dur, n, endpoint=False)
    wood = (
        0.55 * np.sin(2.0 * math.pi * 890.0 * t) * np.exp(-t * 26.0)
        + 0.35 * np.sin(2.0 * math.pi * 1440.0 * t) * np.exp(-t * 32.0)
    )
    crisp = tts_narrate_mix._bandpass(rng.standard_normal(n), 1300.0, 4400.0, SR) * np.exp(-t * 24.0)
    mono = (0.62 * wood + 0.68 * crisp) * accent
    atk = min(n, int(0.003 * SR))
    mono[:atk] *= prepare_bgm.cosine_fade_in(atk)
    return tts_narrate_mix._to_stereo_pan(mono, 0.0)


def _guzheng_pluck(freq: float, dur: float = 1.35, pan: float = 0.0, bright: float = 1.0, rng: Optional[np.random.Generator] = None) -> np.ndarray:
    if rng is None:
        rng = np.random.default_rng(303)
    n = int(round(dur * SR))
    t = np.linspace(0.0, dur, n, endpoint=False)
    # 微微弯音颤吟体现国风拨弦味
    vib = 1.0 + 0.0035 * np.sin(2.0 * math.pi * 5.4 * t) * np.clip((t - 0.08) * 3.0, 0.0, 1.0)
    phase = 2.0 * math.pi * np.cumsum((freq * vib) / SR)
    mono = (
        0.72 * np.sin(phase) * np.exp(-t * 2.6)
        + 0.44 * np.sin(2.0 * phase) * np.exp(-t * 4.2)
        + 0.26 * np.sin(3.0 * phase) * np.exp(-t * 6.5) * bright
        + 0.14 * np.sin(4.0 * phase) * np.exp(-t * 9.5) * bright
        + 0.08 * np.sin(5.0 * phase) * np.exp(-t * 14.0) * bright
    )
    pluck_noise = tts_narrate_mix._bandpass(rng.standard_normal(n), 1400.0, 4200.0, SR) * np.exp(-t * 58.0) * 0.26
    mono += pluck_noise
    atk = min(n, int(0.005 * SR))
    mono[:atk] *= prepare_bgm.cosine_fade_in(atk)
    tail = min(n // 5, int(0.05 * SR))
    mono[-tail:] *= prepare_bgm.cosine_fade_out(tail)
    return tts_narrate_mix._to_stereo_pan(mono, pan)


def _power_chord(root_hz: float, dur: float, drive: float = 2.6) -> np.ndarray:
    n = int(round(dur * SR))
    t = np.linspace(0.0, dur, n, endpoint=False)
    freqs = [root_hz, root_hz * 1.4983, root_hz * 2.0, root_hz * 1.003, root_hz * 2.004]
    raw_l = np.zeros(n, dtype=np.float64)
    raw_r = np.zeros(n, dtype=np.float64)
    for idx, f in enumerate(freqs):
        # 准锯齿波（1..5 次奇偶谐波叠加，干净不锯齿混叠）
        sig = np.zeros(n, dtype=np.float64)
        for h in range(1, 6):
            if f * h < 4500.0:
                sig += (1.0 / h) * np.sin(2.0 * math.pi * f * h * t + idx * 0.4)
        if idx % 2 == 0:
            raw_l += sig
        else:
            raw_r += sig
    sat_l = np.tanh(raw_l * drive * 0.42)
    sat_r = np.tanh(raw_r * drive * 0.42)
    sat_l = tts_narrate_mix._bandpass(sat_l, 110.0, 2900.0, SR, order=2)
    sat_r = tts_narrate_mix._bandpass(sat_r, 110.0, 2900.0, SR, order=2)
    env = np.ones(n, dtype=np.float64)
    atk = min(n // 4, int(0.025 * SR))
    rel = min(n // 3, int(0.18 * SR))
    env[:atk] = prepare_bgm.cosine_fade_in(atk)
    env[-rel:] = prepare_bgm.cosine_fade_out(rel)
    return np.column_stack([sat_l * env * 0.55, sat_r * env * 0.55])


def synthesize_donghua_bgm(
    total_dur: float,
    events: Dict[str, float],
    seed: int = 99051,
) -> np.ndarray:
    """合成 4 段式国风热血燃曲 BGM。"""
    rng = np.random.default_rng(seed)
    n = int(round(total_dur * SR))
    bgm = np.zeros((n, 2), dtype=np.float64)
    t_all = np.linspace(0.0, total_dur, n, endpoint=False)

    shot2 = events["shot2Sec"]
    shot3 = events["shot3Sec"]
    awake = events["awakeSec"]
    slash = events["slashSec"]
    title = events["titleSlamSec"]

    # 1) 暴雨夜景氛围底噪（Phase 1-3 存在，Shot 6 雨歇消退）
    rain_l = tts_narrate_mix._bandpass(rng.standard_normal(n), 320.0, 3200.0, SR, order=2)
    rain_r = tts_narrate_mix._bandpass(rng.standard_normal(n), 340.0, 3400.0, SR, order=2)
    rain_env = np.where(t_all < slash, 0.055, np.where(t_all < title, 0.032, 0.015 * np.exp(-1.5 * (t_all - title))))
    bgm[:, 0] += rain_l * rain_env
    bgm[:, 1] += rain_r * rain_env

    # 2) Sub-Bass D1/D2 铺底脉动
    sub_freq = np.where(
        t_all < slash,
        73.42,  # D2
        np.where(t_all < slash + 1.2, 73.42, np.where(t_all < slash + 2.4, 87.31, 98.00)),
    )
    sub_wave = np.sin(2.0 * math.pi * np.cumsum(sub_freq / SR))
    sub_env = np.where(t_all < shot3, 0.14, np.where(t_all < slash, 0.22, np.where(t_all < title, 0.34, 0.18 * np.exp(-0.7 * (t_all - title)))))
    bgm[:, 0] += sub_wave * sub_env
    bgm[:, 1] += sub_wave * sub_env

    # 3) Phase 1 (0 -> shot3): 沉重慢拍大鼓 + 冷冽低音古筝拨弦
    beat_p1 = 1.05
    t = 0.30
    while t < shot3 - 0.15:
        _place_stereo(bgm, _taiko_hit(0.75, 48.0, 0.55, rng) * 0.56, t)
        t += beat_p1

    p1_notes = [(0.55, 146.83, -0.35), (1.85, 174.61, 0.32), (3.15, 130.81, -0.28), (4.65, 146.83, 0.35), (6.05, 196.00, -0.25)]
    for nt, nf, pan in p1_notes:
        if nt < shot3 - 0.3:
            _place_stereo(bgm, _guzheng_pluck(nf, 1.5, pan=pan, bright=0.85, rng=rng) * 0.34, nt)

    # 4) Phase 2 (shot3 -> slash - 0.08): 136 BPM 急促战鼓滚奏 + 五声旋律渐强爬升
    step_16 = 60.0 / 136.0 / 4.0  # ~0.1103s
    t = shot3 + 0.05
    step_idx = 0
    scale_p2 = [293.66, 349.23, 392.00, 440.00, 523.25, 440.00, 392.00, 349.23]
    while t < slash - 0.10:
        prog = np.clip((t - shot3) / max(0.5, slash - shot3), 0.0, 1.0)
        if step_idx % 4 == 0:
            _place_stereo(bgm, _taiko_hit(0.55, 52.0, 0.72, rng) * (0.45 + 0.35 * prog), t)
        if step_idx % 2 == 0 or prog > 0.55:
            _place_stereo(bgm, _snare_bangzi(0.18, accent=0.28 + 0.45 * prog, rng=rng), t)
        if step_idx % 2 == 0:
            note_hz = scale_p2[(step_idx // 2) % len(scale_p2)]
            pan = -0.38 if (step_idx // 2) % 2 == 0 else 0.38
            _place_stereo(bgm, _guzheng_pluck(note_hz, 0.75, pan=pan, bright=1.05, rng=rng) * (0.22 + 0.20 * prog), t)
        t += step_16
        step_idx += 1

    # 在觉醒段到斩击前铺一层递升弦乐张力 Pad
    pad_dur = max(0.5, slash - 0.08 - awake)
    pn = int(round(pad_dur * SR))
    pt = np.linspace(0.0, 1.0, pn, endpoint=False)
    pad_l = np.sin(2.0 * math.pi * 220.0 * pt * pad_dur) + 0.65 * np.sin(2.0 * math.pi * 293.66 * pt * pad_dur)
    pad_r = np.sin(2.0 * math.pi * 221.2 * pt * pad_dur) + 0.65 * np.sin(2.0 * math.pi * 349.23 * pt * pad_dur)
    pad_env = (pt ** 1.4) * 0.16
    _place_stereo(bgm, np.column_stack([pad_l * pad_env, pad_r * pad_env]), awake)

    # 5) Phase 3 (slash -> title): 燃爆 Drop！重鼓四拍轰鸣 + 失真力量和弦 + 疾风五声主旋律
    drop_dur = title - slash
    chords = [(0.0, 73.42, 0.95), (0.92, 87.31, 0.92), (1.84, 98.00, 0.92), (2.76, 110.00, 1.05)]
    for offset, root, dur_c in chords:
        if slash + offset < title - 0.1:
            actual_d = min(dur_c, title - (slash + offset))
            if actual_d > 0.15:
                _place_stereo(bgm, _power_chord(root, actual_d, drive=2.8) * 0.42, slash + offset)

    # 强拍战鼓与疾风十六分音符古筝/琵琶连奏
    step_drop = 60.0 / 142.0 / 4.0
    t = slash
    idx = 0
    lead_notes = [587.33, 523.25, 440.00, 523.25, 587.33, 698.46, 587.33, 440.00, 392.00, 440.00, 523.25, 587.33]
    while t < title - 0.08:
        if idx % 4 == 0:
            _place_stereo(bgm, _taiko_hit(0.68, 54.0, 0.95, rng) * 0.78, t)
        if idx % 4 == 2:
            _place_stereo(bgm, _snare_bangzi(0.22, accent=0.68, rng=rng), t)
        if idx % 2 == 0:
            nz = lead_notes[(idx // 2) % len(lead_notes)]
            pan = -0.45 if (idx // 2) % 2 == 0 else 0.45
            _place_stereo(bgm, _guzheng_pluck(nz, 0.65, pan=pan, bright=1.25, rng=rng) * 0.34, t)
        t += step_drop
        idx += 1

    # 6) Phase 4 (title -> end): 战后余韵 D5 古筝余音 + 柔和长吟
    _place_stereo(bgm, _guzheng_pluck(293.66, 2.8, pan=-0.25, bright=0.85, rng=rng) * 0.32, title + 0.35)
    _place_stereo(bgm, _guzheng_pluck(440.00, 2.6, pan=0.25, bright=0.80, rng=rng) * 0.28, title + 0.95)
    _place_stereo(bgm, _guzheng_pluck(587.33, 2.4, pan=0.0, bright=0.75, rng=rng) * 0.25, title + 1.65)

    # 80ms 真空抽空（斩击前 85ms 骤然抽空静音制造震撼反差！）
    vac_s = max(0, int(round((slash - 0.085) * SR)))
    vac_e = max(vac_s + 1, int(round((slash - 0.004) * SR)))
    if vac_e < n:
        fade_dn = min(vac_e - vac_s, int(0.015 * SR))
        bgm[vac_s : vac_s + fade_dn] *= (1.0 - 0.96 * np.linspace(0.0, 1.0, fade_dn))[:, None]
        bgm[vac_s + fade_dn : vac_e] *= 0.04

    # 结尾全局平滑淡出
    fo_n = min(n // 4, int(round(1.6 * SR)))
    bgm[-fo_n:] *= prepare_bgm.cosine_fade_out(fo_n)[:, None]
    pk = float(np.max(np.abs(bgm)))
    if pk > 0.92:
        bgm *= 0.92 / pk
    return bgm


# ==============================================================================
# 帧级战斗 SFX 合成（遵循 sfx-sync 对齐规则）
# ==============================================================================

def synth_anime_sfx(kind: str, duration: float, intensity: float, rng: np.random.Generator) -> Tuple[np.ndarray, float]:
    dur = max(0.2, float(duration))
    n = int(round(dur * SR))
    t = np.linspace(0.0, dur, n, endpoint=False)
    gain = max(0.05, min(1.3, float(intensity)))
    stereo_wide: Optional[np.ndarray] = None

    if kind == "thunder_crack":
        # 高空脆雷劈裂 + 远山沉闷雷鸣回荡
        crack = tts_narrate_mix._bandpass(rng.standard_normal(n), 900.0, 4200.0, SR) * np.exp(-t * 14.0)
        rumble_l = tts_narrate_mix._lowpass(rng.standard_normal(n), 280.0, SR) * (0.4 + 0.6 * np.sin(2.0 * math.pi * 1.8 * t + 0.4)) * np.exp(-t * 1.4)
        rumble_r = tts_narrate_mix._lowpass(rng.standard_normal(n), 290.0, SR) * (0.4 + 0.6 * np.sin(2.0 * math.pi * 2.1 * t + 1.1)) * np.exp(-t * 1.5)
        l_ch = 0.85 * crack + 0.72 * rumble_l
        r_ch = 0.80 * crack + 0.72 * rumble_r
        stereo_wide = np.column_stack([l_ch, r_ch])
        mono = 0.5 * (l_ch + r_ch)
        anchor = 0.015

    elif kind == "boss_pressure_boom":
        f_drop = 32.0 + 78.0 * np.exp(-t * 12.0)
        sub = np.sin(2.0 * math.pi * np.cumsum(f_drop / SR)) * np.exp(-t * 2.2)
        dark_whoosh = tts_narrate_mix._bandpass(rng.standard_normal(n), 140.0, 900.0, SR) * np.exp(-t * 4.5)
        snap = tts_narrate_mix._bandpass(rng.standard_normal(n), 600.0, 2100.0, SR) * np.exp(-t * 18.0)
        mono = 0.92 * sub + 0.55 * dark_whoosh + 0.45 * snap
        anchor = 0.01

    elif kind == "blade_scrape_clang":
        # 断剑石面拖刮摩擦 + 金属清越长鸣
        scrape = tts_narrate_mix._bandpass(rng.standard_normal(n), 1600.0, 4600.0, SR) * np.exp(-t * 7.5)
        ring = (
            0.65 * np.sin(2.0 * math.pi * 1180.0 * t) * np.exp(-t * 3.8)
            + 0.42 * np.sin(2.0 * math.pi * 2140.0 * t) * np.exp(-t * 5.2)
            + 0.25 * np.sin(2.0 * math.pi * 3420.0 * t) * np.exp(-t * 7.0)
        )
        mono = 0.65 * scrape + 0.78 * ring
        anchor = 0.012

    elif kind == "fire_ignite_whoosh":
        # 龙焰轰然爆燃：低沉轰鸣 + 高温火焰气流翻滚
        boom = np.sin(2.0 * math.pi * np.cumsum((42.0 + 68.0 * np.exp(-t * 14.0)) / SR)) * np.exp(-t * 3.5)
        flame_l = tts_narrate_mix._bandpass(rng.standard_normal(n), 280.0, 2600.0, SR) * np.exp(-t * 2.4)
        flame_r = tts_narrate_mix._bandpass(rng.standard_normal(n), 310.0, 2800.0, SR) * np.exp(-t * 2.4)
        crackle = tts_narrate_mix._bandpass(rng.standard_normal(n), 2400.0, 4800.0, SR) * np.exp(-t * 9.0) * 0.45
        stereo_wide = np.column_stack([0.8 * boom + 0.72 * flame_l + crackle, 0.8 * boom + 0.72 * flame_r + crackle])
        mono = 0.5 * (stereo_wide[:, 0] + stereo_wide[:, 1])
        anchor = 0.02

    elif kind == "riser_tension":
        # 蓄力能量爬升：结尾就是耳闻终点，对齐 slashSec - 0.08s
        rt = np.linspace(0.0, 1.0, n, endpoint=False)
        noise = tts_narrate_mix._bandpass(rng.standard_normal(n), 350.0, 3200.0, SR)
        sweep = np.sin(2.0 * math.pi * np.cumsum((85.0 + 620.0 * (rt ** 2.3)) / SR))
        env = rt ** 1.9
        mono = (0.62 * noise + 0.48 * sweep) * env
        tail = min(n // 8, int(0.025 * SR))
        mono[-tail:] *= prepare_bgm.cosine_fade_out(tail)
        anchor = dur

    elif kind == "sword_slash_impact":
        # 破妄一斩：尖啸刀锋划破 + 超重冲击波 + 碎石崩裂 + 雷霆残响
        blade_shriek = np.sin(2.0 * math.pi * np.cumsum((2400.0 * np.exp(-t * 11.0) + 420.0) / SR)) * np.exp(-t * 12.0)
        sub_shock = np.sin(2.0 * math.pi * np.cumsum((34.0 + 115.0 * np.exp(-t * 18.0)) / SR)) * np.exp(-t * 2.1)
        mid_crack = tts_narrate_mix._bandpass(rng.standard_normal(n), 750.0, 3800.0, SR) * np.exp(-t * 11.0)
        debris_l = tts_narrate_mix._bandpass(rng.standard_normal(n), 220.0, 1800.0, SR) * np.exp(-t * 2.4)
        debris_r = tts_narrate_mix._bandpass(rng.standard_normal(n), 240.0, 1900.0, SR) * np.exp(-t * 2.5)
        l_ch = 0.95 * sub_shock + 0.78 * mid_crack + 0.55 * blade_shriek + 0.58 * debris_l
        r_ch = 0.95 * sub_shock + 0.76 * mid_crack + 0.55 * blade_shriek + 0.58 * debris_r
        stereo_wide = np.column_stack([l_ch, r_ch])
        mono = 0.5 * (l_ch + r_ch)
        anchor = 0.008

    elif kind == "title_gong_slam":
        # 终幕片名砸落：深沉战鼓重击 + 青铜古钟庄严长震
        sub = np.sin(2.0 * math.pi * np.cumsum((38.0 + 82.0 * np.exp(-t * 16.0)) / SR)) * np.exp(-t * 3.0)
        snap = tts_narrate_mix._bandpass(rng.standard_normal(n), 700.0, 2900.0, SR) * np.exp(-t * 24.0)
        modes = [(146.83, 1.0, 0.95), (293.66, 0.65, 1.25), (442.0, 0.48, 1.7), (698.0, 0.30, 2.3), (915.0, 0.22, 3.1)]
        gong = np.zeros(n, dtype=np.float64)
        for f0, amp, dec in modes:
            beat = 1.0 + 0.07 * np.sin(2.0 * math.pi * 2.4 * t)
            gong += amp * np.sin(2.0 * math.pi * f0 * t) * beat * np.exp(-t * dec)
        mono = 0.72 * sub + 0.45 * snap + 0.78 * gong
        anchor = 0.008

    else:
        return tts_narrate_mix.synth_sfx(kind, dur, gain, 0.0, rng, SR)

    atk = min(n, int(0.005 * SR))
    tail_fade = min(n // 5, int(0.03 * SR))
    if stereo_wide is not None:
        stereo_wide[:atk] *= prepare_bgm.cosine_fade_in(atk)[:, None]
        stereo_wide[-tail_fade:] *= prepare_bgm.cosine_fade_out(tail_fade)[:, None]
        pk = float(np.max(np.abs(stereo_wide)))
        if pk > 1e-6:
            stereo_wide = stereo_wide / pk
        return stereo_wide * 0.46 * gain, anchor

    mono[:atk] *= prepare_bgm.cosine_fade_in(atk)
    mono[-tail_fade:] *= prepare_bgm.cosine_fade_out(tail_fade)
    pk = float(np.max(np.abs(mono)))
    if pk > 1e-6:
        mono = mono / pk
    return tts_narrate_mix._to_stereo_pan(mono * 0.46 * gain, 0.0), anchor


def write_timeline_ts(
    out_ts: Path,
    total_dur: float,
    total_frames: int,
    shots: List[Dict[str, Any]],
    cues_meta: List[Dict[str, Any]],
    events: Dict[str, float],
) -> None:
    lines = [
        "// Auto-generated by scripts/build_guoman_demo_audio.py — DO NOT EDIT BY HAND.",
        "",
        "export type GuomanShotId = 'shot1' | 'shot2' | 'shot3' | 'shot4' | 'shot5' | 'shot6';",
        "export type GuomanSpeaker = 'xuansha' | 'moxuan';",
        "",
        "export interface GuomanShot {",
        "  id: GuomanShotId;",
        "  label: string;",
        "  startSec: number;",
        "  endSec: number;",
        "  image: string;",
        "}",
        "",
        "export interface GuomanCue {",
        "  id: string;",
        "  shotId: GuomanShotId;",
        "  speaker: GuomanSpeaker;",
        "  speakerName: string;",
        "  zh: string;",
        "  highlight: string;",
        "  mood: string;",
        "  startSec: number;",
        "  endSec: number;",
        "}",
        "",
        f"export const GUOMAN_FPS = {FPS};",
        f"export const GUOMAN_WIDTH = {WIDTH};",
        f"export const GUOMAN_HEIGHT = {HEIGHT};",
        f"export const GUOMAN_DURATION_SEC = {total_dur:.3f};",
        f"export const GUOMAN_TOTAL_FRAMES = {total_frames};",
        "",
        f"export const GUOMAN_EVENTS = {json.dumps(events, ensure_ascii=False, indent=2)} as const;",
        "",
        f"export const GUOMAN_SHOTS: GuomanShot[] = {json.dumps(shots, ensure_ascii=False, indent=2)};",
        "",
        f"export const GUOMAN_CUES: GuomanCue[] = {json.dumps(cues_meta, ensure_ascii=False, indent=2)};",
        "",
    ]
    out_ts.parent.mkdir(parents=True, exist_ok=True)
    out_ts.write_text("\n".join(lines), encoding="utf-8")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="《破妄》热血国漫三轨音频与时间轴构建工具（支持 Edge TTS 与云端 IndexTTS2 情感配音）"
    )
    parser.add_argument(
        "--backend",
        choices=["edge", "indextts", "hf_space"],
        default="edge",
        help="配音后端：edge（本地零依赖）、indextts（连接 Colab 云端服务）或 hf_space（免开机官方 A10G Space）",
    )
    parser.add_argument(
        "--hf-space-url",
        default=indextts_client.DEFAULT_HF_SPACE_URL,
        help="官方或自托管 IndexTTS-2-Demo HuggingFace Space 地址",
    )
    parser.add_argument(
        "--api-url",
        default=os.environ.get("INDEXTTS_API_URL", ""),
        help="IndexTTS2 服务地址（例如 https://xxxx.trycloudflare.com），也可设环境变量 INDEXTTS_API_URL",
    )
    parser.add_argument(
        "--api-key",
        default=os.environ.get("INDEXTTS_API_KEY", ""),
        help="IndexTTS2 会话鉴权密钥，也可设环境变量 INDEXTTS_API_KEY",
    )
    parser.add_argument(
        "--emo-mode",
        choices=["audio", "text", "vector"],
        default="audio",
        help="IndexTTS2 情绪控制模式：audio（同声优真实情感参考音频，默认）、text（QwenEmotion）或 vector（8维向量）",
    )
    parser.add_argument(
        "--ref-dir",
        type=Path,
        default=ROOT / "public" / "guoman_demo" / "voice_refs",
        help="角色参考音色目录（可放入 xuansha.wav 和 moxuan.wav）",
    )
    parser.add_argument(
        "--emo-ref-dir",
        type=Path,
        default=ROOT / "public" / "guoman_demo" / "emo_refs",
        help="情感参考音频目录（--emo-mode audio 时读取对应情感 WAV）",
    )
    parser.add_argument(
        "--takes",
        type=int,
        default=1,
        help="每句远端合成抽卡次数（>1 时第 2 版起启用 use_random=True，便于人工试听精选）",
    )
    parser.add_argument(
        "--cache-dir",
        type=Path,
        default=None,
        help="自定义单句合成缓存目录（默认随 backend 自动隔离）",
    )
    parser.add_argument(
        "--out-wav",
        type=Path,
        default=ROOT / "public" / "guoman_demo" / "guoman_demo_audio.wav",
        help="输出混音 WAV 文件路径",
    )
    parser.add_argument(
        "--out-ts",
        type=Path,
        default=ROOT / "src" / "guoman_demo" / "timeline.ts",
        help="输出 Remotion 锁定时间轴 TS 文件路径",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    ffmpeg_bin = prepare_bgm.find_ffmpeg(None)
    if not ffmpeg_bin:
        raise RuntimeError("未在 PATH 或 Remotion node_modules 中找到 ffmpeg！")
    print(f"[guoman_audio] Using ffmpeg: {ffmpeg_bin} | backend={args.backend}")

    if args.backend == "indextts":
        if not args.api_url.strip():
            raise ValueError(
                "使用 --backend indextts 时必须提供 --api-url（或设置环境变量 INDEXTTS_API_URL）。"
            )
        cache_dir = args.cache_dir or (ROOT / "out" / "guoman_demo_indextts_cache")
        synth_items = synthesize_cues_remote(
            backend="indextts",
            cache_dir=cache_dir,
            ref_dir=args.ref_dir,
            ffmpeg_bin=ffmpeg_bin,
            api_url=args.api_url.strip(),
            api_key=args.api_key.strip(),
            emo_mode=args.emo_mode,
            emo_ref_dir=args.emo_ref_dir,
            takes=args.takes,
        )
    elif args.backend == "hf_space":
        cache_dir = args.cache_dir or (ROOT / "out" / "guoman_demo_hf_space_cache")
        synth_items = synthesize_cues_remote(
            backend="hf_space",
            cache_dir=cache_dir,
            ref_dir=args.ref_dir,
            ffmpeg_bin=ffmpeg_bin,
            emo_mode=args.emo_mode,
            emo_ref_dir=args.emo_ref_dir,
            takes=args.takes,
            hf_space_url=args.hf_space_url.strip(),
        )
    else:
        cache_dir = args.cache_dir or (ROOT / "out" / "guoman_demo_tts_cache")
        synth_items = asyncio.run(synthesize_cues(cache_dir, ffmpeg_bin))

    # 基于真实语音长度反推绝对锁帧时间轴
    cursor = 0.0
    placed_cues: List[Tuple[AnimeCue, np.ndarray, float, float]] = []
    cues_meta: List[Dict[str, Any]] = []
    speech_spans: List[Tuple[float, float]] = []

    shot_bounds: Dict[str, Tuple[float, float]] = {}

    # Shot 1 (c01)
    c01, p01, d01 = synth_items[0]
    s1_start = 0.0
    c01_s = s1_start + c01.pre_gap_sec
    c01_e = c01_s + d01
    shot2_sec = round(c01_e + c01.post_hold_sec, 3)
    shot_bounds["shot1"] = (s1_start, shot2_sec)
    placed_cues.append((c01, p01, c01_s, c01_e))
    speech_spans.append((c01_s, c01_e))

    # Shot 2 (c02)
    c02, p02, d02 = synth_items[1]
    c02_s = shot2_sec + c02.pre_gap_sec
    c02_e = c02_s + d02
    shot3_sec = round(c02_e + c02.post_hold_sec, 3)
    shot_bounds["shot2"] = (shot2_sec, shot3_sec)
    placed_cues.append((c02, p02, c02_s, c02_e))
    speech_spans.append((c02_s, c02_e))

    # Shot 3 (c03 + c04)
    c03, p03, d03 = synth_items[2]
    c04, p04, d04 = synth_items[3]
    c03_s = shot3_sec + c03.pre_gap_sec
    c03_e = c03_s + d03
    c04_s = c03_e + c03.post_hold_sec + c04.pre_gap_sec
    c04_e = c04_s + d04
    awake_sec = round(c04_e + c04.post_hold_sec, 3)
    shot_bounds["shot3"] = (shot3_sec, awake_sec)
    placed_cues.append((c03, p03, c03_s, c03_e))
    placed_cues.append((c04, p04, c04_s, c04_e))
    speech_spans.append((c03_s, c03_e))
    speech_spans.append((c04_s, c04_e))

    # Shot 4 (c05)
    c05, p05, d05 = synth_items[4]
    c05_s = awake_sec + c05.pre_gap_sec
    c05_e = c05_s + d05
    slash_sec = round(c05_e + c05.post_hold_sec, 3)
    shot_bounds["shot4"] = (awake_sec, slash_sec)
    placed_cues.append((c05, p05, c05_s, c05_e))
    speech_spans.append((c05_s, c05_e))

    # Shot 5 (c06)
    c06, p06, d06 = synth_items[5]
    c06_s = slash_sec + c06.pre_gap_sec
    c06_e = c06_s + d06
    title_slam_sec = round(c06_e + c06.post_hold_sec, 3)
    shot_bounds["shot5"] = (slash_sec, title_slam_sec)
    placed_cues.append((c06, p06, c06_s, c06_e))
    speech_spans.append((c06_s, c06_e))

    # Shot 6 (片名落版留白 4.2s)
    total_dur = round(title_slam_sec + 4.20, 3)
    total_frames = int(math.ceil(total_dur * FPS))
    total_dur = round(total_frames / FPS, 3)
    shot_bounds["shot6"] = (title_slam_sec, total_dur)

    events = {
        "shot2Sec": shot2_sec,
        "shot3Sec": shot3_sec,
        "awakeSec": awake_sec,
        "slashSec": slash_sec,
        "titleSlamSec": title_slam_sec,
    }

    shots_meta = [
        {"id": "shot1", "label": "绝境暴雨", "startSec": shot_bounds["shot1"][0], "endSec": shot_bounds["shot1"][1], "image": "guoman_demo/shot1_ruins_wide.png"},
        {"id": "shot2", "label": "妖将威压", "startSec": shot_bounds["shot2"][0], "endSec": shot_bounds["shot2"][1], "image": "guoman_demo/shot2_boss_loom.png"},
        {"id": "shot3", "label": "残剑不屈", "startSec": shot_bounds["shot3"][0], "endSec": shot_bounds["shot3"][1], "image": "guoman_demo/shot3_hero_defiant.png"},
        {"id": "shot4", "label": "炎瞳觉醒", "startSec": shot_bounds["shot4"][0], "endSec": shot_bounds["shot4"][1], "image": "guoman_demo/shot4_awakening_eye.png"},
        {"id": "shot5", "label": "破妄一剑", "startSec": shot_bounds["shot5"][0], "endSec": shot_bounds["shot5"][1], "image": "guoman_demo/shot5_slash_climax.png"},
        {"id": "shot6", "label": "终幕破妄", "startSec": shot_bounds["shot6"][0], "endSec": shot_bounds["shot6"][1], "image": "guoman_demo/shot6_title_bg.png"},
    ]

    for cue, _, cs, ce in placed_cues:
        cues_meta.append({
            "id": cue.id,
            "shotId": cue.shot_id,
            "speaker": cue.speaker,
            "speakerName": cue.speaker_name,
            "zh": cue.zh,
            "highlight": cue.highlight,
            "mood": cue.mood,
            "startSec": round(cs, 3),
            "endSec": round(ce, 3),
        })

    n_samples = int(round(total_dur * SR))
    voice_track = np.zeros((n_samples, 2), dtype=np.float64)
    for _, pcm, cs, _ in placed_cues:
        _place_stereo(voice_track, pcm, cs)

    # 定制国风热血燃曲 BGM + 平滑侧链闪避（高潮段推满）
    bgm_raw = synthesize_donghua_bgm(total_dur, events, seed=99051)
    duck_env = tts_narrate_mix.build_ducking_envelope(
        n_samples=n_samples,
        sr=SR,
        speech_spans=speech_spans,
        speech_gain=0.20,
        idle_gain=0.68,
        opening_boost_sec=2.0,
        attack_sec=0.20,
        release_sec=0.40,
    )
    # Shot 5 呐喊结束后推满高潮张力到 0.92
    climax_swell_s = int(round((c06_e + 0.15) * SR))
    climax_swell_e = int(round(title_slam_sec * SR))
    if climax_swell_e > climax_swell_s:
        ramp = np.linspace(0.68, 0.92, min(int(0.4 * SR), climax_swell_e - climax_swell_s))
        duck_env[climax_swell_s : climax_swell_s + len(ramp)] = np.maximum(
            duck_env[climax_swell_s : climax_swell_s + len(ramp)], ramp
        )
        duck_env[climax_swell_s + len(ramp) : climax_swell_e] = np.maximum(
            duck_env[climax_swell_s + len(ramp) : climax_swell_e], 0.92
        )
    bgm_track = bgm_raw * duck_env[:, None]

    # 帧级战斗 SFX 精准放置
    sfx_track = np.zeros((n_samples, 2), dtype=np.float64)
    rng = np.random.default_rng(77024)
    sfx_cues = [
        ("thunder_crack", 0.18, 1.9, 0.80),
        ("whip_whoosh", shot2_sec - 0.14, 0.36, 0.72),
        ("boss_pressure_boom", shot2_sec, 1.3, 0.88),
        ("whip_whoosh", shot3_sec - 0.14, 0.36, 0.74),
        ("blade_scrape_clang", shot3_sec + 0.25, 1.4, 0.82),
        ("whip_whoosh", awake_sec - 0.14, 0.36, 0.82),
        ("fire_ignite_whoosh", awake_sec, 1.4, 0.95),
        ("riser_tension", slash_sec - 0.08, max(0.9, (slash_sec - 0.08) - (awake_sec + 1.05)), 0.85),
        ("sword_slash_impact", slash_sec, 2.3, 1.15),
        ("title_gong_slam", title_slam_sec, 3.6, 0.98),
    ]
    for kind, target_sec, dur, inten in sfx_cues:
        pcm, anchor = synth_anime_sfx(kind, dur, inten, rng)
        _place_stereo(sfx_track, pcm, target_sec - anchor)

    # 三轨混音与响度提升 + 柔和 tanh 母带限幅（保证峰值 <= 0.94，零削波零 NaN）
    mix = voice_track * 1.15 + bgm_track * 0.60 + sfx_track * 1.05
    if np.isnan(mix).any():
        raise RuntimeError("Detected NaN in mixed audio!")

    # 软饱和提升整体饱满度，并将峰值精准控制到 0.91 (-0.82 dBFS)
    mix = np.tanh(mix * 1.18)
    pk = float(np.max(np.abs(mix)))
    if pk > 1e-4:
        mix = mix * (0.91 / pk)
    # 末尾 40ms 强制平滑归零避免爆音
    tail_n = min(n_samples, int(0.04 * SR))
    mix[-tail_n:] *= prepare_bgm.cosine_fade_out(tail_n)[:, None]

    out_wav = args.out_wav
    out_ts = args.out_ts
    prepare_bgm.write_pcm16_wav(out_wav, mix, SR)
    write_timeline_ts(out_ts, total_dur, total_frames, shots_meta, cues_meta, events)

    # 遥测报告
    def _rms_db(arr: np.ndarray) -> float:
        r = float(np.sqrt(np.mean(arr ** 2)))
        return 20.0 * math.log10(max(r, 1e-12))

    final_pk = float(np.max(np.abs(mix)))
    print(f"[guoman_audio] Total duration: {total_dur:.3f}s ({total_frames} frames @ {FPS}fps)")
    print(f"[guoman_audio] Events: {events}")
    print(
        f"[guoman_audio] Track RMS: voice={_rms_db(voice_track):.2f} dBFS | "
        f"bgm={_rms_db(bgm_track):.2f} dBFS | sfx={_rms_db(sfx_track):.2f} dBFS | "
        f"mix_rms={_rms_db(mix):.2f} dBFS | mix_peak={final_pk:.4f} ({20*math.log10(max(final_pk,1e-12)):.2f} dBFS)"
    )
    print(f"[guoman_audio] Wrote WAV -> {out_wav}")
    print(f"[guoman_audio] Wrote TS  -> {out_ts}")


if __name__ == "__main__":
    main()
