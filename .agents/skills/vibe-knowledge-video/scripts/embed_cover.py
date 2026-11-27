#!/usr/bin/env python3
"""
Losslessly attach a 16:9 PNG/JPG cover image as an MP4 `attached_pic` cover stream
(preserving existing h264 video stream and audio stream bit-for-bit) and validate with ffprobe.

Usage:
    python embed_cover.py <video.mp4> <cover.png> [--output <out.mp4>]
"""

import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from typing import Optional, Tuple


def find_ffmpeg_pair(explicit_dir: Optional[Path] = None) -> Tuple[str, str]:
    """Locate ffmpeg and ffprobe executables cleanly across workspace node_modules or PATH."""
    candidates = []
    if explicit_dir:
        candidates.append(explicit_dir)

    script_path = Path(__file__).resolve()
    for parent in [Path.cwd(), *script_path.parents]:
        remotion_bin = parent / "node_modules" / "@remotion" / "compositor-win32-x64-msvc"
        if remotion_bin.is_dir():
            candidates.append(remotion_bin)
        remotion_linux = parent / "node_modules" / "@remotion" / "compositor-linux-x64-gnu"
        if remotion_linux.is_dir():
            candidates.append(remotion_linux)

    for folder in candidates:
        for ext in (".exe", ""):
            ff = folder / f"ffmpeg{ext}"
            fp = folder / f"ffprobe{ext}"
            if ff.is_file() and fp.is_file():
                return str(ff), str(fp)

    ff_sys = shutil.which("ffmpeg")
    fp_sys = shutil.which("ffprobe")
    if ff_sys and fp_sys:
        return ff_sys, fp_sys

    raise FileNotFoundError(
        "Could not locate ffmpeg/ffprobe in Remotion compositor node_modules or system PATH."
    )


def probe_media(ffprobe_bin: str, media_path: Path) -> dict:
    """Inspect container and stream metadata (including stream disposition) as parsed JSON."""
    cmd = [
        ffprobe_bin,
        "-v",
        "error",
        "-show_format",
        "-show_streams",
        "-of",
        "json",
        str(media_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    return json.loads(res.stdout)


def embed_cover(
    video_path: Path,
    cover_path: Path,
    output_path: Optional[Path] = None,
) -> dict:
    """Remux MP4 with attached_pic MJPEG cover stream atomically and verify with ffprobe."""
    video_path = video_path.resolve()
    cover_path = cover_path.resolve()
    target_path = output_path.resolve() if output_path else video_path

    if not video_path.is_file():
        raise FileNotFoundError(f"Video file not found: {video_path}")
    if not cover_path.is_file():
        raise FileNotFoundError(f"Cover image not found: {cover_path}")

    ffmpeg_bin, ffprobe_bin = find_ffmpeg_pair()
    tmp_path = target_path.with_name(f"{target_path.stem}.cover_tmp{target_path.suffix}")
    if tmp_path.exists():
        tmp_path.unlink()

    cmd = [
        ffmpeg_bin,
        "-y",
        "-v",
        "error",
        "-i",
        str(video_path),
        "-i",
        str(cover_path),
        "-map",
        "0:v:0",
        "-map",
        "0:a?",
        "-map",
        "1:v:0",
        "-c:v:0",
        "copy",
        "-c:a",
        "copy",
        "-c:v:1",
        "mjpeg",
        "-q:v:1",
        "2",
        "-disposition:v:1",
        "attached_pic",
        "-movflags",
        "+faststart",
        str(tmp_path),
    ]

    try:
        proc = subprocess.run(cmd, capture_output=True, text=True)
        if proc.returncode != 0:
            raise RuntimeError(
                f"ffmpeg cover mux failed (exit {proc.returncode}): {proc.stderr.strip()}"
            )

        info = probe_media(ffprobe_bin, tmp_path)
        streams = info.get("streams", [])
        main_video = [s for s in streams if s.get("codec_type") == "video" and s.get("index") == 0]
        cover_stream = [
            s
            for s in streams
            if s.get("codec_type") == "video"
            and s.get("codec_name") == "mjpeg"
            and s.get("disposition", {}).get("attached_pic") == 1
        ]
        if not main_video:
            raise RuntimeError("Validation failed: primary video stream missing after cover mux.")
        if not cover_stream:
            raise RuntimeError("Validation failed: attached_pic mjpeg cover stream missing after mux.")

        target_path.parent.mkdir(parents=True, exist_ok=True)
        os.replace(tmp_path, target_path)
        return {
            "status": "ok",
            "video": str(target_path),
            "cover": str(cover_path),
            "sizeBytes": target_path.stat().st_size,
            "durationSec": float(info.get("format", {}).get("duration", 0.0)),
            "streams": [
                {
                    "index": s.get("index"),
                    "type": s.get("codec_type"),
                    "codec": s.get("codec_name"),
                    "width": s.get("width"),
                    "height": s.get("height"),
                    "nb_frames": s.get("nb_frames"),
                    "attached_pic": s.get("disposition", {}).get("attached_pic", 0),
                }
                for s in streams
            ],
        }
    except Exception:
        if tmp_path.exists():
            tmp_path.unlink()
        raise


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Losslessly attach a 16:9 PNG/JPG cover image as MP4 attached_pic cover art."
    )
    parser.add_argument("video", type=Path, help="Input rendered MP4 path")
    parser.add_argument("cover", type=Path, help="16:9 cover PNG/JPG path")
    parser.add_argument(
        "--output",
        type=Path,
        default=None,
        help="Optional separate output MP4 path (defaults to atomic in-place replacement)",
    )
    args = parser.parse_args()
    result = embed_cover(args.video, args.cover, args.output)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
