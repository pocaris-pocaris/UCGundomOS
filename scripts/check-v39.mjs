// v39 function-level checks: protagonist tiers, pair promotion, identity
// suppression — run directly against the built bundle in a vm sandbox.
//   node scripts/check-v39.mjs <htmlPath>
import vm from 'node:vm';
import { loadBundle } from './eval-bundle.mjs';

const [, , htmlPath] = process.argv;
const { sandbox: S } = loadBundle(htmlPath);
const inCtx = (expr) => vm.runInContext(expr, S);
S.V39PT = inCtx('V39PT');
S.V39GOF = inCtx('V39GOF');
let fails = 0;
const ok = (cond, label, extra = "") => {
  console.log(`${cond ? "OK  " : "FAIL"} ${label}${extra ? " — " + extra : ""}`);
  if (!cond) fails++;
};

// --- protagonist tier table ---
const tiers = { 1: [], 2: [], 3: [] };
for (const [id, t] of Object.entries(S.V39PT)) (tiers[t] ??= []).push(id);
console.log(`protagonists: tier1=${tiers[1].length} tier2=${tiers[2].length} tier3=${tiers[3].length}`);
console.log("tier1:", tiers[1].join(","));
ok(tiers[1].includes("kou"), "kou is anime protagonist (tier1)");
ok(tiers[1].includes("amuro") && tiers[1].includes("kamille") && tiers[1].includes("banagher"), "amuro/kamille/banagher tier1");
ok(!("tem_ray" in S.V39PT) && !("zero_murasame" in S.V39PT), "tem_ray / zero_murasame are NOT protagonists");
ok(S.V39Tier(S.at.find((p) => p.id === "bright")) === 9, "bright (captain) gets no protagonist boost");

const pairNames = (state, fa, fb, lim = 6) =>
  S.V39Pair(state, fa, fb, lim).map((p) => p.id);
const baseNames = (state, fid) => S.V39Base(state, fid).map((p) => p.id);

// --- UC0083 stardust: the headline case (Gato <=> Kou) ---
{
  const st = S.Ql("stardust", "fed", 42);
  const [l, r] = S.R1(st);
  console.log("stardust sides:", l, r);
  const fed = pairNames(st, "fed", "delaz");
  const delaz = S.V39Pair(st, "delaz", "fed", 6).map((p) => p.id);
  console.log("fed panel:", fed.join(","));
  console.log("delaz panel:", delaz.join(","));
  ok(delaz.includes("gato"), "0083: Gato on Delaz panel");
  ok(fed.includes("kou"), "0083: Kou on Federation panel (pair with Gato)");
  ok(fed.indexOf("kou") <= 1, "0083: Kou in top-2 of Fed panel", `index=${fed.indexOf("kou")}`);
  ok(!fed.includes("tem_ray"), "0083: Tem Ray pushed out of Fed panel top-6");
}

// --- UC0087 gryps: Char/Quattro identity suppression ---
{
  const st = S.Ql("gryps", "aeug", 42);
  const aeug = pairNames(st, "aeug", "titans");
  const axis = baseNames(st, "axis");
  console.log("gryps aeug panel:", aeug.join(","));
  console.log("gryps axis base list:", axis.slice(0, 8).join(","));
  ok(aeug.includes("quattro"), "0087: Quattro on AEUG panel");
  ok(aeug.includes("kamille"), "0087: Kamille on AEUG panel");
  ok(!axis.includes("char"), "0087: Char suppressed while Quattro is the active name");
  ok(!aeug.includes("char"), "0087: no double Char on AEUG panel");
  // merged timeline: quattro detail must see char-era records too
  const merged = S.V39Timeline(st, S.at.find((p) => p.id === "quattro"));
  const own = S.K4(st, "quattro");
  ok(merged.length > own.length, "0087: merged timeline spans both names", `merged=${merged.length} own=${own.length}`);
}

// --- UC0079 oneyear ---
{
  const st = S.Ql("oneyear", "fed", 42);
  const fed = pairNames(st, "fed", "zeon");
  const zeon = S.V39Pair(st, "zeon", "fed", 6).map((p) => p.id);
  console.log("0079 fed panel:", fed.join(","));
  console.log("0079 zeon panel:", zeon.join(","));
  ok(fed.includes("amuro") && fed.includes("shiro"), "0079: Amuro + Shiro on Fed panel");
  ok(zeon.includes("char"), "0079: Char on Zeon panel");
  ok(fed[0] === "amuro", "0079: Amuro first on Fed panel");
}

// --- UC0093 cca: Char is back under his own name ---
{
  const st = S.Ql("cca", "fed", 42);
  const axis = S.V39Pair(st, "axis", "fed", 6).map((p) => p.id);
  console.log("0093 axis panel:", axis.join(","));
  ok(axis.includes("char"), "0093: Char on Axis panel (Quattro inactive, no suppression)");
}

// --- UC0096 unicorn: Banagher <=> Frontal pair ---
{
  const st = S.Ql("unicorn", "fed", 42);
  const fed = pairNames(st, "fed", "sleeves");
  const sleeves = S.V39Pair(st, "sleeves", "fed", 6).map((p) => p.id);
  console.log("0096 fed panel:", fed.join(","));
  console.log("0096 sleeves panel:", sleeves.join(","));
  ok(fed.includes("banagher"), "0096: Banagher on Fed panel");
  ok(sleeves.includes("frontal"), "0096: Frontal on Sleeves panel");
}

// --- UC0105 hathaway / UC0153 victory ---
{
  const st = S.Ql("hathaway", "mafty", 42);
  const mafty = S.V39Pair(st, "mafty", "fed", 6).map((p) => p.id);
  console.log("0105 mafty panel:", mafty.join(","));
  ok(mafty.includes("hathaway"), "0105: Hathaway on Mafty panel");
}
{
  const st = S.Ql("victory", "league", 42);
  const league = S.V39Pair(st, "league", "zanscare", 6).map((p) => p.id);
  console.log("0153 league panel:", league.join(","));
  ok(league.includes("uso"), "0153: Uso on League panel");
}

// --- UC0120 F90 era: bosch/weller_colonel same-person dedupe ---
{
  const st = S.Ql("f91", "fed", 42);
  // advance to UC0120 is not possible from f91 start (123); use base filter on gryps-free state:
  // instead directly verify the group table + suppression predicate shape
  ok(JSON.stringify(S.V39GOF["bosch"]) === JSON.stringify(["bosch", "weller_colonel"]), "identity group bosch<=>weller_colonel registered");
  ok(JSON.stringify(S.V39GOF["char"]) === JSON.stringify(["char", "quattro"]), "identity group char<=>quattro registered");
}

console.log(fails === 0 ? "ALL CHECKS PASSED" : `${fails} CHECKS FAILED`);
process.exit(fails === 0 ? 0 : 1);
