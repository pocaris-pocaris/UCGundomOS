// v43 UI patch: cinematic overlay / side-panel overlap fix (display layer
// only; engine/save/audit untouched, statement count unchanged).
//  - Adds marker classes to five overlay elements in the bundle so the
//    v43 CSS can constrain them to the center column between the
//    spectator side panels.
//  - Appends scripts/v43-styles.css to src/ui/styles.css.
import fs from "node:fs";

const BUNDLE = "src/legacy/bundle.js";
const CSS = "src/ui/styles.css";
const CSSADD = "scripts/v43-styles.css";
let b = fs.readFileSync(BUNDLE, "utf8");
if (b.includes("v43-cutin-title")) { console.error("v43 already applied"); process.exit(1); }

function rep(oldStr, newStr, label, expect = 1) {
  const n = b.split(oldStr).length - 1;
  if (n !== expect) { console.error(`anchor "${label}" count=${n} (expected ${expect})`); process.exit(1); }
  b = b.split(oldStr).join(newStr);
  console.log(`patched ${label} (x${n})`);
}

rep('mono absolute inset-x-0 top-[10vh] text-center text-xs tracking-[0.5em] text-[var(--amber)]',
  'mono absolute inset-x-0 top-[10vh] text-center text-xs tracking-[0.5em] text-[var(--amber)] v43-cutin-title',
  "cutin title marker");
rep('pointer-events-none absolute inset-x-0 top-[34%] z-30 flex flex-col items-center gap-1.5 px-4 lg:top-[26%]',
  'pointer-events-none absolute inset-x-0 top-[34%] z-30 flex flex-col items-center gap-1.5 px-4 lg:top-[26%] v43-ridetelop',
  "ride telop marker");
rep('relative z-10 mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col px-4 pb-2 lg:max-w-xl xl:max-w-2xl',
  'relative z-10 mx-auto flex min-h-0 w-full max-w-2xl flex-1 flex-col px-4 pb-2 lg:max-w-xl xl:max-w-2xl v43-evcol',
  "event overlay column marker");
rep('absolute inset-0 flex flex-col items-center justify-center bg-black/55 px-6 text-center',
  'absolute inset-0 flex flex-col items-center justify-center bg-black/55 px-6 text-center v43-endov',
  "ending overlay marker");

fs.writeFileSync(BUNDLE, b);
console.log("bundle patched; length", b.length);

let css = fs.readFileSync(CSS, "utf8");
if (!css.includes(".v43-ridetelop")) {
  css += "\n" + fs.readFileSync(CSSADD, "utf8");
  fs.writeFileSync(CSS, css);
  console.log("appended v43 styles; styles.css now", css.length, "chars");
} else {
  console.log("v43 styles already present in styles.css");
}
