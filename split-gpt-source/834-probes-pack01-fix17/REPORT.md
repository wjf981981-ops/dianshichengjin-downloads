# 834-probes-pack01-fix17 REPORT
父提交 a313aab5（fix16）。隔离副本，正式源码未覆盖（main.js c5c092a7…/index.html 1cc9b2f3… 前后一致），745基线不改写，整体NO-GO，未合并未打包未部署。非Windows/Electron真机证明（Linux真实HTTP/TLS socket + 独立子进程 + index.html全脚本vm + db.js真实业务SQLite，better-sqlite3为Windows PE以node:sqlite垫片注入）。探针连跑两次一致，干净克隆重建后全探针再跑一遍一致：R015 56/56、T122 22/22（fix16的18项全保留+新增4项成本模式专项）、T657 104/104、T799 31/31、T669 8/8、T175 BLOCKED。src-fixed业务代码未改（与fix12/13/14/15/16同SHA），fix17只改探针。
- 成本模式支持核实：正式UI计价下拉（库存设置+核算中心两处）选项为[加权平均,先进先出,批次,后进先出]，四种均实际支持，非不适用。批次模式已由fix16会员结账多批次专项覆盖（草鱼A0.6整批扣完消失+B0.4部分、C13.4未动，amt16，DB json与内存双份，本轮保留PASS）。fix17补其余三种独立预期样本。
- 新增样本（同一样本，独立预期）：三批次A qty2/price10/expire2027-01-10/inAt2026-12-20、B qty3/price20/expire2027-01-05/inAt2026-12-22、C qty5/price30/expire2027-01-01/inAt2026-12-24，总量10，同仓后厨仓。数组顺序A,B,C与到期顺序C,B,A故意相反，区分先进先出（数组/入库序）与批次（到期序）。走正式invConsume（售出扣库同函数，excludeExpired:true），独立库存对象不入S.inventory、不触发save，正式数据不动；alloc/扣后批次/总量/成本全部fin()有限数值检查。
- 加权平均：均价=(2×10+3×20+5×30)/10=23，扣2独立预期amt=46，按批次量比例分摊alloc A0.4@10/B0.6@20/C1.0@30，扣后A1.6/B2.4/C4.0，总量8，单位成本仍23。实测PASS（amt=46）。
- 先进先出：扣2.5独立预期=A2整批消失+B0.5，amt=2×10+0.5×20=30，扣后B2.5/C5，总量7.5，成本=(2.5×20+5×30)/7.5=26.6667。实测PASS。注：先进先出按批次数组/入库顺序扣（源码注释明示），非按inAt字段排序、非到期序；本样本数组序=inAt序。
- 后进先出：扣2.5独立预期=C2.5，amt=75，扣后A2/B3/C2.5，总量7.5，成本=(2×10+3×20+2.5×30)/7.5=20.6667。实测PASS。
- 覆盖边界如实标：三种新样本为正式invConsume函数级独立预期（全脚本vm内真实函数），非经结账UI链逐模式各跑一单；结账链多批次仍只有批次模式一单（fix16）。移库invMoveWh/分仓invConsumeWh的同名模式分支未单独测。DOM桩/node:sqlite垫片，Windows原生DB未跑。
- 重建闭合执行链（fix15/16沿用）：probes/rebuild-src.cjs产物写入明确输出目录（默认<pack>/src-fixed），哈希全过才写出并回读核SHA；probes/fix17-probes.cjs只从重建目录读，缺失报错exit=2。干净克隆模拟实跑（证据包副本不含src-fixed）：探针先报错MISSING exit=2、重建PASS写入src-fixed、全探针PASS（R015 56/56、T122 22/22、T657 104/104、T799 31/31、T669 8/8、T175 BLOCKED）；错误基线负例FAIL exit=1且不写出。输出见manifests/REBUILD-LOG.txt。正式源码全文未入仓（私有源码不入公开证据仓 + index.html 5,672,140字节），基线身份以SHA256+字节数+版本1.0.90+路径锚定（manifests/BASELINE-MANIFEST.csv、SOURCE-IDENTITY.csv）；持有正式基线者可凭patches+脚本独立复现，无基线者不能仅凭哈希还原全文，如实标。正式仓库commit仍UNAVAILABLE，不编造。
- 哈希逐项：manifests/SHA256-VERIFY.csv逐项期望/实际/PASS-FAIL-NA（VERIFY与SHA256SUMS自身为NA不冒充PASS，其哈希入SHA256SUMS，sha256sum -c全项核）。
- R015 PASS 56/56 / T657 PASS 104/104 / T799 PASS 31/31 / T669 PASS 8/8：同fix12-16，未改src-fixed业务代码。真机项未做如实标：真实Windows Electron主进程/preload/renderer/IPC、真实Chromium预检+POST、真实打印机（doPrintRaw计数桩）、T657真实certificate-error回调、T799 Windows ACL/原子替换、T669完整应用全进程TCP/UDP IPv4/IPv6扫描——均未跑，不宣称通过。
- T175 BLOCKED_CHANNEL_INTEGRATION：无渠道协议，不虚构回调，未宣称PASS。
回归风险：同fix12（远程打印关闭、回环非18080拒绝、无密码学随机拒绝打印）；fix17仅加成本模式探针样本，未改src-fixed业务代码。
