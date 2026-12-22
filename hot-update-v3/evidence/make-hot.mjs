// 打包时生成热更新包: node make-hot.mjs <version> <minBase> <outDir> [appDir]
// 产出 hot.json + index-<ver>.html.gz + waiter-<ver>.html.gz, 传到双镜像 updates/pc/hot/
import fs from 'fs'; import path from 'path'; import zlib from 'zlib'; import crypto from 'crypto';
const [version, minBase, outDir, appDir] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version||'') || !outDir) { console.error('用法: node make-hot.mjs <version> <minBase> <outDir> [appDir]'); process.exit(1); }
const app = appDir || path.join(process.env.HOME, 'workspace/.dscj-build/app');
fs.mkdirSync(outDir, { recursive: true });
const files = [];
for (const name of ['index.html', 'waiter.html']) {
  const buf = fs.readFileSync(path.join(app, name));
  const gzName = name.replace('.html', '') + '-' + version + '.html.gz';
  fs.writeFileSync(path.join(outDir, gzName), zlib.gzipSync(buf, { level: 9 }));
  files.push({ name, gz: gzName, sha256: crypto.createHash('sha256').update(buf).digest('hex'), size: buf.length });
}
fs.writeFileSync(path.join(outDir, 'hot.json'), JSON.stringify({ version, minBase: minBase || undefined, files }, null, 2));
console.log('hot', version, files.map(f => f.gz + ' ' + fs.statSync(path.join(outDir, f.gz)).size + 'B').join(' '));
