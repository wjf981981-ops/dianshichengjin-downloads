# vpack20 源码绑定证据门禁
基线 clean clone vpack19 9fbf707af927463148f3cee6b741e625e0a905c1，老公已批准运行。NO-GO 维持，不自称通过；不打包/不部署/不覆盖。
- T747: FAIL(证据空)->EXPECTED_REJECTION，补 command/exit/evidence，预期 schema_too_new 正确拒绝。
- 86 PASS_item -> PASS_item_unbound_source：探针目标 .dscj-build/app 未与固定 SHA 哈希绑定，不作正式验收；source-binding.json 记录当前核心文件哈希并明示 bound=false。
- gate 校验 101 项 PASS/FAIL/EXPECTED 证据哈希在 evidence-manifest 内、command/exit 与 probe-runs 一致。
- 负测：删 FAIL 证据/伪造 PASS 哈希/改 exit/T747 回退 + Python verify 删清单/空/仅表头/篡改，全部须拒。
边界：733 阻塞未闭合，headless 非真机/非生产，834 未全闭合。
