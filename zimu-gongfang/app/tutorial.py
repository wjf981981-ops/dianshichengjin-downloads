from __future__ import annotations

import tkinter as tk
from tkinter import ttk

VIDEO_STEPS = [
    ("选视频", "点「选择文件」，选要加字幕的视频或歌曲。"),
    ("选语言", "勾选要翻译成的语言：中文、韩语、日语、英语。"),
    ("一键翻译", "点底部大按钮「一键翻译加字幕」，等进度走完。"),
    ("轨道检查", "拖动时间轴播放头，画面跟到那一毫秒，检查字幕对不对齐。"),
    ("导出", "成品在输出文件夹里，字幕文件和视频都在。"),
]

TUNE_STEPS = [
    ("选文件", "点「选择文件」，选歌曲、录音或视频。"),
    ("一键修音", "选好模板，点底部大按钮「一键修音」。"),
    ("看原调", "轨道上方显示原调、当前音和音域；拖播放头可看每个位置"
     "是什么音、偏多少音分。原调不对时，在「原调」下拉手动改。"),
    ("自动修", "点「自动修准（锁原调）」：先检测原调，再把每个音"
     "吸附到调内音。"),
    ("手动拉", "点波形下方「音符编辑（拉音调）」：上下拖音符块改音高，"
     "左右拖改时间，双击拉回调内音。"),
    ("靠近原音", "拖「修正强度」：100% 每音修到正音，50% 只拉一半"
     "更自然，0% 不修正。"),
    ("波形对比", "修完自动切到修后波形，点「修前/修后」来回对比。"),
    ("导出", "成品在输出文件夹里，看母带 QC 判定再交付。"),
]


class TutorialWindow(tk.Toplevel):
    """分步引导弹窗：一步一页，上一步/下一步，内容不堆主界面。"""

    def __init__(self, master, title: str, steps: list[tuple[str, str]]):
        super().__init__(master)
        self.title(title)
        self.geometry("460x320")
        self.minsize(400, 280)
        self.transient(master)
        self.steps = steps
        self.index = 0
        self.canvas = tk.Canvas(self, bg="#0d0d0f", height=110,
                                highlightthickness=1,
                                highlightbackground="#d4af37")
        self.canvas.pack(fill="x", padx=14, pady=14)
        self.head = ttk.Label(self, font=("Microsoft YaHei UI", 16, "bold"))
        self.head.pack(padx=14, anchor="w")
        self.body = ttk.Label(self, wraplength=420,
                              font=("Microsoft YaHei UI", 12))
        self.body.pack(padx=14, pady=8, anchor="w")
        bar = ttk.Frame(self)
        bar.pack(side="bottom", fill="x", padx=14, pady=14)
        self.prev_btn = ttk.Button(bar, text="上一步", command=self._prev)
        self.prev_btn.pack(side="left")
        self.page = ttk.Label(bar)
        self.page.pack(side="left", expand=True)
        self.next_btn = ttk.Button(bar, text="下一步", command=self._next)
        self.next_btn.pack(side="right")
        self._show()

    def _show(self) -> None:
        title, text = self.steps[self.index]
        self.head.configure(text=f"第 {self.index + 1} 步：{title}")
        self.body.configure(text=text)
        self.page.configure(text=f"{self.index + 1} / {len(self.steps)}")
        self.prev_btn.configure(
            state="normal" if self.index > 0 else "disabled")
        self.next_btn.configure(
            text="完成" if self.index == len(self.steps) - 1 else "下一步")
        old = self.canvas.find_all()  # 先画新进度点再删旧，不闪
        self.update_idletasks()
        width = max(320, self.canvas.winfo_width())
        # 步骤进度点：已走金色实心，当前大圈，未走灰色
        for i in range(len(self.steps)):
            x = width * (i + 1) / (len(self.steps) + 1)
            r = 22 if i == self.index else 13
            fill = "#d4af37" if i <= self.index else "#3a3a3a"
            self.canvas.create_oval(x - r, 55 - r, x + r, 55 + r,
                                    fill=fill, outline="#d4af37", width=2)
            self.canvas.create_text(
                x, 55, text=str(i + 1),
                fill="#0d0d0f" if i <= self.index else "#d4af37",
                font=("Microsoft YaHei UI", 14, "bold"))
            if i:
                prev_x = width * i / (len(self.steps) + 1)
                self.canvas.create_line(prev_x + 14, 55, x - 14, 55,
                                        fill="#d4af37", width=2)
        for item in old:
            self.canvas.delete(item)

    def _prev(self) -> None:
        if self.index > 0:
            self.index -= 1
            self._show()

    def _next(self) -> None:
        if self.index < len(self.steps) - 1:
            self.index += 1
            self._show()
        else:
            self.destroy()


def open_tutorial(master, title: str, steps) -> TutorialWindow:
    return TutorialWindow(master, title, steps)
