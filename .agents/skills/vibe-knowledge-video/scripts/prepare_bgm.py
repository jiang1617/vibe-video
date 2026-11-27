#!/usr/bin/env python3
"""
prepare_bgm.py — 为 Vibe 知识大赏视频准备精确时长的默认 BGM（We Never）

用法:
  python prepare_bgm.py <输出.wav> --duration <总时长秒> [可选参数]

特性:
  - 默认读取技能内置母带 `../assets/we_never_bgm.mp3`（We Never（Vibe知识大赏））
  - 自动检测系统 ffmpeg 或项目 `node_modules/@remotion/compositor-*/ffmpeg*`
  - 自动裁剪首尾数字静音，保留自然余韵
  - 当视频时长 <= 音乐正文时长（约 160s）：精准截取并在末尾做余弦淡出
  - 当视频时长 > 音乐正文时长（如 240s / 360s）：在结尾余韵衰减段平滑重叠接入下一遍前奏，
    保证节拍与情绪衔接自然不突兀，可循环拼接任意长度
  - 输出 WAV 采样数严格等于 round(duration * sample_rate)，与视频时长一帧不差
  - 打印每个拼接点（seam）前后 [-2s, +2s] 的 RMS 能量包络，供无听觉渲染自检
"""

from __future__ import annotations

import argparse
import glob
import math
import os
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path
from typing import List, Optional, Tuple

import numpy as np


DEFAULT_ASSET_REL = Path("..") / "assets" / "we_never_bgm.mp3"


def find_ffmpeg(explicit: Optional[str] = None) -> Optional[str]:
    """查找可用的 ffmpeg 可执行文件（优先显式参数，其次 PATH，其次 Remotion compositor）。"""
    if explicit:
        p = Path(explicit)
        if p.is_file():
            return str(p)
        raise FileNotFoundError(f"指定的 ffmpeg 不存在: {explicit}")

    in_path = shutil.which("ffmpeg")
    if in_path:
        return in_path

    # 在当前工作目录、脚本上层目录中搜索 Remotion 自带的 ffmpeg
    search_roots = [Path.cwd().resolve(), Path(__file__).resolve().parent]
    seen = set()
    for base in list(search_roots):
        cur = base
        for _ in range(5):
            if cur in seen:
                cur = cur.parent
                continue
            seen.add(cur)
            patterns = [
                str(cur / "node_modules" / "@remotion" / "compositor-*" / "ffmpeg.exe"),
                str(cur / "node_modules" / "@remotion" / "compositor-*" / "ffmpeg"),
            ]
            for pat in patterns:
                matches = sorted(glob.glob(pat))
                for m in matches:
                    if os.path.isfile(m):
                        return m
            if cur.parent == cur:
                break
            cur = cur.parent

    return None


def resolve_default_source() -> Path:
    """定位默认内置音频 assets/we_never_bgm.mp3。"""
    p = (Path(__file__).resolve().parent / DEFAULT_ASSET_REL).resolve()
    if p.is_file():
        return p
    raise FileNotFoundError(
        f"未找到默认 BGM 母带: {p}\n"
        "请确认 .agents/skills/vibe-knowledge-video/assets/we_never_bgm.mp3 存在，或通过 --source 指定路径。"
    )


def read_pcm_wav(wav_path: Path) -> Tuple[np.ndarray, int]:
    """读取 16-bit 或 32-bit PCM WAV 为 float64 数组 shape=(N, C), range [-1, 1]。"""
    with wave.open(str(wav_path), "rb") as wf:
        n_channels = wf.getnchannels()
        sampwidth = wf.getsampwidth()
        sr = wf.getframerate()
        n_frames = wf.getnframes()
        raw = wf.readframes(n_frames)

    if sampwidth == 2:
        data = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
    elif sampwidth == 4:
        data = np.frombuffer(raw, dtype=np.int32).astype(np.float64) / 2147483648.0
    elif sampwidth == 3:
        # 24-bit little-endian signed PCM
        u8 = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 3)
        padded = np.zeros((u8.shape[0], 4), dtype=np.uint8)
        padded[:, 1:] = u8
        data = (padded.view(np.int32).reshape(-1) >> 8).astype(np.float64) / 8388608.0
    else:
        raise ValueError(f"不支持的 WAV 位深: {sampwidth * 8}-bit")

    data = data.reshape(-1, n_channels)
    return data, sr


