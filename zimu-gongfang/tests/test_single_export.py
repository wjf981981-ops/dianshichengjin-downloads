"""文件管理：项目缓存进用户缓存区、只有主动导出才生成一个成品、
确定性文件名覆盖不增殖、失败不留半成品、dialogue 闸门分轨。

无 pytest 也能跑：python3 tests/test_single_export.py
"""
import os
import sys
import tempfile
from contextlib import contextmanager
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import pipeline  # noqa: E402
from app.media import MediaInfo  # noqa: E402
from app.models import JobOptions, Segment  # noqa: E402
from app.project_cache import (CACHE_DIR_ENV, atomic_publish, cache_root,  # noqa: E402
                               deterministic_output_path, project_cache_dir)

INFO = MediaInfo(duration=10.0, width=640, height=360, has_video=True,
                 has_audio=True, audio_codec="aac")


class FakeRunner(pipeline.Runner):
    """假 ffmpeg：把 payload 写到命令最后的输出路径（应是缓存临时文件）。"""

    def __init__(self, payload=b"MP4", fail=False):
        super().__init__()
        self.payload = payload
        self.fail = fail
        self.outputs = []

    def run_ffmpeg(self, cmd, duration, log, progress):
        target = Path(cmd[-1])
        self.outputs.append(target)
        target.write_bytes(self.payload)
        if self.fail:
            raise RuntimeError("导出失败：模拟中断")


def _segments():
    return [
        Segment(0, 2, "人物对话", kind="speech", kind_confidence=0.9),
        Segment(2, 4, "疑似唱词", kind="uncertain", kind_confidence=0.5),
        Segment(4, 6, "歌词一句", kind="lyric", kind_confidence=0.9),
        Segment(6, 8, "背景噪声", kind="background", kind_confidence=0.9),
    ]


@contextmanager
def _patched(tmp, transcribe_result=None):
    """把 probe/ffmpeg/识别/翻译换成假的，缓存根目录指到 tmp 内。"""
    src = tmp / "片子.mp4"
    src.write_bytes(b"source")
    seen = {"translated": [], "work_dirs": []}

    def fake_transcribe(source, duration, work_dir, *args, **kwargs):
        seen["work_dirs"].append(Path(work_dir))
        result = transcribe_result() if callable(transcribe_result) \
            else transcribe_result
        return (result if result is not None else _segments()), "ja"

    def fake_translate(segments, source_lang, targets, *args, **kwargs):
        seen["translated"] = [(s.text, s.kind) for s in segments]
        for seg in segments:
            for target in targets:
                seg.translations[target] = f"译:{seg.text}"

    saved = {name: getattr(pipeline, name) for name in
             ("probe", "_check_disk", "find_tool", "qsv_available",
              "transcribe", "translate_segments")}
    old_env = os.environ.get(CACHE_DIR_ENV)
    os.environ[CACHE_DIR_ENV] = str(tmp / "用户缓存" / "projects")
    pipeline.probe = lambda path: INFO
    pipeline._check_disk = lambda *a, **k: None
    pipeline.find_tool = lambda name: "ffmpeg"
    pipeline.qsv_available = lambda: False
    pipeline.transcribe = fake_transcribe
    pipeline.translate_segments = fake_translate
    try:
        yield src, seen
    finally:
        for name, value in saved.items():
            setattr(pipeline, name, value)
        if old_env is None:
            os.environ.pop(CACHE_DIR_ENV, None)
        else:
            os.environ[CACHE_DIR_ENV] = old_env


def _options(src, tmp, **overrides):
    values = dict(source=src, output_dir=tmp / "out", targets=["zh"],
                  burn_language="zh", mode="burn", source_language="ja",
                  subtitle_source="voice")
    values.update(overrides)
    return JobOptions(**values)


def _run(src, tmp, runner=None, **overrides):
    return pipeline.run_job(_options(src, tmp, **overrides),
                            runner or FakeRunner(),
                            lambda m: None, lambda p: None)


def _names(folder):
    return sorted(p.name for p in folder.iterdir()) if folder.exists() else []


