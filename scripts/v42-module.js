// v42 module: display-layer fixes only. Engine, save format and audit untouched.
// (1) Panel selection (item: UC0105 Kenneth/Gigi): characters added in v40
//     have no entry in the global importance map `ba`, so the v39
//     protagonist-axis sort drops them to the default 50 and they sink to
//     the bottom of the panel candidates (UC0105 Federation: Kenneth 19/20,
//     Gigi 20/20). V42IMP supplies DISPLAY-ONLY importance for those
//     characters and V39Sort is wrapped to consult it. `ba` itself is not
//     modified: it also feeds engine-side persona selection, marriage
//     gating and digest thresholds, which must not change.
// (2) HTML保存: the standalone build keeps the verified v41 behaviour
//     (live-DOM serialization; the embedded script is byte-identical and
//     the saved file boots standalone) but writes the v42 filename.
const V42IMP = { kenneth: 84, gigi: 86, hayato: 78, gyunei: 78, nanai: 74, chain: 72, reccoa: 76, fa: 70, doan: 76, iria: 82, mark: 80, ple_two: 80, shakti: 78, angelo: 80, kayra: 72, four: 80, sarah: 74, rosamia: 74, blex: 78, ryu: 72, mirai: 76, katz: 62, michelle: 74 };
function V42Imp(p) { return V42IMP[p.id] ?? ba[p.id] ?? 50; }
const V39SortOrigV42 = V39Sort;
V39Sort = function (i, a) {
  const ti = V39Tier(i), ta = V39Tier(a);
  if (ti !== ta) return ti - ta;
  return V42Imp(a) - V42Imp(i);
};
v41SaveHtml = function () {
  try {
    const html = "<!doctype html>\n" + document.documentElement.outerHTML;
    const blob = new Blob([html], { type: "text/html" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "uc-worldos-v42-2026-12-16.html";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return true;
  } catch (_) { return false; }
};
