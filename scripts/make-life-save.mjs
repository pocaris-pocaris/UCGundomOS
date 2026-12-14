// 人生モードのセーブJSONを作る（互換テスト用）: node scripts/make-life-save.mjs <html> <version> <out>
import fs from 'fs';
import { loadBundle } from './eval-bundle.mjs';
const [htmlPath, version, outPath] = process.argv.slice(2);
const { sandbox: S } = loadBundle(htmlPath);
const g = S.Ju('side7', 777, { kind: 'canon', pilotId: 'amuro' });
g.pendingEvent = 'side7';
if (S.to(g)?.level === 'decider') S._f(g, 'defend');
for (let m = 0; m < 4; m++) S.rg(g);
const save = { app: 'uc-worldos', version, exportedAt: new Date().toISOString(), label: `${version}人生互換テスト`, state: g };
fs.writeFileSync(outPath, JSON.stringify(save));
console.log('life save written', outPath, 'status', g.life.status, 'months', g.life.monthsLived);
