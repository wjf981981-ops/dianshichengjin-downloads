from __future__ import annotations

import tkinter as tk
from dataclasses import dataclass
from pathlib import Path
from tkinter import ttk
from typing import Callable

from .audio_repair import available_filters
from .autotune import auto_detect_key, detect_notes, snap_midi
from .media import find_tool, probe, unique_path
from .pitch_info import (KEY_OPTIONS, cents_deviation, format_cents,
                         key_pitch_classes, note_name, parse_key_option,
                         summarize_pitch)

LogFn = Callable[[str], None]
ProgressFn = Callable[[float], None]


@dataclass
class Note:
    start: float
    end: float
    midi: float  # 原始音高
    target: float  # 编辑后音高


def detect_note_blocks(source: Path) -> list[Note]:
    """音高检测后合并成音符块。"""
    notes: list[Note] = []
    for start, end, midi in detect_notes(source):
        if not midi:
            continue
        if notes and abs(notes[-1].midi - midi) < 0.6 \
                and start - notes[-1].end < 0.25:
            notes[-1].end = end
            notes[-1].midi = (notes[-1].midi + midi) / 2
            notes[-1].target = notes[-1].midi
        else:
            notes.append(Note(start, end, midi, midi))
    return notes


def validate_notes(notes: list[Note], duration: float) -> list[Note]:
    """校验音符：不重叠、不超长、起止合法；非法直接报错不导出。"""
    ordered = sorted(notes, key=lambda n: n.start)
    cleaned: list[Note] = []
    for note in ordered:
        if note.end <= note.start:
            raise RuntimeError("有音符结束时间不比开始时间晚，请修正后再导出")
        if note.start < 0 or note.end > duration + 0.05:
            raise RuntimeError("有音符超出音频时长，请拖回范围内再导出")
        if not 24 <= note.target <= 96:
            raise RuntimeError("有音符音高超出可处理范围（C1–C7）")
        if cleaned and note.start < cleaned[-1].end - 0.01:
            raise RuntimeError("音符有重叠，请拖开后再导出")
        cleaned.append(note)
    if not cleaned:
        raise RuntimeError("没有检测到音符")
    return cleaned


def export_notes(source: Path, output_dir: Path, notes: list[Note],
                 vibrato: float, runner, log: LogFn,
                 progress: ProgressFn, strength: float = 1.0) -> Path:
    """按编辑结果分块（60秒）变调交叉淡化拼接导出。"""
    import tempfile
    from .autotune import CHUNK_SECONDS, _render_chunk
    info = probe(source)
    if not info.has_audio:
        raise RuntimeError("这个文件没有声音轨")
    notes = validate_notes(notes, info.duration)
    segments: list[list[float]] = []
    cursor = 0.0
    for note in notes:
        if note.start > cursor + 0.01:
            segments.append([cursor, note.start, 0.0])
        # 修正强度控制拉向原音程度：100%到目标音，50%只拉一半保自然
        shift = ((note.target - note.midi)
                 * max(0.0, min(1.0, strength)) * (1 - vibrato * 0.5))
        segments.append([note.start, note.end,
                         max(-12.0, min(12.0, shift))])
        cursor = max(cursor, note.end)
    if cursor < info.duration - 0.01:
        segments.append([cursor, info.duration, 0.0])
    use_rubber = "rubberband" in available_filters()
    log("正在按音符编辑导出…")
    with tempfile.TemporaryDirectory(prefix=".aifei-note-", dir=output_dir) as tmp:
        tmp_dir = Path(tmp)
        chunk_files = []
        starts = list(range(0, int(info.duration) + 1,
                            int(CHUNK_SECONDS)))
        for index, chunk_start in enumerate(starts):
            chunk_end = min(info.duration, chunk_start + CHUNK_SECONDS)
            if chunk_end - chunk_start < 0.05:
                continue
            part = [[max(s, chunk_start), min(e, chunk_end), sh]
                    for s, e, sh in segments
                    if min(e, chunk_end) > max(s, chunk_start)]
            if not part:
                part = [[chunk_start, chunk_end, 0.0]]
            if part[0][0] > chunk_start:
                part.insert(0, [chunk_start, part[0][0], 0.0])
            if part[-1][1] < chunk_end:
                part.append([part[-1][1], chunk_end, 0.0])
            dest = tmp_dir / f"chunk{index:04d}.flac"
            _render_chunk(source, part, chunk_end - chunk_start, dest,
                          runner, log, progress, use_rubber)
            chunk_files.append(dest)
        listing = tmp_dir / "list.txt"
        listing.write_text(
            "".join(f"file '{p.as_posix()}'\n" for p in chunk_files),
            encoding="utf-8")
        joined = tmp_dir / "joined.flac"
        runner.run_ffmpeg(
            [find_tool("ffmpeg"), "-y", "-v", "error", "-f", "concat",
             "-safe", "0", "-i", str(listing), "-c", "copy", str(joined)],
            info.duration, log, progress)
        if info.has_video:
            output = unique_path(output_dir / f"{source.stem}_音符编辑版.mp4")
            cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
                   "-i", str(source), "-i", str(joined),
                   "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
                   "-c:a", "aac", "-b:a", "256k", "-shortest",
                   "-movflags", "+faststart", str(output)]
        else:
            output = unique_path(output_dir / f"{source.stem}_音符编辑版.wav")
            cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
                   "-i", str(joined), "-c:a", "pcm_s16le", str(output)]
        runner.run_ffmpeg(cmd, info.duration, log, progress)
    log(f"音符编辑导出完成：{output.name}")
    return output


