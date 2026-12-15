// アムロ生存率の実測ハーネス: 正史シナリオ(side7/fed)を監査ドライバ nz と同じ
// 月次ループで回し、アムロ他主要人物の生死と死因を集計する。
// 使い方: node scripts/measure-amuro.mjs <htmlPath> [seedCount] [seedBase]
//   死因の帰属: イベント解決中=zr のイベントID / 勢力ターン中(qu)=通常戦闘 / 月送り(Jl)=その他
import { loadBundle } from './eval-bundle.mjs';

const [htmlPath, countS, baseS] = process.argv.slice(2);
const COUNT = Number(countS || 24);
const BASE = Number(baseS || 1000);

const { sandbox: S } = loadBundle(htmlPath);
const evById = new Map(S.Di.map(e => [e.id, e]));
const MAJORS = ['amuro', 'char', 'bright', 'kamille'];

function runCampaign(seed) {
  const g = S.Ql('side7', 'fed', seed);
  const deaths = {}; // pilotId -> {date, cause}
  const tomino = { fired: false, choice: null, amuroDied: false };
  const snapshot = () => {
    const m = {};
    for (const id of MAJORS) m[id] = !!g.pilots[id]?.alive;
    return m;
  };
  let prev = snapshot();
  const checkDeaths = (cause) => {
    const now = snapshot();
    for (const id of MAJORS) {
      if (prev[id] && !now[id] && !deaths[id]) {
        deaths[id] = { date: S.ct(g.year, g.month), cause };
      }
    }
    prev = now;
  };
  let guard = 0;
  while (guard++ < 400) {
    if (g.year > 93 || (g.year === 93 && g.month >= 12)) break;
    // イベント解決（nz の canon モードと同一手順）
    for (let p = 0; p < 12 && g.pendingEvent; p++) {
      const d = evById.get(g.pendingEvent);
      if (!d) break;
      const y = (g.year - d.year) * 12 + (g.month - d.month);
      if (p >= 4 && y < 6) break;
      const choice = d.id === 'side7' ? 'canon' : S.Ys(g, d).choiceId;
      const amuroBefore = !!g.pilots.amuro?.alive;
      S.zr(g, d.id, choice);
      if (d.id === 'tomino_novel') {
        tomino.fired = true; tomino.choice = choice;
        tomino.amuroDied = amuroBefore && !g.pilots.amuro?.alive;
      }
      checkDeaths('event:' + d.id);
    }
    // 勢力AIターン（戦闘はここで解決される）
    for (const fid of Object.keys(g.factions)) {
      if (!g.factions[fid].alive || fid === 'neutral') continue;
      S.qu(g, fid);
      checkDeaths('battle');
    }
    S.Jl(g, { skipAi: true });
    checkDeaths('month');
    if (g.ending && g.year >= 94) break;
  }
  const at93 = {};
  for (const id of MAJORS) at93[id] = { alive: !!g.pilots[id]?.alive, status: g.pilots[id]?.status ?? null };
  return { seed, deaths, tomino, at93, endDate: S.ct(g.year, g.month), worldline: g.worldline };
}

const results = [];
for (let k = 0; k < COUNT; k++) {
  const seed = BASE + 37 * k;
  const r = runCampaign(seed);
  results.push(r);
  console.log(`seed ${seed}: amuro@0093 alive=${r.at93.amuro.alive}(${r.at93.amuro.status}) tomino=${r.tomino.fired ? r.tomino.choice : '-'}${r.tomino.amuroDied ? '/DIED' : ''} deaths=${JSON.stringify(r.deaths)}`);
}
const n = results.length;
const pct = (f) => (100 * results.filter(f).length / n).toFixed(1) + '%';
console.log('=== SUMMARY ===');
console.log(`runs=${n}`);
console.log(`amuro alive through UC0093: ${pct(r => r.at93.amuro.alive)}`);
console.log(`char  alive through UC0093: ${pct(r => r.at93.char.alive)}`);
console.log(`bright alive through UC0093: ${pct(r => r.at93.bright.alive)}`);
console.log(`kamille alive through UC0093: ${pct(r => r.at93.kamille.alive)}`);
const causes = {};
for (const r of results) if (r.deaths.amuro) causes[r.deaths.amuro.cause] = (causes[r.deaths.amuro.cause] || 0) + 1;
console.log('amuro death causes:', JSON.stringify(causes));
const tChoices = {};
for (const r of results) if (r.tomino.fired) tChoices[r.tomino.choice] = (tChoices[r.tomino.choice] || 0) + 1;
console.log('tomino fired:', results.filter(r => r.tomino.fired).length, 'choices:', JSON.stringify(tChoices));
process.exit(0);
