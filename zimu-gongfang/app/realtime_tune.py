from __future__ import annotations

import math
import tkinter as tk
from tkinter import messagebox, ttk
from typing import Callable

from .audio_repair import EQ_FREQS, RepairParams, all_templates, preset_params
from .autotune import snap_midi

LogFn = Callable[[str], None]


def _biquad_peaking(freq: float, gain_db: float, sample_rate: int,
                    q: float = 1.0):
    """RBJ peaking EQ 系数。"""
    import numpy as np
    a = 10 ** (gain_db / 40)
    w = 2 * math.pi * freq / sample_rate
    alpha = math.sin(w) / (2 * q)
    b = np.array([1 + alpha * a, -2 * math.cos(w), 1 - alpha * a])
    a_coef = np.array([1 + alpha / a, -2 * math.cos(w), 1 - alpha / a])
    return b / a_coef[0], a_coef / a_coef[0]


class _Biquad:
    def __init__(self, freq, gain_db, sample_rate):
        self.b, self.a = _biquad_peaking(freq, gain_db, sample_rate)
        self.x1 = self.x2 = self.y1 = self.y2 = 0.0

    def _voice_effect(self, block):
        import numpy as np
        voice = self.voice
        out = block
        if abs(voice.pitch_semitones) >= 0.05:
            factor = 2 ** (voice.pitch_semitones / 12)
            positions = np.arange(len(out)) * factor
            out = np.interp(positions, np.arange(len(out)), out,
                            left=out[0], right=out[-1])
        if voice.ring_mod_hz > 0:
            self._phase = getattr(self, "_phase", 0.0)
            t = (np.arange(len(out)) + self._phase) / self.sample_rate
            self._phase += len(out)
            out = out * np.sin(2 * np.pi * voice.ring_mod_hz * t)
        if voice.distortion > 0:
            drive = 1 + voice.distortion * 8
            out = np.tanh(out * drive) / np.tanh(drive * 0.5)
        return out

    def process(self, block):
        import numpy as np
        out = np.empty_like(block)
        b, a = self.b, self.a
        x1, x2, y1, y2 = self.x1, self.x2, self.y1, self.y2
        for i, x in enumerate(block):
            y = b[0] * x + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2
            out[i] = y
            x2, x1, y2, y1 = x1, x, y1, y
        self.x1, self.x2, self.y1, self.y2 = x1, x2, y1, y2
        return out


class _SchroederReverb:
    """简单 Schroeder 混响：4 comb + 2 allpass（numpy）。"""

    def __init__(self, sample_rate: int, wet: float):
        self.wet = wet
        self.combs = [(self._buf(int(sample_rate * d)), 0, fb)
                      for d, fb in [(0.0297, 0.84), (0.0371, 0.82),
                                    (0.0411, 0.80), (0.0437, 0.78)]]
        self.allpasses = [(self._buf(int(sample_rate * d)), 0)
                          for d in (0.005, 0.0017)]

    @staticmethod
    def _buf(size):
        import numpy as np
        return np.zeros(max(1, size), dtype=np.float64)

    def _voice_effect(self, block):
        import numpy as np
        voice = self.voice
        out = block
        if abs(voice.pitch_semitones) >= 0.05:
            factor = 2 ** (voice.pitch_semitones / 12)
            positions = np.arange(len(out)) * factor
            out = np.interp(positions, np.arange(len(out)), out,
                            left=out[0], right=out[-1])
        if voice.ring_mod_hz > 0:
            self._phase = getattr(self, "_phase", 0.0)
            t = (np.arange(len(out)) + self._phase) / self.sample_rate
            self._phase += len(out)
            out = out * np.sin(2 * np.pi * voice.ring_mod_hz * t)
        if voice.distortion > 0:
            drive = 1 + voice.distortion * 8
            out = np.tanh(out * drive) / np.tanh(drive * 0.5)
        return out

    def process(self, block):
        import numpy as np
        if self.wet <= 0:
            return block
        wet_signal = np.zeros_like(block, dtype=np.float64)
        for idx, (buf, pos, feedback) in enumerate(self.combs):
            for i, x in enumerate(block):
                y = buf[pos]
                buf[pos] = x + y * feedback
                wet_signal[i] += y
                pos = (pos + 1) % len(buf)
            self.combs[idx] = (buf, pos, feedback)
        wet_signal /= len(self.combs)
        for idx, (buf, pos) in enumerate(self.allpasses):
            out = np.empty_like(wet_signal)
            for i, x in enumerate(wet_signal):
                y = -0.5 * x + buf[pos]
                buf[pos] = x + y * 0.5
                out[i] = y
                pos = (pos + 1) % len(buf)
            self.allpasses[idx] = (buf, pos)
            wet_signal = out
        return ((1 - self.wet * 0.5) * block
                + self.wet * 0.5 * wet_signal).astype(block.dtype)


