"""一键十秒性能层：GPU 探针回退明说、模型常驻、ETA、结果缓存。"""
import sys
import threading
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import time

from app.models import Segment, SegmentList
from app.perf import (EtaTracker, GpuProbe, ResidentModels, StageTimer,
                      format_eta, probe_gpu)
from app.result_cache import (load_result_cache, result_cache_path,
                              save_result_cache)


def test_intel_gpu_whisper_fallback_is_explicit():
    probe = GpuProbe(directml=True, openvino_devices=["CPU", "GPU"])
    device, compute, fallback = probe.whisper_backend()
    assert (device, compute) == ("cpu", "int8")
    assert "不支持 Intel GPU" in fallback  # 不假装 GPU 加速


def test_cuda_whisper_and_xpu_demucs():
    probe = GpuProbe(cuda=True, torch_xpu=True)
    assert probe.whisper_backend() == ("cuda", "float16", None)
    assert probe.demucs_device() == ("xpu", None)


def test_probe_never_raises_and_caches():
    first = probe_gpu()
    assert probe_gpu() is first
    assert "GPU 探针" in first.summary()


def test_resident_model_loads_once():
    resident = ResidentModels()
    calls = []
    loader = lambda: calls.append(1) or object()  # noqa: E731
    first = resident.get("m", loader)
    assert resident.get("m", loader) is first
    assert len(calls) == 1


def test_eta_and_format():
    clock = [100.0]
    eta = EtaTracker(clock=lambda: clock[0])
    clock[0] = 110.0
    assert eta.remaining(0.5) == 10.0
    assert eta.remaining(0.01) is None
    assert format_eta(10) == "预计剩余 10 秒"
    assert format_eta(125) == "预计剩余 2 分 05 秒"


def test_stage_timer_bottleneck():
    clock = [0.0]
    timer = StageTimer(clock=lambda: clock[0])
    clock[0] = 3.0
    timer.lap("分离")
    clock[0] = 13.0
    timer.lap("识别")
    assert timer.bottleneck() == ("识别", 10.0)


def test_result_cache_roundtrip(tmp_path):
    kept = Segment(0, 1, "你好", kind="speech")
    review = Segment(2, 3, "嗯", kind="uncertain")
    result = SegmentList([kept], [review], [kept, review],
                         {"model": "large-v3"})
    path = result_cache_path(tmp_path, "large-v3", "dialogue",
                             True, False, True)
    save_result_cache(path, result, "ja")
    loaded, language = load_result_cache(path)
    assert language == "ja"
    assert [s.text for s in loaded] == ["你好"]
    assert [s.text for s in loaded.review_segments] == ["嗯"]
    assert loaded.audit["model"] == "large-v3"


def test_transcribe_cache_hit_skips_model(tmp_path, monkeypatch):
    """全结果缓存命中：不加载模型、不跑分离，直接秒出。"""
    import app.transcribe as tr
    source = tmp_path / "v.mp4"
    source.write_bytes(b"x")
    kept = Segment(0, 1, "对话", kind="speech")
    result = SegmentList([kept], [], [kept], {})
    # dialogue_only+large-v3 推荐模型与 profile 与管线一致时才命中；
    # 这里直接按管线将算出的参数预置缓存
    from app.recognition import recommended_model
    chosen = recommended_model("medium", True, True)
    path = result_cache_path(tmp_path, chosen, "dialogue",
                             True, False, True)
    save_result_cache(path, result, "ja")
    monkeypatch.setattr(tr, "looks_like_music", lambda _a: True)
    monkeypatch.setattr(tr, "extract_chunk",
                        lambda *a, **k: None)
    monkeypatch.setattr(tr, "load_wav_array", lambda _p: [])
    logs = []
    start = time.monotonic()
    segments, language = tr.transcribe(
        source, 226.0, tmp_path, "medium", "ja", False,
        logs.append, threading.Event(), lambda _v: None,
        dialogue_only=True)
    assert time.monotonic() - start < 2
    assert language == "ja"
    assert [s.text for s in segments] == ["对话"]
    assert any("缓存命中" in line for line in logs)
