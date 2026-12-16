// v41 function-level checks: relationship derivation, family tree data,
// canon compare state, digest items, achievement checks, log context.
//   node scripts/check-v41.mjs <v41html>
import vm from 'node:vm';
import { loadBundle } from './eval-bundle.mjs';

const [, , htmlPath] = process.argv;
const { sandbox: S } = loadBundle(htmlPath);
const inCtx = (expr) => vm.runInContext(expr, S);
let fails = 0;
const ok = (cond, label, extra = "") => { console.log(`${cond ? "OK  " : "FAIL"} ${label}${extra ? " — " + extra : ""}`); if (!cond) fails++; };

// --- 1. relationship derivation ---
ok(inCtx("V41EDGES.size") > 500, "edges derived", `${inCtx("V41EDGES.size")} edges`);
const nbAmuro = inCtx(`v41Neighbors("amuro")`);
ok(nbAmuro.length >= 5, "amuro has neighbors", `${nbAmuro.length}`);
ok(nbAmuro.some((n) => n.id === "char"), "amuro-char edge exists");
const nbChar = inCtx(`v41Neighbors("char")`);
ok(nbChar.some((n) => n.id === "amuro"), "char-amuro edge exists");
ok(inCtx(`(V41FAMS["ザビ"] || []).length`) >= 5, "ザビ family group", `${inCtx(`(V41FAMS["ザビ"] || []).length`)} members`);
ok(inCtx(`(V41FAMS["ノア"] || []).length`) >= 2, "ノア family group");
ok(inCtx("V41PARENTS.size") >= 1, "parent links from notes", `${inCtx("V41PARENTS.size")} children with parents`);
for (const [child, ps] of JSON.parse(inCtx("JSON.stringify([...V41PARENTS].map(([k, v]) => [k, [...v]]))"))) {
  const c = S.at.find((p) => p.id === child);
  for (const pid of ps) { const p = S.at.find((x) => x.id === pid); console.log(`     parent: ${p ? p.name : pid} -> ${c ? c.name : child}`); }
}
// every edge label must cite a source (no invented relations)
let badLabel = 0;
for (const e of JSON.parse(inCtx("JSON.stringify([...V41EDGES.values()])"))) if (!e.labels.length) badLabel++;
ok(badLabel === 0, "all edges carry source labels");

// --- 2. canon compare state ---
const can93 = inCtx(`v41CanonState(93)`);
ok(can93.pilots.amuro.alive === true, "canon UC0093: amuro alive");
const can100 = inCtx(`v41CanonState(100)`);
ok(can100.pilots.amuro.alive === false, "canon UC0100: amuro not active (to=93)");
ok(can93.factions.fed && can93.factions.zeon, "canon factions derived from active persons");

// --- 3. digest on a synthetic game ---
const dg = inCtx(`(() => {
  const g = Ql("side7", "fed", 79);
  g.chronicle = [
    { episode: 1, date: "UC0079.09", title: "第1話", narration: "サイド7襲撃。歴史が動き始めた。", thoughts: [], montage: [] },
    { episode: 2, date: "UC0079.11", title: "第2話", narration: "他愛ない日常の月だった。", thoughts: [], montage: [] },
    { episode: 3, date: "UC0080.01", title: "第3話", narration: "ジオン公国滅亡と終戦。時代遷移が起きた。", thoughts: ["時代遷移：終戦"], montage: [] },
  ];
  g.pilotTimeline = { amuro: [{ year: 93, month: 3, kind: "戦死", title: "アクシズ落としで戦死", cause: "行方不明", place: "アクシズ" }] };
  return v41DigestItems(g).map((i) => i.title);
})()`);
ok(dg.some((t) => t.includes("滅亡") || t.includes("終戦") || t.includes("第3話")), "digest picks milestone entry", dg.join(" / "));
ok(dg.some((t) => t.includes("アムロ")), "digest includes major pilot death", dg.join(" / "));
ok(!dg.some((t) => t.includes("第2話")), "digest drops quiet months");

// --- 4. achievements on synthetic states ---
const ach = inCtx(`(() => {
  const fake = { year: 97, month: 1, worldline: "canon", canon: 80, divergence: 55, deaths: 3, battles: 120, ending: null,
    player: "fed", pilots: { amuro: { alive: true }, char: { alive: true }, kamille: { alive: true }, judau: { alive: true }, banagher: { alive: true }, hathaway: { alive: false }, uso: { alive: false } },
    pilotRides: { amuro: { kills: 41 } }, factions: {}, territories: {}, life: null };
  return v41AchCheck(fake).map((a) => a.id);
})()`);
for (const id of ["amuro93", "char93", "kamille88", "judau89", "banagher97", "diverge50", "kills40", "battles100"])
  ok(ach.includes(id), `achievement unlocks: ${id}`, ach.join(","));
ok(!ach.includes("hathaway106"), "achievement stays locked: hathaway106");
const achLife = inCtx(`(() => {
  const fake = { year: 90, month: 1, worldline: "canon", canon: 92, divergence: 8, deaths: 0, battles: 0, ending: null,
    player: "fed", pilots: {}, pilotRides: {}, factions: {}, territories: {},
    life: { pilotId: "amuro", rank: 7, generation: 2, partnerId: "sayla", alias: "白い悪魔", status: "leader" } };
  return v41AchCheck(fake).map((a) => a.id);
})()`);
for (const id of ["life_leader", "life_general", "life_gen2", "life_married", "life_alias"])
  ok(achLife.includes(id), `life achievement unlocks: ${id}`, achLife.join(","));

// --- 5. log context lines ---
const ctx = inCtx(`(() => {
  const g = Ql("side7", "fed", 79);
  const e1 = { date: "UC0079.09", kind: "戦闘", text: "サイド7で交戦。アムロ・レイとシャア・アズナブルが激突した。" };
  const e2 = { date: "UC0079.10", kind: "戦闘", text: "サイド7で再び交戦が発生した。" };
  const e3 = { date: "UC0079.10", kind: "内政", text: "工業投資を行った。" };
  g.log = [e1, e2, e3];
  return { c1: !!V41Ctx(g, e1), c2: !!V41Ctx(g, e2), c3: V41Ctx(g, e3) === null };
})()`);
ok(ctx.c1, "ctx line for pilot-vs-pilot battle at a base");
ok(ctx.c3, "ctx line suppressed for non-battle entries");

// --- 6. custom start data validity: every scenario faction is startable, CA lists pilots ---
const cs = inCtx(`(() => {
  const out = [];
  for (const s of Vo) {
    const fs = s.factions.filter((f) => f !== "neutral");
    let pilots = -1;
    try { pilots = CA(s.id).length; } catch (e) { pilots = -2; }
    out.push({ id: s.id, factions: fs.length, pilots });
  }
  return out;
})()`);
ok(cs.every((s) => s.factions >= 1), "every scenario has a startable faction", JSON.stringify(cs));
ok(cs.every((s) => s.pilots > 0), "every scenario has life-eligible pilots", JSON.stringify(cs));

console.log(fails ? `CHECK-V41: FAIL (${fails})` : "CHECK-V41: PASS");
process.exit(fails ? 1 : 0);
