// v40 function-level checks: ple split, ID merge (char/quattro, bosch/weller),
// era names/factions, save migration (incl. a real v39 save), +22 people,
// protagonist derivation, audit v40 checks, regression smoke.
//   node scripts/check-v40.mjs <v40html> [v39html]
import vm from 'node:vm';
import { loadBundle } from './eval-bundle.mjs';

const [, , htmlPath, oldPath] = process.argv;
const { sandbox: S } = loadBundle(htmlPath);
const inCtx = (expr) => vm.runInContext(expr, S);
let fails = 0;
const ok = (cond, label, extra = "") => {
  console.log(`${cond ? "OK  " : "FAIL"} ${label}${extra ? " — " + extra : ""}`);
  if (!cond) fails++;
};
const def = (id) => S.at.find((p) => p.id === id);

// --- 1. data: split & merge & additions ---
ok(S.at.length === 498, "people total = 498", `got ${S.at.length}`);
ok(!def("quattro") && !def("weller_colonel"), "quattro / weller_colonel defs removed");
ok(def("ple")?.name === "エルピー・プル", "ple = エルピー・プル");
ok(def("ple_two")?.name === "プルツー" && def("ple_two")?.suit.includes("クィン・マンサ"), "ple_two = プルツー (クィン・マンサ)");
ok((def("char")?.aliases ?? []).length === 5, "char has 5 aliases");
ok((def("bosch")?.aliases ?? [])[0]?.name === "ウェラー大佐", "bosch alias ウェラー大佐");
const NEW = ["hayato", "ryu", "mirai", "katz", "fa", "reccoa", "four", "sarah", "rosamia", "blex", "doan", "gyunei", "chain", "kayra", "nanai", "kenneth", "gigi", "shakti", "angelo", "michelle", "iria", "mark"];
ok(NEW.every((id) => def(id)), "all 22 new people present", NEW.filter((id) => !def(id)).join(","));
ok(!S.I4.quattro && S.I4.char.some((r) => r.name === "百式") && S.I4.ple_two.some((r) => r.name === "クィン・マンサ"), "rides merged/split");

// --- 2. era names & era factions ---
{
  const g79 = S.Ql("oneyear", "zeon", 42);
  ok(S.dName(g79, def("char")) === "シャア・アズナブル" && g79.pilots.char.faction === "zeon", "0079: シャア / ジオン", `${S.dName(g79, def("char"))}/${g79.pilots.char.faction}`);
  const g87 = S.Ql("gryps", "aeug", 42);
  ok(S.dName(g87, def("char")) === "クワトロ・バジーナ" && g87.pilots.char.faction === "aeug", "0087: クワトロ / エゥーゴ", `${S.dName(g87, def("char"))}/${g87.pilots.char.faction}`);
  const g93 = S.Ql("cca", "axis", 42);
  ok(S.dName(g93, def("char")) === "シャア・アズナブル" && g93.pilots.char.faction === "axis", "0093: シャア / ネオ・ジオン", `${S.dName(g93, def("char"))}/${g93.pilots.char.faction}`);
  const axisPair93 = S.V40Pair(g93, "axis", "fed", 6);
  ok(axisPair93[0]?.id === "char" && axisPair93[0]?.name === "シャア・アズナブル", "0093: axis panel leads with シャア・アズナブル", axisPair93.map((p) => p.name).join(","));
  const fedBase93 = S.V39Base(g93, "fed").map((p) => p.id);
  ok(fedBase93.includes("chain") && fedBase93.includes("kayra"), "0093: fed candidates include chain & kayra");
  const axisBase93 = S.V39Base(g93, "axis").map((p) => p.id);
  ok(axisBase93.includes("gyunei") && axisBase93.includes("nanai"), "0093: axis candidates include gyunei & nanai");
  // W4 drift: an old-save-like zeon char in 0087 is pulled to aeug by Ka
  const drift = S.Ql("gryps", "aeug", 43);
  drift.pilots.char.faction = "zeon";
  S.Ka(drift);
  ok(drift.pilots.char.faction === "aeug", "W4 era drift zeon->aeug at 0087", drift.pilots.char.faction);
  // ZZ: both Ples exist as separate pilots
  const gz = S.Ql("zz", "aeug", 42);
  ok(!!gz.pilots.ple && !!gz.pilots.ple_two && gz.pilots.ple !== gz.pilots.ple_two, "ZZ: ple & ple_two separate states");
}

// --- 3. migration through a JSON round-trip (save/load proof, synthetic old save) ---
{
  const m = S.Ql("gryps", "aeug", 44);
  m.pilots.quattro = { alive: true, faction: "aeug", fatigue: 33, loyalty: 52, status: "現役" };
  m.pilotRides.quattro = { current: "百式", history: [{ name: "百式", date: "UC0087.7", note: "移行検査" }], kills: 5, location: "宇宙", morale: 60, ntAwakening: 1, wounded: false };
  m.pilotTimeline.quattro = [{ year: 87, month: 7, kind: "搭乗", title: "百式に乗り換え", detail: "移行検査" }];
  m.pilots.weller_colonel = { alive: true, faction: "olds", fatigue: 10, loyalty: 60, status: "現役" };
  const revived = JSON.parse(JSON.stringify(m));
  S.Ka(revived);
  ok(!revived.pilots.quattro && !revived.pilotRides.quattro && !revived.pilotTimeline.quattro, "migration removes quattro keys");
  ok(!revived.pilots.weller_colonel, "migration removes weller_colonel key");
  ok((revived.pilotRides.char?.kills ?? 0) >= 5, "kills merged across names", `kills=${revived.pilotRides.char?.kills}`);
  ok((revived.pilotTimeline.char ?? []).some((t) => t.detail === "移行検査"), "timeline merged across names");
  ok(revived.flags.v40Migrated === 1, "migration flag set");
  // idempotent: second Ka changes nothing structural
  S.Ka(revived);
  ok(!revived.pilots.quattro && (revived.pilotRides.char?.kills ?? 0) >= 5, "migration idempotent");
}

