"""内嵌字幕优先秒抽 + 全流清单 + 硬字幕 OCR 探针。"""
import subprocess
from pathlib import Path
from types import SimpleNamespace

import pytest

from app import hard_subtitle_ocr as ocr
from app import pipeline
from app.media import find_tool, probe
from app.models import JobOptions, Segment


def _make_video(path: Path, with_subtitle: bool) -> Path:
    srt = path.with_suffix(".srt")
    srt.write_text(
        "1\n00:00:00,000 --> 00:00:02,000\n안녕하세요\n\n"
        "2\n00:00:02,000 --> 00:00:04,000\n반갑습니다\n",
        encoding="utf-8")
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
           "-f", "lavfi", "-i", "testsrc=size=320x240:rate=10:duration=4",
           "-f", "lavfi", "-i", "sine=frequency=440:duration=4"]
    if with_subtitle:
        cmd += ["-i", str(srt), "-map", "0:v", "-map", "1:a", "-map", "2:s",
                "-c:v", "libx264", "-c:a", "aac", "-c:s", "mov_text",
                "-metadata:s:s:0", "language=kor"]
    else:
        cmd += ["-map", "0:v", "-map", "1:a",
                "-c:v", "libx264", "-c:a", "aac"]
    cmd += ["-shortest", str(path)]
    subprocess.run(cmd, check=True, capture_output=True)
    return path


@pytest.fixture(scope="module")
def embedded_video(tmp_path_factory):
    return _make_video(tmp_path_factory.mktemp("v") / "with_sub.mp4", True)


@pytest.fixture(scope="module")
def plain_video(tmp_path_factory):
    return _make_video(tmp_path_factory.mktemp("v") / "plain.mp4", False)


def test_probe_lists_all_streams(embedded_video, plain_video):
    info = probe(embedded_video)
    kinds = [(s["codec_type"], s["codec_name"]) for s in info.streams]
    assert ("video", "h264") in kinds
    assert ("audio", "aac") in kinds
    assert ("subtitle", "mov_text") in kinds
    assert info.has_text_subtitle is True
    summary = "\n".join(info.stream_summary())
    assert "字幕 mov_text" in summary and "kor" in summary

    plain = probe(plain_video)
    assert plain.subtitle_codecs == []
    assert plain.has_text_subtitle is False
    assert all(s["codec_type"] != "subtitle" for s in plain.streams)


def test_embedded_subtitle_extracted_first(embedded_video, tmp_path):
    info = probe(embedded_video)
    options = JobOptions(source=embedded_video, output_dir=tmp_path,
                         targets=["zh"])
    logs = []
    segments = pipeline._existing_segments(options, info, tmp_path,
                                           logs.append)
    assert segments and len(segments) == 2
    assert "안녕하세요" in segments[0].text
    assert any("内嵌字幕" in line for line in logs)


def test_merge_ocr_hits():
    hits = [(0.5, "你好世界"), (1.5, "你好世界"), (2.5, ""),
            (3.5, "第二句"), (4.5, "第二句。"), (5.5, "第三句")]
    segs = ocr.merge_ocr_hits(hits, frame_span=1.0)
    assert [s.text for s in segs] == ["你好世界", "第二句。", "第三句"]
    assert segs[0].start == 0.5 and segs[0].end == 2.5
    assert all(s.kind == "speech" for s in segs)
    assert all(s.source == "hard-subtitle-ocr" for s in segs)


def test_ocr_probe_without_engine_is_honest(plain_video, tmp_path,
                                             monkeypatch):
    monkeypatch.setattr(ocr, "ocr_engine", lambda: "")
    logs = []
    result = ocr.probe_hard_subtitles(plain_video, probe(plain_video),
                                      tmp_path, logs.append)
    assert result is None
    assert any("未装" in line for line in logs)


def test_ocr_probe_accepts_hard_subtitles(plain_video, tmp_path,
                                          monkeypatch):
    monkeypatch.setattr(ocr, "ocr_engine", lambda: "fake")
    monkeypatch.setattr(ocr, "_sample_band", lambda s, at, out: True)
    texts = iter(["第一句", "第一句", "第二句", "第二句"] * 4)
    monkeypatch.setattr(ocr, "_ocr_image", lambda e, img: next(texts))
    logs = []
    result = ocr.probe_hard_subtitles(plain_video, probe(plain_video),
                                      tmp_path, logs.append)
    assert result and len(result) >= 3
    # 二次打开读缓存秒出，不再抽帧
    monkeypatch.setattr(ocr, "_sample_band",
                        lambda *a: (_ for _ in ()).throw(AssertionError))
    again = ocr.probe_hard_subtitles(plain_video, probe(plain_video),
                                     tmp_path, logs.append)
    assert again and len(again) == len(result)
    assert any("缓存命中" in line for line in logs)


