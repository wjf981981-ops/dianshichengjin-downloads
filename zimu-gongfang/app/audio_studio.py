from __future__ import annotations

import json
import os
import subprocess
import sys
import tkinter as tk
from pathlib import Path
from tkinter import filedialog, messagebox, simpledialog, ttk

from .audio_repair import (EQ_FREQS, PRESET_NAMES, RepairParams,
                           all_templates, delete_user_template,
                           preset_params, repair_audio, save_user_template,
                           templates_dir)
from .autotune import KEYS, autotune
from .pitch_info import KEY_OPTIONS, parse_key_option
from .voice_convert import convert_voice


class RepairMixin:
    """爱飞修音主界面修音区：模板下拉 + 素材模式 + 一键/高级修音，
    下一行变声。row 为起始行。"""

    def _build_repair_row(self, audio, row: int = 0) -> None:
        ttk.Label(audio, text="修音模板").grid(row=row, column=0, padx=6, pady=6)
        self.repair_preset = tk.StringVar(value="抒情男声混音")
        self.repair_box = ttk.Combobox(
            audio, textvariable=self.repair_preset, width=18,
            values=list(all_templates()))
        self.repair_box.grid(row=row, column=1)
        self.repair_box.bind("<KeyRelease>", self._search_repair)
        self.repair_mode = tk.StringVar(value="自动")
        ttk.Combobox(audio, textvariable=self.repair_mode, width=7,
                     state="readonly",
                     values=["自动", "歌声", "说话"]).grid(row=row, column=2)
        ttk.Button(audio, text="一键修音", command=self._repair).grid(
            row=row, column=3, padx=6)
        ttk.Button(audio, text="高级修音", command=self._advanced).grid(
            row=row, column=4, padx=6)
        ttk.Label(audio, text="变声").grid(row=row + 1, column=0, padx=6, pady=6)
        from .voice_effects import VOICE_PRESETS
        self.voice_preset = tk.StringVar(value="萝莉音")
        ttk.Combobox(audio, textvariable=self.voice_preset, width=12,
                     state="readonly",
                     values=list(VOICE_PRESETS)).grid(row=row + 1, column=1)
        ttk.Button(audio, text="变声导出", command=self._voice_change).grid(
            row=row + 1, column=2, padx=6)
        ttk.Label(audio, text="原调").grid(
            row=row + 2, column=0, padx=6, pady=6)
        self.key_option = tk.StringVar(value="自动检测")
        ttk.Combobox(audio, textvariable=self.key_option, width=10,
                     state="readonly", values=KEY_OPTIONS).grid(
            row=row + 2, column=1, sticky="w")
        ttk.Label(audio, text="修正强度").grid(
            row=row + 2, column=2, padx=(10, 2))
        self.tune_strength = tk.DoubleVar(value=100)
        self.strength_label = ttk.Label(audio, text="100%", width=5)
        ttk.Scale(audio, from_=0, to=100, variable=self.tune_strength,
                  length=150,
                  command=lambda _v: self.strength_label.configure(
                      text=f"{self.tune_strength.get():.0f}%")).grid(
            row=row + 2, column=3)
        self.strength_label.grid(row=row + 2, column=4)
        ttk.Button(audio, text="自动修准（锁原调）",
                   command=self._auto_tune_locked).grid(
            row=row + 2, column=5, padx=6)

    def _search_repair(self, _event=None) -> None:
        keyword = self.repair_preset.get().strip()
        names = list(all_templates())
        self.repair_box.configure(
            values=[n for n in names if keyword in n] or names)

    def _advanced(self) -> None:
        window = tk.Toplevel(self)
        window.title("高级修音")
        window.geometry("360x320")
        for label, command in [
                ("专业修音台", self._open_studio),
                ("音符编辑", self._note_editor),
                ("实时修音", self._realtime),
                ("AI音色转换", self._voice_convert)]:
            ttk.Button(window, text=label, width=24,
                       command=lambda c=command: (window.destroy(), c())).pack(
                pady=10)

    def _repair(self) -> None:
        source = self._source_path()
        if source is None:
            return
        from .audio_repair import one_click_repair
        template = self.repair_preset.get()
        mode = self.repair_mode.get()
        key, minor = parse_key_option(self.key_option.get())
        strength = float(self.tune_strength.get()) / 100.0
        out = self._out_dir()
        self._run_task(lambda r, log, prog: one_click_repair(
            source, out, template, r, log, prog, mode=mode, key=key,
            minor=minor, strength=strength))

    def _auto_tune_locked(self) -> None:
        """自动修：检测/锁定原调后，每音按修正强度吸附调内音。"""
        source = self._source_path()
        if source is None:
            return
        key, minor = parse_key_option(self.key_option.get())
        strength = float(self.tune_strength.get()) / 100.0
        out = self._out_dir()
        self._run_task(lambda r, log, prog: autotune(
            source, out, key, minor, strength, r, log, prog))

    def _open_studio(self) -> None:
        source = self._source_path()
        if source is None:
            return
        AudioStudio(self, source, Path(self.output_var.get().strip()),
                    self._run_task)

    def _voice_convert(self) -> None:
        from .voice_manager import VoiceManagerWindow
        source = None
        text = self.source_var.get().strip()
        if text and Path(text).exists():
            source = Path(text)
        VoiceManagerWindow(self, source,
                           Path(self.output_var.get().strip()),
                           self._run_task)

    def _voice_change(self) -> None:
        source = self._source_path()
        if source is None:
            return
        from .voice_effects import voice_change
        preset, out = self.voice_preset.get(), self._out_dir()
        self._run_task(lambda r, log, prog: voice_change(
            source, out, preset, r, log, prog))

    def _note_editor(self) -> None:
        source = self._source_path()
        if source is None:
            return
        from .note_editor import NoteEditorWindow
        NoteEditorWindow(
            self, source, self._out_dir(), self._run_task,
            key_option=self.key_option.get(),
            strength=float(self.tune_strength.get()))

    def _realtime(self) -> None:
        from .realtime_tune import RealtimeTuneWindow
        RealtimeTuneWindow(self)


