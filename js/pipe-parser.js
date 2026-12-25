// AI Teacher-এর Word ফাইল: প্রশ্নগুলো "| 01 | Phy |" ধরনের লেখা-টেবিল (markdown pipe table) → "||" ফরম্যাট
const qbIsPipeRow = (l) => /^\s*\|.*\|\s*$/.test(l);
const qbHasPipe = (t) => /^\s*\|.*\|\s*$/m.test(t || "");
const qbCells = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
const qbIsSep = (cells) => cells.length > 0 && cells.every((c) => /^:?[-—–−]+:?$/.test(c));
// ঘরের ভেতরে ২+ স্পেস = নতুন লাইন (AI Teacher ফাইলে এভাবেই থাকে)
const qbCellText = (c) => c.replace(/^(\[[^\]:]{0,60}:)\s{2,}/, "$1 ").replace(/\s{2,}/g, " <br> ");

function qbRowsToLines(rows) {
  const pair = (r) => (r ? (r[0] || "") + " || " + (r[1] || "") : "");
  const wrap = (v, pre) => (/^\[/.test(v) ? v : "[" + pre + (v || "") + "]");
  if (rows.length >= 7 && /^[0-9০-৯]+$/.test(rows[0][0] || "")) {
    const out = [pair(rows[0]), pair(rows[1])];
    "abcd".split("").forEach((l, i) => out.push("(" + l + ") " + (rows[2 + i][0] || "") + " || (" + l + ") " + (rows[2 + i][1] || "")));
    const last = rows[rows.length - 1];
    const hasAns = rows.length >= 8 || /^[a-dA-D]$/.test((last[0] || "").trim());
    if (rows.length >= 8 || !hasAns) {
      const ex = rows[6];
      out.push(wrap(ex[0], "এখানে বিস্তারিত সমাধানের ব্যাখ্যা: ") + " || " + wrap(ex[1], "Detailed explanation text: "));
    }
    if (hasAns) out.push((last[0] || "").trim() ? pair(last) : "- || " + (last[1] || "1"));
    return out;
  }
  return rows.filter((r) => r.length >= 2).map(pair);   // উদ্দীপক বা অন্য বক্স
}

function qbPipeToBox(text) {
  const out = []; let rows = null;
  const flush = () => { if (rows && rows.length) out.push(...qbRowsToLines(rows), ""); rows = null; };
  for (const raw of String(text || "").replace(/\r/g, "").split("\n")) {
    const l = raw.trim();
    if (qbIsPipeRow(l)) {
      const c = qbCells(l);
      if (qbIsSep(c)) continue;
      if (/^[0-9০-৯]+$/.test(c[0]) && rows && rows.length) flush();
      (rows = rows || []).push([qbCellText(c[0] || ""), qbCellText(c[1] || "")]);
    } else { flush(); if (l) out.push(l); }
  }
  flush();
  return out.join("\n");
}
if (typeof module !== "undefined") module.exports = { qbPipeToBox, qbHasPipe };