def decode_audio(
    source_path: Path, target_sr: int, ffmpeg_bin: Optional[str]
) -> Tuple[np.ndarray, int]:
    """借助 ffmpeg 无损解码任意音频为指定采样率立体声 PCM32 数组；若输入本就是匹配的 WAV 可直接读取。"""
    if source_path.suffix.lower() == ".wav" and not ffmpeg_bin:
        data, sr = read_pcm_wav(source_path)
        if sr == target_sr:
            return data, sr

    if not ffmpeg_bin:
        ffmpeg_bin = find_ffmpeg(None)
    if not ffmpeg_bin:
        raise RuntimeError(
            "未在 PATH 或 Remotion node_modules 中找到 ffmpeg，无法解码非 WAV 音频。\n"
            "请安装 ffmpeg，或在 Remotion 工程目录下运行，或传入 --ffmpeg。"
        )

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_wav = Path(tmpdir) / "decoded.wav"
        cmd = [
            ffmpeg_bin,
            "-y",
            "-v",
            "error",
            "-i",
            str(source_path),
            "-vn",
            "-ac",
            "2",
            "-ar",
            str(target_sr),
            "-acodec",
            "pcm_s16le",
            str(tmp_wav),
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, check=False)
        if res.returncode != 0 or not tmp_wav.is_file():
            raise RuntimeError(f"ffmpeg 解码失败 ({res.returncode}): {res.stderr}")
        return read_pcm_wav(tmp_wav)


def trim_digital_silence(
    audio: np.ndarray,
    sr: int,
    lead_thresh: float = 0.002,
    tail_thresh: float = 0.0015,
    pre_pad_sec: float = 0.015,
    post_pad_sec: float = 0.025,
) -> Tuple[np.ndarray, int, int]:
    """裁剪首尾近零静音段，保留极短自然起音缓冲。"""
    env = np.max(np.abs(audio), axis=1)
    above_lead = np.flatnonzero(env > lead_thresh)
    above_tail = np.flatnonzero(env > tail_thresh)

    if len(above_lead) == 0:
        return audio, 0, len(audio)

    start_idx = max(0, int(above_lead[0]) - int(round(pre_pad_sec * sr)))
    end_idx = (
        min(len(audio), int(above_tail[-1]) + 1 + int(round(post_pad_sec * sr)))
        if len(above_tail) > 0
        else len(audio)
    )
    return audio[start_idx:end_idx].copy(), start_idx, end_idx


def cosine_fade_in(n: int) -> np.ndarray:
    """Half-cosine smooth fade-in curve from 0 to 1."""
    if n <= 0:
        return np.empty(0, dtype=np.float64)
    t = np.linspace(0.0, 1.0, n, endpoint=False)
    return np.sin(t * (math.pi * 0.5))


def cosine_fade_out(n: int) -> np.ndarray:
    """Half-cosine smooth fade-out curve from 1 to 0 (strictly 0 on last sample)."""
    if n <= 0:
        return np.empty(0, dtype=np.float64)
    t = np.linspace(0.0, 1.0, n, endpoint=True)
    return np.cos(t * (math.pi * 0.5))


