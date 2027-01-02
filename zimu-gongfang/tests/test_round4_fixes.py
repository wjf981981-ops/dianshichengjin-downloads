import math
import subprocess
import sys
import threading
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import app.autotune as autotune_mod
import app.translate as translate_mod
from app.autotune import _smooth_track, autotune, classify_material
from app.media import probe, unique_path
from app.models import Segment
from app.pipeline import Runner, _write_subtitle_files
from app.models import JobOptions
from app.subtitle_style import preset_names
from app.translate import translate_segments

LOG = lambda _t: None
PROG = lambda _v: None


def test_strict_local_no_online_on_partial_missing(tmp_path, monkeypatch):
    """本地部分缺失：绝不调用在线翻译，停止并报告缺失句。"""
    online_calls = []

    class FakeLocal:
        def __init__(self, log):
            pass

        def translate_batch(self, texts, source, target):
            return ["안녕"] + [""] * (len(texts) - 1)  # 只译出第一句

    monkeypatch.setattr(translate_mod, "_LOCAL", None)
    monkeypatch.setattr(
        "app.local_translate.LocalTranslator", FakeLocal)
    # 在线通道若被构造/调用即记录（严格本地下不应发生）
    import types
    fake_deep = types.ModuleType("deep_translator")

    class Boom:
        def __init__(self, *a, **k):
            online_calls.append("constructed")

        def translate(self, text):
            online_calls.append(text)
            return "online"

    fake_deep.GoogleTranslator = Boom
    fake_deep.MyMemoryTranslator = Boom
    monkeypatch.setitem(sys.modules, "deep_translator", fake_deep)

    segs = [Segment(0, 1, "你好", kind="speech"),
            Segment(1, 2, "第二句没译出来", kind="speech"),
            Segment(2, 3, "第三句也没译出来", kind="speech")]
    with pytest.raises(RuntimeError) as exc:
        translate_segments(segs, "zh", ["ko"], tmp_path, LOG,
                           threading.Event(), PROG)  # online 默认 False
    assert "2 句没译出来" in str(exc.value)
    assert "没有发到网上" in str(exc.value)
    assert online_calls == []


def test_unique_path_atomic_concurrent(tmp_path):
    target = tmp_path / "成品.mp4"
    results, lock = [], threading.Lock()

    def grab():
        path = unique_path(target)
        with lock:
            results.append(path)

    threads = [threading.Thread(target=grab) for _ in range(20)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    assert len(set(results)) == 20  # 并发不撞名
    assert target in results
    assert all(p.exists() for p in results)  # 原子占位


def test_unique_path_beyond_999(tmp_path):
    target = tmp_path / "x.srt"
    target.write_text("old", encoding="utf-8")
    for i in range(2, 1002):
        (tmp_path / f"x ({i}).srt").write_text("old", encoding="utf-8")
    path = unique_path(target)
    assert path.name == "x (1002).srt"  # 不退回原路径
    assert target.read_text(encoding="utf-8") == "old"


def test_subtitle_files_no_overwrite(tmp_path):
    source = tmp_path / "片.mp4"
    source.write_bytes(b"x")
    options = JobOptions(source=source, output_dir=tmp_path, targets=["ko"])
    segs = [Segment(0, 1, "你好", {"ko": "안녕"}, kind="speech")]
    first = _write_subtitle_files(options, segs, "zh", "片")
    second = _write_subtitle_files(options, segs, "zh", "片")
    # 单成品确定性文件名：重复导出覆盖同一文件，不增殖 (2)(3)
    assert first["ko"] == second["ko"]
    assert first["ko"].exists() and second["ko"].exists()
    assert "안녕" in first["ko"].read_text(encoding="utf-8-sig")


def test_smooth_track_wide_range_kept():
    # 真实宽音域：低音持续→高八度以上持续→回来，不许移八度
    melody = [60.0] * 10 + [76.0] * 10 + [57.0] * 10 + [72.0] * 10
    assert _smooth_track(melody) == melody
    # 孤立八度误检：单帧跳 +12 被拉回
    glitch = [60.0] * 5 + [72.0] + [60.0] * 5
    fixed = _smooth_track(glitch)
    assert fixed[5] == 60.0
    # 低置信孤立跳变用邻居中位数
    low = [60.0] * 5 + [65.0] + [60.0] * 5
    conf = [0.95] * 5 + [0.3] + [0.95] * 5
    assert _smooth_track(low, conf)[5] == 60.0
    # 高置信真实短跳音保留
    assert _smooth_track(low, [0.95] * 11)[5] == 65.0


def make_melody(path: Path, midis, each=0.5) -> Path:
    import numpy as np
    rate = 44100
    chunks = []
    for midi in midis:
        t = np.arange(int(rate * each)) / rate
        freq = 440 * 2 ** ((midi - 69) / 12)
        chunks.append(0.5 * np.sin(2 * math.pi * freq * t)
                      + 0.2 * np.sin(4 * math.pi * freq * t))
    samples = np.concatenate(chunks)
    pcm = (samples * 30000).astype("<i2")
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(rate),
         "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", str(path)],
        input=pcm.tobytes(), check=True)
    return path


def test_autotune_duration_conserved_multichunk(tmp_path, monkeypatch):
    # 宽音域旋律 + 强制小分块，验证交叉淡化/分块拼接时长守恒
    source = make_melody(tmp_path / "mel.wav",
                         [60.4, 72.4, 57.4, 69.4, 60.4, 76.4, 62.4],
                         each=0.5)
    assert abs(probe(source).duration - 3.5) < 0.05
    monkeypatch.setattr(autotune_mod, "CHUNK_SECONDS", 1.0)
    out = autotune(source, tmp_path, "C", False, 1.0, Runner(), LOG, PROG)
    assert abs(probe(out).duration - 3.5) < 0.05


def test_classify_uncertain():
    # 长持续音占比中间地带 -> 不确定（默认不修音准）
    notes = []
    t = 0.0
    for _ in range(4):  # 4 段 0.6 秒持续音
        for _ in range(6):
            notes.append((t, t + 0.1, 60.0))
            t += 0.1
        for i in range(6):  # 6 帧乱跳
            notes.append((t, t + 0.1, 55 + i * 1.3))
            t += 0.1
    assert classify_material(notes) == "不确定"
    assert classify_material([(0, 0.1, 60.0)] * 3) == "不确定"


def test_style_names_unique():
    names = preset_names()
    assert len(names) == len(set(names))
    assert "亮黄字黑边" in names and "黄字黑边" in names
