from __future__ import annotations
"""剪映式工作台：纯函数（分轨/拖拽/编辑）+ 三栏面板构建。
布局：顶部栏（导入/导出/教程）｜左素材·字幕·复核｜中预览｜右属性，
底部真分轨时间轴在 timeline_view。界面只放功能标签，无说明文字。
"""
import tkinter as tk
from pathlib import Path
from tkinter import ttk
from .models import LANGUAGES
# 真分轨：背景音乐/歌词/对话各一条独立轨（各自波形+块+显隐静音）
TRACK_DEFS = [("V1", "视频", 44), ("A1", "原声", 36),
              ("A2", "背景音乐", 40), ("A3", "人声辅助", 36),
              ("T1", "对话", 38), ("T2", "歌词", 38),
              ("R1", "复核", 30)]
KIND_LABELS = {"speech": "对话", "lyric": "唱词",
               "background": "背景", "uncertain": "不确定"}
LABEL_KINDS = {label: kind for kind, label in KIND_LABELS.items()}
MIN_SEG_SECONDS = 0.1
BG, PANEL, LANE = "#0d0d0f", "#141417", "#191920"
GOLD, GOLD_DIM, TEXT, MUTED = "#d4af37", "#6e5a1e", "#ececf1", "#9a9aa3"
def format_ms(seconds: float) -> str:
    """时:分:秒.毫秒（三位），负数钳到 0。"""
    total_ms = max(0, int(round(float(seconds) * 1000)))
    hours, rem = divmod(total_ms, 3_600_000)
    minutes, rem = divmod(rem, 60_000)
    secs, ms = divmod(rem, 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}.{ms:03d}"
def track_for_kind(kind: str | None) -> str:
    """字幕分类 -> 独立轨道：A2背景音乐 / T2歌词 / T1对话 / R1复核。"""
    return {"background": "A2", "lyric": "T2",
            "speech": "T1"}.get(kind or "", "R1")
def kind_label(kind: str | None) -> str:
    return KIND_LABELS.get(kind or "", "不确定")
def label_kind(label: str) -> str:
    return LABEL_KINDS.get((label or "").strip(), "uncertain")
def drag_times(start: float, end: float, mode: str, delta: float,
               duration: float = 0.0,
               min_seconds: float = MIN_SEG_SECONDS) -> tuple[float, float]:
    """拖字幕块后的 (起, 止)：move 整块移，resize_* 拖边缘改时长。
    钳制：不小于 0、不超过总时长（duration>0 时）、时长不小于最短段；
    结果取整到毫秒。
    """
    start, end = float(start), float(end)
    length = max(min_seconds, end - start)
    if mode == "resize_start":
        start = min(max(0.0, start + delta), end - min_seconds)
    elif mode == "resize_end":
        end = max(start + min_seconds, end + delta)
        if duration > 0:
            end = min(end, duration)
            end = max(start + min_seconds, end) if start + min_seconds <= duration else duration
    else:  # move
        start = max(0.0, start + delta)
        if duration > 0:
            start = min(start, max(0.0, duration - length))
        end = start + length
    return round(start, 3), round(end, 3)
def hit_mode(x: float, x0: float, x1: float, edge: float = 6.0) -> str | None:
    """字幕块内命中位置：左边缘/右边缘/块身，块外 None。窄块优先边缘。"""
    if x < x0 or x > x1:
        return None
    if x - x0 <= edge:
        return "resize_start"
    if x1 - x <= edge:
        return "resize_end"
    return "move"
def review_segments(segments) -> list[dict]:
    """复核列表：只列不确定段。"""
    return [s for s in segments or [] if s.get("kind") == "uncertain"]
def confirm_all_review(segments) -> int:
    """复核轨一键全部确认：不确定段全改判对话进 T1，返回确认数。"""
    count = 0
    for seg in segments or []:
        if seg.get("kind") == "uncertain":
            apply_segment_edit(seg, kind="speech")
            count += 1
    return count
def track_counts(segments) -> dict:
    """各轨段数（按 kind 派生轨道，与轨道头显示同一口径）。"""
    counts = {"T1": 0, "T2": 0, "R1": 0, "A2": 0}
    for seg in segments or []:
        counts[track_for_kind(seg.get("kind"))] += 1
    return counts
