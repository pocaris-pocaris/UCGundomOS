// データJSON分割: バンドル評価結果からカテゴリ別JSONを data/ へ書き出す。
import fs from 'fs';
import path from 'path';
import { loadBundle } from './eval-bundle.mjs';

const root = new URL('..', import.meta.url).pathname;
const htmlPath = process.argv[2] || '/home/hatch/workspace/your_files/uc-worldos/uc-worldos-v21-2026-12-14.html';
const { sandbox } = loadBundle(htmlPath);
const S = (name)=>sandbox[name];
const out = (rel, data)=>{ const p=path.join(root,rel); fs.mkdirSync(path.dirname(p),{recursive:true}); fs.writeFileSync(p, JSON.stringify(data,null,1)+'\n'); console.log(rel, Array.isArray(data)?data.length:Object.keys(data).length, fs.statSync(p).size+'B'); };
const chunk = (arr, n)=>{ const r=[]; for(let i=0;i<arr.length;i+=n) r.push(arr.slice(i,i+n)); return r; };

// 人物 477 / 機体 304: 結合済み配列をチャンク分割
chunk(S('at'), 60).forEach((c,i)=>out(`data/people/people-${String(i+1).padStart(2,'0')}.json`, c));
chunk(S('Ki'), 52).forEach((c,i)=>out(`data/ms/ms-${String(i+1).padStart(2,'0')}.json`, c));
// 勢力 82 / 拠点 50 / 作品索引 411 / 作品詳細 139 / 技術 37 / シナリオ 10
out('data/factions.json', S('Ho'));
out('data/bases.json', S('Jn'));
out('data/works-index.json', S('Ui'));
out('data/works.json', S('C4'));
out('data/techs.json', S('_r'));
out('data/scenarios.json', S('Vo'));
// イベント 192: 年代で3分割
const ev = S('Di');
out('data/events/events-0079-0089.json', ev.filter(e=>e.year<90));
out('data/events/events-0090-0109.json', ev.filter(e=>e.year>=90&&e.year<110));
out('data/events/events-0110-plus.json', ev.filter(e=>e.year>=110));
// カットシーン 134（4配列の結合）
out('data/cutscenes.json', [...S('Uu'),...S('zu'),...S('Ou'),...S('Fu')]);
// 世界線ツリー 80 / 時代別勢力出現スケジュール 68
out('data/worldline-tree.json', S('cf'));
out('data/era-factions.json', S('w1'));
// 汎用スキャン: persona マップと搭乗履歴マップを探す
for (const name of Object.keys(sandbox)){
  const v = sandbox[name];
  if (v && typeof v==='object' && !Array.isArray(v)){
    const vals = Object.values(v);
    if (vals.length>=20 && vals[0] && typeof vals[0]==='object' && 'persona' in vals[0]) out('data/ai-personas.json', v);
    if (vals.length>=50 && Array.isArray(vals[0]) && vals[0][0] && typeof vals[0][0]==='object' && ('ms' in vals[0][0] || 'name' in vals[0][0] || 'suit' in vals[0][0])) {
      console.log('rides candidate:', name, vals.length, JSON.stringify(vals[0]).slice(0,120));
      out('data/rides.json', v);
    }
  }
}
console.log('counts: people', S('at').length, 'ms', S('Ki').length, 'factions', S('Ho').length, 'events', ev.length, 'bases', S('Jn').length, 'worksIndex', S('Ui').length);
