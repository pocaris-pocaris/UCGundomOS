// v36 UI patches: dashboard shell (scroll reduction), sun registry, status icons,
// cinematic multi-angle, battle replay buttons, attract mount, photo/graph hooks.
// Run AFTER v35 is in place. Also appends scripts/v36-module.js to the bundle and
// appends scripts/v36-styles.css to src/ui/styles.css.
import fs from "node:fs";
import ts from "typescript";

const BUNDLE = "src/legacy/bundle.js";
const MODULE = "scripts/v36-module.js";
const CSS = "src/ui/styles.css";
const CSSADD = "scripts/v36-styles.css";

const src = fs.readFileSync(BUNDLE, "utf8");
const sf = ts.createSourceFile("bundle.js", src, ts.ScriptTarget.Latest, true);
const stmts = sf.statements.map((s) => src.slice(s.getStart(), s.getEnd()));
console.log("input statements:", stmts.length);
if (stmts.some((s) => s.includes("V36Host"))) { console.error("v36 already applied"); process.exit(1); }

function patch(idx, pairs) {
  let s = stmts[idx];
  for (const [from, to, count] of pairs) {
    const found = s.split(from).length - 1;
    if (found !== count) { console.error(`stmt ${idx}: expected ${count} of ${JSON.stringify(from.slice(0, 70))}, found ${found}`); process.exit(1); }
    s = s.split(from).join(to);
  }
  stmts[idx] = s;
  console.log("patched stmt", idx);
}

// ---- Board3D (C0, stmt 1237): sun registry / board registry / director jump ----
patch(1237, [
  ["let A=E.position.clone().normalize(),D=new it(",
   "let A=E.position.clone().normalize();window.__V36SUN={A:A,E:E,D:null,dist:E.position.length()};let D=new it(", 1],
  ["D.position.copy(A).multiplyScalar(430),y.add(D);",
   "D.position.copy(A).multiplyScalar(430),y.add(D);try{window.__V36SUN.D=D}catch(_){}", 1],
  ["line:v34Line})}catch(_){}let V=new ji;",
   "line:v34Line})}catch(_){}try{let v36G=new ji;y.add(v36G);window.__V36BR&&window.__V36BR({grp:v36G,pos:Bi,scene:y})}catch(_){}let V=new ji;", 1],
  ["let K=h.current.jump;",
   "let K=window.__V36JUMP||h.current.jump;", 1],
]);

// ---- pilot card (wU, stmt 1331): status icons ----
patch(1331, [
  ["children:s.label})]}),!i&&",
   "children:s.label}),v36Icons(t,n.id,r,a)]}),!i&&", 1],
]);

// ---- cinematic (iA, stmt 1337): multi-angle + replay ----
patch(1337, [
  [',[l,c]=Te(-1),u=t.chronicle??[]',
   ',[l,c]=Te(-1),[v36ang,v36SetAng]=Te(()=>{try{return localStorage.getItem("uc-worldos-v36-angle")||"split"}catch(_){return "split"}}),u=t.chronicle??[]', 1],
  ['className:"fixed inset-0 z-40 flex flex-col bg-black text-[var(--text)]",role:"dialog","aria-label":"AI観戦シネマティック画面"',
   'className:`fixed inset-0 z-40 flex flex-col bg-black text-[var(--text)] v36-ang-${v36ang}`,"data-kind":n?.kind??"",role:"dialog","aria-label":"AI観戦シネマティック画面"', 1],
  ['w("span",{className:"mono ml-auto hidden text-[11px] text-[var(--dim)] sm:block",children:["正史"',
   'b("span",{className:"mono flex items-center gap-1",children:[["board","盤"],["split","分割"],["text","文"]].map(([v36v,v36l])=>b("button",{type:"button","aria-label":"観戦アングル "+v36l,onClick:()=>{v36SetAng(v36v);try{localStorage.setItem("uc-worldos-v36-angle",v36v)}catch(_){}},className:`border px-2 py-0.5 text-[11px] ${v36ang===v36v?"border-[var(--accent)] text-[var(--accent)]":"border-[#26374d] text-[var(--dim)]"}`,children:v36l},v36v))}),w("span",{className:"mono ml-auto hidden text-[11px] text-[var(--dim)] sm:block",children:["正史"', 1],
  ['relative min-h-0 flex-1 overflow-hidden ${h&&n?.isBranch?"cine-shake":""}',
   'relative min-h-0 flex-1 overflow-hidden v36-cine-center ${h&&n?.isBranch?"cine-shake":""}', 1],
  ['bottom-[13%] z-10 mx-auto w-full max-w-3xl px-4 text-center lg:max-w-xl xl:max-w-3xl',
   'bottom-[13%] z-10 mx-auto w-full max-w-3xl px-4 text-center lg:max-w-xl xl:max-w-3xl v36-telopwrap', 1],
  ['children:"盤で表示"},"hlbtn"):null]},m.episode)',
   'children:"盤で表示"},"hlbtn"):null,v36ReplayBtn(t,m)]},m.episode)', 1],
]);