def apply_text_edit(segment: dict, text: str) -> dict:
    """双击改文字：改的是当前显示的那一面（译文面或原文面）。"""
    segment["text"] = text
    if segment.get("display_lang"):
        segment["translation"] = text
        segment.setdefault("translations", {})[segment["display_lang"]] = text
    else:
        segment["source"] = text
    return segment
def apply_segment_edit(segment: dict, **fields) -> dict:
    """右侧属性编辑落到字幕段：原文/译文/分类/起止，显示文字随之同步。"""
    if "kind" in fields:
        segment["kind"] = fields["kind"] if fields["kind"] in KIND_LABELS \
            else "uncertain"
        # 复核改分类后轨道/分类名/导出开关同步：确认对话进 T1 可导出，
        # 排除进 A2、歌词进 T2、不确定留 R1，均默认不导出
        segment["track_id"] = track_for_kind(segment["kind"])
        segment["classification"] = {
            "speech": "DIALOGUE", "lyric": "SINGING",
            "background": "BACKGROUND"}.get(segment["kind"], "UNCERTAIN")
        segment["export_enabled"] = segment["kind"] == "speech"
    if "source" in fields:
        segment["source"] = fields["source"]
        if not segment.get("display_lang"):
            segment["text"] = fields["source"]
    if "translation" in fields:
        segment["translation"] = fields["translation"]
        translations = segment.setdefault("translations", {})
        if segment.get("display_lang"):
            translations[segment["display_lang"]] = fields["translation"]
            segment["text"] = fields["translation"] or segment.get("source", "")
        elif translations:
            translations[next(iter(translations))] = fields["translation"]
    if "text" in fields:
        apply_text_edit(segment, fields["text"])
    if "start" in fields or "end" in fields:
        start = float(fields.get("start", segment["start"]))
        end = float(fields.get("end", segment["end"]))
        segment["start"], segment["end"] = drag_times(
            start, end, "resize_end", 0.0) if end > start else (
            round(max(0.0, start), 3),
            round(max(0.0, start) + MIN_SEG_SECONDS, 3))
    return segment
def segment_at_time(segments, seconds: float) -> dict | None:
    """播放头处字幕：对话优先，其次不确定，最后排除轨。"""
    hits = [s for s in segments or []
            if s["start"] <= seconds < s["end"]]
    for track in ("T1", "R1", "T2", "A2"):
        for seg in hits:
            if track_for_kind(seg.get("kind")) == track:
                return seg
    return None
def thumb_times(duration: float, limit: int = 48) -> list[float]:
    """等距缩略图时间点：短片密、长片封顶，避免后台抽帧拖垮大文件。"""
    if duration <= 0:
        return []
    count = max(2, min(limit, int(duration / 0.5) + 1))
    step = duration / count
    return [min(duration - 0.001, step * (i + 0.5)) for i in range(count)]
def segment_text(segment, language: str | None = None) -> str:
    """字幕段显示文字：优先指定语言译文，其次原文。"""
    if isinstance(segment, dict):
        translations = segment.get("translations") or {}
        if language and translations.get(language):
            return str(translations[language])
        return str(segment.get("text") or "")
    translations = getattr(segment, "translations", {}) or {}
    if language and translations.get(language):
        return str(translations[language])
    return str(getattr(segment, "text", "") or "")
