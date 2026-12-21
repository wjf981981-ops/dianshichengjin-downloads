# 押金流水核实修复报告（2026-12-22）

未打包。改动：`.dscj-build/app/index.html`（备份 `index.html.bak-pre-deposit-flow`），
并同步 split20 与 GitHub 上传副本各 6 个 JS 文件（21-actions-b / 23-actions-d /
11-reports-data / 07-params-receipt / 02-login-cloud-kds / 04-biz-tables，
`sync_split.py` 同一补丁逐文件精确匹配）。补丁 `patch.py` 16 处，每处精确匹配 1 次。

## 核实结论：属实，已修（横扫全部押金变动点）

来源：GPT 问题清单「开台改小押金/清台清零未记流水」。探针 `probe.cjs`
（抽真实 `depositLedgerAdd/depositCashNetCalc`/新 helper eval + 调用点静态核查）
修前 **2/18**（`probe-pre.log`）→ 修后 **25/25**（`probe-post.log`）。

修前真缺口（押金消失/对不上账）：
1. **开台改小押金**：只记增加的收押金，改小差额无退押金流水，交班现金多算；
   且押金可填负数。
2. **清台清零**（`clear-table` / `table-clear-do` 两入口）：营业中桌押金直接清零，
   无退流水。
3. **删挂单**：挂单押金随单删除消失；挂单也不保存押金方式/交易号。
4. **反结账**：押金恢复到桌，但结账时的抵扣/退押金流水不冲回，
   重新结账会重复记、交班现金错。
5. **转/并/联/拆台、转菜空桌、服务员换台**：押金换桌无审计流水；
   联台开台（fromOpen）成员桌押金被清零且不进主桌（真消失）。
6. **预付押金流水报表**：不读 `S.depositLedger`，拿账单+在桌拼凑，
   收/退/转桌过程全看不见。

已核实无缺口、不乱改：结账抵扣/退剩余、预订收/退/到店转桌、退单/整单退款退押金
均已记流水；已结账（paid）桌清台/自动清台押金已在结账时处理，不重复退。

## 修复

- 新 helper `depositRefundOnClear(t,note)`：营业中桌清台前记退押金
  （原方式/交易号、已退，进交班现金净额）；paid 桌返回 0 不重复退。
- 新 helper `depositTransferLedger(from,to,amt,note)`：记「押金转桌/待抵扣」
  审计流水，不进交班现金（无现金流动）。
- 开台：押金钳制 ≥0、分币取整；改小记退差额（原方式），改大记收差额。
- 清台两入口、删挂单：退押金记流水，提示带退押金金额。
- 挂单保存押金方式/交易号；取单押金累加不覆盖原桌已有押金，恢复方式。
- 反结账：退押金部分记收回（收押金/已收）、抵扣部分记恢复待抵扣，
  桌台恢复押金方式/交易号。
- 转台/并台（move-to、mergeInto）、联台（applyLink，含 fromOpen 成员押金进主桌）、
  拆台、转菜空桌、服务员换台：记押金转桌流水。
- 报表「预付押金流水」改读真实 `depositLedger+prepaidLedger`（按日期范围），
  合计=收减退净额，末尾附未结桌押金在桌。

## 验证（内部探针，非实机）

- 探针修后 **25/25**：清台退/paid 不重复退/无押金不记/微信退原方式不进现金/
  收退后交班现金净额=0/转桌不进现金 + 14 处调用点静态核查。
- 回归：audit189 db **67/67**（`regress-audit189.log`，/tmp 满改 TMPDIR 后跑通）、
  classic C **43/43**（`regress-classicC.log`，含 B003 押金流水/交班现金）；
  index 24 脚本块语法 0 错；split20 同步 6 文件 `node --check` 过。
- 截图：`shots/deposit-flow-circled.png`（证据汇总画圈，已目检）。

## 待实机

真机：开台改小/清台/删挂单退押金提示与交班现金对账、反结账后重新结账押金不重复、
转并联拆台后报表流水。经典版/Android 打包时同步（未打包）；
GitHub split20-source 副本已同步改，待父代理上传上述 6 文件。
