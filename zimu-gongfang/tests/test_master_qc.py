"""第七轮母带质量门专项测试（GPT 第六轮 NO-GO 整改）。"""
import json
import subprocess
import sys
import tracemalloc
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.audio_repair import RepairParams, all_templates, repair_audio
from app.master_qc import QCSpec, qc_check, stream_stats
from app.mastering import mono_compat
from app.pipeline import Runner


def _ffmpeg(*args):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *args], check=True)


def _tone(path, seconds=4, volume=0.2, extra=""):
    _ffmpeg("-f", "lavfi", "-i", f"sine=frequency=440:duration={seconds}",
            "-af", f"volume={volume}{extra},pan=stereo|c0=c0|c1=c0",
            "-ar", "48000", str(path))
    return path


def _probe(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "a:0",
         "-show_entries", "stream=codec_name,sample_rate,bits_per_sample,"
         "bits_per_raw_sample", "-of", "json", str(path)],
        capture_output=True, text=True, check=True).stdout
    return json.loads(out)["streams"][0]


def test_qc_pass_on_mastered_wav24_44100(tmp_path):
    src = _tone(tmp_path / "quiet.wav", volume=0.05)
    logs = []
    params = RepairParams(loudness_lufs=-14, limiter_db=-1,
                          sample_rate=44100)
    out = repair_audio(src, tmp_path, params, Runner(), logs.append,
                       lambda p: None, audio_fmt="WAV")
    assert out.qc is not None and out.qc.status == "PASS", out.qc.summary()
    assert any("母带QC PASS" in line for line in logs)
    info = _probe(out)
    assert info["codec_name"] == "pcm_s24le"  # 24-bit 母带交付
    assert info["sample_rate"] == "44100"     # 采样率选择生效
    # 32-bit float 中间母带保留
    assert out.float_master is not None and out.float_master.exists()
    assert _probe(out.float_master)["codec_name"] == "pcm_f32le"


def test_qc_final_mp3_measured_not_intermediate(tmp_path):
    src = _tone(tmp_path / "quiet.wav", volume=0.05)
    params = RepairParams(loudness_lufs=-14, limiter_db=-1)
    out = repair_audio(src, tmp_path, params, Runner(), lambda s: None,
                       lambda p: None, audio_fmt="MP3")
    assert out.suffix == ".mp3"
    assert out.qc.path == out  # QC 测的是最终 MP3，不是中间 PCM
    assert out.qc.loudness is not None
    assert abs(out.qc.loudness.integrated_lufs - (-14)) <= 1.0
    assert out.qc.loudness.true_peak_dbtp <= -0.7  # 编码后仍受真峰值门管


def test_qc_fail_on_clipped_dc_silence(tmp_path):
    # 削波 + DC 偏移 + 头静音 3 秒：必须 FAIL，不许判合格
    bad = tmp_path / "bad.wav"
    _ffmpeg("-f", "lavfi", "-i", "sine=frequency=440:duration=4",
            "-af", "volume=12,dcshift=0.05,adelay=3000:all=1,"
                   "pan=stereo|c0=c0|c1=c0",
            "-ar", "48000", "-c:a", "pcm_s16le", str(bad))
    logs = []
    result = qc_check(bad, QCSpec(target_lufs=-14), logs.append)
    assert result.status == "FAIL", result.summary()
    by_name = {c.name: c.status for c in result.checks}
    assert by_name["削波"] == "FAIL"
    assert by_name["DC偏移"] in ("REVIEW", "FAIL")
    assert by_name["静音段"] == "REVIEW"
    assert any("母带QC FAIL" in line for line in logs)
    stats = stream_stats(bad)
    assert stats["clip_samples"] > 0 and stats["lead_silence_s"] > 2.5


def test_qc_fail_log_not_shown_as_completed(tmp_path):
    # 不合格成品：日志明示 FAIL，不出现“合格完成”
    src = _tone(tmp_path / "hot.wav", volume=0.9)
    logs = []
    params = RepairParams(loudness_lufs=0)  # 没设响度规格
    out = repair_audio(src, tmp_path, params, Runner(), logs.append,
                       lambda p: None, audio_fmt="WAV16")
    assert out.qc.status in ("REVIEW", "FAIL")
    assert not any("QC PASS" in line for line in logs)
    assert any("不算合格完成" in line for line in logs)
    assert _probe(out)["codec_name"] == "pcm_s16le"  # 16-bit 仅兼容导出


def test_mono_compat_streaming_bounded_memory(tmp_path):
    # 3 分钟立体声 f32 全载入约 69MB；流式统计峰值内存须远低于此
    long_file = tmp_path / "long.wav"
    _ffmpeg("-f", "lavfi", "-i", "sine=frequency=440:duration=180",
            "-af", "volume=0.2,pan=stereo|c0=c0|c1=c0",
            "-ar", "48000", "-c:a", "pcm_s16le", str(long_file))
    tracemalloc.start()
    compat = mono_compat(long_file)
    _, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    assert compat["correlation"] > 0.99
    assert peak < 32 * 1024 * 1024, f"流式峰值内存 {peak / 1e6:.1f}MB 过大"


def test_mono_compat_failure_reported(tmp_path):
    broken = tmp_path / "broken.wav"
    broken.write_bytes(b"not audio at all")
    with pytest.raises(RuntimeError):
        mono_compat(broken)
    result = qc_check(broken, QCSpec())
    assert result.status == "FAIL"  # 测不了即 FAIL，不放行


def test_rnnoise_default_off_everywhere():
    assert not RepairParams().ai_denoise
    offenders = [name for name, p in all_templates().items() if p.ai_denoise]
    assert offenders == [], f"模板默认启用实验降噪：{offenders}"