class AudioStudio(tk.Toplevel):
    """专业修音台：均衡/压缩/门/限音/降噪/音高/混响/宽度/响度/音准。"""

    def __init__(self, master, source: Path, output_dir: Path, run_task) -> None:
        super().__init__(master)
        self.title("专业修音")
        self.geometry("980x680")
        self.source, self.output_dir, self.run_task = source, output_dir, run_task
        self.vars: dict[str, tk.DoubleVar] = {}
        self._build()
        self._apply_params(preset_params("人声清晰"))

    def _slider(self, parent, row, col, key, label, lo, hi, fmt="{:.0f}"):
        ttk.Label(parent, text=label).grid(row=row, column=col, padx=4, pady=3,
                                           sticky="w")
        var = tk.DoubleVar(value=0)
        self.vars[key] = var
        value = ttk.Label(parent, text="0", width=7)
        ttk.Scale(parent, from_=lo, to=hi, variable=var, length=130,
                  command=lambda _v, k=key, f=fmt, lab=value:
                  lab.configure(text=f.format(self.vars[k].get()))).grid(
            row=row, column=col + 1)
        value.grid(row=row, column=col + 2)

    def _build(self) -> None:
        top = ttk.Frame(self)
        top.pack(fill="x", padx=8, pady=6)
        ttk.Label(top, text="模板").pack(side="left")
        self.template_var = tk.StringVar(value="人声清晰")
        self.template_box = ttk.Combobox(
            top, textvariable=self.template_var, width=18,
            values=list(all_templates()))
        self.template_box.bind(
            "<KeyRelease>",
            lambda _e: self.template_box.configure(values=[
                n for n in all_templates()
                if self.template_var.get().strip() in n]
                or list(all_templates())))
        self.template_box.pack(side="left", padx=6)
        self.template_box.bind("<<ComboboxSelected>>",
                               lambda _e: self._apply_params(
                                   preset_params(self.template_var.get())))
        for text, cmd in [("另存为我的模板", self._save_template),
                          ("删除模板", self._delete_template),
                          ("导入模板", self._import_template),
                          ("导出模板", self._export_template),
                          ("全部重置", lambda: self._apply_params(RepairParams()))]:
            ttk.Button(top, text=text, command=cmd).pack(side="left", padx=4)

        eq = ttk.LabelFrame(self, text="十段均衡器（dB）")
        eq.pack(fill="x", padx=8, pady=4)
        for i, freq in enumerate(EQ_FREQS):
            label = f"{freq // 1000}k" if freq >= 1000 else str(freq)
            self._slider(eq, 0, i * 3, f"eq{i}", label, -12, 12, "{:+.0f}")

        body = ttk.Frame(self)
        body.pack(fill="both", expand=True, padx=8)
        left = ttk.LabelFrame(body, text="动态与修复")
        left.pack(side="left", fill="both", expand=True, padx=4)
        rows = [("comp_threshold", "压缩阈值 dB", -40, 0, "{:.0f}"),
                ("comp_ratio", "压缩比", 1, 10, "{:.1f}"),
                ("comp_attack", "启动 ms", 1, 200, "{:.0f}"),
                ("comp_release", "释放 ms", 20, 1000, "{:.0f}"),
                ("gate_threshold", "噪声门 dB", -60, 0, "{:.0f}"),
                ("limiter_db", "限音上限 dB", -12, 0, "{:.1f}"),
                ("denoise", "降噪强度", 0, 40, "{:.0f}"),
                ("highpass", "高通 Hz", 0, 300, "{:.0f}")]
        for row, (key, label, lo, hi, fmt) in enumerate(rows):
            self._slider(left, row, 0, key, label, lo, hi, fmt)
        self.declick = tk.BooleanVar()
        self.declip = tk.BooleanVar()
        ttk.Checkbutton(left, text="去爆音", variable=self.declick).grid(
            row=8, column=0, pady=4)
        ttk.Checkbutton(left, text="去削波", variable=self.declip).grid(
            row=8, column=1, pady=4)
        self.deess = tk.BooleanVar()
        self.hum_notch = tk.BooleanVar()
        ttk.Checkbutton(left, text="去齿音", variable=self.deess).grid(
            row=9, column=0, pady=4)
        ttk.Checkbutton(left, text="去嗡嗡声", variable=self.hum_notch).grid(
            row=9, column=1, pady=4)
        ttk.Label(left, text="频谱降噪").grid(row=10, column=0, pady=4)
        self.spectral_var = tk.StringVar(value="关")
        ttk.Combobox(left, textvariable=self.spectral_var, width=8,
                     state="readonly",
                     values=["关", "轻", "中", "强"]).grid(row=10, column=1)
        self.ai_denoise = tk.BooleanVar(value=False)  # 实验功能，默认关
        ttk.Checkbutton(left, text="AI降噪（实验）",
                        variable=self.ai_denoise).grid(row=11, column=0,
                                                       pady=4)

        right = ttk.LabelFrame(body, text="音高 / 空间 / 响度")
        right.pack(side="left", fill="both", expand=True, padx=4)
        rows = [("pitch_semitones", "音高半音", -12, 12, "{:+.1f}"),
                ("reverb", "混响量", 0, 1, "{:.2f}"),
                ("width", "立体声宽度", 0, 2, "{:.2f}"),
                ("loudness_lufs", "响度 LUFS", -30, 0, "{:.0f}")]
        for row, (key, label, lo, hi, fmt) in enumerate(rows):
            self._slider(right, row, 0, key, label, lo, hi, fmt)
        ttk.Label(right, text="自动音准调式").grid(row=4, column=0, pady=6)
        self.key_var = tk.StringVar(value="自动")
        ttk.Combobox(right, textvariable=self.key_var, width=8, state="readonly",
                     values=["自动"] + [f"{k}大调" for k in KEYS]
                     + [f"{k}小调" for k in KEYS]).grid(row=4, column=1)
        self._slider(right, 5, 0, "autotune_strength", "音准强度", 0, 1, "{:.2f}")
        ttk.Button(right, text="自动修音准", command=self._autotune).grid(
            row=6, column=0, pady=8)
        ttk.Label(right, text="母带采样率").grid(row=7, column=0, pady=6)
        self.sample_rate_var = tk.StringVar(value="48000")
        ttk.Combobox(right, textvariable=self.sample_rate_var, width=8,
                     state="readonly",
                     values=["48000", "44100"]).grid(row=7, column=1)

        bottom = ttk.Frame(self)
        bottom.pack(fill="x", padx=8, pady=8)
        ttk.Button(bottom, text="试听前15秒", command=self._preview).pack(side="left")
        ttk.Button(bottom, text="导出修音", command=self._export).pack(
            side="left", padx=10)

    def _apply_params(self, params: RepairParams) -> None:
        for i, gain in enumerate(params.eq):
            self.vars[f"eq{i}"].set(gain)
        for key in ("comp_threshold", "comp_ratio", "comp_attack",
                    "comp_release", "gate_threshold", "limiter_db",
                    "denoise", "highpass", "pitch_semitones", "reverb",
                    "width", "loudness_lufs"):
            self.vars[key].set(getattr(params, key))
        self.vars["autotune_strength"].set(0.8)
        self.declick.set(params.declick)
        self.declip.set(params.declip)
        self.deess.set(params.deess)
        self.hum_notch.set(params.hum_notch)
        self.spectral_var.set(["关", "轻", "中", "强"][params.spectral_denoise])
        self.ai_denoise.set(params.ai_denoise)
        self.sample_rate_var.set(str(params.sample_rate))
        self.slap = params.slap_delay
        self._refresh_labels()

    def _refresh_labels(self) -> None:
        for var in self.vars.values():
            var.set(var.get())

    def collect_params(self) -> RepairParams:
        get = lambda k: float(self.vars[k].get())  # noqa: E731
        return RepairParams(
            eq=[get(f"eq{i}") for i in range(10)],
            highpass=int(get("highpass")),
            comp_threshold=get("comp_threshold"), comp_ratio=get("comp_ratio"),
            comp_attack=get("comp_attack"), comp_release=get("comp_release"),
            gate_threshold=get("gate_threshold"), limiter_db=get("limiter_db"),
            denoise=get("denoise"), declick=self.declick.get(),
            declip=self.declip.get(), pitch_semitones=get("pitch_semitones"),
            reverb=get("reverb"), slap_delay=getattr(self, "slap", False),
            width=get("width"), loudness_lufs=get("loudness_lufs"),
            deess=self.deess.get(), hum_notch=self.hum_notch.get(),
            spectral_denoise=["关", "轻", "中", "强"].index(
                self.spectral_var.get()),
            ai_denoise=self.ai_denoise.get(),
            sample_rate=int(self.sample_rate_var.get()))

    def _refresh_templates(self) -> None:
        self.template_box.configure(values=list(all_templates()))

    def _save_template(self) -> None:
        name = simpledialog.askstring("另存为我的模板", "模板名字", parent=self)
        if name:
            save_user_template(name.strip(), self.collect_params())
            self._refresh_templates()
            self.template_var.set(name.strip())

    def _delete_template(self) -> None:
        if delete_user_template(self.template_var.get()):
            self._refresh_templates()
            self.template_var.set("人声清晰")
            self._apply_params(preset_params("人声清晰"))
        else:
            messagebox.showinfo("专业修音", "内置模板不能删除", parent=self)

    def _import_template(self) -> None:
        path = filedialog.askopenfilename(
            parent=self, title="导入修音模板",
            filetypes=[("模板", "*.json"), ("所有文件", "*.*")])
        if not path:
            return
        try:
            params = RepairParams.from_dict(
                json.loads(Path(path).read_text(encoding="utf-8")))
        except Exception:
            messagebox.showerror("专业修音", "这个模板文件读不了", parent=self)
            return
        name = Path(path).stem.removeprefix("修音-")
        save_user_template(name, params)
        self._refresh_templates()
        self.template_var.set(name)
        self._apply_params(params)

    def _export_template(self) -> None:
        path = filedialog.asksaveasfilename(
            parent=self, title="导出修音模板", defaultextension=".json",
            initialfile=f"修音-{self.template_var.get()}.json",
            filetypes=[("模板", "*.json")])
        if path:
            Path(path).write_text(
                json.dumps(self.collect_params().to_dict(),
                           ensure_ascii=False, indent=1), encoding="utf-8")

    def _preview(self) -> None:
        params, source, out = self.collect_params(), self.source, self.output_dir
        out.mkdir(parents=True, exist_ok=True)

        def job(runner, log, prog):
            result = repair_audio(source, out, params, runner, log, prog,
                                  preview_seconds=15)
            if sys.platform.startswith("win"):
                os.startfile(result)  # noqa: S606 系统默认播放器
            else:
                subprocess.Popen(["xdg-open", str(result)])
            return result

        self.run_task(job)

    def _export(self) -> None:
        params, source, out = self.collect_params(), self.source, self.output_dir
        out.mkdir(parents=True, exist_ok=True)
        self.run_task(lambda r, log, prog: repair_audio(
            source, out, params, r, log, prog))

    def _autotune(self) -> None:
        text = self.key_var.get()
        key = "自动" if text == "自动" else text[:-2]
        minor = text.endswith("小调")
        strength = float(self.vars["autotune_strength"].get())
        source, out = self.source, self.output_dir
        out.mkdir(parents=True, exist_ok=True)
        self.run_task(lambda r, log, prog: autotune(
            source, out, key, minor, strength, r, log, prog))
