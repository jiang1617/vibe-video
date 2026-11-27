#!/usr/bin/env python3
"""
indextts_client.py — 远程 IndexTTS-2 / IndexTTS-2.5 云端服务客户端

支持连接 Google Colab (Cloudflare Quick Tunnel) 或自建 GPU 服务暴露的 FastAPI 接口：
  - GET  /health
  - POST /v1/tts (multipart/form-data: spk_audio, optional emo_audio, text, lang, emo_vector, emo_text, use_emo_text, emo_alpha)
"""

from __future__ import annotations

import argparse
import json
import time
from pathlib import Path
from typing import Any, Dict, List, Optional

import requests


def _normalize_url(api_url: str) -> str:
    url = api_url.strip().rstrip("/")
    if not url.startswith(("http://", "https://")):
        raise ValueError(f"api_url 必须以 http:// 或 https:// 开头，收到: {api_url!r}")
    return url


def check_health(api_url: str, api_key: str = "", timeout: int = 15) -> Dict[str, Any]:
    """检测云端 IndexTTS2 服务健康状态与 GPU/精度信息。"""
    base = _normalize_url(api_url)
    headers = {"X-API-Key": api_key} if api_key else {}
    resp = requests.get(f"{base}/health", headers=headers, timeout=timeout)
    resp.raise_for_status()
    return resp.json()


