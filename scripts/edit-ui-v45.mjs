// v45 bundle edits (BRUSHUP-v43 items 1, 2-support, 5b, 5c, 5d).
// In-place replacements keep the top-level statement count unchanged; the
// storage facade + HTML-save override are appended as ONE IIFE statement
// (build2's expected count goes 1644 -> 1645).
import fs from 'node:fs';
const P = new URL('../src/legacy/bundle.js', import.meta.url).pathname;
let s = fs.readFileSync(P, 'utf8');
const rep = (from, to, label) => {
  const n = s.split(from).length - 1;
  if (n !== 1) throw new Error(`${label}: anchor found ${n} times (expected 1)`);
  s = s.replace(from, to);
  console.log('ok', label);
};

// ---- item 5b: stray strings pushed into the V36Host children array ----
// kids.push(w(...), "toolbar") pushes the string itself into the children
// array, so React renders the literal text "toolbar" (same for vitals /
// caption). Move each string inside w(...) as the React key.
rep('window.__V36NOTE?b("span",{className:"v36-note",children:window.__V36NOTE},"tbn"):null]}),"toolbar");',
    'window.__V36NOTE?b("span",{className:"v36-note",children:window.__V36NOTE},"tbn"):null]},"toolbar"));',
    '5b toolbar string');
rep('children:tx},ix))}),"vitals");',
    'children:tx},ix))},"vitals"));',
    '5b vitals string');
rep('})]}),"caption")}',
    '})]},"caption"))}',
    '5b caption string');

// ---- item 5d: life-mode description count comes from the data ----
// (The two other "477" mentions are v17/v18 changelog entries — historical
// records of what shipped then — and are left untouched.)
rep('実在キャラ477人から一人を選ぶか',
    '実在キャラ"+at.length+"人から一人を選ぶか',
    '5d pilot count from data');

// ---- item 1 (UI side): save panel shows the active backend + failure ----
// The facade (appended below) maintains window.__V45SAVE_LABEL / __V45SAVE_STATUS.
rep('children:["ターン終了ごとにオートセーブ。手動スロットは3つ。",Na," (",Es,")"]',
    'children:["ターン終了ごとにオートセーブ。手動スロットは3つ。保存先："+(typeof window!=="undefined"?(window.__V45SAVE_LABEL||"サーバー"):"サーバー")+((typeof window!=="undefined"&&window.__V45SAVE_STATUS)?"／"+window.__V45SAVE_STATUS:""),"／",Na," (",Es,")"]',
    '1 save panel backend note');

// ---- item 5a (JS side): v41 auxiliary tools collapse behind 「その他」 ----
// The achievement note stays visible even while collapsed.
rep('const [gtab, setGtab] = Te("rel");',
    'const [gtab, setGtab] = Te("rel");\n  const [v45more, setV45more] = Te(!1);',
    '5a more-state');
rep(`    w("div", { className: "v41-toolbar", children: [
      btn("関係図", "graph", "t1"),
      btn("世界線比較", "compare", "t2"),
      btn("🏆 実績", "ach", "t3"),
      btn("総集編", "digest", "t4"),
      b("button", { type: "button", onClick: () => { if (v41SaveHtml()) { setNote("ローカル版HTMLを保存しました"); setTimeout(() => setNote(""), 4000); } }, className: "v41-tbtn", children: "HTML保存" }, "t5"),
      note ? b("span", { className: "v41-note", children: note }, "tn") : null,
    ] }, "toolbar"),`,
    `    w("div", { className: "v41-toolbar", children: [
      b("button", { type: "button", "aria-expanded": v45more, onClick: () => setV45more(!v45more), className: "v41-tbtn", children: v45more ? "その他（閉じる）" : "その他" }, "t0"),
      ...(v45more ? [
        btn("関係図", "graph", "t1"),
        btn("世界線比較", "compare", "t2"),
        btn("🏆 実績", "ach", "t3"),
        btn("総集編", "digest", "t4"),
        b("button", { type: "button", onClick: () => { if (v41SaveHtml()) { setNote("ローカル版HTMLを保存しました"); setTimeout(() => setNote(""), 4000); } }, className: "v41-tbtn", children: "HTML保存" }, "t5"),
      ] : []),
      note ? b("span", { className: "v41-note", children: note }, "tn") : null,
    ] }, "toolbar"),`,
    '5a toolbar collapse');

