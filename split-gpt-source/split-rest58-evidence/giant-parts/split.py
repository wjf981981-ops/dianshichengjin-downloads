#!/usr/bin/env python3
"""深拆 19 个巨型函数中非 patch 的 13 个: 保作用域拼接式切分.

源只读: ~/workspace/proactivity/split-gpt/app/ 下对应文件 (不改源).
输出: 本目录下按源相对路径镜像, 每源文件一个目录, part-01.js..part-NN.js.
切点选在巨型函数内部的逻辑段/语句边界 (注释段头 / switch case /
if(sub) 分支 / 路由分支 / 内层函数结束 / 卡片段结束), 每 part <=350 行.
part 不加任何头注释或改动: 按序拼接与原文件逐字节一致 (sha256 验证),
拼接结果 node --check 验证. part 是片段, 不可单独加载执行,
作用域靠拼接保真 (同一函数体/闭包不被拆到不同作用域).
跳过 patch-04~09 的 6 个 boot (bkBoot/bfBoot/cfBoot/rtBoot/fc2Boot/mtBoot).
"""
import csv
import hashlib
import os
import subprocess
import sys
import tempfile

SRC_BASE = os.path.expanduser("~/workspace/proactivity/split-gpt/app")
OUT_BASE = os.path.dirname(os.path.abspath(__file__))
MAX_LINES = 350

# (function, csv_lines, source_rel, func_start, func_end, cuts, next_segment_descs)
# cuts: 在该行之后切 (1-based 行号); descs 与 cuts 一一对应, 描述下一 part 起始段.
JOBS = [
    ("vData", 812, "renderer/modules/finance/11-reports-data/part-06.js", 2, 813,
     [274, 549],
     ["/* 营收趋势 + 支付情况 */ 段", "/* 报表补全: 周报/年报/市别/... */ 段"]),
    ("vStock", 808, "renderer/modules/inventory/14-stock/part-06.js", 2, 809,
     [260, 544],
     ['if(stockTab==="buy") 入库/采购段', 'if(stockTab==="transfer") 调拨领料段']),
    ("handleMemberAct", 786, "renderer/modules/cashier/21-actions-b/part-07.js", 3, 788,
     [246, 512],
     ['case "member-recharge" 储值段', 'case "member-points-do" 积分兑换执行段']),
    ("repBizTable", 624, "renderer/modules/finance/11-reports-data/part-02.js", 234, 857,
     [283, 571],
     ['if(sub==="支付渠道手续费") 分支', 'if(sub==="押金签单挂账") 分支']),
    ("createToolsAgent", 624, "tools-agent/tools-agent.js", 148, 771,
     [265, 514],
     ["async function status() 内层函数段", "const dbSeen / pushDbOrder 点餐宝订单段"]),
    ("repMemberTable", 568, "renderer/modules/finance/11-reports-data/part-03.js", 2, 569,
     [257, 500],
     ['if(sub==="会员信息报表") 分支', 'if(sub==="RFM分群") 分支']),
    ("vReserve", 561, "renderer/modules/tables/10-home-reserve-delivery/part-04.js", 95, 655,
     [246, 485],
     ["/* 新增预订 */ 段", "/* 闲钟空档 */ 段"]),
    ("kdsHttpHandler", 510, "main/network/kds-http.js", 32, 541,
     [316],
     ["GET /waiter/pay/query 路由段 (pay/create 分支结束之后)"]),
    ("vMarketing", 485, "renderer/modules/marketing/12-marketing/part-02.js", 272, 756,
     [288, 494],
     ["/* 活动列表 */ 段", "/* 券包/权益包/积分集点兑券/... */ 段"]),
    ("vCustom", 484, "renderer/modules/settings/17-store-miniapp-system/part-04.js", 78, 561,
     [276],
     ["小助手外观卡段 (var curCat 起, 发光特效卡结束之后)"]),
    ("finishCheckoutNow", 468, "renderer/modules/cashier/06-order-checkout/part-04.js", 2, 469,
     [299],
     ["会员积分/累计段 (var coMem 起, 库存预警块结束之后)"]),
    ("vMonitor", 457, "renderer/modules/devices/16-devices-monitor/part-02.js", 141, 597,
     [282, 459],
     ["/* 店面接入设备 */ 段", "AP网络情况卡段 (h+=apCard 起)"]),
    ("vSystem", 454, "renderer/modules/shared/19-actions-a/part-05.js", 2, 455,
     [261],
     ["语音播报·小助手卡段 (voiceCard)"]),
]


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def node_check(path: str) -> bool:
    return subprocess.run(["node", "--check", path],
                          capture_output=True).returncode == 0