class RealtimeProcessor:
    """实时处理链：噪声门→均衡→压缩→音准修正→混响。"""

    def __init__(self, params: RepairParams, sample_rate: int = 48000,
                 key: str = "C", minor: bool = False,
                 autotune_strength: float = 0.0, voice_preset: str = "原声"):
        self.params = params
        self.sample_rate = sample_rate
        self.key, self.minor = key, minor
        self.autotune_strength = autotune_strength
        self.eq = [_Biquad(f, g, sample_rate)
                   for f, g in zip(EQ_FREQS, params.eq) if abs(g) >= 0.1]
        from .voice_effects import VOICE_PRESETS
        self.voice = VOICE_PRESETS.get(voice_preset, VOICE_PRESETS["原声"])
        if self.voice.autotune_strength:
            self.autotune_strength = max(self.autotune_strength,
                                         self.voice.autotune_strength)
        self.reverb = _SchroederReverb(
            sample_rate, max(params.reverb, self.voice.echo))
        self.envelope = 0.0

    def _gate_and_compress(self, block):
        import numpy as np
        p = self.params
        rms = float(np.sqrt((block ** 2).mean())) if len(block) else 0.0
        self.envelope = max(rms, self.envelope * 0.9)
        level_db = 20 * math.log10(self.envelope + 1e-9)
        gain = 1.0
        if p.gate_threshold < 0 and level_db < p.gate_threshold:
            gain *= 0.1
        if p.comp_threshold < 0 and level_db > p.comp_threshold:
            over = level_db - p.comp_threshold
            gain *= 10 ** (-over * (1 - 1 / p.comp_ratio) / 20)
        return block * gain

    def _pitch_correct(self, block):
        import numpy as np
        if self.autotune_strength <= 0 or len(block) < 512:
            return block
        frame = block - block.mean()
        if float(np.sqrt((frame ** 2).mean())) < 0.01:
            return block
        corr = np.correlate(frame, frame, mode="full")[len(frame) - 1:]
        lo, hi = self.sample_rate // 600, self.sample_rate // 60
        if hi >= len(corr):
            return block
        lag = lo + int(np.argmax(corr[lo:hi]))
        if corr[lag] < 0.3 * corr[0]:
            return block
        midi = 69 + 12 * math.log2((self.sample_rate / lag) / 440)
        shift = (snap_midi(midi, self.key, self.minor) - midi) \
            * self.autotune_strength
        if abs(shift) < 0.03:
            return block
        factor = 2 ** (shift / 12)
        positions = np.arange(len(block)) * factor
        return np.interp(positions, np.arange(len(block)), block,
                         left=block[0], right=block[-1]).astype(block.dtype)

    def _voice_effect(self, block):
        import numpy as np
        voice = self.voice
        out = block
        if abs(voice.pitch_semitones) >= 0.05:
            factor = 2 ** (voice.pitch_semitones / 12)
            positions = np.arange(len(out)) * factor
            out = np.interp(positions, np.arange(len(out)), out,
                            left=out[0], right=out[-1])
        if voice.ring_mod_hz > 0:
            self._phase = getattr(self, "_phase", 0.0)
            t = (np.arange(len(out)) + self._phase) / self.sample_rate
            self._phase += len(out)
            out = out * np.sin(2 * np.pi * voice.ring_mod_hz * t)
        if voice.distortion > 0:
            drive = 1 + voice.distortion * 8
            out = np.tanh(out * drive) / np.tanh(drive * 0.5)
        return out

    def process(self, block):
        """处理一块单声道 float32 音频，返回同长度块。"""
        import numpy as np
        out = np.asarray(block, dtype=np.float64)
        out = self._gate_and_compress(out)
        for band in self.eq:
            out = band.process(out)
        out = self._pitch_correct(out)
        out = self._voice_effect(out)
        out = self.reverb.process(out)
        if self.params.limiter_db < 0:
            limit = 10 ** (self.params.limiter_db / 20)
            out = np.clip(out, -limit, limit)
        return np.clip(out, -1.0, 1.0).astype(np.float32)