// ---- items 1 + 5c: appended module (single IIFE statement) ----
// Storage facade: the game talks to one window (`ws`) everywhere — manual
// slots, autosave, the works checklist and the worldline comparison all use
// it. On the Space the server actions answer; on a standalone file:// page
// (or whenever the server call fails) the same four methods are served from
// localStorage, so saves keep working offline. Backend + last failure are
// published on window.__V45SAVE_* for the save panel note.
const v45module = `
// ---------- v45: storage facade (item 1) + HTML-save name (item 5c) ----------
(() => {
  const KEY = "uc-worldos-save-v1:";
  const isFile = typeof location !== "undefined" && location.protocol === "file:";
  let lsOk = !1;
  try { localStorage.setItem(KEY + "__probe", "1"); localStorage.removeItem(KEY + "__probe"); lsOk = !0; } catch (_) {}
  const localWs = {
    async listSaves() {
      const saves = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith(KEY) || k === KEY + "__probe") continue;
        try { const v = JSON.parse(localStorage.getItem(k)); if (v && v.stateJson != null) saves.push({ slot: v.slot, label: v.label, updated_at: v.updated_at, bytes: v.stateJson.length }); } catch (_) {}
      }
      saves.sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)));
      return { saves };
    },
    async saveGame(a) {
      const now = new Date().toISOString();
      localStorage.setItem(KEY + a.slot, JSON.stringify({ slot: a.slot, label: a.label, updated_at: now, stateJson: a.stateJson }));
      return { ok: !0, updated_at: now };
    },
    async loadGame(a) {
      try { const v = JSON.parse(localStorage.getItem(KEY + a.slot)); if (v && v.stateJson != null) return { found: !0, label: v.label, stateJson: v.stateJson }; } catch (_) {}
      return { found: !1, label: "", stateJson: "" };
    },
    async deleteSave(a) { localStorage.removeItem(KEY + a.slot); return { ok: !0 }; },
  };
  const origWs = ws;
  const call = async (name, args) => {
    if (!isFile) {
      try {
        const r = await origWs[name](args);
        window.__V45SAVE_LABEL = "サーバー";
        if (name === "saveGame") window.__V45SAVE_STATUS = "";
        return r;
      } catch (_) { /* fall through to the local store */ }
    }
    if (!lsOk) {
      if (name === "saveGame") window.__V45SAVE_STATUS = "保存できませんでした。世界線のJSONエクスポートで退避してください";
      throw new Error("local storage unavailable");
    }
    try {
      const r = await localWs[name](args);
      window.__V45SAVE_LABEL = "このブラウザ（ローカル保存）";
      if (name === "saveGame") window.__V45SAVE_STATUS = "";
      return r;
    } catch (e) {
      if (name === "saveGame") window.__V45SAVE_STATUS = "保存に失敗しました。世界線のJSONエクスポートで退避してください";
      throw e;
    }
  };
  ws = {
    listSaves: (a) => call("listSaves", a),
    saveGame: (a) => call("saveGame", a),
    loadGame: (a) => call("loadGame", a),
    deleteSave: (a) => call("deleteSave", a),
  };
  window.__V45SAVE_LABEL = isFile ? "このブラウザ（ローカル保存）" : "サーバー";
  if (isFile && !lsOk) window.__V45SAVE_STATUS = "ブラウザ内保存が使えません。JSONエクスポートで退避してください";
  // item 5c: the saved standalone file is named from the single build info
  // (version Na + build date Es) instead of a hard-coded older version.
  v41SaveHtml = function () {
    try {
      const html = "<!doctype html>\\n" + document.documentElement.outerHTML;
      const blob = new Blob([html], { type: "text/html" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "uc-worldos-" + Na + "-" + Es + ".html";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      return true;
    } catch (_) { return false; }
  };
})();
`;
if (s.includes('v45: storage facade')) throw new Error('v45 module already appended');
s = s.replace(/\s*$/, '\n') + v45module;
console.log('ok append v45 module');
fs.writeFileSync(P, s);
console.log('bundle.js updated');
