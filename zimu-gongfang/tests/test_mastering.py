import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.audio_repair import RepairParams, build_filter, repair_audio
from app.mastering import master_filter, measure_loudness, mono_compat, LoudnessReport
from app.pipeline import Runner


def _tone(path: Path, seconds=3, freq=440, volume=0.2):
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "lavfi",
         "-i", f"sine=frequency={freq}:duration={seconds}",
         "-af", f"volume={volume},pan=stereo|c0=c0|c1=c0",
         "-ar", "48000", str(path)], check=True)
    return path


def test_master_filter_linear_decision():
    quiet = LoudnessReport(-28.0, -19.0, 5.0, -38.0)
    chain, linear = master_filter(quiet, -14.0, -1.0)
    assert linear and "linear=true" in chain and "alimiter" in chain
    hot = LoudnessReport(-16.0, -0.5, 5.0, -26.0)
    chain, linear = master_filter(hot, -9.0, -1.0)
    assert not linear and "linear=false" in chain


def test_repair_mastering_hits_target(tmp_path):
    src = _tone(tmp_path / "quiet.wav", volume=0.05)
    params = RepairParams(loudness_lufs=-14, limiter_db=-1)
    out = repair_audio(src, tmp_path, params, Runner(),
                       lambda s: None, lambda p: None, audio_fmt="WAV")
    report = measure_loudness(out)
    assert abs(report.integrated_lufs - (-14)) <= 1.0
    assert report.true_peak_dbtp <= -0.9


def test_mono_compat_identical_channels(tmp_path):
    src = _tone(tmp_path / "mono.wav")
    compat = mono_compat(src)
    assert compat["correlation"] > 0.99
    assert abs(compat["mono_loss_db"]) < 0.1


def test_deess_and_ai_denoise_in_chain():
    chain = build_filter(RepairParams(deess=True, ai_denoise=True),
                         lambda s: None)
    assert "deesser" in chain
    assert "arnndn" in chain
