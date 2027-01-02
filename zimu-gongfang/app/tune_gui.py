from __future__ import annotations

import tkinter as tk
from pathlib import Path
from tkinter import filedialog, ttk

from .audio_studio import RepairMixin
from .gui_actions import AudioActionsMixin
from .gui_common import ShellMixin
from .media import AUDIO_EXTS, VIDEO_EXTS
from .tutorial import TUNE_STEPS
from .waveform_view import WaveformView


class TuneApp(AudioActionsMixin, RepairMixin, ShellMixin, tk.Tk):
    """爱飞修音：一键修音/专业修音台/音符编辑/实时修音/AI音色转换/
    变声/人声分离/音频转换裁剪拼接变速。与爱飞视频工具共用 app 底层，
    界面简单优先：选文件、选模板、一键修音，高级功能收进「高级修音」。"""

    app_name = "爱飞修音"
    icon_file = "icon_tune.ico"
    start_text = "一键修音"
    tutorial_steps = TUNE_STEPS

    def __init__(self) -> None:
        super().__init__()
        self._init_shell("爱飞修音", "860x640", (720, 520))
        self._build()
        self.after(120, self._poll)

    def _start(self) -> None:  # 底部主按钮就是一键修音
        self._repair()

    def _pick_source(self) -> None:
        exts = " ".join(f"*{e}" for e in sorted(AUDIO_EXTS | VIDEO_EXTS))
        path = filedialog.askopenfilename(
            title="选择歌曲、录音或视频",
            filetypes=[("音频/视频", exts), ("所有文件", "*.*")])
        if path:
            self.source_var.set(path)

    def _on_source_changed(self, *_args) -> None:
        if self._wave_after_id:
            self.after_cancel(self._wave_after_id)
        self._wave_after_id = self.after(400, self._load_waveform)

    def _load_waveform(self) -> None:
        path = Path(self.source_var.get().strip())
        if path.exists() and path.suffix.lower() in AUDIO_EXTS | VIDEO_EXTS:
            self.waveform.load(path, "before")

    def _on_done(self, outputs) -> None:  # 修完切修后轨道对比
        for item in outputs or []:
            path = Path(str(item))
            if path.exists() and path.suffix.lower() in AUDIO_EXTS:
                self.waveform.load(path, "after")
                return

    def _build(self) -> None:
        pad = {"padx": 10, "pady": 6}
        body = self._build_shell()
        self._build_source_rows(
            body, "歌曲/录音", self._pick_source,
            str(Path.home() / "Music" / "爱飞修音输出"))
        self.waveform = WaveformView(body)
        self.waveform.pack(fill="x", **pad)
        tk.Button(
            body, text="音符编辑（拉音调）", command=self._note_editor,
            bg="#d4af37", fg="#111111", activebackground="#f5c542",
            activeforeground="#111111", relief="flat", cursor="hand2",
            font=("Microsoft YaHei UI", 13, "bold"), pady=8,
        ).pack(fill="x", padx=10, pady=(0, 6))
        self._wave_after_id = None
        self.source_var.trace_add("write", self._on_source_changed)

        repair = ttk.LabelFrame(body, text="修音")
        repair.pack(fill="x", **pad)
        self._build_repair_row(repair, row=0)

        separate = ttk.LabelFrame(body, text="人声分离")
        separate.pack(fill="x", **pad)
        ttk.Button(separate, text="分离人声和伴奏",
                   command=self._separate).grid(row=0, column=0, padx=6, pady=6)
        self.four_stems = tk.BooleanVar(value=False)
        ttk.Checkbutton(separate, text="四轨（人声/鼓/贝斯/其他）",
                        variable=self.four_stems).grid(row=0, column=1, padx=6)
        ttk.Button(separate, text="视频转音频",
                   command=self._extract_audio).grid(row=0, column=2, padx=6)
        self.extract_fmt = tk.StringVar(value="MP3")
        ttk.Combobox(separate, textvariable=self.extract_fmt, width=7,
                     state="readonly",
                     values=["MP3", "WAV", "FLAC"]).grid(row=0, column=3, padx=6)

        tools = ttk.LabelFrame(body, text="音频工具")
        tools.pack(fill="x", **pad)
        ttk.Label(tools, text="转换格式").grid(row=0, column=0, padx=6, pady=6)
        self.audio_fmt = tk.StringVar(value="MP3")
        ttk.Combobox(tools, textvariable=self.audio_fmt, width=7,
                     state="readonly",
                     values=["MP3", "WAV", "FLAC", "AAC", "OGG"]).grid(
            row=0, column=1)
        ttk.Button(tools, text="转换音频", command=self._convert_audio).grid(
            row=0, column=2, padx=6)
        ttk.Button(tools, text="拼接音频（多选）",
                   command=self._concat_audios).grid(row=0, column=3, padx=6)
        ttk.Label(tools, text="裁剪开始").grid(row=1, column=0, padx=6, pady=6)
        self.audio_start = tk.StringVar()
        ttk.Entry(tools, textvariable=self.audio_start, width=14).grid(
            row=1, column=1)
        ttk.Label(tools, text="结束").grid(row=1, column=2, padx=(8, 4))
        self.audio_end = tk.StringVar()
        ttk.Entry(tools, textvariable=self.audio_end, width=14).grid(
            row=1, column=3)
        ttk.Label(tools, text="速度").grid(row=1, column=4, padx=(12, 4))
        self.audio_speed = tk.StringVar(value="1.0")
        ttk.Combobox(tools, textvariable=self.audio_speed, width=6,
                     values=["0.25", "0.5", "0.75", "1.0", "1.25", "1.5",
                             "2.0", "3.0", "4.0"]).grid(row=1, column=5)
        ttk.Button(tools, text="裁剪调速音频",
                   command=self._trim_speed_audio).grid(row=1, column=6, padx=6)


def main() -> None:
    TuneApp().mainloop()
