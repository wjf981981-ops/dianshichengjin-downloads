"""第八轮测试（GPT 第七轮必须修复项）。

1) QC 状态闭环弹窗判定 2) 交付规格硬门 3) 单声道阈值统一三类
4) 静音独立判定 5) 滑音/句尾/过渡保护+调式低置信 6) 画像可信度。
真人声验收集需用户样本，本轮不做。
"""
import statistics
import subprocess
import sys
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.audio_repair import RepairOutput, RepairParams, repair_audio
from app.autotune import _segments, auto_detect_key_conf, autotune, detect_notes
from app.master_qc import QCSpec, completion_verdict, qc_check
from app.pipeline import Runner
from app.voice_profile import analyze_voice

LOG = lambda s: None  # noqa: E731
PROG = lambda p: None  # noqa: E731


def _ffmpeg(*args):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *args], check=True)


def _stereo(path, left, right, seconds=4):
    _ffmpeg("-f", "lavfi", "-i", f"sine=frequency={left}:duration={seconds}",
            "-f", "lavfi", "-i", f"sine=frequency={right}:duration={seconds}",
            "-filter_complex",
            "[0:a]volume=0.2[l];[1:a]volume=0.2[r];[l][r]join=inputs=2"
            ":channel_layout=stereo[a]",
            "-map", "[a]", "-ar", "48000", str(path))
    return path


def _with_qc(status):
    out = RepairOutput(f"/tmp/{status}.wav")

    class _QC:
        pass
    out.qc = _QC()
    out.qc.status = status
    return out


# 1) QC 状态闭环：弹窗判定与日志同一文案来源
def test_completion_verdict_levels():
    level, text = completion_verdict([_with_qc("PASS")])
    assert level == "PASS" and "合格完成" in text
    level, text = completion_verdict([_with_qc("REVIEW")])
    assert level == "REVIEW" and "待人工审核" in text
    assert "不要发行交付" in text
    level, text = completion_verdict([_with_qc("FAIL")])
    assert level == "FAIL" and "不合格" in text and "禁止发行交付" in text
    # 多成品取最差；无 QC 普通任务照常完成
    assert completion_verdict([_with_qc("PASS"),
                               _with_qc("FAIL")])[0] == "FAIL"
    assert completion_verdict([Path("/tmp/x.mp4")])[0] == "NONE"


def test_gui_done_uses_qc_verdict():
    src = (Path(__file__).resolve().parent.parent
           / "app" / "gui_common.py").read_text(encoding="utf-8")
    assert "completion_verdict(payload)" in src
    assert "showerror" in src and "showwarning" in src


# 2) 交付规格硬门：实际编码/位深/采样率/声道不符不 PASS
def test_delivery_spec_hard_gate(tmp_path):
    wav16 = _stereo(tmp_path / "a.wav", 440, 440)
    _ffmpeg("-i", str(wav16), "-c:a", "pcm_s16le", "-ar", "44100",
            str(tmp_path / "b.wav"))
    spec = QCSpec(target_lufs=None, expected_codec="pcm_s24le",
                  expected_bit_depth=24, expected_sample_rate=48000,
                  expected_channels=2)
    result = qc_check(tmp_path / "b.wav", spec)
    by_name = {c.name: c for c in result.checks}
    assert by_name["交付规格"].status == "FAIL"
    assert "位深" in by_name["交付规格"].detail
    assert "采样率" in by_name["交付规格"].detail
    assert result.status == "FAIL"
    # 规格一致才 PASS 这一项（单声道素材查声道不符）
    mono = tmp_path / "mono.wav"
    _ffmpeg("-f", "lavfi", "-i", "sine=frequency=440:duration=4",
            "-af", "volume=0.2", "-ac", "1", "-ar", "48000",
            "-c:a", "pcm_s24le", str(mono))
    result = qc_check(mono, spec)
    by_name = {c.name: c for c in result.checks}
    assert by_name["交付规格"].status == "FAIL"
    assert "声道" in by_name["交付规格"].detail
    ok_spec = QCSpec(target_lufs=None, expected_codec="pcm_s24le",
                     expected_bit_depth=24, expected_sample_rate=48000,
                     expected_channels=1)
    result = qc_check(mono, ok_spec)
    by_name = {c.name: c for c in result.checks}
    assert by_name["交付规格"].status == "PASS", result.summary()


def test_repair_output_spec_checked(tmp_path):
    src = _stereo(tmp_path / "src.wav", 440, 440)
    params = RepairParams(loudness_lufs=-14, limiter_db=-1,
                          sample_rate=44100)
    out = repair_audio(src, tmp_path, params, Runner(), LOG, PROG,
                       audio_fmt="FLAC")
    by_name = {c.name: c.status for c in out.qc.checks}
    assert by_name["交付规格"] == "PASS", out.qc.summary()
    assert out.qc.stats["stream"]["codec"] == "flac"
    assert out.qc.stats["stream"]["bit_depth"] == 24


