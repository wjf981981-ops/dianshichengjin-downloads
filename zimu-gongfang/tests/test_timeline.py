import subprocess
from pathlib import Path

from app.media import find_tool
from app.models import Segment
from app.timeline_view import (compute_audio_peaks, extract_thumbnails,
                               format_ms, normalize_segments, thumb_times)


def test_format_ms_three_digits():
    assert format_ms(0) == "00:00:00.000"
    assert format_ms(3723.4567) == "01:02:03.457"
    assert format_ms(-1) == "00:00:00.000"


def test_thumb_times_cover_duration():
    times = thumb_times(12.0)
    assert len(times) == 25
    assert 0 < times[0] < times[-1] < 12.0
    assert len(thumb_times(5 * 3600)) == 48      # 长片封顶
    assert thumb_times(0) == []


def test_normalize_segments_translation_and_sort():
    segments = [
        Segment(3.0, 5.5, "第二句", {"ko": "두 번째"}),
        Segment(0.5, 2.5, "第一句", {"ko": "첫 번째"}),
        Segment(6.0, 6.0, "无效"),
    ]
    out = normalize_segments(segments, language="ko")
    assert [s["text"] for s in out] == ["첫 번째", "두 번째"]
    assert out[0]["start"] == 0.5 and out[1]["end"] == 5.5
    assert normalize_segments(segments)[0]["text"] == "第一句"


def _synth_video(tmp_path: Path) -> Path:
    out = tmp_path / "clip.mp4"
    subprocess.run(
        [find_tool("ffmpeg"), "-y", "-v", "error",
         "-f", "lavfi", "-i", "testsrc=size=320x180:rate=10:duration=4",
         "-f", "lavfi", "-i", "sine=frequency=440:duration=4",
         "-filter_complex", "[1]volume=6.4[a]",
         "-map", "0:v", "-map", "[a]", "-c:v", "libx264",
         "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", str(out)],
        check=True)
    return out


def test_thumbnails_and_audio_peaks(tmp_path):
    clip = _synth_video(tmp_path)
    thumbs = extract_thumbnails(clip, 4.0)
    assert len(thumbs) >= 6
    assert all(img.width <= 320 and img.height > 0 for _t, img in thumbs)
    peaks = compute_audio_peaks(clip, buckets=400)
    assert abs(peaks["duration"] - 4.0) < 0.2
    assert float(peaks["maxs"].max()) > 0.5
    assert float(peaks["rms"].max()) > 0.2
