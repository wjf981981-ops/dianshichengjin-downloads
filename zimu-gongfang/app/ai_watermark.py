from __future__ import annotations

import hashlib
import subprocess
import threading
import time
import urllib.request
from pathlib import Path
from typing import Callable

from .media import MediaInfo, find_tool, qsv_available, video_encoder_args
from .models import WatermarkBox

LogFn = Callable[[str], None]
ProgressFn = Callable[[float], None]

MODEL_NAME = "migan_pipeline_v2.onnx"
MODEL_SHA256 = "6f1f3530a1a2324b19752018ce756088b07973cda8d7d890034ace5c8a48c40b"
MODEL_URLS = [
    f"https://hf-mirror.com/andraniksargsyan/migan/resolve/main/{MODEL_NAME}",
    f"https://huggingface.co/andraniksargsyan/migan/resolve/main/{MODEL_NAME}",
]


def _model_path() -> Path:
    folder = Path(__file__).resolve().parent.parent / "models"
    folder.mkdir(parents=True, exist_ok=True)
    return folder / MODEL_NAME


def ensure_model(log: LogFn) -> Path:
    path = _model_path()
    if path.exists() and hashlib.sha256(path.read_bytes()).hexdigest() == MODEL_SHA256:
        return path
    log("第一次使用 AI 去水印，正在下载修复模型（约 27MB）…")
    last_error: Exception | None = None
    for url in MODEL_URLS:
        try:
            tmp = path.with_suffix(".part")
            urllib.request.urlretrieve(url, tmp)
            if hashlib.sha256(tmp.read_bytes()).hexdigest() != MODEL_SHA256:
                raise RuntimeError("模型校验失败")
            tmp.replace(path)
            return path
        except Exception as exc:
            last_error = exc
    raise RuntimeError(f"AI 模型下载失败，请检查网络后重试：{last_error}")


class AiInpainter:
    """MI-GAN AI 修复：跟踪水印位置，逐帧把水印区域的画面重新生成。"""

    def __init__(self, log: LogFn) -> None:
        try:
            import cv2  # noqa: F401
            import onnxruntime as ort
        except ImportError as exc:
            raise RuntimeError(
                "AI 组件未安装，请重新双击「安装并启动.bat」") from exc
        providers = [p for p in ("DmlExecutionProvider", "CPUExecutionProvider")
                     if p in ort.get_available_providers()]
        self.session = ort.InferenceSession(str(ensure_model(log)),
                                            providers=providers)
        inputs = {i.name: i.type for i in self.session.get_inputs()}
        if inputs.get("image") != "tensor(uint8)" or \
                inputs.get("mask") != "tensor(uint8)":
            raise RuntimeError(f"AI 模型输入不匹配：{inputs}")
        self.lost = 0
        log("AI 修复引擎：" + ("显卡加速" if "DmlExecutionProvider" in providers
                               else "CPU"))
        self.trackers: dict[int, dict] = {}

    def _track(self, frame, initial: WatermarkBox, index: int = 0) -> WatermarkBox:
        import cv2

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        state = self.trackers.get(index)
        if state is None:
            template = gray[initial.y:initial.y + initial.h,
                            initial.x:initial.x + initial.w].copy()
            self.trackers[index] = {"template": template, "box": initial}
            return initial
        template = state["template"]
        prev = state["box"]
        margin_x = max(60, prev.w)
        margin_y = max(60, prev.h * 2)
        x0 = max(0, prev.x - margin_x)
        y0 = max(0, prev.y - margin_y)
        x1 = min(gray.shape[1], prev.x + prev.w + margin_x)
        y1 = min(gray.shape[0], prev.y + prev.h + margin_y)
        window = gray[y0:y1, x0:x1]
        if window.shape[0] < template.shape[0] or \
                window.shape[1] < template.shape[1]:
            return None
        result = cv2.matchTemplate(window, template, cv2.TM_CCOEFF_NORMED)
        _, score, _, loc = cv2.minMaxLoc(result)
        if score < 0.45:
            # 跟丢时全画面找一次
            result = cv2.matchTemplate(gray, template, cv2.TM_CCOEFF_NORMED)
            _, score, _, loc = cv2.minMaxLoc(result)
            if score < 0.45:
                return None  # 跟丢：本帧不擦，避免擦错正常画面
            x0 = y0 = 0
        box = WatermarkBox(x0 + loc[0], y0 + loc[1], prev.w, prev.h)
        state["box"] = box
        # 缓慢更新模板，适应透明度/背景变化
        patch = gray[box.y:box.y + prev.h, box.x:box.x + prev.w]
        if patch.shape == template.shape and score > 0.8:
            state["template"] = cv2.addWeighted(template, 0.9, patch, 0.1, 0)
        return box

    def inpaint(self, frame, initial: WatermarkBox, index: int = 0):
        import cv2
        import numpy as np

        tracked = self._track(frame, initial, index)
        if tracked is None:
            self.lost += 1
            return frame
        box = tracked.clamped(frame.shape[1], frame.shape[0])
        pad_x = max(48, box.w)
        pad_y = max(48, box.h * 2)
        x0 = max(0, box.x - pad_x)
        y0 = max(0, box.y - pad_y)
        x1 = min(frame.shape[1], box.x + box.w + pad_x)
        y1 = min(frame.shape[0], box.y + box.h + pad_y)
        crop = frame[y0:y1, x0:x1]
        mask = np.full(crop.shape[:2], 255, dtype=np.uint8)  # 255=保留
        expand = 4
        mx0 = max(0, box.x - x0 - expand)
        my0 = max(0, box.y - y0 - expand)
        mx1 = min(crop.shape[1], box.x - x0 + box.w + expand)
        my1 = min(crop.shape[0], box.y - y0 + box.h + expand)
        mask[my0:my1, mx0:mx1] = 0  # 0=AI 重新生成
        rgb = cv2.cvtColor(crop, cv2.COLOR_BGR2RGB)
        image = np.ascontiguousarray(rgb.transpose(2, 0, 1)[None])
        mask_in = np.ascontiguousarray(mask[None, None])
        result = self.session.run(None, {"image": image, "mask": mask_in})[0][0]
        repaired = cv2.cvtColor(result.transpose(1, 2, 0), cv2.COLOR_RGB2BGR)
        out = frame.copy()
        region = out[y0:y1, x0:x1]
        hole = (mask == 0)
        region[hole] = repaired[hole]
        out[y0:y1, x0:x1] = region
        return out


