'use strict';
/* Enumerate actual Git tree at fixed SHA via GitHub MCP get_file_contents (directory entries carry blob/tree sha + size). */
const { execFileSync } = require('child_process');
const fs = require('fs');
const SHA = 'e46578316a2ebb0284f266695431d40e961e3352';
const files = [], dirs = [];
const queue = ['split-gpt-source'];
while (queue.length) {
  const dir = queue.shift();
  const args = JSON.stringify({ owner: 'wjf981981-ops', repo: 'dianshichengjin-downloads', path: dir, sha: SHA, fields: ['type', 'name', 'path', 'size', 'sha'] });
  const out = execFileSync('/opt/hatch/bin/github', ['call-read-tool', '--name', 'get_file_contents', '--arguments-json', args], { encoding: 'utf8', maxBuffer: 1 << 24 });
  const entries = JSON.parse(JSON.parse(out).result.content[0].text);
  for (const e of entries) {
    if (e.type === 'dir') { dirs.push(e); queue.push(e.path); }
    else files.push(e);
  }
  console.log(dir, entries.length, 'queue', queue.length, 'files', files.length);
}
files.sort((a, b) => a.path < b.path ? -1 : 1);
dirs.sort((a, b) => a.path < b.path ? -1 : 1);
fs.writeFileSync(__dirname + '/git-tree.json', JSON.stringify({ commit: SHA, root: 'split-gpt-source', dirs, files }, null, 1) + '\n');
console.log('TOTAL files=' + files.length + ' dirs=' + dirs.length + ' bytes=' + files.reduce((s, f) => s + f.size, 0));
