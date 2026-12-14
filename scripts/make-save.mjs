// 指定ビルドのエンジンで初期状態を作り、セーブJSON形式で書き出す（互換テスト用）
import fs from 'fs';
import { loadBundle } from './eval-bundle.mjs';
const [htmlPath, version, outPath] = process.argv.slice(2);
const { sandbox: S } = loadBundle(htmlPath);
const g = S.Ql('side7', 'fed', 79);
// 3か月進める（勢力AI + 月進行）
for (let m = 0; m < 3; m++) {
  for (const f of Object.keys(g.factions)) if (g.factions[f]?.alive && f !== 'neutral') S.qu(g, f);
  S.Jl(g, { skipAi: true });
}
const save = { app: 'uc-worldos', version, exportedAt: new Date().toISOString(), label: `${version}互換テスト`, state: g };
fs.writeFileSync(outPath, JSON.stringify(save));
console.log('save written', outPath, 'state:', g.year, g.month, 'turn', g.turn, 'bytes', JSON.stringify(save).length);