def normalize_segments(segments, language: str | None = None,
                       include_background: bool = False) -> list[dict]:
    """统一 Segment/dict 为轨道字幕段并按时间排序，丢弃无效段。
    背景段默认丢弃（旧口径）；工作台传 include_background=True
    让背景段进 A2 背景音乐轨。每段带 id/source/translation 供编辑。
    """
    out: list[dict] = []
    for seg in segments or []:
        if isinstance(seg, dict):
            start, end = seg.get("start", 0), seg.get("end", 0)
            kind = seg.get("kind")
            source = str(seg.get("source") or seg.get("text") or "")
            translations = dict(seg.get("translations") or {})
            track_id, classification = seg.get("track_id"), seg.get("classification")
            activity = seg.get("activity")
            activity_confidence = seg.get("activity_confidence", 0.0)
        else:
            start = getattr(seg, "start", 0)
            end = getattr(seg, "end", 0)
            kind = getattr(seg, "kind", "uncertain")
            source = str(getattr(seg, "text", "") or "")
            translations = dict(getattr(seg, "translations", {}) or {})
            track_id = getattr(seg, "track_id", None)
            classification = getattr(seg, "classification", None)
            activity = getattr(seg, "activity", None)
            activity_confidence = getattr(seg, "activity_confidence", 0.0)
        try:
            start, end = float(start), float(end)
        except (TypeError, ValueError):
            continue
        if end <= start or end <= 0:
            continue
        if kind == "background" and not include_background:
            continue
        display_lang = language if language and translations.get(language) \
            else None
        translation = (translations.get(display_lang) if display_lang
                       else next(iter(translations.values()), ""))
        out.append({"id": 0, "start": max(0.0, start), "end": end,
                    "kind": kind or "uncertain",
                    # 轨道/分类一律按 kind 派生，防旧 track_id 串轨计数不一
                    "track_id": track_for_kind(kind),
                    "classification": {
                        "speech": "DIALOGUE", "lyric": "SINGING",
                        "background": "BACKGROUND"}.get(kind or "", "UNCERTAIN"),
                    "activity": activity,
                    "activity_confidence": float(activity_confidence or 0.0),
                    "export_enabled": bool(
                        kind == "speech" and (
                            getattr(seg, "export_enabled", True)
                            if not isinstance(seg, dict) else
                            seg.get("export_enabled", True))),
                    "text": segment_text(seg, language).replace("\n", " "),
                    "source": source.replace("\n", " "),
                    "translation": str(translation or "").replace("\n", " "),
                    "translations": translations,
                    "display_lang": display_lang})
    out.sort(key=lambda s: (s["start"], s["end"]))
    for index, seg in enumerate(out):
        seg["id"] = index
    return out
