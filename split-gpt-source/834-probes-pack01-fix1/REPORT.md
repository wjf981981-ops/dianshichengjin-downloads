# 834-probes-pack01-fix1 REPORT
隔离副本修复6项，正式源码未覆盖（main.js c5c092a74dbe… / index.html 1cc9b2f3dd7b… 前后一致），745基线不改写，整体NO-GO，未合并未打包未部署。
基线: probes-pack01 HEAD 98d275bc3fac47d5d387450e139e91bffeac4bf9 / fix4 2d81dafa2454836765f4c8f6dfa38bb78c9c2fde

## 判定
- R015 PASS 24/24：localhost/::1/LAN/本机网卡空错令牌全拒，对令牌+子网才过，公网对令牌子网拒；null/file/外站Origin拒。
- T122 PASS：实收空/0/50/79.99/负/非数字拦截，80/100放行，默认UI值不受影响。
- T175 探针PASS/通道BLOCKED：refundNotifyHandler验签/金额/状态机/幂等探针过；无渠道协议，回调入口未接通道服务器，不宣称已接通。
- T657 PASS 14/14：17888 HTTPS（临时自签证书实测TLS通、明文ECONNRESET），无证书fail-closed不监听不降级；删明文password回退只挑战proof。
- T669 PASS 7/7：17888 HTTPS、18080回环，无明文敏感入口（静态+动态）。
- T799 PASS 17/17：绑127.0.0.1，POST须令牌+时间戳±5min+一次性nonce，同nonce重放拒，轮换旧令牌失效。

## 交付结构（真实可上传）
REPORT.md / FIX-MAPPING.csv / SOURCE-IDENTITY.csv / REGRESSION-RESULTS.csv / patches/{main,index}.patch / probes/{main,index}-probes.cjs / logs/<ID>/{probe.log,result.json,integrity.json} x6 / manifests/SHA256SUMS / shots/probes-fix1-circled.png(本地)
src-fixed/为完整副本（index.html 5.6MB不入上传包，patch可复原：patch原版后与src-fixed逐字节一致已验main线）。

## 回归风险（合并前必须同步客户端，否则断功能）
1. 本机打印/开钱箱须带X-Print-Token+时间戳+nonce，旧空口令打法断。
2. LAN借打印停用（18080回环），待TLS版。
3. KDS/MM 17888无证书整线不可用；部署须放证书(userData/lan-tls/或env)，客户端改https+自签信任，UDP广播需标TLS，file://副机Origin被拒须改同源。
4. 旧KDS明文password登录被拒，须挑战proof。
5. T175待渠道协议确认回调地址/签名后接线。
非Windows/Electron真机证明；Linux抽取函数+临时证书实测。
