// 被害セーブ再現: 旧仕様の弟子継承で主人公が実在キャラ化した状態のセーブJSONを作る
//   node scripts/make-victim-save.mjs <html> <out>
import fs from 'fs';
import { loadBundle } from './eval-bundle.mjs';
const [htmlPath, outPath] = process.argv.slice(2);
const { sandbox: S } = loadBundle(htmlPath);
const g = S.Ju('side7', 4242, { kind: 'custom', def: { name: 'シン・アスカ', role: 'MSパイロット', suit: '', stats: [70, 80, 60, 55, 50, 65, 70, 45, 60, 85], ambition: 60 }, factionId: 'fed' });
// 数か月進行
for (let m = 0; m < 6; m++) S.rg(g);
// 旧仕様の継承を再現: 第1代戦死→ブライト本人へ pilotId 差し替え、を2世代分繰り返した状態にする
g.life.generation = 4;
g.life.pilotId = 'revil'; // 現在は第4代レビルとして進行中、という被害状態
g.life.money = 777;
const save = { app: 'uc-worldos', version: 'v25', exportedAt: new Date().toISOString(), label: '被害セーブ再現（第4代レビル化）', state: g };
fs.writeFileSync(outPath, JSON.stringify(save));
console.log('victim save written', outPath, 'pilotId', g.life.pilotId, 'gen', g.life.generation, 'origDef', g.life.customDefs.life_pc?.name);