def test_cache_root_locations():
    win = cache_root(env={"LOCALAPPDATA": r"C:\Users\luoxia\AppData\Local"},
                     platform="win32")
    assert str(win) == r"C:\Users\luoxia\AppData\Local\AifeiVideo\projects", win
    win_fallback = cache_root(env={"USERPROFILE": r"C:\Users\luoxia"},
                              platform="win32")
    assert str(win_fallback).endswith(r"AppData\Local\AifeiVideo\projects")
    linux = cache_root(env={"HOME": "/home/luoxia"}, platform="linux")
    assert linux == Path("/home/luoxia/.cache/aifei-video/projects"), linux
    override = cache_root(env={CACHE_DIR_ENV: "/tmp/my-cache"},
                          platform="linux")
    assert override == Path("/tmp/my-cache")


def test_project_cache_dir_under_user_cache_not_output():
    with tempfile.TemporaryDirectory() as raw:
        tmp = Path(raw)
        src = tmp / "桌面" / "片子.mp4"
        src.parent.mkdir()
        src.write_bytes(b"x")
        env = {CACHE_DIR_ENV: str(tmp / "cache" / "projects")}
        folder = project_cache_dir(src, "params", env=env)
        assert folder.parent == tmp / "cache" / "projects"
        assert folder.is_dir()
        assert tmp / "桌面" not in folder.parents  # 不在源/输出目录建缓存
        assert project_cache_dir(src, "params", env=env) == folder  # 复用
        assert project_cache_dir(src, "other", env=env) != folder


def test_dialogue_gate_single_deterministic_export():
    with tempfile.TemporaryDirectory() as raw:
        tmp = Path(raw)
        with _patched(tmp) as (src, seen):
            outputs = _run(src, tmp, FakeRunner(b"FIRST"))
            # 输出目录只有一个确定性成品，没有字幕/ASS/缓存文件夹
            assert _names(tmp / "out") == ["片子_字幕版.mp4"]
            assert [p.name for p in outputs] == ["片子_字幕版.mp4"]
            assert (tmp / "out" / "片子_字幕版.mp4").read_bytes() == b"FIRST"
            # 缓存在用户缓存区，中间 ASS 只在缓存
            cache = outputs.cache_dir
            assert cache is not None
            assert str(cache).startswith(str(tmp / "用户缓存" / "projects"))
            assert seen["work_dirs"] == [cache]
            ass = cache / "片子.烧录字幕.ass"
            assert ass.exists()
            ass_text = ass.read_text(encoding="utf-8-sig")
            assert "译:人物对话" in ass_text
            assert "歌词一句" not in ass_text and "疑似唱词" not in ass_text
            # dialogue 闸门：只译 speech，uncertain 复核、唱词/背景排除
            assert seen["translated"] == [("人物对话", "speech")]
            assert [s.text for s in outputs.segments] == ["人物对话"]
            assert [s.text for s in outputs.review_segments] == ["疑似唱词"]
            assert [s.text for s in outputs.excluded_segments] == \
                ["歌词一句", "背景噪声"]
            assert outputs.source_lang == "ja"
            # 重复导出覆盖同一文件，不增殖 (2)(3)
            outputs2 = _run(src, tmp, FakeRunner(b"SECOND"))
            assert _names(tmp / "out") == ["片子_字幕版.mp4"]
            assert (tmp / "out" / "片子_字幕版.mp4").read_bytes() == b"SECOND"
            assert outputs2.cache_dir == cache


def test_failure_leaves_no_half_finished_video():
    with tempfile.TemporaryDirectory() as raw:
        tmp = Path(raw)
        with _patched(tmp) as (src, _seen):
            runner = FakeRunner(b"PARTIAL", fail=True)
            try:
                _run(src, tmp, runner)
                raise AssertionError("失败导出应抛错")
            except RuntimeError:
                pass
            assert _names(tmp / "out") == []  # 没有半成品视频
            assert runner.outputs and not runner.outputs[0].exists()  # 临时已清
            # 先成功一次，再失败：已有成品不被破坏
            _run(src, tmp, FakeRunner(b"GOOD"))
            try:
                _run(src, tmp, FakeRunner(b"BROKEN", fail=True))
                raise AssertionError("失败导出应抛错")
            except RuntimeError:
                pass
            assert _names(tmp / "out") == ["片子_字幕版.mp4"]
            assert (tmp / "out" / "片子_字幕版.mp4").read_bytes() == b"GOOD"


