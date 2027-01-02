import sys
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.audio_repair import preset_params
from app.template_library import recommend_template
from app.voice_profile import VoiceProfile, analyze_voice, customize_params

SR = 48000


def _bandnoise(rng, n, lo, hi):
    import numpy as np
    x = rng.standard_normal(n)
    spec = np.fft.rfft(x)
    freqs = np.fft.rfftfreq(n, 1 / SR)
    spec[(freqs < lo) | (freqs > hi)] = 0
    y = np.fft.irfft(spec, n)
    return y / np.std(y)


def _voice(path: Path, f0, harm, breath=0.0, sib=0.0):
    import numpy as np
    rng = np.random.default_rng(1)
    t = np.arange(SR * 6) / SR
    freq = np.where((t % 3) < 1.5, f0, f0 * 1.122)
    phase = np.cumsum(2 * np.pi * freq / SR)
    x = sum(a * np.sin(k * phase) for k, a in enumerate(harm, 1))
    env = ((t % 1.0) < 0.75).astype(float)
    env = np.convolve(env, np.ones(480) / 480, mode="same")
    x = x * env
    if breath:
        x = x + breath * _bandnoise(rng, len(t), 5000, 12000) * env
    if sib:
        burst = ((t % 0.5) < 0.12).astype(float)
        x = x + sib * _bandnoise(rng, len(t), 5500, 8500) * burst
    x = x + 0.004 * rng.standard_normal(len(t))
    x = x / np.max(np.abs(x)) * 0.7
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
    return path


def _profiles(tmp_path):
    cases = {
        "male": _voice(tmp_path / "male.wav", 100,
                       [1, .6, .35, .18, .08, .04]),
        "female": _voice(tmp_path / "female.wav", 240,
                         [1, .7, .55, .45, .4, .35, .3, .25, .2, .15]),
        "breathy": _voice(tmp_path / "breathy.wav", 180,
                          [1, .4, .2, .1], breath=.5),
        "sib": _voice(tmp_path / "sib.wav", 200,
                      [1, .5, .3, .15], sib=1.2),
    }
    return {k: analyze_voice(v) for k, v in cases.items()}


def test_profile_distinguishes_voices(tmp_path):
    p = _profiles(tmp_path)
    assert p["male"].f0_median_hz < 130 < p["female"].f0_median_hz
    assert p["female"].centroid_hz > p["male"].centroid_hz * 2
    assert p["breathy"].breathiness > 0.55
    assert p["male"].breathiness < 0.2
    assert p["sib"].sibilance_peak > 0.5
    assert p["sib"].sibilance_peak > p["male"].sibilance_peak + 0.4
    assert "齿音偏重" in p["sib"].labels
    assert "气声明显" in p["breathy"].labels


def test_customize_params_differ_by_voice(tmp_path):
    p = _profiles(tmp_path)
    made = {}
    for name, profile in p.items():
        rec = recommend_template(profile.f0_median_hz)
        made[name], reasons = customize_params(
            profile, preset_params(rec), "歌声")
        assert reasons
        assert made[name].autotune_strength == 1.0
    # 女声高通高于低沉男声；齿音重开去齿且强度最高
    assert made["female"].highpass > made["male"].highpass + 40
    assert made["sib"].deess and made["sib"].deess_strength >= 0.9
    assert not made["male"].deess
    # 气声降噪收手保气息
    assert made["breathy"].denoise <= 6


def test_customize_is_bounded_micro_adjust():
    base = preset_params("青年男·中音磁性·录音棚")
    wild = VoiceProfile(f0_median_hz=90, centroid_hz=500,
                        mud_ratio=0.6, nasal_ratio=3.0,
                        sibilance_peak=0.9, noise_floor_db=-30,
                        dynamic_range_db=30, harmonic_richness=0.1)
    params, reasons = customize_params(wild, base, "歌声")
    assert abs(params.highpass - base.highpass) <= 30
    for new, old in zip(params.eq, base.eq):
        assert abs(new - old) <= 2.5
        assert -8 <= new <= 8
    # RNNoise 实验降噪默认关，画像定制也不自动启用（GPT 第六轮）
    assert params.deess and not params.ai_denoise
    assert params.denoise <= 30
    assert reasons