def ai_remove_watermark(source: Path, info: MediaInfo,
                        boxes: WatermarkBox | list[WatermarkBox],
                        output: Path, runner, log: LogFn,
                        progress: ProgressFn,
                        preview_time: float = 0.0) -> Path:
    """逐帧跟踪 + AI 修复移动水印，输出中间文件（原分辨率、带原声）。"""
    import numpy as np

    if isinstance(boxes, WatermarkBox):
        boxes = [boxes]
    inpainter = AiInpainter(log)
    log(f"AI 擦除 {len(boxes)} 个框选区域（水印/不要的东西）")
    fps = info.fps or 25.0
    width, height = info.width, info.height
    if preview_time > 0:
        # 用圈选时那一帧做跟踪模板，位置与用户看到的一致
        import cv2
        seed = subprocess.run(
            [find_tool("ffmpeg"), "-v", "error", "-ss", f"{preview_time:.3f}",
             "-i", str(source), "-frames:v", "1",
             "-vf", f"scale={width}:{height}", "-f", "rawvideo",
             "-pix_fmt", "bgr24", "-"], capture_output=True)
        if seed.returncode != 0 or len(seed.stdout) < width * height * 3:
            raise RuntimeError("读取圈选画面失败，请重新预览圈选后再试")
        if True:
            seed_frame = np.frombuffer(
                seed.stdout[:width * height * 3],
                dtype=np.uint8).reshape(height, width, 3)
            for idx, one in enumerate(boxes):
                inpainter._track(seed_frame, one, idx)
    decode = subprocess.Popen(
        [find_tool("ffmpeg"), "-v", "error", "-i", str(source),
         "-map", "0:v:0", "-vf", f"scale={width}:{height}",
         "-f", "rawvideo", "-pix_fmt", "bgr24", "-"],
        stdout=subprocess.PIPE)
    runner.decoder = decode
    encode_cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
                  "-f", "rawvideo", "-pix_fmt", "bgr24",
                  "-s", f"{width}x{height}", "-r", f"{fps:.3f}", "-i", "-",
                  "-i", str(source), "-map", "0:v:0"]
    if info.has_audio:
        encode_cmd += ["-map", "1:a:0"]
    encode_cmd += video_encoder_args(qsv_available(), None)
    if info.has_audio:
        encode_cmd += ["-c:a", "aac", "-b:a", "192k"]
    encode_cmd += ["-shortest", str(output)]
    encode = subprocess.Popen(encode_cmd, stdin=subprocess.PIPE,
                              stderr=subprocess.PIPE)
    runner.process = encode
    frame_size = width * height * 3
    total_frames = max(1, int(info.duration * fps))
    count = 0
    started = time.time()
    try:
        assert decode.stdout is not None and encode.stdin is not None
        while True:
            if runner.stop_event.is_set():
                raise RuntimeError("已停止")
            raw = decode.stdout.read(frame_size)
            if len(raw) < frame_size:
                break
            frame = np.frombuffer(raw, dtype=np.uint8).reshape(height, width, 3)
            cleaned = frame
            for idx, one in enumerate(boxes):
                cleaned = inpainter.inpaint(cleaned, one, idx)
            encode.stdin.write(cleaned.tobytes())
            count += 1
            if count % 24 == 0:
                progress(0.05 + 0.35 * min(1.0, count / total_frames))
                speed = count / max(0.1, time.time() - started)
                log(f"AI 去水印 {count}/{total_frames} 帧，约 {speed:.1f} 帧/秒")
    finally:
        if decode.poll() is None:
            decode.terminate()
        if encode.stdin:
            try:
                encode.stdin.close()
            except BrokenPipeError:
                pass
    stderr = encode.stderr.read().decode("utf-8", "replace") if encode.stderr else ""
    code = encode.wait()
    decode_code = decode.wait()
    runner.process = None
    if decode_code != 0 and not runner.stop_event.is_set():
        raise RuntimeError("AI 去水印读取视频中途失败，结果不完整，已中止")
    if runner.stop_event.is_set():
        raise RuntimeError("已停止")
    if code != 0 or count == 0:
        raise RuntimeError(f"AI 去水印导出失败：{stderr.strip()[-400:]}")
    log(f"AI 去水印完成，共处理 {count} 帧")
    return output
