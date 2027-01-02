from __future__ import annotations

import importlib.util
from pathlib import Path
from typing import Callable

LogFn = Callable[[str], None]
ProgressFn = Callable[[float], None]


def install_dependencies(log: LogFn) -> None:
    """按需安装 RVC 依赖（torch CPU 版起步，体积数 GB）。"""
    import subprocess
    import sys
    log("正在安装音色转换组件（PyTorch CPU 版，体积数 GB，请耐心等）…")
    subprocess.run([sys.executable, "-m", "pip", "install", "torch",
                    "--index-url",
                    "https://download.pytorch.org/whl/cpu"], check=False)
    subprocess.run([sys.executable, "-m", "pip", "install", "rvc-python"],
                   check=False)


def convert_voice(source: Path, output_dir: Path, model_path: Path | None,
                  runner, log: LogFn, progress: ProgressFn,
                  index_path: Path | None = None, params=None) -> Path:
    """音色转换（RVC 本地推理）：需要用户自己的 .pth 音色模型。

    不内置、不下载任何真实歌手的声音模型。没有模型或组件时如实报错，
    不假装能转换。
    """
    if model_path is None or not Path(model_path).exists():
        raise RuntimeError(
            "音色转换需要音色模型文件（.pth）：请先选择你自己的模型文件，"
            "软件不内置任何人的声音模型")
    if Path(model_path).suffix.lower() != ".pth":
        raise RuntimeError("音色模型文件要是 .pth 格式")
    if importlib.util.find_spec("torch") is None:
        log("检测到显卡时可用 DirectML/CUDA 加速；先装 CPU 版也能跑")
        install_dependencies(log)
    if importlib.util.find_spec("torch") is None:
        raise RuntimeError(
            "音色转换组件安装没成功（PyTorch/RVC，约数 GB），"
            "请检查网络后重试；模型文件已保存")
    try:
        from rvc_python.infer import RVCInference  # type: ignore
    except ImportError as exc:
        raise RuntimeError(
            "RVC 推理组件还没装好，请检查网络后重试") from exc
    output = output_dir / f"{source.stem}_音色转换版.wav"
    log("正在音色转换…")
    inference = RVCInference(device="cpu")
    inference.load_model(str(model_path),
                         index_path=str(index_path) if index_path else "")
    inference.set_params(
        f0up_key=getattr(params, "pitch_shift", 0),
        index_rate=getattr(params, "index_rate", 0.75),
        filter_radius=getattr(params, "filter_radius", 3))
    inference.infer_file(str(source), str(output))
    progress(1.0)
    log(f"音色转换完成：{output.name}")
    return output
