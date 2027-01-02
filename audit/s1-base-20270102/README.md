# S1 共享底座实施隔离包（2027-01-02）

按 impl-plan v3 §2/§5 S1：shell+core+ui+data 共享底座，隔离实施。
只隔离：未碰正式数据、未合并、未换包、未真机、未发布部署。834 仍 NO-GO。
入口：app/shell/compose.js（组合根）；测试：node tests/s1.test.js；
门禁：node tools/size-gate.js app tests tools。
