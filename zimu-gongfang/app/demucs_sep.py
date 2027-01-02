from __future__ import annotations

import wave
from pathlib import Path
from typing import Callable

LogFn = Callable[[str], None]


def _read_wav(path: Path):
    import numpy as np
    with wave.open(str(path), "rb") as handle:
        channels = handle.getnchannels()
        rate = handle.getframerate()
        width = handle.getsampwidth()
        frames = handle.readframes(handle.getnframes())
    if width != 2:
        raise RuntimeError("人声分离需要 16-bit wav 输入")
    data = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0
    data = data.reshape(-1, channels).T
    if channels == 1:
        data = np.repeat(data, 2, axis=0)
    return data, rate


def _write_wav(path: Path, data, rate: int) -> None:
    import numpy as np
    clipped = np.clip(data, -1.0, 1.0)
    pcm = (clipped.T * 32767).astype(np.int16)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp.wav")
    with wave.open(str(tmp), "wb") as handle:
        handle.setnchannels(data.shape[0])
        handle.setsampwidth(2)
        handle.setframerate(rate)
        handle.writeframes(pcm.tobytes())
    tmp.replace(path)


def demucs_stems(source_wav: Path, log: LogFn, stop_event=None) -> dict:
    """进程内 Demucs 分离，自己保存 wav。

    不走 demucs CLI：新版 torchaudio 保存依赖 torchcodec，
    真机实测保存阶段失败（分离算完却拿不到人声轨）。
    返回 {stem名: (numpy数组[声道,采样], 采样率)}，含 no_vocals。
    """
    import numpy as np
    import torch
    from demucs.apply import apply_model
    from demucs.pretrained import get_model

    if stop_event is not None and stop_event.is_set():
        raise RuntimeError("已停止")
    data, rate = _read_wav(source_wav)
    from .backend_log import log_backend
    from .perf import DEMUCS_MODELS, probe_gpu
    device, fallback = probe_gpu().demucs_device()
    log_backend(log, "人声分离", device.upper(), "Demucs htdemucs",
                fallback)
    log("正在分离人声（Demucs，第一次会下载模型）…")
    model = DEMUCS_MODELS.get(
        f"demucs:htdemucs:{device}",
        lambda: get_model("htdemucs").to(device).eval(), log)
    if rate != model.samplerate:
        raise RuntimeError(f"采样率 {rate} 与 Demucs 模型 {model.samplerate} 不符")
    wav = torch.from_numpy(np.ascontiguousarray(data)).to(device)
    ref = wav.mean(0)
    wav = (wav - ref.mean()) / (ref.std() + 1e-8)
    with torch.no_grad():
        sources = apply_model(model, wav[None], device=device,
                              shifts=1, split=True, overlap=0.25,
                              progress=False)[0]
    sources = sources * (ref.std() + 1e-8) + ref.mean()
    stems = {}
    for name, tensor in zip(model.sources, sources):
        stems[name] = (tensor.cpu().numpy(), rate)
    if "vocals" in stems:
        others = [v[0] for k, v in stems.items() if k != "vocals"]
        if others:
            stems["no_vocals"] = (np.sum(others, axis=0), rate)
    if stop_event is not None and stop_event.is_set():
        raise RuntimeError("已停止")
    return stems


def save_stem(path: Path, stem) -> Path:
    data, rate = stem
    _write_wav(path, data, rate)
    return path
