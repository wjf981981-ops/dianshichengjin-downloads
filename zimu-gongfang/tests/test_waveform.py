import subprocess
from pathlib import Path

from app.media import find_tool
from app.waveform_view import compute_peaks


def _synth(tmp_path: Path) -> Path:
    out = tmp_path / "tone.wav"
    # 前1秒 0.8 幅度正弦，后1秒静音，末1秒 0.2 幅度
    subprocess.run(
        [find_tool("ffmpeg"), "-y", "-v", "error",
         "-f", "lavfi", "-i", "sine=frequency=440:duration=1",
         "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono:d=1",
         "-f", "lavfi", "-i", "sine=frequency=440:duration=1",
         "-filter_complex",
         "[0]volume=6.4[a];[2]volume=1.6[b];[a][1][b]concat=n=3:v=0:a=1",
         str(out)], check=True)
    return out


def test_peaks_match_amplitude(tmp_path):
    peaks, duration = compute_peaks(_synth(tmp_path), buckets=300)
    assert abs(duration - 3.0) < 0.1
    third = len(peaks) // 3
    loud = max(h for _l, h in peaks[:third-5])
    silent = max(h for _l, h in peaks[third+5:2 * third-5])
    quiet = max(h for _l, h in peaks[2 * third+5:])
    assert 0.7 < loud <= 0.85
    assert silent < 0.01
    assert 0.15 < quiet <= 0.25
    assert min(l for l, _h in peaks[:third-5]) < -0.7


def test_stereo_channels_and_rms(tmp_path):
    from app.waveform_view import compute_waveform
    out = tmp_path / "stereo.wav"
    # 左声道 0.8 幅度、右声道 0.2 幅度，2 秒
    subprocess.run(
        [find_tool("ffmpeg"), "-y", "-v", "error",
         "-f", "lavfi", "-i", "sine=frequency=440:duration=2",
         "-f", "lavfi", "-i", "sine=frequency=440:duration=2",
         "-filter_complex",
         "[0]volume=6.4[l];[1]volume=1.6[r];[l][r]join=inputs=2:"
         "channel_layout=stereo[a]", "-map", "[a]", str(out)], check=True)
    data = compute_waveform(out, buckets=400)
    assert len(data["channels"]) == 2
    left, right = data["channels"]
    assert left[1].max() > 0.7 and right[1].max() < 0.3
    # RMS 内层约为正弦峰值/√2，且不超峰值
    assert 0.45 < float(left[2].max()) < 0.65
    assert float(left[2].max()) <= float(left[1].max())