// --- 4. real v39 save compatibility ---
if (oldPath) {
  const { sandbox: O } = loadBundle(oldPath);
  const old = O.Ql("gryps", "aeug", 42);
  for (let k = 0; k < 14; k++) O.Jl(old); // ~UC0088.3: quattro active in v39
  ok(!!old.pilots.quattro, "v39 save indeed has separate quattro state", `char kills=${old.pilotRides.char?.kills} quattro kills=${old.pilotRides.quattro?.kills}`);
  const json = JSON.stringify(old);
  const revived = JSON.parse(json);
  let err = null;
  try {
    S.Ka(revived);
    for (let k = 0; k < 12; k++) S.Jl(revived);
  } catch (e) { err = e; }
  ok(!err, "v39 save loads & advances 12 months in v40", err ? String(err).slice(0, 160) : `year=${revived.year}.${revived.month}`);
  ok(!revived.pilots.quattro && !revived.pilots.weller_colonel, "v39 save: legacy keys gone after load");
  ok(!!revived.pilots.char && !!revived.pilots.ple_two, "v39 save: char & ple_two present after load");
} else {
  console.log("SKIP v39-save check (no v39 html given)");
}

// --- 5. panels & protagonist derivation ---
{
  const g79 = S.Ql("oneyear", "fed", 42);
  const fedBase = S.V39Base(g79, "fed").map((p) => p.id);
  ok(fedBase.includes("hayato"), "0079 fed panel candidates include hayato", fedBase.slice(0, 8).join(","));
  ok(inCtx("V39PT").iria === 1, "iria is tier1 protagonist (復讐のレクイエム)", `tier=${inCtx("V39PT").iria}`);
  ok(inCtx("V39PT").mark === 1, "mark is tier1 protagonist (G-SAVIOUR)", `tier=${inCtx("V39PT").mark}`);
  const byName = inCtx("V39BYNAME");
  ok(byName["ギギ・アンダルシア"] === "gigi" && byName["ケネス・スレッグ"] === "kenneth", "hathaway cast resolves gigi/kenneth");
  const st = S.Ql("stardust", "fed", 42);
  const fed = S.V40Pair(st, "fed", "delaz", 6).map((p) => p.id);
  const delaz = S.V40Pair(st, "delaz", "fed", 6).map((p) => p.id);
  ok(fed.includes("kou") && delaz.includes("gato"), "0083 pair display kept (kou/gato)", `fed=${fed.join(",")} delaz=${delaz.join(",")}`);
  const g87 = S.Ql("gryps", "aeug", 42);
  const aeugPanel = S.V40Pair(g87, "aeug", "titans", 6);
  const charCard = aeugPanel.find((p) => p.id === "char");
  ok(charCard?.name === "クワトロ・バジーナ", "0087 panel shows クワトロ・バジーナ", charCard?.name);
  const gz = S.Ql("gryps", "aeug", 42);
  gz.year = 88; gz.month = 3; S.Ka(gz); // advance the clock to the ZZ era
  ok(gz.pilots.ple.status === "現役" && gz.pilots.ple_two.status === "現役", "ZZ era: both Ples active", `${gz.pilots.ple.status}/${gz.pilots.ple_two.status}`);
  const axisBase = S.V39Base(gz, "axis").map((p) => p.id);
  ok(axisBase.includes("ple") && axisBase.includes("ple_two"), "ZZ axis candidates include both Ples", axisBase.join(","));
}

// --- 6. in-app audit: v40 checks must be clean ---
{
  S.performance = (await import("node:perf_hooks")).performance;
  inCtx("id.clear(); sg.length = 0;");
  S.oz(2);
  const idm = inCtx('id.get("identity-merge") ?? 0');
  const pls = inCtx('id.get("ple-split") ?? 0');
  ok(idm === 0 && pls === 0, "audit v40 checks: 0 violations", `identity-merge=${idm} ple-split=${pls}`);
  const others = inCtx("[...id.entries()].filter(([k]) => k !== 'identity-merge' && k !== 'ple-split')");
  console.log("audit other violation kinds:", JSON.stringify(others));
}

// --- 7. long-run smoke across scenarios (new data must not break monthly ticks) ---
{
  let err = null, runs = 0;
  try {
    for (const [sc, pl] of [["side7", "fed"], ["oneyear", "zeon"], ["gryps", "aeug"], ["zz", "aeug"], ["cca", "axis"], ["unicorn", "fed"], ["f91", "fed"], ["v", "league"]]) {
      const g = S.Ql(sc, pl, 42);
      for (let k = 0; k < 120; k++) S.Jl(g);
      runs++;
    }
  } catch (e) { err = e; }
  ok(!err, `long-run smoke: ${runs}/8 scenarios x 120 months`, err ? String(err).slice(0, 200) : "");
}

console.log(fails ? `\n${fails} FAILURES` : "\nALL CHECKS PASSED");
process.exit(fails ? 1 : 0);
