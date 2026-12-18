// validate ラッパー: Python 実行ファイルを環境に合わせて解決して tools/validate_data.py を実行する。
// Windows には python3 が無い環境が多いため、python3 -> python -> py(-3) の順に探索する。
// 使い方: node scripts/run-validate.mjs [validate_data.py へ渡す追加引数...]
import { spawnSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const root = fileURLToPath(new URL('..', import.meta.url));
const script = path.join(root, 'tools', 'validate_data.py');

const CANDIDATES = [
  { cmd: 'python3', pre: [] },
  { cmd: 'python', pre: [] },
  { cmd: 'py', pre: ['-3'] },
  { cmd: 'py', pre: [] },
];

const probe = ({ cmd, pre }) => {
  const r = spawnSync(cmd, [...pre, '--version'], { stdio: 'pipe' });
  return !r.error && r.status === 0;
};

const found = CANDIDATES.find(probe);
if (!found) {
  console.error(`Python 実行ファイルが見つからない (試行: ${CANDIDATES.map(c => c.cmd + (c.pre.length ? ' ' + c.pre.join(' ') : '')).join(', ')})`);
  process.exit(1);
}
console.log(`run-validate: using ${found.cmd}${found.pre.length ? ' ' + found.pre.join(' ') : ''}`);
const r = spawnSync(found.cmd, [...found.pre, script, ...process.argv.slice(2)], { stdio: 'inherit', cwd: root });
if (r.error) { console.error(`run-validate: 起動失敗: ${r.error.message}`); process.exit(1); }
process.exit(r.status ?? 1);
