from __future__ import annotations

import tkinter as tk
from pathlib import Path
from tkinter import filedialog, messagebox, ttk

from .models import Segment
from .subtitles import (guess_language, load_subtitle_file, write_ass,
                        write_srt, write_vtt)


def shift_segments(segments: list[Segment], delta: float) -> list[Segment]:
    return [Segment(max(0.0, s.start + delta),
                    max(0.1, s.end + delta), s.text) for s in segments]


def replace_all(segments: list[Segment], old: str, new: str) -> int:
    count = 0
    for seg in segments:
        if old and old in seg.text:
            count += seg.text.count(old)
            seg.text = seg.text.replace(old, new)
    return count


def save_segments(path: Path, segments: list[Segment]) -> Path:
    language = guess_language(segments)
    suffix = path.suffix.lower()
    if suffix in {".ass", ".ssa"}:
        return write_ass(path, segments, language, language, 1920, 1080)
    if suffix == ".vtt":
        return write_vtt(path, segments, language, language)
    return write_srt(path, segments, language, language)


class SubtitleEditor(tk.Toplevel):
    """批量编辑字幕：改文字/时间、删行、整体平移、查找替换。"""

    def __init__(self, master, path: Path) -> None:
        super().__init__(master)
        self.title(f"批量编辑字幕 - {path.name}")
        self.geometry("900x600")
        self.path = path
        self.segments = load_subtitle_file(path)
        self._build()
        self._fill()

    def _build(self) -> None:
        bar = ttk.Frame(self)
        bar.pack(fill="x", padx=8, pady=6)
        ttk.Button(bar, text="删除选中行", command=self._delete).pack(side="left")
        ttk.Label(bar, text="整体平移秒").pack(side="left", padx=(16, 4))
        self.shift_var = tk.StringVar(value="0")
        ttk.Entry(bar, textvariable=self.shift_var, width=8).pack(side="left")
        ttk.Button(bar, text="应用平移", command=self._shift).pack(side="left", padx=6)
        ttk.Label(bar, text="查找").pack(side="left", padx=(16, 4))
        self.find_var = tk.StringVar()
        ttk.Entry(bar, textvariable=self.find_var, width=14).pack(side="left")
        ttk.Label(bar, text="替换为").pack(side="left", padx=(8, 4))
        self.replace_var = tk.StringVar()
        ttk.Entry(bar, textvariable=self.replace_var, width=14).pack(side="left")
        ttk.Button(bar, text="全部替换", command=self._replace).pack(side="left", padx=6)
        self.tree = ttk.Treeview(
            self, columns=("index", "start", "end", "text"),
            show="headings", selectmode="extended")
        for col, title, width in [("index", "序号", 60), ("start", "开始秒", 100),
                                  ("end", "结束秒", 100), ("text", "文字", 600)]:
            self.tree.heading(col, text=title)
            self.tree.column(col, width=width, anchor="w" if col == "text" else "center")
        self.tree.pack(fill="both", expand=True, padx=8)
        self.tree.bind("<Double-1>", self._edit_cell)
        bottom = ttk.Frame(self)
        bottom.pack(fill="x", padx=8, pady=8)
        ttk.Button(bottom, text="保存", command=self._save).pack(side="left")
        ttk.Button(bottom, text="另存为", command=self._save_as).pack(side="left", padx=8)
        self.status = ttk.Label(bottom, text="")
        self.status.pack(side="left", padx=12)

    def _fill(self) -> None:
        self.tree.delete(*self.tree.get_children())
        for i, seg in enumerate(self.segments, 1):
            self.tree.insert("", "end", iid=str(i - 1),
                             values=(i, f"{seg.start:.3f}",
                                     f"{seg.end:.3f}", seg.text))
        self.status.configure(text=f"共 {len(self.segments)} 句")

    def _edit_cell(self, event) -> None:
        row = self.tree.identify_row(event.y)
        col = self.tree.identify_column(event.x)
        if not row or col == "#1":
            return
        x, y, w, h = self.tree.bbox(row, col)
        index = int(row)
        seg = self.segments[index]
        current = {"#2": f"{seg.start:.3f}", "#3": f"{seg.end:.3f}",
                   "#4": seg.text}[col]
        entry = ttk.Entry(self.tree)
        entry.insert(0, current)
        entry.place(x=x, y=y, width=w, height=h)
        entry.focus_set()
        entry.select_range(0, "end")

        def commit(_event=None) -> None:
            value = entry.get().strip()
            entry.destroy()
            try:
                if col == "#2":
                    seg.start = max(0.0, float(value))
                elif col == "#3":
                    seg.end = max(seg.start + 0.1, float(value))
                elif value:
                    seg.text = value
            except ValueError:
                messagebox.showwarning("爱飞视频工具", "时间填秒数，如 12.5",
                                       parent=self)
            self._fill()

        entry.bind("<Return>", commit)
        entry.bind("<FocusOut>", commit)
        entry.bind("<Escape>", lambda _e: entry.destroy())

    def _delete(self) -> None:
        rows = sorted((int(r) for r in self.tree.selection()), reverse=True)
        for row in rows:
            del self.segments[row]
        self._fill()

    def _shift(self) -> None:
        try:
            delta = float(self.shift_var.get())
        except ValueError:
            messagebox.showwarning("爱飞视频工具", "平移秒数填数字，可填负数",
                                   parent=self)
            return
        self.segments = shift_segments(self.segments, delta)
        self._fill()

    def _replace(self) -> None:
        count = replace_all(self.segments, self.find_var.get(),
                            self.replace_var.get())
        self._fill()
        self.status.configure(text=f"已替换 {count} 处")

    def _save(self) -> None:
        save_segments(self.path, self.segments)
        self.status.configure(text="已保存")

    def _save_as(self) -> None:
        path = filedialog.asksaveasfilename(
            parent=self, title="另存字幕",
            defaultextension=self.path.suffix,
            filetypes=[("字幕", "*.srt *.ass *.vtt"), ("所有文件", "*.*")])
        if path:
            self.path = Path(path)
            self._save()
            self.title(f"批量编辑字幕 - {self.path.name}")
