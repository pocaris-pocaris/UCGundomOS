// v38 UI patch: full-width fluid layout (CSS only).
// Appends scripts/v38-styles.css to src/ui/styles.css. No bundle JS changes:
// engine/save/audit stay byte-identical to v37, only the stylesheet grows.
import fs from "node:fs";

const CSS = "src/ui/styles.css";
const CSSADD = "scripts/v38-styles.css";

const css = fs.readFileSync(CSS, "utf8");
if (css.includes("v38: full-width fluid layout")) { console.error("v38 already applied"); process.exit(1); }
const add = fs.readFileSync(CSSADD, "utf8");
fs.appendFileSync(CSS, add);
console.log("css appended:", add.length, "chars");