def main() -> int:
    rows = []
    summary = []
    failures = []
    for func, csv_lines, rel, fstart, fend, cuts, descs in JOBS:
        src_path = os.path.join(SRC_BASE, rel)
        data = open(src_path, "rb").read()
        lines = data.splitlines(keepends=True)
        total = len(lines)
        # 函数跨度与 csv 登记行数交叉核对
        assert fend - fstart + 1 == csv_lines, (func, fend - fstart + 1, csv_lines)
        assert data.endswith(b"\n"), rel
        assert cuts == sorted(cuts) and len(cuts) == len(descs)
        for c in cuts:
            assert fstart < c < fend, (func, c, "cut must be inside giant function")
        bounds = [0] + cuts + [total]
        parts = []
        for i in range(len(bounds) - 1):
            chunk = b"".join(lines[bounds[i]:bounds[i + 1]])
            n = bounds[i + 1] - bounds[i]
            assert 0 < n <= MAX_LINES, (func, i + 1, n)
            parts.append((bounds[i] + 1, bounds[i + 1], n, chunk))
        # 输出目录: 镜像源相对路径 (去掉 .js 后缀作目录名)
        out_dir = os.path.join(OUT_BASE, rel[:-3])
        os.makedirs(out_dir, exist_ok=True)
        part_files = []
        for idx, (start, end, n, chunk) in enumerate(parts, 1):
            name = f"part-{idx:02d}.js"
            p = os.path.join(out_dir, name)
            with open(p, "wb") as fh:
                fh.write(chunk)
            part_files.append(p)
        # 验证 1: 拼接 sha256 与原文件一致 (从落盘 part 重新读拼接)
        concat = b"".join(open(p, "rb").read() for p in part_files)
        src_sha, concat_sha = sha256(data), sha256(concat)
        concat_match = concat == data and concat_sha == src_sha
        # 验证 2: node --check 原文件 + 拼接结果
        src_ok = node_check(src_path)
        with tempfile.NamedTemporaryFile("wb", suffix=".js", delete=False) as tf:
            tf.write(concat)
            tmp = tf.name
        try:
            concat_ok = node_check(tmp)
        finally:
            os.unlink(tmp)
        if not (concat_match and src_ok and concat_ok):
            failures.append(func)
        summary.append((func, rel, total, [p[2] for p in parts],
                        src_sha, concat_match, src_ok, concat_ok))
        for idx, (start, end, n, chunk) in enumerate(parts, 1):
            rows.append({
                "function": func,
                "csv_lines": csv_lines,
                "source_file": rel,
                "func_start_line": fstart,
                "func_end_line": fend,
                "source_lines": total,
                "source_sha256": src_sha,
                "part_index": idx,
                "part_count": len(parts),
                "part_file": os.path.relpath(part_files[idx - 1], OUT_BASE),
                "start_line": start,
                "end_line": end,
                "part_lines": n,
                "part_bytes": len(chunk),
                "part_sha256": sha256(chunk),
                "cut_after_line": end if idx < len(parts) else "",
                "next_segment": descs[idx - 1] if idx < len(parts) else "",
                "concat_sha256": concat_sha,
                "concat_match": str(concat_match).lower(),
                "node_check_source": "pass" if src_ok else "FAIL",
                "node_check_concat": "pass" if concat_ok else "FAIL",
            })
    manifest = os.path.join(OUT_BASE, "manifest.csv")
    with open(manifest, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    for func, rel, total, sizes, src_sha, cm, so, co in summary:
        print(f"{func:18s} {rel} lines={total} parts={sizes} "
              f"sha256={src_sha[:16]}.. concat_match={cm} "
              f"node_check(src/concat)={'pass' if so else 'FAIL'}/"
              f"{'pass' if co else 'FAIL'}")
    print(f"total: {len(summary)} files, {len(rows)} parts, "
          f"max_part_lines={max(r['part_lines'] for r in rows)}")
    print(f"manifest: {manifest}")
    if failures:
        print("FAILURES:", failures)
        return 1
    print("ALL PASS")
    return 0


if __name__ == "__main__":
    sys.exit(main())
