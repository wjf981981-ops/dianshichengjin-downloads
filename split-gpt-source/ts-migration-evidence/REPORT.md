# 点食成金 TS 全迁（分批）证据
- 老公批准趁机全迁TS、旧版保留；旧版 index.html sha256 1cc9b2f3... 未动（与冻结值一致）
- 位置 ~/workspace/dianshichengjin-ts/ 独立目录，Electron+TypeScript strict
- 批次1 订单/支付/库存/打印/金额（骨架已有，本轮回归）
- 批次2 桌台/菜品沽清拼音搜/会员6位卡储值积分/优惠券/预订冲突
- 批次3 KDS设备拒绝token空串/报表口径(营业额≠实收)/人员权限(会员导出仅老板)/营销活动/财务流水对账押金/外卖/备份schema_too_new
- IPC契约扩至8通道白名单，无通用透传；main handlers可单测
- 验证 Linux headless：tsc typecheck PASS；node:test 18/18 PASS；全部源文件<100行
- 未做/不宣称：UI全模块未迁完、SQLite未接、Electron二进制/Windows真机、真支付/真打印、打包部署。NO-GO维持
- 下一步：UI逐模块迁+差分测试，交GPT审核；旧版继续验收线不中断