class WorkbenchMixin:
    """工作台面板：顶部栏/左页签/中预览/右属性/底部轨道装配与联动。
    宿主 App 须提供 _pick_source/_start/_open_tutorial/_preview/
    _auto_mark/_clear_marks/_drag_begin/_drag_move/_drag_end/
    _toggle_advanced/_build_advanced/_build_source_rows/_timeline_seek。
    """
    # ---------- 黑金主题 ----------
    def _apply_black_gold(self) -> None:
        style = ttk.Style(self)
        try:
            style.theme_use("clam")
        except tk.TclError: pass
        self.configure(bg=BG); style.configure(".", background=PANEL, foreground=TEXT,
                        font=("Microsoft YaHei UI", 10),
                        bordercolor=GOLD_DIM, focuscolor=GOLD)
        style.configure("TFrame", background=PANEL); style.configure("TLabel", background=PANEL, foreground=TEXT)
        style.configure("TLabelframe", background=PANEL,
                        bordercolor=GOLD_DIM)
        style.configure("TLabelframe.Label", background=PANEL,
                        foreground=GOLD, font=("Microsoft YaHei UI", 10, "bold"))
        for name in ("TButton", "Big.TButton"):
            style.configure(name, background="#26262e", foreground=TEXT,
                            bordercolor=GOLD_DIM, padding=(10, 5))
            style.map(name, background=[("active", "#3d3413"),
                                        ("disabled", "#1b1b20")],
                      foreground=[("disabled", MUTED)])
        style.configure("Big.TButton", background=GOLD, foreground="#111111",
                        font=("Microsoft YaHei UI", 14, "bold"),
                        padding=(28, 10))
        style.map("Big.TButton", background=[("active", "#f5d67b"),
                                             ("disabled", "#6e5a1e")],
                  foreground=[("disabled", "#111111")])
        for name in ("TCheckbutton", "TRadiobutton"):
            style.configure(name, background=PANEL, foreground=TEXT,
                            indicatorbackground="#26262e",
                            indicatorforeground=GOLD)
            style.map(name, background=[("active", PANEL)],
                      indicatorbackground=[("selected", GOLD)],
                      indicatorforeground=[("selected", "#111111")])
        for name in ("TEntry", "TCombobox", "TSpinbox"):
            style.configure(name, fieldbackground="#0d0d0f", foreground=TEXT,
                            insertcolor=GOLD, arrowcolor=GOLD,
                            bordercolor=GOLD_DIM, selectbackground=GOLD_DIM,
                            selectforeground=TEXT)
        style.configure("TNotebook", background=PANEL, bordercolor=GOLD_DIM)
        style.configure("TNotebook.Tab", background="#26262e",
                        foreground=MUTED, padding=(14, 6))
        style.map("TNotebook.Tab", background=[("selected", "#3d3413")],
                  foreground=[("selected", GOLD)])
        style.configure("TScrollbar", background="#26262e",
                        troughcolor=BG, arrowcolor=GOLD, bordercolor=BG)
        style.configure("TProgressbar", background=GOLD, troughcolor=BG,
                        bordercolor=GOLD_DIM)
        style.map("TCombobox", fieldbackground=[("readonly", "#0d0d0f")],
                  foreground=[("readonly", TEXT)])
        self.option_add("*TCombobox*Listbox.background", "#191920")
        self.option_add("*TCombobox*Listbox.foreground", TEXT)
        self.option_add("*TCombobox*Listbox.selectBackground", GOLD)
        self.option_add("*TCombobox*Listbox.selectForeground", "#111111")
        if hasattr(self, "log"):
            self.log.configure(bg=BG, fg=MUTED, insertbackground=GOLD,
                               highlightthickness=1,
                               highlightbackground=GOLD_DIM)
    # ---------- 装配 ----------
    def _build_workbench(self, body) -> None:
        from .timeline_view import TimelineView
        self._apply_black_gold()
        self._selected_seg_id = None; self._sub_row_ids: list[int] = []
        self._review_row_ids: list[int] = []; self._syncing_lists = False
        top = ttk.Frame(body)
        top.pack(fill="x", padx=10, pady=(8, 4)); tk.Label(top, text="爱飞视频工具", bg=PANEL, fg=GOLD,
                 font=("Microsoft YaHei UI", 15, "bold")).pack(side="left")
        for text, cmd in (("教程", self._open_tutorial),
                          ("导出成品", self._start),
                          ("保存项目", self._save_project),
                          ("打开项目", self._load_project),
                          ("导入视频", self._pick_source)):
            ttk.Button(top, text=text, command=cmd).pack(side="right", padx=4); mid = ttk.Frame(body)
        mid.pack(fill="x", padx=10, pady=4); self._build_left(mid)
        self._build_center(mid)
        self._build_right(mid)
        self.timeline = TimelineView(
            body, on_seek=self._timeline_seek,
            on_select=self._on_segment_selected,
            on_change=self._on_segment_changed,
            on_segments=self._refresh_segment_lists, on_separate=getattr(self, '_separate', None))
        self.timeline.pack(fill="x", padx=10, pady=(2, 6)); self.advanced_open = False
        self.advanced = ttk.Frame(body)
        self._build_advanced(self.advanced, {"padx": 10, "pady": 6})
    def _listbox(self, parent) -> tk.Listbox:
        frame = ttk.Frame(parent)
        frame.pack(fill="both", expand=True, padx=4, pady=4); box = tk.Listbox(frame, bg=LANE, fg=TEXT, font=("", 10),
                         selectbackground=GOLD, selectforeground="#111111",
                         activestyle="none", highlightthickness=1,
                         highlightbackground=GOLD_DIM, exportselection=False)
        bar = ttk.Scrollbar(frame, orient="vertical", command=box.yview)
        box.configure(yscrollcommand=bar.set)
        box.pack(side="left", fill="both", expand=True); bar.pack(side="right", fill="y")
        return box
    def _build_left(self, mid) -> None:
        notebook = ttk.Notebook(mid, width=320, height=380)
        notebook.pack(side="left", fill="y"); material = ttk.Frame(notebook)
        notebook.add(material, text="素材")
        self._build_source_rows(
            material, "视频/歌曲", self._pick_source,
            str(Path.home() / "Videos" / "爱飞视频工具输出"))
        for text, cmd in (("导入视频", self._pick_source),
                          ("导入字幕", self._import_subtitle),
                          ("批量编辑字幕", self._batch_edit)):
            ttk.Button(material, text=text, command=cmd).pack(
                fill="x", padx=10, pady=5)
        subs = ttk.Frame(notebook)
        notebook.add(subs, text="字幕列表"); self.sub_list = self._listbox(subs)
        self.sub_list.bind("<<ListboxSelect>>", self._on_list_select)
        review = ttk.Frame(notebook)
        notebook.add(review, text="复核列表"); self.review_list = self._listbox(review)
        self.review_list.bind("<<ListboxSelect>>", self._on_review_select)
        row = ttk.Frame(review)
        row.pack(fill="x", padx=4, pady=(0, 6)); ttk.Button(row, text="确认对话",
                   command=lambda: self._review_decide("speech")).pack(
                       side="left", expand=True, fill="x", padx=2)
        ttk.Button(row, text="排除",
                   command=lambda: self._review_decide("background")).pack(
                       side="left", expand=True, fill="x", padx=2)
        ttk.Button(review, text="全部确认对话",
                   command=self._confirm_all_review).pack(
                       fill="x", padx=4, pady=(0, 6))
        self.left_notebook = notebook
    def _build_center(self, mid) -> None:
        center = ttk.Frame(mid)
        center.pack(side="left", fill="both", expand=True, padx=8); self.preview_h = 300
        self.canvas = tk.Canvas(center, bg=BG, height=self.preview_h,
                                highlightthickness=1,
                                highlightbackground=GOLD)
        self.canvas.pack(fill="x"); self.canvas.bind("<ButtonPress-1>", self._drag_begin)
        self.canvas.bind("<B1-Motion>", self._drag_move)
        self.canvas.bind("<ButtonRelease-1>", self._drag_end)
        self.preview_sub = tk.Label(
            center, text="", bg=BG, fg=GOLD, height=1,
            font=("Microsoft YaHei UI", 12, "bold"), wraplength=640)
        self.preview_sub.pack(fill="x", pady=4); row = ttk.Frame(center)
        row.pack(fill="x")
        for text, cmd in (("预览画面", self._preview),
                          ("自动找水印", self._auto_mark),
                          ("清除框", self._clear_marks)):
            ttk.Button(row, text=text, command=cmd).pack(side="left", padx=4)
    def _build_right(self, mid) -> None:
        right = ttk.Frame(mid, width=304)
        right.pack(side="right", fill="y"); right.pack_propagate(False)
        trans = ttk.LabelFrame(right, text="翻译")
        trans.pack(fill="x", pady=(0, 6)); ttk.Label(trans, text="翻译成",
                  font=("Microsoft YaHei UI", 11, "bold")).grid(
                      row=0, column=0, padx=8, pady=6, sticky="w")
        self.target_vars = {}
        for i, (code, name) in enumerate(LANGUAGES.items()):
            var = tk.BooleanVar(value=code in {"ko", "ja", "en"})
            self.target_vars[code] = var
            ttk.Checkbutton(trans, text=name, variable=var).grid(
                row=0, column=1 + i, padx=5, pady=6)
        self.scope_var = tk.StringVar(value="dialogue")
        # R10：移除普通 split/all 出口，只留只翻译对话；
        # T2 歌词/R1 复核只独立显示，永不进翻译集合
        for i, (value, name) in enumerate(
                (("dialogue", "只翻译对话"),)):
            ttk.Radiobutton(trans, text=name, variable=self.scope_var,
                            value=value).grid(row=1 + i, column=0,
                                              columnspan=5, padx=8,
                                              pady=3, sticky="w")
        seg = ttk.LabelFrame(right, text="字幕")
        seg.pack(fill="x", pady=6); self.seg_time_var = tk.StringVar(
            value=f"{format_ms(0)} - {format_ms(0)}")
        ttk.Label(seg, textvariable=self.seg_time_var).grid(
            row=0, column=0, columnspan=2, padx=8, pady=6, sticky="w")
        self.seg_source_var, self.seg_trans_var = tk.StringVar(), tk.StringVar()
        for row, (label, var) in enumerate(
                (("原文", self.seg_source_var), ("译文", self.seg_trans_var)),
                start=1):
            ttk.Label(seg, text=label).grid(row=row, column=0, padx=8, pady=5)
            ttk.Entry(seg, textvariable=var).grid(
                row=row, column=1, padx=(0, 8), pady=5, sticky="ew")
        ttk.Label(seg, text="分类").grid(row=3, column=0, padx=8, pady=5)
        self.seg_kind_var = tk.StringVar(value="不确定")
        kind_box = ttk.Combobox(seg, textvariable=self.seg_kind_var,
                                state="readonly", width=10,
                                values=list(KIND_LABELS.values()))
        kind_box.grid(row=3, column=1, padx=(0, 8), pady=5, sticky="w")
        kind_box.bind("<<ComboboxSelected>>", self._apply_seg_kind)
        seg.columnconfigure(1, weight=1)
        row = ttk.Frame(right)
        row.pack(fill="x", pady=4); ttk.Button(row, text="应用", command=self._apply_seg_text).pack(
            side="left", expand=True, fill="x", padx=2)
        ttk.Button(row, text="字幕样式", command=self._open_style).pack(
            side="left", expand=True, fill="x", padx=2)
        self.advanced_btn = ttk.Button(row, text="高级 ▸",
                                       command=self._toggle_advanced)
        self.advanced_btn.pack(side="left", expand=True, fill="x", padx=2)
    # ---------- 联动 ----------
    def _refresh_segment_lists(self, segments=None) -> None:
        if segments is None:
            segments = self.timeline.segments
        self._syncing_lists = True
        try:
            self.sub_list.delete(0, "end")
            self._sub_row_ids = []
            for seg in segments:
                self._sub_row_ids.append(seg["id"])
                self.sub_list.insert(
                    "end", f"{format_ms(seg['start'])[3:]} "
                           f"{kind_label(seg.get('kind'))} {seg['text']}")
            self.review_list.delete(0, "end")
            self._review_row_ids = []
            for seg in review_segments(segments):
                self._review_row_ids.append(seg["id"])
                self.review_list.insert(
                    "end", f"{format_ms(seg['start'])[3:]} {seg['text']}")
            self._highlight_rows()
        finally:
            self._syncing_lists = False
    def _highlight_rows(self) -> None:
        for box, ids in ((self.sub_list, self._sub_row_ids),
                         (self.review_list, self._review_row_ids)):
            box.selection_clear(0, "end")
            if self._selected_seg_id in ids:
                index = ids.index(self._selected_seg_id)
                box.selection_set(index)
                box.see(index)
    def _on_segment_selected(self, segment) -> None:
        self._selected_seg_id = segment["id"] if segment else None
        if segment:
            self.seg_time_var.set(
                f"{format_ms(segment['start'])} - {format_ms(segment['end'])}")
            self.seg_source_var.set(segment.get("source", ""))
            self.seg_trans_var.set(segment.get("translation", ""))
            self.seg_kind_var.set(kind_label(segment.get("kind")))
            self.preview_sub.configure(text=segment["text"])
        self._syncing_lists = True
        try:
            self._highlight_rows()
        finally:
            self._syncing_lists = False
    def _on_segment_changed(self, segment, final: bool) -> None:
        if segment and segment["id"] == self._selected_seg_id:
            self.seg_time_var.set(
                f"{format_ms(segment['start'])} - {format_ms(segment['end'])}")
            self.preview_sub.configure(text=segment["text"])
        if final:
            self._refresh_segment_lists()
    def _pick_row(self, box, ids) -> None:
        if self._syncing_lists:
            return
        selection = box.curselection()
        if not selection or selection[0] >= len(ids):
            return
        seg = self.timeline.select_segment(ids[selection[0]])
        if seg:
            self.timeline.set_playhead(seg["start"], seek=True)
    def _on_list_select(self, _event=None) -> None:
        self._pick_row(self.sub_list, self._sub_row_ids)
    def _on_review_select(self, _event=None) -> None:
        self._pick_row(self.review_list, self._review_row_ids)
    def _review_decide(self, kind: str) -> None:
        selection = self.review_list.curselection()
        seg_id = (self._review_row_ids[selection[0]]
                  if selection and selection[0] < len(self._review_row_ids)
                  else self._selected_seg_id)
        if seg_id is not None:
            self.timeline.update_segment(seg_id, kind=kind)
    def _confirm_all_review(self) -> None:
        count = self.timeline.confirm_all_review()
        if count and hasattr(self, "_log"):
            self._log(f"复核轨全部确认对话 {count} 段，已上 T1 对话轨")
    def _apply_seg_text(self) -> None:
        if self._selected_seg_id is not None:
            self.timeline.update_segment(
                self._selected_seg_id, source=self.seg_source_var.get(),
                translation=self.seg_trans_var.get())
    def _apply_seg_kind(self, _event=None) -> None:
        if self._selected_seg_id is not None:
            self.timeline.update_segment(
                self._selected_seg_id, kind=label_kind(self.seg_kind_var.get()))
    def _open_style(self) -> None:
        if not self.advanced_open:
            self._toggle_advanced()
    def _sync_playhead_ui(self, seconds: float) -> None:
        seg = segment_at_time(self.timeline.segments, seconds)
        self.preview_sub.configure(text=seg["text"] if seg else "")