# 3) 单声道兼容：反相 FAIL / 偏宽 REVIEW / 严重抵消 FAIL / 同相 PASS
def test_mono_compat_three_cases(tmp_path):
    cases = {}
    anti = tmp_path / "anti.wav"
    _ffmpeg("-f", "lavfi", "-i", "sine=frequency=440:duration=4",
            "-af", "volume=0.2,pan=stereo|c0=c0|c1=-1*c0",
            "-ar", "48000", str(anti))
    cases["反相"] = anti
    cases["偏宽"] = _stereo(tmp_path / "wide.wav", 440, 554)
    severe = tmp_path / "severe.wav"
    _ffmpeg("-f", "lavfi", "-i", "sine=frequency=440:duration=4",
            "-f", "lavfi", "-i", "sine=frequency=880:duration=4",
            "-filter_complex",
            "[0:a]volume=0.3,pan=stereo|c0=c0|c1=-0.95*c0[s];"
            "[1:a]volume=0.05,pan=stereo|c0=c0|c1=c0[t];"
            "[s][t]amix=inputs=2:normalize=0[a]",
            "-map", "[a]", "-ar", "48000", str(severe))
    cases["严重抵消"] = severe
    cases["同相"] = _stereo(tmp_path / "same.wav", 440, 440)
    expect = {"反相": "FAIL", "偏宽": "REVIEW",
              "严重抵消": "FAIL", "同相": "PASS"}
    for name, path in cases.items():
        result = qc_check(path, QCSpec(target_lufs=None))
        by_name = {c.name: c for c in result.checks}
        assert by_name["单声道兼容"].status == expect[name], (
            name, result.summary())
    severe_qc = qc_check(severe, QCSpec(target_lufs=None))
    assert severe_qc.mono_compat["mono_loss_db"] <= -6


# 4) 静音独立判定：长头/长尾/中段 REVIEW，全静音 FAIL，正常 PASS
def test_silence_independent_cases(tmp_path):
    def tone_silence(name, af):
        path = tmp_path / name
        _ffmpeg("-f", "lavfi", "-i", "sine=frequency=440:duration=4",
                "-af", af, "-ar", "48000", str(path))
        return path
    pan = ",pan=stereo|c0=c0|c1=c0"
    cases = {
        "长头": (tone_silence("lead.wav",
                             f"volume=0.2,adelay=3000:all=1{pan}"), "REVIEW"),
        "长尾": (tone_silence("trail.wav",
                             f"volume=0.2,apad=pad_dur=3{pan}"), "REVIEW"),
        "正常": (tone_silence("ok.wav", f"volume=0.2{pan}"), "PASS"),
    }
    inner = tmp_path / "inner.wav"
    _ffmpeg("-f", "lavfi", "-i", "sine=frequency=440:duration=2",
            "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo:d=6",
            "-f", "lavfi", "-i", "sine=frequency=440:duration=2",
            "-filter_complex",
            "[0:a]volume=0.2,pan=stereo|c0=c0|c1=c0[a];"
            "[2:a]volume=0.2,pan=stereo|c0=c0|c1=c0[c];"
            "[a][1:a][c]concat=n=3:v=0:a=1[out]",
            "-map", "[out]", "-ar", "48000", str(inner))
    cases["中段"] = (inner, "REVIEW")
    silent = tmp_path / "silent.wav"
    _ffmpeg("-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo:d=4",
            "-ar", "48000", str(silent))
    cases["全静音"] = (silent, "FAIL")
    for name, (path, expect) in cases.items():
        result = qc_check(path, QCSpec(target_lufs=None))
        by_name = {c.name: c for c in result.checks}
        assert by_name["静音段"].status == expect, (name, result.summary())
    lead = qc_check(cases["长头"][0], QCSpec(target_lufs=None))
    assert lead.stats["lead_silence_s"] > 2.5
    assert lead.stats["trail_silence_s"] < 0.5
    inner_qc = qc_check(inner, QCSpec(target_lufs=None))
    assert inner_qc.stats["inner_silence_max_s"] > 5.5


# 5) 音准保护：滑音保形两端落正音、句尾下滑不掰回、调式低置信
def _glide_wav(path, points, seconds_each=0.8, rate=44100):
    """points: [(起始MIDI, 结束MIDI), ...] 每段线性滑音/稳定音。"""
    import numpy as np
    chunks, phase = [], 0.0
    for start_midi, end_midi in points:
        n = int(rate * seconds_each)
        midi = np.linspace(start_midi, end_midi, n)
        freq = 440 * 2 ** ((midi - 69) / 12)
        phase = phase + np.cumsum(2 * np.pi * freq / rate)
        t = np.arange(n) / rate
        env = np.minimum(1, np.minimum(t * 20, (seconds_each - t) * 20))
        chunks.append((np.sin(phase) + 0.4 * np.sin(2 * phase))
                      * 0.5 * env)
        phase = phase[-1]
    pcm = (np.concatenate(chunks) * 30000).astype("<i2")
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(rate),
         "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", str(path)],
        input=pcm.tobytes(), check=True)
    return path


