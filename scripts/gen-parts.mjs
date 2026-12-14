// ステージ2準備: data/*.json がバンドル内データと完全一致するか検証し、
// カットシーン4分割 (Uu/zu/Ou/Fu) を data/cutscenes-parts.json へ書き出す。
import fs from 'fs';
import path from 'path';
import { loadBundle } from './eval-bundle.mjs';

const root = new URL('..', import.meta.url).pathname;
const htmlPath = path.join(root, 'dist/uc-worldos-v22-2026-12-14.html');
const { sandbox: S } = loadBundle(htmlPath);
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const norm = (v) => {
  if (v === undefined) return undefined;
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(norm);
  const o = {};
  for (const k of Object.keys(v).sort()) { const nv = norm(v[k]); if (nv !== undefined) o[k] = nv; }
  return o;
};
const eq = (a, b) => JSON.stringify(norm(a)) === JSON.stringify(norm(b));
const report = [];
const check = (label, jsonVal, bundleVal) => {
  const ok = eq(jsonVal, bundleVal);
  report.push(`${ok ? 'OK ' : 'MISMATCH'} ${label}: json=${Array.isArray(jsonVal) ? jsonVal.length : Object.keys(jsonVal ?? {}).length} bundle=${Array.isArray(bundleVal) ? bundleVal.length : Object.keys(bundleVal ?? {}).length}`);
  return ok;
};
let allOk = true;
const people = [1,2,3,4,5,6,7,8].flatMap(i => readJson(`data/people/people-0${i}.json`));
const ms = [1,2,3,4,5,6].flatMap(i => readJson(`data/ms/ms-0${i}.json`));
const eventsRaw = [...readJson('data/events/events-0079-0089.json'), ...readJson('data/events/events-0090-0109.json'), ...readJson('data/events/events-0110-plus.json')];
const evById = Object.fromEntries(eventsRaw.map(e => [e.id, e]));
const events = readJson('data/events/order.json').map(id => evById[id]); // Di本来の配列順（年代順ではない）
allOk &= check('people at', people, S.at);
allOk &= check('ms Ki', ms, S.Ki);
allOk &= check('factions Ho', readJson('data/factions.json'), S.Ho);
allOk &= check('bases Jn', readJson('data/bases.json'), S.Jn);
allOk &= check('events Di (連結順)', events, S.Di);
allOk &= check('techs _r', readJson('data/techs.json'), S._r);
allOk &= check('scenarios Vo', readJson('data/scenarios.json'), S.Vo);
allOk &= check('works C4', readJson('data/works.json'), S.C4);
allOk &= check('worksIndex Ui', readJson('data/works-index.json'), S.Ui);
allOk &= check('tree cf', readJson('data/worldline-tree.json'), S.cf);
allOk &= check('eraFactions w1', readJson('data/era-factions.json'), S.w1);
allOk &= check('personas H0 vs ai-personas.json', readJson('data/ai-personas.json'), S.H0);
allOk &= check('rides I4 vs rides.json', readJson('data/rides.json'), S.I4);
allOk &= check('cutscenes concat', readJson('data/cutscenes.json'), [...S.Uu, ...S.zu, ...S.Ou, ...S.Fu]);
// カットシーン4分割を書き出す
const parts = { Uu: S.Uu, zu: S.zu, Ou: S.Ou, Fu: S.Fu };
fs.writeFileSync(path.join(root, 'data/cutscenes-parts.json'), JSON.stringify(parts, null, 1) + '\n');
report.push(`cutscenes-parts: Uu=${S.Uu.length} zu=${S.zu.length} Ou=${S.Ou.length} Fu=${S.Fu.length}`);
console.log(report.join('\n'));
console.log(allOk ? 'ALL MATCH' : 'SOME MISMATCH');
