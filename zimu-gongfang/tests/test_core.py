import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.media import MediaInfo, build_video_filter, target_size
from app.models import Segment, WatermarkBox
from app.subtitles import write_ass, write_srt


def test_target_size():
    assert target_size(1920, 1080, "2K") == (2560, 1440)
    assert target_size(1080, 1920, "2K") == (1440, 2560)
    assert target_size(1279, 719, "原分辨率") == (1278, 718)


def test_filter_order(tmp_path):
    info = MediaInfo(60, 1280, 720, True, True)
    vf = build_video_filter(info, [WatermarkBox(1100, 30, 140, 40)], "2K",
                            tmp_path / "a.ass")
    assert vf.index("delogo") < vf.index("scale=2560:1440") < vf.index("subtitles")


def test_subtitle_files(tmp_path):
    segs = [Segment(1.0, 3.5, "你好世界", {"ko": "안녕 세상", "en": "Hello world"})]
    srt = write_srt(tmp_path / "x.srt", segs, "ko", "zh")
    assert "안녕 세상" in srt.read_text(encoding="utf-8-sig")
    ass = write_ass(tmp_path / "x.ass", segs, "ko", "zh", 2560, 1440)
    text = ass.read_text(encoding="utf-8-sig")
    assert "안녕 세상" in text and "你好世界" in text