def test_glide_preserved_ends_on_pitch(tmp_path):
    # 稳定60.4 → 滑音60.4→64.4 → 稳定64.4：滑行不压成台阶
    src = _glide_wav(tmp_path / "glide.wav",
                     [(60.4, 60.4), (60.4, 64.4), (64.4, 64.4)])
    out = autotune(src, tmp_path, "C", False, 1.0, Runner(), LOG, PROG)
    notes = detect_notes(out, segment=0.05)
    head = [m for s, _e, m in notes if 0.2 <= s < 0.6 and m > 50]
    glide = [m for s, _e, m in notes if 0.85 <= s < 1.55 and m > 50]
    tail = [m for s, _e, m in notes if 1.8 <= s < 2.2 and m > 50]
    assert abs(statistics.median(head) - 60) <= 0.1
    assert abs(statistics.median(tail) - 64) <= 0.1
    # 滑音中段应连续爬升：覆盖中间音高、单调趋势、不是台阶
    assert glide and min(glide) < 61.5 and max(glide) > 62.5
    rises = sum(1 for a, b in zip(glide, glide[1:]) if b >= a - 0.15)
    assert rises / max(1, len(glide) - 1) >= 0.8
    assert max(abs(b - a) for a, b in zip(glide, glide[1:])) < 1.0


def test_phrase_end_fall_not_snapped_back():
    # 稳定音64.4后句尾下滑到63.2再静音：尾巴沿用主音修正量保形
    notes = [(i * 0.1, (i + 1) * 0.1, 64.4) for i in range(8)]
    notes += [(0.8, 0.9, 63.9), (0.9, 1.0, 63.5), (1.0, 1.1, 63.2)]
    notes += [(1.1, 1.2, 0.0), (1.2, 1.3, 0.0)]
    segments = _segments(notes, "C", False, 1.0)
    tail_shift = [sh for s, e, sh in segments if s <= 0.9 < e][0]
    assert abs(tail_shift - (-0.4)) < 0.05  # 与主音同修正，下滑保留
    # 过渡帧：两稳定音之间短过渡取均值不强修
    notes = ([(i * 0.1, (i + 1) * 0.1, 60.4) for i in range(6)]
             + [(0.6, 0.7, 62.0)]
             + [(0.7 + i * 0.1, 0.8 + i * 0.1, 64.4) for i in range(6)])
    segments = _segments(notes, "C", False, 1.0)
    mid_shift = [sh for s, e, sh in segments if s <= 0.65 < e][0]
    assert abs(mid_shift - (-0.4)) < 0.05


def test_key_confidence_low_chromatic():
    # C大调旋律置信度高；十二音平均（无调）置信度低
    tonal = [(i * 0.1, (i + 1) * 0.1, m)
             for i, m in enumerate([60, 62, 64, 65, 67, 69, 71, 72] * 4)]
    key, minor, conf = auto_detect_key_conf(tonal)
    assert (key, minor) == ("C", False) and conf >= 0.5
    atonal = [(i * 0.1, (i + 1) * 0.1, 60 + i % 12) for i in range(48)]
    _k, _m, conf = auto_detect_key_conf(atonal)
    assert conf < 0.5
    # 半音吸附：调外音61.4修到61，不掰进C大调的60/62
    notes = [(i * 0.1, (i + 1) * 0.1, 61.4) for i in range(8)]
    shift = _segments(notes, "C", False, 1.0, chromatic=True)[0][2]
    assert abs(shift - (-0.4)) < 0.01


# 6) 画像可信度：伴奏污染标记，干声不误报
def _write_wav(path, x, rate=48000):
    import numpy as np
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
    return path


def test_profile_accompaniment_risk(tmp_path):
    import numpy as np
    rng = np.random.default_rng(2)
    rate, t = 48000, np.arange(48000 * 6) / 48000
    freq = np.where((t % 3) < 1.5, 200.0, 224.0)
    phase = np.cumsum(2 * np.pi * freq / rate)
    voice = sum(a * np.sin(k * phase)
                for k, a in enumerate([1, .6, .35, .18], 1))
    env = np.convolve(((t % 1.0) < 0.75).astype(float),
                      np.ones(480) / 480, mode="same")
    dry = _write_wav(tmp_path / "dry.wav", voice * env * 0.5)
    # 伴奏：低频贝斯+和弦+宽带噪声鼓组，音量压过人声
    bass = 0.9 * np.sin(2 * np.pi * 55 * t) + 0.7 * np.sin(2 * np.pi * 82 * t)
    chord = sum(0.35 * np.sin(2 * np.pi * f * t)
                for f in (262, 330, 392, 523, 659))
    noise = rng.standard_normal(len(t)) * 0.25
    mixed = _write_wav(tmp_path / "mixed.wav",
                       (voice * env * 0.35 + bass + chord + noise) * 0.35)
    dry_profile = analyze_voice(dry)
    mixed_profile = analyze_voice(mixed)
    assert not dry_profile.accompaniment_risk, dry_profile.report()
    assert mixed_profile.accompaniment_risk, mixed_profile.report()
    assert mixed_profile.confidence < dry_profile.confidence
    assert "可信度不足" in mixed_profile.report()
    assert "疑似伴奏污染" in mixed_profile.labels