def test_rapidocr_engine_is_singleton(monkeypatch, tmp_path):
    """每帧新建 RapidOCR 曾致探针 96 秒：多帧只构造一次。"""
    import sys
    import types
    built = []

    class FakeRapidOCR:
        def __init__(self):
            built.append(1)

        def __call__(self, image):
            return ([[[[0, 0], [10, 0], [10, 5], [0, 5]], "你好", 0.9]],
                    None)

    fake = types.ModuleType("rapidocr_onnxruntime")
    fake.RapidOCR = FakeRapidOCR
    monkeypatch.setitem(sys.modules, "rapidocr_onnxruntime", fake)
    ocr.reset_rapid_ocr()
    try:
        for _ in range(8):
            assert ocr._ocr_image("rapidocr", tmp_path / "f.png") == "你好"
        assert len(built) == 1
        assert ocr._get_rapid_ocr() is ocr._get_rapid_ocr()
    finally:
        ocr.reset_rapid_ocr()


def test_ocr_probe_no_subtitle_fast_skip(plain_video, tmp_path,
                                         monkeypatch):
    """无硬字幕：分散 4 帧全无字就跳过，不抽满 16 帧；负结果缓存。"""
    monkeypatch.setattr(ocr, "ocr_engine", lambda: "fake")
    sampled = []
    monkeypatch.setattr(ocr, "_sample_band",
                        lambda s, at, out: sampled.append(at) or True)
    monkeypatch.setattr(ocr, "_ocr_image", lambda e, img: "")
    logs = []
    result = ocr.probe_hard_subtitles(plain_video, probe(plain_video),
                                      tmp_path, logs.append)
    assert result is None
    assert len(sampled) == ocr.QUICK_PROBE_COUNT
    # 快速帧分散全片，不是只看片头
    assert max(sampled) > probe(plain_video).duration * 0.8
    assert any("快速跳过" in line for line in logs)
    # 二次打开读负缓存，不再抽帧
    sampled.clear()
    assert ocr.probe_hard_subtitles(plain_video, probe(plain_video),
                                    tmp_path, logs.append) is None
    assert sampled == []


def test_ocr_probe_frame_failure_not_fast_skip(plain_video, tmp_path,
                                               monkeypatch):
    """抽帧失败不等于无字幕：不许快速跳过误判。"""
    monkeypatch.setattr(ocr, "ocr_engine", lambda: "fake")
    sampled = []
    monkeypatch.setattr(ocr, "_sample_band",
                        lambda s, at, out: sampled.append(at) or False)
    logs = []
    result = ocr.probe_hard_subtitles(plain_video, probe(plain_video),
                                      tmp_path, logs.append)
    assert result is None
    assert len(sampled) > ocr.QUICK_PROBE_COUNT
    assert not any("快速跳过" in line for line in logs)


def test_pipeline_auto_tries_ocr_before_voice(monkeypatch, tmp_path):
    src = tmp_path / "v.mp4"
    src.write_bytes(b"x")
    info = SimpleNamespace(duration=100.0, has_audio=True, has_video=True,
                           subtitle_codecs=[], subtitle_streams=[],
                           width=640, height=360)
    monkeypatch.setattr(pipeline, "probe", lambda p: info)
    monkeypatch.setattr(pipeline, "_check_disk", lambda *a: None)
    monkeypatch.setattr(
        ocr, "probe_hard_subtitles",
        lambda s, i, w, log: [Segment(0, 90, "硬字幕句", kind="speech")])
    monkeypatch.setattr(
        pipeline, "transcribe",
        lambda *a, **k: (_ for _ in ()).throw(
            AssertionError("不该走声音识别")))
    monkeypatch.setattr(pipeline, "translate_segments", lambda *a, **k: None)
    logs = []
    options = JobOptions(source=src, output_dir=tmp_path / "out",
                         targets=["ko"], mode="srt", subtitle_source="auto")
    pipeline.run_job(options, pipeline.Runner(), logs.append, lambda p: None)
    assert any("没有内嵌字幕轨" in line for line in logs)
