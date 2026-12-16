// v37 module: window-layout helpers (fold / pager / tab bar).
// Appended to the bundle by scripts/edit-ui-v37.mjs. Uses bundle-scope
// React helpers (Te=useState, Dn=useEffect, b/w=createElement) like v36.

// Collapsible framed block. Default closed unless v37open is set.
function V37Fold(e) {
  let [open, setOpen] = Te(!!e.v37open);
  return w("div", { className: "v37-fold border border-[var(--border)] bg-[var(--surface)]", children: [
    b("button", { type: "button", "aria-label": `折りたたみ ${e.v37title}`, "aria-expanded": open,
      onClick: () => setOpen(!open),
      className: "mono flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] font-bold text-[var(--amber)]",
      children: [open ? "▼" : "▶", " ", e.v37title] }),
    open ? w("div", { className: "v37-fold-body border-t border-[var(--border)] p-3", children: e.children }) : null,
  ] });
}

// Page switcher for long lists (replaces in-window scrolling).
function V37Pager(e) {
  let total = e.total || 0, ps = e.pageSize || 10;
  let pages = Math.max(1, Math.ceil(total / ps));
  let pg = Math.min(e.page || 0, pages - 1);
  Dn(() => { if ((e.page || 0) > pages - 1) e.setPage(pages - 1); }, [total]);
  let go = (p) => e.setPage(Math.max(0, Math.min(pages - 1, p)));
  let btn = "mono border border-[var(--border)] px-2.5 py-1 text-[11px] text-[var(--dim)] disabled:opacity-30";
  return w("div", { className: "v37-pager", children: [
    b("button", { type: "button", "aria-label": "先頭ページ", disabled: pg <= 0, onClick: () => go(0), className: btn, children: "|◀ 先頭" }),
    b("button", { type: "button", "aria-label": "前ページ", disabled: pg <= 0, onClick: () => go(pg - 1), className: btn, children: "◀ 前へ" }),
    b("span", { className: "mono px-1 text-[11px] text-[var(--dim)]", children: [pg + 1, " / ", pages, " ページ（全", total, "件）"] }),
    b("button", { type: "button", "aria-label": "次ページ", disabled: pg >= pages - 1, onClick: () => go(pg + 1), className: btn, children: "次へ ▶" }),
    b("button", { type: "button", "aria-label": "末尾ページ", disabled: pg >= pages - 1, onClick: () => go(pages - 1), className: btn, children: "末尾 ▶|" }),
  ] });
}

// Simple tab bar driven by an external state pair.
function V37TabBar(e) {
  return w("div", { className: "v37-tabbar " + (e.cls || ""), role: "tablist", "aria-label": e.label || "タブ", children:
    e.items.map(([label, v]) => b("button", { type: "button", role: "tab", "aria-selected": e.v === v,
      "aria-label": `${e.label || "タブ"} ${label}`, onClick: () => e.set(v),
      className: "v37-tabbtn" + (e.v === v ? " v37-tabbtn-on" : ""), children: label }, String(v))) });
}