def list_devices() -> tuple[list[str], list[str]]:
    try:
        import sounddevice as sd
    except ImportError as exc:
        raise RuntimeError(
            "实时修音组件未安装（sounddevice），请重新运行安装程序") from exc
    inputs, outputs = [], []
    for index, device in enumerate(sd.query_devices()):
        name = device["name"]
        tag = "（虚拟声卡）" if _is_virtual(name) else ""
        if device["max_input_channels"] > 0:
            inputs.append(f"{index}: {name}{tag}")
        if device["max_output_channels"] > 0:
            outputs.append(f"{index}: {name}{tag}")
    return inputs, outputs


def _is_virtual(name: str) -> bool:
    lowered = name.lower()
    return any(k in lowered for k in ("cable", "vb-audio", "virtual"))


class RealtimeTuneWindow(tk.Toplevel):
    """实时修音：麦克风输入→处理→耳机输出。"""

    def __init__(self, master) -> None:
        super().__init__(master)
        self.title("实时修音")
        self.geometry("640x420")
        self.stream = None
        self.monitor_stream = None
        self._build()

    def _build(self) -> None:
        try:
            inputs, outputs = list_devices()
            self.device_error = ""
        except RuntimeError as exc:
            inputs, outputs, self.device_error = [], [], str(exc)
        ttk.Label(self, text="麦克风").pack(anchor="w", padx=10, pady=(10, 2))
        self.input_var = tk.StringVar(value=inputs[0] if inputs else "")
        ttk.Combobox(self, textvariable=self.input_var, values=inputs,
                     state="readonly", width=60).pack(padx=10)
        ttk.Label(self, text="耳机/输出").pack(anchor="w", padx=10, pady=(10, 2))
        self.output_var = tk.StringVar(value=outputs[0] if outputs else "")
        ttk.Combobox(self, textvariable=self.output_var, values=outputs,
                     state="readonly", width=60).pack(padx=10)
        ttk.Label(self, text="修音模板").pack(anchor="w", padx=10, pady=(10, 2))
        self.template_var = tk.StringVar(value="直播人声")
        ttk.Combobox(self, textvariable=self.template_var,
                     values=list(all_templates()), state="readonly",
                     width=24).pack(anchor="w", padx=10)
        ttk.Label(self, text="变声").pack(anchor="w", padx=10, pady=(10, 2))
        from .voice_effects import VOICE_PRESETS
        self.voice_var = tk.StringVar(value="原声")
        ttk.Combobox(self, textvariable=self.voice_var,
                     values=list(VOICE_PRESETS), state="readonly",
                     width=16).pack(anchor="w", padx=10)
        ttk.Label(self, text="音准强度").pack(anchor="w", padx=10, pady=(10, 2))
        self.strength = tk.DoubleVar(value=0.6)
        ttk.Scale(self, from_=0, to=1, variable=self.strength,
                  length=300).pack(anchor="w", padx=10)
        self.live_mode = tk.BooleanVar(value=False)
        ttk.Checkbutton(self, text="直播模式（同时监听耳机）",
                        variable=self.live_mode).pack(anchor="w", padx=10, pady=6)
        if not any("虚拟声卡" in name for name in outputs):
            ttk.Label(self, text="未检测到虚拟声卡").pack(anchor="w", padx=10)
            ttk.Button(self, text="打开 VB-CABLE 官方下载页",
                       command=self._open_cable_page).pack(
                anchor="w", padx=10, pady=4)
        bar = ttk.Frame(self)
        bar.pack(pady=16)
        self.start_btn = ttk.Button(bar, text="开始监听", command=self._start)
        self.start_btn.pack(side="left")
        ttk.Button(bar, text="停止", command=self._stop).pack(side="left", padx=10)
        self.status = ttk.Label(self, text=self.device_error or "未开始")
        self.status.pack(padx=10)
        self.protocol("WM_DELETE_WINDOW", self._close)

    def _open_cable_page(self) -> None:
        import webbrowser
        webbrowser.open("https://vb-audio.com/Cable/")

    def _device_index(self, text: str) -> int | None:
        try:
            return int(text.split(":")[0])
        except (ValueError, IndexError):
            return None

    def _start(self) -> None:
        if self.device_error:
            messagebox.showerror("实时修音", self.device_error, parent=self)
            return
        try:
            import sounddevice as sd
        except ImportError:
            messagebox.showerror(
                "实时修音", "实时修音组件未安装（sounddevice）", parent=self)
            return
        block = 1024
        sample_rate = 48000
        processor = RealtimeProcessor(
            preset_params(self.template_var.get()), sample_rate,
            autotune_strength=float(self.strength.get()),
            voice_preset=self.voice_var.get())

        def callback(indata, outdata, frames, _time, status):
            mono = indata[:, 0] if indata.ndim > 1 else indata
            processed = processor.process(mono)
            queue_obj = getattr(self, "_monitor_queue", None)
            if queue_obj is not None:
                try:
                    queue_obj.put_nowait(processed.copy())
                except Exception:
                    pass
            if outdata.shape[1] > 1:
                outdata[:, 0] = processed
                outdata[:, 1] = processed
            else:
                outdata[:, 0] = processed

        try:
            self.stream = sd.Stream(
                samplerate=sample_rate, blocksize=block, dtype="float32",
                device=(self._device_index(self.input_var.get()),
                        self._device_index(self.output_var.get())),
                callback=callback)
            self.stream.start()
            if self.live_mode.get():
                import queue as _queue
                self._monitor_queue = _queue.Queue(maxsize=8)

                def monitor_callback(outdata, frames, _time, status):
                    try:
                        data = self._monitor_queue.get_nowait()
                    except _queue.Empty:
                        outdata[:] = 0
                        return
                    if outdata.shape[1] > 1:
                        outdata[:, 0] = data
                        outdata[:, 1] = data
                    else:
                        outdata[:, 0] = data

                try:
                    self.monitor_stream = sd.OutputStream(
                        samplerate=sample_rate, blocksize=block,
                        dtype="float32", callback=monitor_callback)
                    self.monitor_stream.start()
                except Exception:
                    self.monitor_stream = None
                    self.status.configure(
                        text="耳机监听没打开，只输出到所选输出设备")
        except Exception as exc:
            self.stream = None
            messagebox.showerror(
                "实时修音",
                f"打不开音频设备（可能被占用或没插麦克风/耳机）：{exc}",
                parent=self)
            return
        latency_ms = block / sample_rate * 1000 * 2
        self.status.configure(
            text=f"监听中，处理延迟约 {latency_ms:.0f} 毫秒"
                 "（另加声卡自身延迟）")
        self.start_btn.configure(state="disabled")

    def _stop(self) -> None:
        if getattr(self, "monitor_stream", None) is not None:
            try:
                self.monitor_stream.stop()
                self.monitor_stream.close()
            except Exception:
                pass
            self.monitor_stream = None
        if self.stream is not None:
            try:
                self.stream.stop()
                self.stream.close()
            except Exception:
                pass
            self.stream = None
        self.status.configure(text="已停止")
        self.start_btn.configure(state="normal")

    def _close(self) -> None:
        self._stop()
        self.destroy()