def test_subtitle_files_only_when_opted_in():
    with tempfile.TemporaryDirectory() as raw:
        tmp = Path(raw)
        with _patched(tmp) as (src, _seen):
            _run(src, tmp, export_subtitle_files=True)
            first = _names(tmp / "out")
            assert "片子_字幕版.mp4" in first
            assert any(n.endswith(".srt") for n in first)
            assert not any(n.endswith(".ass") for n in first)  # ASS 只进缓存
            _run(src, tmp, export_subtitle_files=True)
            assert _names(tmp / "out") == first  # 覆盖不增殖
            assert not any("(2)" in n for n in first)
    with tempfile.TemporaryDirectory() as raw:
        tmp = Path(raw)
        with _patched(tmp) as (src, _seen):
            outputs = _run(src, tmp, mode="srt")
            names = _names(tmp / "out")
            assert names and all(n.endswith(".srt") for n in names)
            assert [p.name for p in outputs] == names or \
                sorted(p.name for p in outputs) == names


def test_soft_mode_single_mkv_subtitles_in_cache():
    with tempfile.TemporaryDirectory() as raw:
        tmp = Path(raw)
        with _patched(tmp) as (src, _seen):
            outputs = _run(src, tmp, mode="soft")
            assert _names(tmp / "out") == ["片子_字幕版.mkv"]
            assert list(outputs.cache_dir.glob("*.srt"))  # 软字幕中间文件在缓存


def test_split_scope_no_longer_bypasses_dialogue_gate():
    # R10 移除普通 split/all 出口：传 split 也只译确认对话
    with tempfile.TemporaryDirectory() as raw:
        tmp = Path(raw)
        with _patched(tmp) as (src, seen):
            outputs = _run(src, tmp, translate_scope="split")
            assert [text for text, _k in seen["translated"]] == ["人物对话"]
            assert [s.text for s in outputs.review_segments] == ["疑似唱词"]
            assert {s.text for s in outputs.excluded_segments} == \
                {"歌词一句", "背景噪声"}
            assert _names(tmp / "out") == ["片子_字幕版.mp4"]


def test_transcribe_tracks_passed_through():
    class Tracked(list):
        pass

    def result():
        tracked = Tracked([Segment(0, 2, "人物对话", kind="speech",
                                   kind_confidence=0.9)])
        tracked.review_segments = [Segment(2, 4, "待确认段",
                                           kind="uncertain")]
        tracked.excluded_segments = [Segment(4, 6, "唱词段", kind="lyric")]
        return tracked

    with tempfile.TemporaryDirectory() as raw:
        tmp = Path(raw)
        with _patched(tmp, transcribe_result=result) as (src, _seen):
            outputs = _run(src, tmp)
            assert [s.text for s in outputs.review_segments] == ["待确认段"]
            assert [s.text for s in outputs.excluded_segments] == ["唱词段"]


def test_existing_subtitles_count_as_dialogue():
    with tempfile.TemporaryDirectory() as raw:
        tmp = Path(raw)
        with _patched(tmp) as (src, seen):
            external = tmp / "已有字幕.srt"
            external.write_text(
                "1\n00:00:01,000 --> 00:00:03,000\nこんにちは\n\n"
                "2\n00:00:04,000 --> 00:00:09,000\n元気ですか\n",
                encoding="utf-8")
            outputs = _run(src, tmp, subtitle_source="existing",
                           external_subtitle=external)
            assert [s.text for s in outputs.segments] == \
                ["こんにちは", "元気ですか"]
            assert _names(tmp / "out") == ["片子_字幕版.mp4"]


def test_atomic_publish_and_deterministic_name():
    with tempfile.TemporaryDirectory() as raw:
        tmp = Path(raw)
        assert deterministic_output_path(tmp, "片子") == tmp / "片子_字幕版.mp4"
        final = tmp / "out" / "片子_字幕版.mp4"
        final.parent.mkdir()
        final.write_bytes(b"OLD")
        temp = tmp / "cache" / "片子_字幕版.exporting.mp4"
        temp.parent.mkdir()
        temp.write_bytes(b"NEW")
        assert atomic_publish(temp, final) == final
        assert final.read_bytes() == b"NEW"
        assert not temp.exists()
        assert _names(tmp / "out") == ["片子_字幕版.mp4"]


if __name__ == "__main__":
    tests = [(name, fn) for name, fn in sorted(globals().items())
             if name.startswith("test_") and callable(fn)]
    failed = 0
    for name, fn in tests:
        try:
            fn()
            print(f"PASS {name}")
        except Exception as exc:  # noqa: BLE001
            failed += 1
            print(f"FAIL {name}: {exc!r}")
    print(f"{len(tests) - failed}/{len(tests)} passed")
    sys.exit(1 if failed else 0)