def build_exact_duration_bgm(
    body: np.ndarray,
    sr: int,
    duration_sec: float,
    crossfade_sec: float = 2.0,
    intro_swell_sec: float = 0.65,
    fadein_sec: float = 0.04,
    fadeout_sec: float = 3.8,
    gain: float = 1.0,
) -> Tuple[np.ndarray, List[int]]:
    """
    构造精确等于 round(duration_sec * sr) 帧的音频，并记录所有拼接点（样本索引）。
    当 target_samples > len(body) 时，在上一遍末尾余韵窗口内平滑交叠接入下一遍前奏：
      - 上一遍尾部在 crossfade_sec 内由余弦曲线缓慢衰减至 0（保留自然混响尾音）
      - 下一遍前奏在 intro_swell_sec 内正弦淡入，使开场电钢温暖浮现在余韵之中而不冲突、不断档
    """
    target_samples = int(round(duration_sec * sr))
    if target_samples <= 0:
        raise ValueError(f"duration 必须大于 0，当前为 {duration_sec}")

    n_channels = body.shape[1]
    body_len = len(body)
    overlap_n = min(int(round(crossfade_sec * sr)), body_len // 4)
    swell_n = min(overlap_n, max(int(round(0.15 * sr)), int(round(intro_swell_sec * sr))))

    seam_indices: List[int] = []

    if target_samples <= body_len:
        out = body[:target_samples].copy()
    else:
        pieces: List[np.ndarray] = [body.copy()]
        total_len = body_len

        tail_curve = cosine_fade_out(overlap_n)[:, None]
        head_curve = np.ones((overlap_n, 1), dtype=np.float64)
        head_curve[:swell_n, 0] = cosine_fade_in(swell_n)

        while total_len < target_samples:
            prev = pieces.pop()
            seam_start = total_len - overlap_n
            seam_indices.append(seam_start)

            prev_head = prev[:-overlap_n]
            prev_tail = prev[-overlap_n:]
            next_head = body[:overlap_n]
            next_rest = body[overlap_n:]

            blended = prev_tail * tail_curve + next_head * head_curve
            # 局部安全限幅：避免万一自定义音轨交叠瞬时叠加超限
            seam_peak = float(np.max(np.abs(blended)))
            if seam_peak > 0.96:
                blended = blended * (0.96 / seam_peak)

            pieces.append(prev_head)
            pieces.append(blended)
            pieces.append(next_rest.copy())
            total_len += body_len - overlap_n

        out = np.vstack(pieces)[:target_samples]

    # 应用整体增益与全局首尾包络
    if gain != 1.0:
        out = out * gain

    fadein_n = min(int(round(fadein_sec * sr)), target_samples // 6)
    if fadein_n > 0:
        out[:fadein_n] *= cosine_fade_in(fadein_n)[:, None]

    fadeout_n = min(int(round(fadeout_sec * sr)), max(1, target_samples // 3))
    if fadeout_n > 0:
        out[-fadeout_n:] *= cosine_fade_out(fadeout_n)[:, None]

    # 确保最后一帧绝对归零，杜绝播放结束爆音
    out[-min(64, target_samples) :] *= np.linspace(
        1.0, 0.0, min(64, target_samples), endpoint=True
    )[:, None]

    # 防削波安全缩放
    peak = float(np.max(np.abs(out)))
    if peak > 0.97:
        out = out * (0.97 / peak)

    return out, seam_indices


def write_pcm16_wav(out_path: Path, audio: np.ndarray, sr: int) -> None:
    """将 float64 [-1, 1] 数组写入标准 16-bit PCM WAV。"""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    clipped = np.clip(audio, -0.9999, 0.9999)
    pcm = np.round(clipped * 32767.0).astype("<i2")
    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(audio.shape[1])
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def print_seam_telemetry(
    audio: np.ndarray, sr: int, seam_indices: List[int], duration_sec: float
) -> None:
    """打印精确采样信息与拼接点前后 2 秒 RMS 轮廓。"""
    n_samples = len(audio)
    actual_dur = n_samples / sr
    peak = float(np.max(np.abs(audio)))
    peak_db = 20.0 * math.log10(max(peak, 1e-12))
    rms = float(np.sqrt(np.mean(audio**2)))
    rms_db = 20.0 * math.log10(max(rms, 1e-12))

    print(
        f"[prepare_bgm] target={duration_sec:.3f}s | samples={n_samples} | "
        f"actual={actual_dur:.6f}s | delta={actual_dur - duration_sec:+.6f}s"
    )
    print(
        f"[prepare_bgm] peak={peak:.4f} ({peak_db:.2f} dBFS) | "
        f"rms={rms:.4f} ({rms_db:.2f} dBFS) | seams={len(seam_indices)}"
    )

    if not seam_indices:
        return

    step = int(round(0.25 * sr))
    for idx, seam in enumerate(seam_indices, 1):
        seam_t = seam / sr
        print(f"--- Seam #{idx} @ {seam_t:.3f}s (sample {seam}) ---")
        vals = []
        for offset_steps in range(-8, 10):
            s0 = max(0, seam + offset_steps * step)
            s1 = min(n_samples, s0 + step)
            if s1 <= s0:
                continue
            win_rms = float(np.sqrt(np.mean(audio[s0:s1] ** 2)))
            t_rel = offset_steps * 0.25
            vals.append(f"{t_rel:+.2f}s:{win_rms:.3f}")
        print("  RMS[-2.0s..+2.25s]: " + " | ".join(vals))


def parse_args(argv: Optional[List[str]] = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="生成与视频严格等长且衔接平滑的 Vibe 知识大赏默认 BGM（We Never）"
    )
    parser.add_argument("output", help="输出 WAV 路径，例如 public/rituals_bgm.wav")
    parser.add_argument(
        "--duration",
        type=float,
        required=True,
        help="目标视频总时长（秒），输出音频将精确匹配该时长",
    )
    parser.add_argument(
        "--source",
        default=None,
        help="自定义母带音频路径；缺省时使用技能内置 assets/we_never_bgm.mp3",
    )
    parser.add_argument(
        "--sr", type=int, default=44100, help="输出采样率（默认 44100）"
    )
    parser.add_argument(
        "--crossfade",
        type=float,
        default=2.0,
        help="循环衔接重叠窗口时长（秒，默认 2.0，落在结尾自然余韵区）",
    )
    parser.add_argument(
        "--intro-swell",
        type=float,
        default=0.65,
        help="下一遍前奏在衔接点处的渐入时长（秒，默认 0.65）",
    )
    parser.add_argument(
        "--fadein", type=float, default=0.04, help="全片开头极短防爆音淡入（秒，默认 0.04）"
    )
    parser.add_argument(
        "--fadeout", type=float, default=3.8, help="全片结尾自然余弦淡出（秒，默认 3.8）"
    )
    parser.add_argument(
        "--gain", type=float, default=1.0, help="整体振幅缩放系数（默认 1.0，保留原曲动态）"
    )
    parser.add_argument(
        "--ffmpeg", default=None, help="显式指定 ffmpeg 可执行文件路径（可选）"
    )
    return parser.parse_args(argv)


def main(argv: Optional[List[str]] = None) -> int:
    args = parse_args(argv)
    source_path = Path(args.source).resolve() if args.source else resolve_default_source()
    if not source_path.is_file():
        print(f"错误: 音频母带不存在: {source_path}", file=sys.stderr)
        return 2

    ffmpeg_bin = find_ffmpeg(args.ffmpeg)
    raw, sr = decode_audio(source_path, args.sr, ffmpeg_bin)
    body, lead_trim, tail_trim = trim_digital_silence(raw, sr)

    print(
        f"[prepare_bgm] source={source_path.name} | raw={len(raw)/sr:.3f}s | "
        f"trimmed={lead_trim/sr:.3f}s..{tail_trim/sr:.3f}s -> body={len(body)/sr:.3f}s"
    )

    out_audio, seam_indices = build_exact_duration_bgm(
        body=body,
        sr=sr,
        duration_sec=args.duration,
        crossfade_sec=args.crossfade,
        intro_swell_sec=args.intro_swell,
        fadein_sec=args.fadein,
        fadeout_sec=args.fadeout,
        gain=args.gain,
    )

    out_path = Path(args.output)
    write_pcm16_wav(out_path, out_audio, sr)
    print_seam_telemetry(out_audio, sr, seam_indices, args.duration)
    print(f"[prepare_bgm] wrote: {out_path.resolve()} ({out_path.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