class NoteEditorWindow(tk.Toplevel):
    """音符编辑：钢琴卷帘拖动改音高/时间，双击拉回调内音。"""

    def __init__(self, master, source: Path, output_dir: Path, run_task,
                 key_option: str = "自动检测",
                 strength: float = 100.0) -> None:
        super().__init__(master)
        self.title("音符编辑（拉音调）")
        self.geometry("1100x600")
        self.initial_key_option = key_option
        self.initial_strength = strength
        self.source, self.output_dir, self.run_task = source, output_dir, run_task
        self.notes = detect_note_blocks(source)
        self.summary = summarize_pitch(
            [(n.start, n.end, n.midi) for n in self.notes])
        self.detected_summary = self.summary
        key, minor = parse_key_option(self.initial_key_option)
        if key != "自动":
            from dataclasses import replace
            self.summary = replace(self.summary, key=key, minor=minor,
                                   confidence=1.0)
        self.in_key = key_pitch_classes(self.summary.key,
                                        self.summary.minor)
        self.duration = max((n.end for n in self.notes), default=10.0)
        self.drag: tuple[int, float, float] | None = None
        self.selected: int | None = None
        self._build()
        self._draw()

    def _build(self) -> None:
        bar = ttk.Frame(self)
        bar.pack(fill="x", padx=8, pady=6)
        ttk.Button(bar, text="自动修准（锁原调）",
                   command=self._fix_all).pack(side="left")
        ttk.Label(bar, text="原调").pack(side="left", padx=(14, 4))
        self.key_option = tk.StringVar(value=self.initial_key_option)
        key_box = ttk.Combobox(bar, textvariable=self.key_option, width=10,
                               state="readonly", values=KEY_OPTIONS)
        key_box.pack(side="left")
        key_box.bind("<<ComboboxSelected>>", self._key_changed)
        ttk.Label(bar, text="修正强度").pack(side="left", padx=(14, 4))
        self.strength = tk.DoubleVar(value=self.initial_strength)
        self.strength_label = ttk.Label(
            bar, text=f"{self.initial_strength:.0f}%", width=5)
        ttk.Scale(bar, from_=0, to=100, variable=self.strength,
                  length=130,
                  command=lambda _v: self.strength_label.configure(
                      text=f"{self.strength.get():.0f}%")).pack(side="left")
        self.strength_label.pack(side="left")
        ttk.Label(bar, text="颤音保留").pack(side="left", padx=(14, 4))
        self.vibrato = tk.DoubleVar(value=0.5)
        ttk.Scale(bar, from_=0, to=1, variable=self.vibrato,
                  length=160).pack(side="left")
        ttk.Button(bar, text="导出", command=self._export).pack(
            side="left", padx=16)
        self.status = ttk.Label(
            self, text=f"{self.summary.key_text}　{self.summary.range_text}"
                       f"　检测到 {len(self.notes)} 个音符",
            font=("Microsoft YaHei UI", 11, "bold"))
        self.status.pack(fill="x", padx=8)
        self.canvas = tk.Canvas(self, bg="#14181f", highlightthickness=0)
        self.canvas.pack(fill="both", expand=True, padx=8, pady=8)
        self.canvas.bind("<ButtonPress-1>", self._press)
        self.canvas.bind("<B1-Motion>", self._move)
        self.canvas.bind("<Double-Button-1>", self._double)
        self._draw_after = None; self._last_size = (0,0)
        self.canvas.bind("<Configure>", self._on_configure)

    KEYBOARD_W = 72

    def _geometry(self):
        width = max(100, self.canvas.winfo_width())
        height = max(100, self.canvas.winfo_height())
        midis = [n.target for n in self.notes] or [60]
        low = int(min(midis)) - 4
        high = int(max(midis)) + 4
        return width, height, low, high

    def _y(self, midi: float) -> float:
        _width, height, low, high = self._geometry()
        return height - (midi - low) / (high - low) * height

    def _xy(self, note: Note):
        width, _height, _low, _high = self._geometry()
        plot_w = max(1, width - self.KEYBOARD_W)
        x0 = self.KEYBOARD_W + note.start / self.duration * plot_w
        x1 = self.KEYBOARD_W + note.end / self.duration * plot_w
        return x0, x1, self._y(note.target)

    def _on_configure(self, e) -> None:
        if (e.width, e.height) == self._last_size: return
        self._last_size = (e.width, e.height)
        if self._draw_after is None:
            self._draw_after = self.after_idle(self._draw_idle)
    def _draw_idle(self) -> None:
        self._draw_after = None; self._draw()
    def _draw(self) -> None:
        """双缓冲全量重绘：新帧画完再删旧帧，resize 不闪。"""
        old = self.canvas.find_all()
        try:
            self._draw_grid(); self._draw_notes()
        finally:
            for item in old: self.canvas.delete(item)
    def _draw_notes_only(self) -> None:
        """增量：拖音符只重画音符层，键盘/网格静态层保留。"""
        old = self.canvas.find_withtag("notes")
        self._draw_notes()
        for item in old: self.canvas.delete(item)
    def _draw_grid(self) -> None:
        width, height, low, high = self._geometry()
        row_h = height / max(1, high - low)
        black = {1, 3, 6, 8, 10}
        for midi in range(low, high + 1):
            y = self._y(midi)
            in_key = midi % 12 in self.in_key
            if in_key:  # 调内音整行高亮
                self.canvas.create_rectangle(
                    self.KEYBOARD_W, y - row_h / 2, width, y + row_h / 2,
                    fill="#1d3325", outline="")
            self.canvas.create_line(
                self.KEYBOARD_W, y, width, y,
                fill="#2f6b42" if in_key else "#242a36")
            # 左侧钢琴键盘：白键/黑键 + 音名，调内音金色标记
            is_black = midi % 12 in black
            key_w = 46 if is_black else self.KEYBOARD_W
            self.canvas.create_rectangle(
                0, y - row_h / 2, key_w, y + row_h / 2,
                fill="#111111" if is_black else "#f2f2f2",
                outline="#555555")
            if in_key:
                self.canvas.create_rectangle(
                    key_w - 7, y - row_h / 2, key_w, y + row_h / 2,
                    fill="#d4af37", outline="")
            self.canvas.create_text(
                4, y, text=note_name(midi), anchor="w",
                fill="#ffffff" if is_black else "#111111",
                font=("Microsoft YaHei UI", 8, "bold"))
    def _draw_notes(self) -> None:
        for i, note in enumerate(self.notes):
            x0, x1, y = self._xy(note)
            x1 = max(x1, x0 + 8)
            selected = i == self.selected
            self.canvas.create_rectangle(
                x0, y - 10, x1, y + 10,
                fill="#35d05a" if selected else "#f5c542",
                outline="#ffffff" if selected else "#8a6d1f",
                width=2 if selected else 1, tags="notes")
            # 未拖动时显示原音偏离正音的音分；拖动后显示距目标的音分
            cents = (cents_deviation(note.midi)
                     if abs(note.target - note.midi) < 0.01
                     else cents_deviation(note.midi, note.target))
            self.canvas.create_text(
                (x0 + x1) / 2, y,
                text=f"{note_name(note.target)} {cents:+d}¢",
                fill="#111111", font=("Microsoft YaHei UI", 8, "bold"),
                tags="notes")

    def _hit(self, event) -> int | None:
        for i, note in enumerate(self.notes):
            x0, x1, y = self._xy(note)
            if x0 - 4 <= event.x <= x1 + 4 and abs(event.y - y) <= 12:
                return i
        return None

    def _show_note_status(self, note: Note) -> None:
        cents = cents_deviation(note.midi, note.target)
        self.status.configure(
            text=f"{self.summary.key_text}　{note_name(note.midi)}"
                 f"（{format_cents(cents_deviation(note.midi))}）"
                 f" → {note_name(note.target)}"
                 f"　原音偏差 {format_cents(cents)}"
                 f"　{note.start:.2f}–{note.end:.2f} 秒")

    def _press(self, event) -> None:
        index = self._hit(event)
        if index is not None:
            note = self.notes[index]
            self.selected = index
            self.drag = (index, event.x, event.y)
            self._drag_note = (note.start, note.target)
            self._show_note_status(note)
            self._draw_notes_only()

    def _move(self, event) -> None:
        if not self.drag:
            return
        index, start_x, start_y = self.drag
        width, height, low, high = self._geometry()
        note = self.notes[index]
        orig_start, orig_target = self._drag_note
        if abs(event.y - start_y) > abs(event.x - start_x):
            delta = (start_y - event.y) / height * (high - low)
            note.target = max(24, min(96, round(orig_target + delta)))
        else:
            delta_t = ((event.x - start_x)
                       / max(1, width - self.KEYBOARD_W) * self.duration)
            length = note.end - note.start
            low = self.notes[index - 1].end if index else 0.0
            high = (self.notes[index + 1].start
                    if index + 1 < len(self.notes) else self.duration)
            note.start = max(low, min(orig_start + delta_t,
                                      high - length))
            note.end = note.start + length
        self._show_note_status(note)
        self._draw_notes_only()

    def _double(self, event) -> None:
        index = self._hit(event)
        if index is None:
            return
        note = self.notes[index]
        self.selected = index
        note.target = snap_midi(note.midi, self.summary.key,
                                self.summary.minor)
        self._show_note_status(note)
        self._draw_notes_only()

    def _key_changed(self, _event=None) -> None:
        from dataclasses import replace
        key, minor = parse_key_option(self.key_option.get())
        if key == "自动":
            self.summary = self.detected_summary
        else:
            self.summary = replace(self.detected_summary, key=key,
                                   minor=minor, confidence=1.0)
        self.in_key = key_pitch_classes(self.summary.key,
                                        self.summary.minor)
        self.status.configure(
            text=f"{self.summary.key_text}　{self.summary.range_text}")
        self._draw()

    def _fix_all(self) -> None:
        for note in self.notes:
            note.target = snap_midi(note.midi, self.summary.key,
                                    self.summary.minor)
        self.status.configure(
            text=f"已按{self.summary.key_text.removeprefix('原调：')}"
                 f"全部修正　{self.summary.range_text}")
        self._draw_notes_only()

    def _export(self) -> None:
        source, out = self.source, self.output_dir
        notes = list(self.notes)
        vibrato = float(self.vibrato.get())
        strength = float(self.strength.get()) / 100.0
        out.mkdir(parents=True, exist_ok=True)
        self.run_task(lambda r, log, prog: export_notes(
            source, out, notes, vibrato, r, log, prog,
            strength=strength))
