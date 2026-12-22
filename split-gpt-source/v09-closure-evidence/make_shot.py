#!/usr/bin/env python3
"""Circled summary screenshot for V09 (rendered panel, not product UI)."""
import json, pathlib
from PIL import Image, ImageDraw, ImageFont
ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT.parents[2] / "shots" / "v09-rollback-834-circled.png"
s = json.load(open(ROOT/"SUMMARY.json", encoding="utf-8"))
rb = s["rollback"]["counts"]
F = "/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc"
def font(n): return ImageFont.truetype(F, n)
img = Image.new("RGB", (1280, 820), (18, 16, 12)); d = ImageDraw.Draw(img)
d.rectangle([24,24,1256,796], outline=(212,175,55), width=3)
lines = [
 ("V09 回滚 / 834 映射证据", 44, (240,212,122)),
 (f"基准 {s['baseline_head'][:12]}…  结论 NO-GO（不打包不上传）", 30, (255,90,90)),
 ("", 20, (255,255,255)),
 (f"回滚隔离演练 22 项：PASS {rb['PASS']} / FAIL {rb['FAIL']} / BLOCKED {rb['BLOCKED']}", 32, (245,231,189)),
 ("FAIL：U04 新版启动崩溃无自动版本回滚", 28, (255,160,120)),
 ("       M03 open() 部分迁移状态（schema 先升、约束未完）", 28, (255,160,120)),
 ("       S06 崩溃循环无版本回退（只有日志+退出）", 28, (255,160,120)),
 ("BLOCKED：U05 Velopack/断电  M08 迁移中断  S07 Windows 实机", 28, (190,200,255)),
 ("", 20, (255,255,255)),
 ("834 逐项映射总表：834 行唯一编号", 32, (245,231,189)),
 ("历史口径 PASS 749 / FAIL 5 / BLOCKED 75 / UNTESTED 5", 28, (255,255,255)),
 ("严格口径 PASS 74 / FAIL 14 / EXPECTED 1 / BLOCKED 745", 28, (255,255,255)),
 ("失败+阻塞+未测清单 85 行；标签/证据不符 6 项已标注", 28, (255,255,255)),
 ("边界：隔离合成演练，未执行产品代码，非真机", 26, (200,200,200)),
]
y = 52; boxes = {}
for text, size, color in lines:
    d.text((56, y), text, font=font(size), fill=color)
    if "NO-GO" in text: boxes["nogo"] = (430, y-6, 760, y+44)
    if text.startswith("回滚隔离"): boxes["rb"] = (48, y-6, 900, y+48)
    if text.startswith("历史口径"): boxes["hist"] = (48, y-6, 980, y+44)
    y += size + 18
for box in boxes.values():
    d.ellipse(box, outline=(255,45,45), width=5)
OUT.parent.mkdir(parents=True, exist_ok=True)
img.save(OUT)
print(OUT)