def synthesize_indextts(
    api_url: str,
    text: str,
    spk_audio_path: Path,
    out_wav_path: Path,
    api_key: str = "",
    lang: str = "ZH",
    emo_vector: Optional[List[float]] = None,
    emo_text: Optional[str] = None,
    use_emo_text: bool = False,
    emo_alpha: float = 0.78,
    emo_audio_path: Optional[Path] = None,
    use_random: bool = False,
    retries: int = 3,
    timeout: int = 180,
) -> Path:
    """调用远程 IndexTTS2 API 合成单句台词并保存为 WAV 文件。"""
    base = _normalize_url(api_url)
    spk_path = Path(spk_audio_path)
    if not spk_path.is_file():
        raise FileNotFoundError(f"参考音色文件不存在: {spk_path}")

    out_path = Path(out_wav_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    data: Dict[str, str] = {
        "text": text.strip(),
        "lang": lang,
        "emo_alpha": f"{float(emo_alpha):.3f}",
        "use_emo_text": "true" if use_emo_text else "false",
        "use_random": "true" if use_random else "false",
    }
    if emo_vector is not None:
        if len(emo_vector) != 8:
            raise ValueError(f"emo_vector 必须为 8 维浮点列表，当前长度={len(emo_vector)}")
        data["emo_vector"] = json.dumps([float(v) for v in emo_vector])
    if emo_text and emo_text.strip():
        data["emo_text"] = emo_text.strip()

    headers = {"X-API-Key": api_key} if api_key else {}
    last_err: Optional[Exception] = None

    for attempt in range(retries):
        try:
            with open(spk_path, "rb") as spk_fh:
                files: Dict[str, Any] = {
                    "spk_audio": (spk_path.name, spk_fh, "audio/wav"),
                }
                emo_fh = None
                try:
                    if emo_audio_path is not None:
                        ep = Path(emo_audio_path)
                        if not ep.is_file():
                            raise FileNotFoundError(f"情感参考音频不存在: {ep}")
                        emo_fh = open(ep, "rb")
                        files["emo_audio"] = (ep.name, emo_fh, "audio/wav")

                    resp = requests.post(
                        f"{base}/v1/tts",
                        headers=headers,
                        data=data,
                        files=files,
                        timeout=timeout,
                    )
                finally:
                    if emo_fh is not None:
                        emo_fh.close()

            if resp.status_code == 401:
                raise RuntimeError("云端服务鉴权失败 (401)，请核对 --api-key 是否与 Colab 打印的 COLAB_API_KEY 一致。")
            resp.raise_for_status()

            payload = resp.content
            if len(payload) < 44 or payload[:4] != b"RIFF":
                raise RuntimeError(f"服务端返回非有效 WAV 音频 (len={len(payload)}, head={payload[:16]!r})")

            out_path.write_bytes(payload)
            return out_path
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            if isinstance(exc, RuntimeError) and "401" in str(exc):
                raise
            if attempt + 1 < retries:
                time.sleep(1.5 * (attempt + 1))

    raise RuntimeError(f"IndexTTS2 远程合成失败 ({text!r}): {last_err}")


DEFAULT_HF_SPACE_URL = "https://indexteam-indextts-2-demo.hf.space"
_HF_UPLOAD_CACHE: Dict[str, str] = {}


def _extract_audio_ref(obj: Any) -> Optional[Dict[str, Any]]:
    """从 Gradio 返回 JSON 结构中递归提取音频 FileData 字典。"""
    if isinstance(obj, dict):
        if "url" in obj or ("path" in obj and isinstance(obj["path"], str)):
            return obj
        for v in obj.values():
            found = _extract_audio_ref(v)
            if found is not None:
                return found
    elif isinstance(obj, list):
        for item in obj:
            found = _extract_audio_ref(item)
            if found is not None:
                return found
    return None


def _upload_to_gradio(space_url: str, file_path: Path, timeout: int = 60) -> str:
    cache_key = f"{space_url}|{file_path.resolve()}|{file_path.stat().st_mtime_ns}"
    if cache_key in _HF_UPLOAD_CACHE:
        return _HF_UPLOAD_CACHE[cache_key]

    with open(file_path, "rb") as fh:
        resp = requests.post(
            f"{space_url}/gradio_api/upload",
            files={"files": (file_path.name, fh, "audio/wav")},
            timeout=timeout,
        )
    resp.raise_for_status()
    uploaded = resp.json()
    if not isinstance(uploaded, list) or not uploaded:
        raise RuntimeError(f"Gradio 上传返回异常: {uploaded!r}")
    remote_path = str(uploaded[0])
    _HF_UPLOAD_CACHE[cache_key] = remote_path
    return remote_path


def synthesize_hf_space(
    text: str,
    spk_audio_path: Path,
    out_wav_path: Path,
    space_url: str = DEFAULT_HF_SPACE_URL,
    emo_vector: Optional[List[float]] = None,
    emo_text: Optional[str] = None,
    emo_alpha: float = 0.80,
    emo_audio_path: Optional[Path] = None,
    use_random: bool = False,
    timeout: int = 180,
) -> Path:
    """免开机调用官方 HuggingFace Space (IndexTeam/IndexTTS-2-Demo) 公开 Gradio 5 REST API。"""
    base = _normalize_url(space_url)
    spk_path = Path(spk_audio_path)
    if not spk_path.is_file():
        raise FileNotFoundError(f"参考音色文件不存在: {spk_path}")

    out_path = Path(out_wav_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    remote_spk = _upload_to_gradio(base, spk_path)
    remote_emo = _upload_to_gradio(base, Path(emo_audio_path)) if emo_audio_path else None

    if emo_audio_path is not None:
        emo_method = "Use emotion reference audio"
    elif emo_vector is not None:
        emo_method = "Use emotion vectors"
    else:
        emo_method = "Same as the voice reference"

    vec = [float(v) for v in emo_vector] if emo_vector is not None else [0.0] * 8
    if len(vec) != 8:
        raise ValueError(f"emo_vector 必须为 8 维浮点列表，当前长度={len(vec)}")

    # 严格对齐 /gradio_api/info 中的 /gen_single 24 个参数顺序
    payload = [
        emo_method,
        {"path": remote_spk, "meta": {"_type": "gradio.FileData"}},
        text.strip(),
        {"path": remote_emo, "meta": {"_type": "gradio.FileData"}} if remote_emo else None,
        float(emo_alpha),
        vec[0],
        vec[1],
        vec[2],
        vec[3],
        vec[4],
        vec[5],
        vec[6],
        vec[7],
        (emo_text or "").strip(),
        bool(use_random),
        120,   # max_text_tokens_per_segment
        True,  # do_sample
        0.8,   # top_p
        30,    # top_k
        0.8,   # temperature
        0.0,   # length_penalty
        3,     # num_beams
        10.0,  # repetition_penalty
        1500,  # max_mel_tokens
    ]

    call_resp = requests.post(
        f"{base}/gradio_api/call/gen_single",
        json={"data": payload},
        timeout=30,
    )
    call_resp.raise_for_status()
    event_id = call_resp.json().get("event_id")
    if not event_id:
        raise RuntimeError(f"HF Space 未返回 event_id: {call_resp.text}")

    sse_resp = requests.get(
        f"{base}/gradio_api/call/gen_single/{event_id}",
        stream=True,
        timeout=timeout,
    )
    sse_resp.raise_for_status()

    current_event = ""
    audio_ref: Optional[Dict[str, Any]] = None
    for raw_line in sse_resp.iter_lines(decode_unicode=True):
        if not raw_line:
            continue
        if raw_line.startswith("event:"):
            current_event = raw_line[len("event:") :].strip()
        elif raw_line.startswith("data:"):
            data_str = raw_line[len("data:") :].strip()
            if current_event == "error":
                hint = ""
                if data_str == "null":
                    hint = "（HuggingFace ZeroGPU Space 通常限制匿名 REST 直连配额，建议改用单格一键 Colab 或自托管 Space）"
                raise RuntimeError(f"HF Space 返回错误: {data_str}{hint}")
            if current_event == "complete":
                parsed = json.loads(data_str)
                audio_ref = _extract_audio_ref(parsed)
                break

    if not audio_ref:
        raise RuntimeError(f"HF Space 未在 complete 事件中返回音频路径 (event_id={event_id})")

    dl_url = audio_ref.get("url")
    if not dl_url and audio_ref.get("path"):
        dl_url = f"{base}/gradio_api/file={audio_ref['path']}"
    if not dl_url:
        raise RuntimeError(f"无法解析 HF Space 返回音频链接: {audio_ref!r}")

    audio_resp = requests.get(dl_url, timeout=60)
    audio_resp.raise_for_status()
    audio_bytes = audio_resp.content
    if len(audio_bytes) < 256:
        raise RuntimeError(f"HF Space 返回音频数据异常过短 ({len(audio_bytes)} bytes)")

    out_path.write_bytes(audio_bytes)
    return out_path


def main() -> None:
    parser = argparse.ArgumentParser(description="远程 IndexTTS2 云端 API 单句快速测试工具")
    parser.add_argument("--hf-space", action="store_true", help="免开机直接测试官方 HuggingFace Space")
    parser.add_argument("--api-url", default=DEFAULT_HF_SPACE_URL, help="Colab 公网 URL 或 HF Space URL")
    parser.add_argument("--api-key", default="", help="Colab 会话鉴权 API Key")
    parser.add_argument("--text", required=True, help="要合成的台词文本")
    parser.add_argument("--spk", required=True, help="参考音色 WAV/MP3 路径")
    parser.add_argument("--out", required=True, help="输出 WAV 路径")
    parser.add_argument("--lang", default="ZH", help="语种 (ZH/EN/JA)")
    parser.add_argument("--emo-vector", default="", help='8维情绪向量 JSON，例如 "[0,0.9,0,0,0,0,0.2,0]"')
    parser.add_argument("--emo-text", default="", help="自然语言情绪描述")
    parser.add_argument("--emo-alpha", type=float, default=0.78, help="情绪强度 0~1")
    args = parser.parse_args()

    vec = json.loads(args.emo_vector) if args.emo_vector.strip() else None
    if args.hf_space:
        saved = synthesize_hf_space(
            text=args.text,
            spk_audio_path=Path(args.spk),
            out_wav_path=Path(args.out),
            space_url=args.api_url,
            emo_vector=vec,
            emo_text=args.emo_text or None,
            emo_alpha=args.emo_alpha,
        )
    else:
        info = check_health(args.api_url, api_key=args.api_key)
        print(f"[indextts_client] Health OK: {info}")
        use_emo_text = bool(args.emo_text.strip()) and vec is None
        saved = synthesize_indextts(
            api_url=args.api_url,
            text=args.text,
            spk_audio_path=Path(args.spk),
            out_wav_path=Path(args.out),
            api_key=args.api_key,
            lang=args.lang,
            emo_vector=vec,
            emo_text=args.emo_text or None,
            use_emo_text=use_emo_text,
            emo_alpha=args.emo_alpha,
        )
    print(f"[indextts_client] Saved WAV -> {saved} ({saved.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
