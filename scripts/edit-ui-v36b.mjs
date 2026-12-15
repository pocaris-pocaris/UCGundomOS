// v36b hotfix: (1) v36Icons was called with the pilot def object instead of its id,
// so status chips never rendered. (2) V36Host rendered the battle cutin I0 with
// {fx, lines} props, but I0 expects {attacker, defender, place, result, colorA,
// colorD, sound, onDone} — rendering a replay threw (attacker.length of undefined)
// and unmounted the whole app tree. Fix the call site and enrich v36ComputeReplay.
import fs from "node:fs";
import ts from "typescript";

const BUNDLE = "src/legacy/bundle.js";
const src = fs.readFileSync(BUNDLE, "utf8");
const sf = ts.createSourceFile("bundle.js", src, ts.ScriptTarget.Latest, true);
const stmts = sf.statements.map((s) => src.slice(s.getStart(), s.getEnd()));
console.log("input statements:", stmts.length);

function patchWhere(pred, label, pairs) {
  const idx = stmts.findIndex(pred);
  if (idx < 0) { console.error("statement not found:", label); process.exit(1); }
  let s = stmts[idx];
  for (const [from, to, count] of pairs) {
    const found = s.split(from).length - 1;
    if (found !== count) { console.error(`${label} (stmt ${idx}): expected ${count} of ${JSON.stringify(from.slice(0, 70))}, found ${found}`); process.exit(1); }
    s = s.split(from).join(to);
  }
  stmts[idx] = s;
  console.log("patched", label, "stmt", idx);
}

// (1) pilot card icons: pass the id string
patchWhere((s) => s.includes("v36Icons(t,n,r,a)"), "wU icons call", [
  ["v36Icons(t,n,r,a)", "v36Icons(t,n.id,r,a)", 1],
]);

// (2a) enrich replay payload with I0-shaped fields
patchWhere((s) => s.includes("function v36ComputeReplay"), "v36ComputeReplay", [
  ["return {fx:{from,to,key:Date.now(),label:an+\" vs \"+dn+\" ― \"+bn},lines}",
   "return {fx:{from,to,key:Date.now(),label:an+\" vs \"+dn+\" ― \"+bn},lines,attacker:an,defender:dn,place:bn,result:logs[logs.length-1].text,colorA:atk?Y(atk).color:\"#9db1c7\",colorD:def?Y(def).color:\"#9db1c7\"}", 1],
]);

// (2b) render I0 with its real props
patchWhere((s) => s.includes("function V36Host"), "V36Host replay render", [
  ["b(I0,{fx:replay.fx,lines:replay.lines,onDone:()=>setReplay(null)},\"replay\")",
   "b(I0,{attacker:replay.attacker,defender:replay.defender,place:replay.place,result:replay.result,colorA:replay.colorA,colorD:replay.colorD,sound:!0,onDone:()=>setReplay(null)},\"replay\")", 1],
]);

fs.writeFileSync(BUNDLE, stmts.join("\n") + "\n");
console.log("written. total statements:", stmts.length);
