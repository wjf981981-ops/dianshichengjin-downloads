// 打包时生成全量兜底清单+分片: node make-setup.mjs <version> <setupExe> <outDir> <urlBase1> [urlBase2]
// 分片 8MiB(国内 jsDelivr/Gitee 与 Cloudflare Pages 25MiB 上限内), 产出 setup.json + *.partNNN
// 部署顺序(老公定先国内): 先传分片到国内线, 再传 setup.json 到双镜像 updates/pc/, 最后热包 hot/
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const [version, exe, outDir, base1, base2] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version || '') || !exe || !outDir || !base1) {
  console.error('用法: node make-setup.mjs <version> <setupExe> <outDir> <urlBase1> [urlBase2]'); process.exit(1);
}
const buf = fs.readFileSync(exe);
const filename = path.basename(exe);
const SHARD = 8 * 1024 * 1024;
fs.mkdirSync(outDir, { recursive: true });
const shards = [];
for (let i = 0, off = 0; off < buf.length; i++, off += SHARD) {
  const part = buf.subarray(off, Math.min(off + SHARD, buf.length));
  const name = filename + '.part' + String(i).padStart(3, '0');
  fs.writeFileSync(path.join(outDir, name), part);
  const urls = [base1.replace(/\/?$/, '/') + name];
  if (base2) urls.push(base2.replace(/\/?$/, '/') + name);
  shards.push({ name, size: part.length, sha256: crypto.createHash('sha256').update(part).digest('hex'), urls });
}
const manifest = { version, filename, size: buf.length,
  sha256: crypto.createHash('sha256').update(buf).digest('hex'), shards };
fs.writeFileSync(path.join(outDir, 'setup.json'), JSON.stringify(manifest, null, 2));
console.log('setup', version, buf.length + 'B', shards.length + ' shards', 'sha256', manifest.sha256);
