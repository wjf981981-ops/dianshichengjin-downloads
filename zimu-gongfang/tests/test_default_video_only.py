"""默认只出烧录成品视频，字幕文件勾选才出。"""
from pathlib import Path
from types import SimpleNamespace

from app import pipeline
from app.models import JobOptions, Segment


def _run(monkeypatch, tmp_path, export):
    src = tmp_path / "v.mp4"
    src.write_bytes(b"x")
    info = SimpleNamespace(duration=10.0, has_audio=True, has_video=True,
                           subtitle_codecs=[], subtitle_streams=[],
                           width=640, height=360)
    monkeypatch.setattr(pipeline, "probe", lambda p: info)
    monkeypatch.setattr(pipeline, "_check_disk", lambda *a: None)
    monkeypatch.setattr(pipeline, "transcribe",
                        lambda *a, **k: ([Segment(0, 9, "你好", kind="speech")], "zh"))
    monkeypatch.setattr(pipeline, "translate_segments", lambda *a, **k: None)

    def fake_render(options, info, segments, lang, srt, runner, log, prog,
                    work_dir=None):
        out = options.output_dir / "v_2K字幕版.mp4"
        out.write_bytes(b"mp4")
        return out

    monkeypatch.setattr(pipeline, "_render_video", fake_render)
    options = JobOptions(source=src, output_dir=tmp_path / "out",
                         targets=["ko"], mode="burn",
                         export_subtitle_files=export)
    outputs = pipeline.run_job(options, pipeline.Runner(),
                               lambda m: None, lambda p: None)
    names = sorted(p.name for p in (tmp_path / "out").iterdir()
                   if p.is_file())  # 缓存目录不算成品
    return outputs, names


def test_default_only_video(monkeypatch, tmp_path):
    outputs, names = _run(monkeypatch, tmp_path, export=False)
    assert names == ["v_2K字幕版.mp4"]
    assert [p.name for p in outputs] == ["v_2K字幕版.mp4"]
    assert outputs.segments  # 界面字幕轨靠段数据，不靠字幕文件


def test_export_checkbox_writes_subtitle_files(monkeypatch, tmp_path):
    outputs, names = _run(monkeypatch, tmp_path, export=True)
    assert "v_2K字幕版.mp4" in names
    assert any(n.endswith(".srt") for n in names)
