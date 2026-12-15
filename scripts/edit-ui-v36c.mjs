// v36c hotfix: Cinematic event-beat overlay overlap (user screenshot 2026-12-16).
// The event overlay stacked three absolutely-positioned layers in the same zone:
// title at top-[40%], dialogue+choices anchored at bottom-[15%], and the narration
// telop at bottom-[13%] (rendered for every non-episode beat, events included).
// With 2 dialogue boxes + a 1-column choice grid on mobile, the choices container
// grew over the telop and the title, making text unreadable (G40 branch choice).
// Fix: turn the event overlay into a flex column (title in flow at top, a
// scrollable middle holding the narration + dialogue + result, and the choice
// grid pinned as a shrink-0 block at the bottom of the overlay), and stop
// rendering the absolute telop for event beats (the narration now lives inside
// the scroll area). Other beats keep the telop. UI layer only.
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

patchWhere((s) => s.includes("function iA("), "Cinematic event overlay", [
  // overlay root becomes a flex column
  ['h&&w("div",{className:"absolute inset-0",children:[b(TU,{branch:!!n?.isBranch})',
   'h&&w("div",{className:"absolute inset-0 flex flex-col v36-evstack",children:[b(TU,{branch:!!n?.isBranch})', 1],
  // title in flow at the top instead of absolute top-[40%]
  ['w("div",{className:"absolute inset-x-0 top-[40%] px-4 text-center lg:top-[7%] lg:px-64",children:',
   'w("div",{className:"pointer-events-none shrink-0 px-4 pt-5 text-center lg:px-64",children:', 1],
  // dialogue container: flex column filling the rest; narration + dialogue + result scroll inside
  ['w("div",{className:"absolute inset-x-0 bottom-[15%] mx-auto w-full max-w-2xl space-y-2 px-4 lg:max-w-xl xl:max-w-2xl",children:[(n?.dialogue??[]).map(',
   'w("div",{className:"mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col px-4 pb-2 lg:max-w-xl xl:max-w-2xl",children:[w("div",{className:"min-h-0 flex-1 space-y-2 overflow-y-auto",children:[n?.narration?b("p",{className:"cine-rise bg-black/68 px-3 py-1.5 text-sm font-bold leading-6 text-white",children:n.narration}):null,(n?.dialogue??[]).map(', 1],
  // close the scroll area after the result line; choices become a pinned shrink-0 block
  ['children:n.eventResult}),n?.awaitingChoice&&e.eventChoices&&b("div",{className:"grid gap-2 pt-1 sm:grid-cols-3"',
   'children:n.eventResult})]}),n?.awaitingChoice&&e.eventChoices&&b("div",{className:"grid shrink-0 gap-2 pt-2 sm:grid-cols-3"', 1],
  // the absolute telop no longer renders for event beats (narration moved into the scroll area)
  ['n&&n.kind!=="episode"&&b("p",{className:"pointer-events-none absolute inset-x-0 bottom-[13%]',
   'n&&n.kind!=="episode"&&!h&&b("p",{className:"pointer-events-none absolute inset-x-0 bottom-[13%]', 1],
]);

fs.writeFileSync(BUNDLE, stmts.join("\n") + "\n");
console.log("written. total statements:", stmts.length);
