from __future__ import annotations

"""全结果缓存：同源同参数第二次一键，字幕秒出不重跑识别。"""

import json
from pathlib import Path

from .models import Segment, SegmentList

def result_cache_path(work_dir, chosen, profile, dialogue_only,
                       classify_kinds, vocal_separation):
    tag = (f"全结果-v3-direct-{chosen}-{profile}-"
           f"{int(dialogue_only)}{int(classify_kinds)}"
           f"{int(vocal_separation)}.json")
    return work_dir / tag


def load_result_cache(path):
    """全结果缓存命中秒出：段/复核/排除/语言/审计全恢复。"""
    if not path.exists():
        return None
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        kept = [Segment.from_dict(r) for r in data["kept"]]
        review = [Segment.from_dict(r) for r in data["review"]]
        excluded = [Segment.from_dict(r) for r in data["excluded"]]
        all_rows = [Segment.from_dict(r) for r in data["all"]]
        return (SegmentList(kept, review, all_rows,
                            data.get("audit") or {},
                            excluded_segments=excluded),
                str(data["language"]))
    except Exception:
        path.unlink(missing_ok=True)
        return None


def save_result_cache(path, result, language):
    kept, review = list(result), list(result.review_segments)
    data = {"kept": [s.to_dict() for s in kept],
            "review": [s.to_dict() for s in review],
            "excluded": [s.to_dict()
                         for s in result.excluded_segments],
            "all": [s.to_dict() for s in result.all_segments],
            "audit": result.audit, "language": language}
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False),
                   encoding="utf-8")
    tmp.replace(path)
