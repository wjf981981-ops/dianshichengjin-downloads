from __future__ import annotations

import subprocess
import tempfile
from collections import deque
from pathlib import Path

from .media import MediaInfo, find_tool
from .models import WatermarkBox


def _sample_frames(source: Path, info: MediaInfo, count: int = 12):
    import numpy as np
    from PIL import Image

    frames = []
    width = 640
    height = max(2, int(info.height * width / max(1, info.width)))
    with tempfile.TemporaryDirectory() as tmp:
        for i in range(count):
            at = info.duration * (0.05 + 0.9 * i / max(1, count - 1))
            out = Path(tmp) / f"{i}.png"
            cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-ss", f"{at:.2f}",
                   "-i", str(source), "-frames:v", "1",
                   "-vf", f"scale={width}:{height}", str(out)]
            result = subprocess.run(cmd, capture_output=True)
            if result.returncode == 0 and out.exists():
                frames.append(np.asarray(Image.open(out).convert("L"),
                                         dtype=np.float32))
    return frames


def detect_watermark(source: Path, info: MediaInfo) -> WatermarkBox | None:
    """找四角里「画面在动、它不动」的高对比区域，提出候选框供确认。"""
    import numpy as np

    if not info.has_video or info.duration < 2:
        return None
    frames = _sample_frames(source, info)
    if len(frames) < 4:
        return None
    stack = np.stack(frames)
    std = stack.std(axis=0)
    mean = stack.mean(axis=0)
    grad_x = np.abs(np.gradient(mean, axis=1))
    grad_y = np.abs(np.gradient(mean, axis=0))
    height, width = std.shape
    corner = np.zeros_like(std, dtype=bool)
    corner[: int(height * 0.28), :] = True
    corner[int(height * 0.72):, :] = True
    corner[:, : int(width * 0.35)] |= corner[:, : int(width * 0.35)]
    mask = corner & (std < 6) & ((grad_x > 26) | (grad_y > 26))
    # 只保留左右两侧，避免把上下黑边/固定字幕整条框进来
    side = np.zeros_like(mask)
    side[:, : int(width * 0.42)] = True
    side[:, int(width * 0.58):] = True
    mask &= side
    mask[:3, :] = mask[-3:, :] = False
    mask[:, :3] = mask[:, -3:] = False

    block = 4
    bh, bw = height // block, width // block
    small = mask[: bh * block, : bw * block].reshape(bh, block, bw, block)
    small = small.mean(axis=(1, 3)) > 0.12
    visited = np.zeros_like(small)
    best: tuple[int, int, int, int, int] | None = None
    for y in range(bh):
        for x in range(bw):
            if not small[y, x] or visited[y, x]:
                continue
            queue = deque([(y, x)])
            visited[y, x] = True
            cells = []
            while queue:
                cy, cx = queue.popleft()
                cells.append((cy, cx))
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < bh and 0 <= nx < bw and small[ny, nx] \
                            and not visited[ny, nx]:
                        visited[ny, nx] = True
                        queue.append((ny, nx))
            ys = [c[0] for c in cells]
            xs = [c[1] for c in cells]
            area = (max(xs) - min(xs) + 1) * (max(ys) - min(ys) + 1)
            if best is None or area > best[0]:
                best = (area, min(xs), min(ys), max(xs), max(ys))
    if best is None:
        return None
    _, x0, y0, x1, y1 = best
    scale_x = info.width / width
    scale_y = info.height / height
    pad = 6
    box = WatermarkBox(
        x=int(x0 * block * scale_x) - pad,
        y=int(y0 * block * scale_y) - pad,
        w=int((x1 - x0 + 1) * block * scale_x) + pad * 2,
        h=int((y1 - y0 + 1) * block * scale_y) + pad * 2,
    ).clamped(info.width, info.height)
    if box.w * box.h > info.width * info.height * 0.12 or box.w < 12 or box.h < 8:
        return None
    return box
