from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Callable

LogFn = Callable[[str], None]


def whisper_files(model_name: str) -> list[str]:
    # large 系列仓库词表是 vocabulary.json，其余是 vocabulary.txt
    vocab = ("vocabulary.json" if model_name.startswith("large")
             else "vocabulary.txt")
    return ["config.json", "model.bin", "tokenizer.json", vocab]
# Systran 仓库无此文件，缺了 faster-whisper 会去 huggingface_hub 补下
# 并因版本冲突报错；本地写标准 Whisper 特征配置即可
PREPROCESSOR_CONFIG = {
    "chunk_length": 30, "feature_size": 80, "hop_length": 160,
    "n_fft": 400, "n_samples": 480000, "nb_max_frames": 3000,
    "padding_side": "right", "padding_value": 0.0,
    "processor_class": "WhisperProcessor",
    "return_attention_mask": False, "sampling_rate": 16000}



def ensure_whisper_model(model_name: str, log: LogFn) -> Path:
    """识别模型直下到英文路径本地目录，绕开 huggingface_hub 版本冲突
    （hub 2.x 与 faster-whisper 1.2.1 不兼容，报 metadata_errors）。"""
    from .local_translate import MIRRORS, _download_resume
    base = os.environ.get("LOCALAPPDATA")
    root = (Path(base) / "AifeiVideo" / "models" if base
            else Path(__file__).resolve().parent.parent / "models")
    folder = root / f"whisper-{model_name}"
    folder.mkdir(parents=True, exist_ok=True)
    repo = f"Systran/faster-whisper-{model_name}"
    for name in whisper_files(model_name):
        dest = folder / name
        if dest.exists() and dest.stat().st_size > 1024:
            continue
        log(f"首次使用识别模型 {model_name}，正在下载 {name}（只下一次）…")
        last_error: Exception | None = None
        for mirror in MIRRORS:
            try:
                _download_resume(f"{mirror}/{repo}/resolve/main/{name}",
                                 dest, log)
                last_error = None
                break
            except Exception as exc:
                last_error = exc
        if last_error is not None:
            raise RuntimeError(
                f"识别模型下载失败：{name}（{last_error}）。"
                "请检查网络后重试，已下载部分会续传") from last_error
    pre = folder / "preprocessor_config.json"
    config = dict(PREPROCESSOR_CONFIG)
    if model_name.startswith("large"):  # large 系列 mel 维度 128
        config["feature_size"] = 128
    current = {}
    if pre.exists():
        try:
            current = json.loads(pre.read_text(encoding="utf-8"))
        except Exception:
            current = {}
    if current.get("feature_size") != config["feature_size"]:
        pre.write_text(json.dumps(config), encoding="utf-8")
    return folder


