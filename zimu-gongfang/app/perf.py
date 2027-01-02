from __future__ import annotations

"""一键十秒出字幕的性能层：GPU 探针、模型常驻、ETA、阶段计时。

实话边界：faster-whisper 走 CTranslate2，只认 CPU/CUDA，
Intel Arc B580（OpenVINO/DirectML）它用不上——探针把这事
查清并明说回退 CPU，不假装 GPU 加速。Demucs 走 PyTorch，
Intel XPU / DirectML 能用就用。模型进程内常驻，第二次
一键不重复加载；全结果缓存命中直接秒出（transcribe 层）。
"""

import threading
import time
from dataclasses import dataclass, field


@dataclass
class GpuProbe:
    cuda: bool = False
    openvino_devices: list = field(default_factory=list)
    directml: bool = False
    torch_xpu: bool = False
    torch_directml: bool = False
    notes: list = field(default_factory=list)

    @property
    def intel_gpu_seen(self) -> bool:
        return bool(self.directml or self.torch_xpu
                    or any("GPU" in d for d in self.openvino_devices))

    def whisper_backend(self) -> tuple[str, str, str | None]:
        """(device, compute_type, 回退原因)：B580 用不上就明说。"""
        if self.cuda:
            return "cuda", "float16", None
        if self.intel_gpu_seen:
            return ("cpu", "int8",
                    "检测到 Intel GPU（OpenVINO/DirectML），但 "
                    "faster-whisper/CTranslate2 不支持 Intel GPU，"
                    "识别回退 CPU int8")
        return "cpu", "int8", "未检测到可用 GPU，识别用 CPU int8"

    def demucs_device(self) -> tuple[str, str | None]:
        if self.torch_xpu:
            return "xpu", None
        if self.torch_directml:
            return "privateuseone", None
        if self.cuda:
            return "cuda", None
        return "cpu", "PyTorch 无 XPU/DirectML/CUDA，分离回退 CPU"

    def summary(self) -> str:
        parts = [f"CUDA={'有' if self.cuda else '无'}",
                 f"OpenVINO={self.openvino_devices or '无'}",
                 f"DirectML={'有' if self.directml else '无'}",
                 f"TorchXPU={'有' if self.torch_xpu else '无'}"]
        return "GPU 探针：" + "，".join(parts)


_probe_cache: GpuProbe | None = None
_probe_lock = threading.Lock()


def probe_gpu(refresh: bool = False) -> GpuProbe:
    """探针结果进程内缓存，只探一次。任何一路失败都记 notes 不抛。"""
    global _probe_cache
    with _probe_lock:
        if _probe_cache is not None and not refresh:
            return _probe_cache
        probe = GpuProbe()
        try:
            import ctranslate2
            probe.cuda = ctranslate2.get_cuda_device_count() > 0
        except Exception as exc:
            probe.notes.append(f"ctranslate2 探针失败：{exc}")
        try:
            import openvino
            probe.openvino_devices = list(
                openvino.Core().available_devices)
        except Exception:
            pass  # 没装 OpenVINO 是常态，不算故障
        try:
            import onnxruntime as ort
            probe.directml = "DmlExecutionProvider" in \
                ort.get_available_providers()
        except Exception:
            pass
        try:
            import torch
            probe.torch_xpu = bool(
                getattr(torch, "xpu", None)
                and torch.xpu.is_available())
            probe.cuda = probe.cuda or torch.cuda.is_available()
        except Exception:
            pass
        try:
            import torch_directml  # noqa: F401
            probe.torch_directml = True
        except Exception:
            pass
        _probe_cache = probe
        return probe


class ResidentModels:
    """进程内模型常驻：同名模型只加载一次，第二次一键秒开。

    加载在锁内串行，避免并行任务重复加载两份大模型吃内存。
    """

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._cache: dict[str, object] = {}
        self.load_seconds: dict[str, float] = {}

    def get(self, key: str, loader, log=None):
        with self._lock:
            if key in self._cache:
                if log:
                    log(f"模型常驻命中：{key}（不重复加载）")
                return self._cache[key]
            start = time.monotonic()
            model = loader()
            self.load_seconds[key] = time.monotonic() - start
            self._cache[key] = model
            if log:
                log(f"模型已加载并常驻：{key}"
                    f"（{self.load_seconds[key]:.1f} 秒）")
            return model

    def clear(self) -> None:
        with self._lock:
            self._cache.clear()
            self.load_seconds.clear()


WHISPER_MODELS = ResidentModels()
DEMUCS_MODELS = ResidentModels()


def get_whisper_model(model_name: str, log=None):
    """常驻 faster-whisper 模型；后端由 GPU 探针决定并明说。"""
    from .backend_log import log_backend
    from .whisper_model import ensure_whisper_model

    probe = probe_gpu()
    device, compute, fallback = probe.whisper_backend()
    if log:
        log(probe.summary())
    log_backend(log, "声音识别", device.upper(),
                f"faster-whisper {compute}", fallback,
                detail=f"模型={model_name}")
    key = f"whisper:{model_name}:{device}:{compute}"

    def load():
        from faster_whisper import WhisperModel
        return WhisperModel(
            str(ensure_whisper_model(model_name, log or (lambda _t: None))),
            device=device, compute_type=compute,
            cpu_threads=0, num_workers=1)

    return WHISPER_MODELS.get(key, load, log)


class EtaTracker:
    """进度预计剩余：按已用时/已完成比例外推，早期不乱报。"""

    def __init__(self, clock=time.monotonic) -> None:
        self._clock = clock
        self.start = clock()
        self.last_value = 0.0

    def remaining(self, value: float) -> float | None:
        value = max(0.0, min(1.0, float(value)))
        self.last_value = value
        if value < 0.03 or value >= 1.0:
            return None
        elapsed = self._clock() - self.start
        return elapsed * (1.0 - value) / value

    def elapsed(self) -> float:
        return self._clock() - self.start


def format_eta(seconds: float | None) -> str:
    if seconds is None:
        return "预计剩余 计算中"
    seconds = max(0, int(round(seconds)))
    if seconds < 60:
        return f"预计剩余 {seconds} 秒"
    return f"预计剩余 {seconds // 60} 分 {seconds % 60:02d} 秒"


class StageTimer:
    """阶段计时：每阶段耗时入日志，瓶颈一眼看清。"""

    def __init__(self, log=None, clock=time.monotonic) -> None:
        self.log = log
        self._clock = clock
        self.start = clock()
        self.stages: dict[str, float] = {}
        self._mark = self.start

    def lap(self, name: str) -> float:
        now = self._clock()
        took = now - self._mark
        self.stages[name] = self.stages.get(name, 0.0) + took
        self._mark = now
        if self.log:
            self.log(f"耗时[{name}] {took:.1f} 秒")
        return took

    def total(self) -> float:
        return self._clock() - self.start

    def bottleneck(self) -> tuple[str, float] | None:
        if not self.stages:
            return None
        return max(self.stages.items(), key=lambda kv: kv[1])