// ---- life mode (jA, stmt 1472): dashboard grid hooks ----
patch(1472, [
  ['"section",{className:"mt-3 space-y-3"',
   '"section",{className:"mt-3 space-y-3 v36-life"', 1],
  ['p-4 v28-glass v28-hero v29-panel","aria-label":"主人公カード"',
   'p-4 v28-glass v28-hero v29-panel v36-hero","aria-label":"主人公カード"', 1],
]);

// ---- App (QA, stmt 1477): shell / attract / host / replay / graph ----
patch(1477, [
  ["min-h-screen bg-[var(--bg)] text-[var(--text)] scanlines pb-safe",
   "v36-shell bg-[var(--bg)] text-[var(--text)] scanlines pb-safe", 1],
  ['min-h-screen bg-[var(--bg)] text-[var(--text)] scanlines${It?"":" anim-off"}',
   'v36-title bg-[var(--bg)] text-[var(--text)] scanlines${It?"":" anim-off"}', 1],
  ['children:[b(Uf,{backgroundColor:"var(--bg)"}),w("main",{className:"mx-auto max-w-5xl px-4 pb-32 pt-6"',
   'children:[b(Uf,{backgroundColor:"var(--bg)"}),b(V36Attract,{},"v36attract"),w("main",{className:"mx-auto max-w-5xl px-4 pb-32 pt-6"', 1],
  ['className:"mx-auto max-w-6xl px-3 pb-28 pt-3"',
   'className:"v36-main mx-auto w-full max-w-6xl px-3 pb-28 pt-3"', 1],
  ['w("div",{className:"screen-in",children:',
   'w("div",{className:"screen-in","data-view":i,"data-mode":Le,children:', 1],
  ["battleFx:I,resetSignal:he,jump:Re,displayMode:ze,quality:gt,animOff:!It",
   "battleFx:window.__V36FX||I,resetSignal:he,jump:Re,displayMode:ze,quality:(window.__V36Q=gt),animOff:!It", 1],
  ['className:"relative mt-2 h-[46vh] min-h-[320px] border border-[var(--border)] bg-black"',
   'className:"v36-boardwrap relative mt-2 h-[46vh] min-h-[320px] border border-[var(--border)] bg-black"', 1],
  ['b(V34Host,{game:P},"v34host")',
   'b(V34Host,{game:P},"v34host"),b(V36Host,{game:P},"v36host")', 1],
  ['})()]},v.episode))})]}),w("div",{className:"space-y-3",children:[b(O1,{game:P})',
   '})(),v36ReplayBtn(P,v)]},v.episode))})]}),w("div",{className:"space-y-3",children:[b(O1,{game:P})', 1],
  ['children:[b(O1,{game:P}),w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4",children:[b("h3",{className:"mono text-sm text-[var(--amber)]",children:"セーブ／ロード"',
   'children:[b(O1,{game:P}),b(V36GraphBtn,{game:P},"v36graphbtn"),w("div",{className:"border border-[var(--border)] bg-[var(--surface)] p-4",children:[b("h3",{className:"mono text-sm text-[var(--amber)]",children:"セーブ／ロード"', 1],
]);

// ---- append module statements ----
const modSrc = fs.readFileSync(MODULE, "utf8");
const modSf = ts.createSourceFile("v36-module.js", modSrc, ts.ScriptTarget.Latest, true);
const modStmts = modSf.statements.map((s) => modSrc.slice(s.getStart(), s.getEnd()));
console.log("module statements:", modStmts.length);
stmts.push(...modStmts);

fs.writeFileSync(BUNDLE, stmts.join("\n") + "\n");
console.log("total statements:", stmts.length);

// ---- append CSS ----
const cssAdd = fs.readFileSync(CSSADD, "utf8");
fs.appendFileSync(CSS, cssAdd);
console.log("css appended:", cssAdd.length, "chars");
