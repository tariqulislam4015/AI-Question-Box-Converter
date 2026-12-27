// AI Teacher স্টাইলের টেক্সট (1. প্রশ্ন / a) b) c) d) / Solve: ...) → কনভার্টারের "||" ফরম্যাটে।
function aiToStandard(raw, opts) {
  opts = opts || {};
  const subject = opts.subject || "Math", marks = opts.marks || "1";
  const BN = "০১২৩৪৫৬৭৮৯", toEn = (s) => s.replace(/[০-৯]/g, (d) => BN.indexOf(d));
  const clean = (s) => s.replace(/\\/g, "").replace(/["“”]/g, "").replace(/\*\*/g, "").replace(/\^\s*∘/g, "°").replace(/\|\|/g, "|").replace(/[ \t\u00a0]+/g, " ").trim();
  const isQ = (s) => { const m = s.match(/^([0-9০-৯]+)\s*[.)।](?:\s+(.*))?$/); return m ? { n: parseInt(toEn(m[1]), 10), rest: (m[2] || "").trim() } : null; };
  const solveRe = /^(?:Solve|Solution|Sol|সমাধান|ব্যাখ্যা)\s*[:：]\s*/i;
  const ansRe = /^(?:Ans(?:wer)?|উত্তর)\s*[:：]\s*\(?\s*([a-dA-Dক-ঘ])\s*\)?/i;
  const stemRe = /^(?:নিচের\s*উদ্দীপক|Answer\s+the\s+(?:next|following)|Read\s+the\s+(?:following|stimulus)|Based\s+on\s+the\s+following)/i;
  const optStartRe = /^\(?\s*(?:a|ক)\s*\)/i;
  const L = "abcd", ALT = ["aAক", "bBখ", "cCগ", "dDঘ"];

  const blocks = []; let cur = null, last = 0;
  const flush = () => { if (cur) blocks.push(cur); cur = null; };
  for (const rawLine of (raw || "").replace(/\r/g, "").split("\n")) {
    const line = clean(rawLine); if (!line) continue;
    if (stemRe.test(line)) { flush(); cur = { type: "stem", lines: [line] }; continue; }
    const q = isQ(line);
    if (q && (q.n === last + 1 || (q.n > last && q.n <= last + 10))) {
      flush(); last = q.n; cur = { type: "q", n: q.n, state: "q", q: q.rest ? [q.rest] : [], opts: [], sol: [], ans: "" }; continue;
    }
    if (!cur) continue;
    if (cur.type === "stem") { cur.lines.push(line); continue; }
    if (cur.state !== "sol") {
      if (solveRe.test(line)) { cur.state = "sol"; const r = line.replace(solveRe, ""); if (r) cur.sol.push(r); continue; }
      if (cur.state === "q" && optStartRe.test(line)) cur.state = "opts";
      (cur.state === "q" ? cur.q : cur.opts).push(line); continue;
    }
    const a = line.match(ansRe);
    if (a) cur.ans = L[Math.max(L.indexOf(a[1].toLowerCase()), "কখগঘ".indexOf(a[1]))]; else cur.sol.push(line);
  }
  flush();

  const parseOpts = (lines) => {
    const t = lines.join(" "), out = []; let pos = 0;
    const starts = [];
    for (let i = 0; i < 4; i++) {
      const re = new RegExp("(?:^|\\s)\\(?[" + ALT[i] + "]\\)\\s*", "g"); re.lastIndex = pos;
      const m = re.exec(t); if (!m) break;
      starts.push([m.index, m.index + m[0].length]); pos = m.index + m[0].length;
    }
    starts.forEach((s, i) => out.push(t.slice(s[1], i + 1 < starts.length ? starts[i + 1][0] : t.length).trim()));
    return out;
  };
  const norm = (s) => toEn(s).replace(/<br>/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const guess = (options, sol) => {
    const tryLines = (ls) => {
      const text = norm(ls.join(" "));
      const hits = options.map((o, i) => [i, norm(o)]).filter(([, o]) => o && new RegExp("(?<![\\p{L}\\d.])" + esc(o).replace(/ /g, "\\s*") + "(?![\\p{L}\\d]|\\.\\d)", "u").test(text));
      if (!hits.length) return -1;
      const max = Math.max(...hits.map((h) => h[1].length)), best = hits.filter((h) => h[1].length === max);
      const uniq = new Set(best.map((h) => h[1])).size === 1 && best.length === 1;
      return uniq ? best[0][0] : -2;
    };
    const s = sol.filter(Boolean);
    let r = tryLines(s.slice(-1)); if (r < 0) r = tryLines(s.slice(-2));
    return r >= 0 ? L[r] : "";
  };

  // ভাষা শনাক্ত: বাংলা হলে বাম কলাম, ইংরেজি হলে ডান কলাম
  const lang = (arr) => { const t = arr.join(" "); const bn = (t.match(/[\u0980-\u09FF]/g) || []).length - (t.match(/[\u09E6-\u09EF]/g) || []).length, en = (t.replace(/Solve|Solution/gi, "").match(/[A-Za-z]/g) || []).length; return bn > 0 && bn >= en * 0.5 ? "bn" : "en"; };
  const put = (t, l) => (l === "bn" ? t + " ||" : "|| " + t);
  const res = { text: "", count: 0, bn: 0, en: 0, guessed: [], noAnswer: [], warnings: [] }, out = [];
  for (const b of blocks) {
    if (b.type === "stem") {
      const l = lang(b.lines); out.push(put(b.lines[0], l) + "\n" + put(b.lines.slice(1).join(" "), l)); continue;
    }
    const num = String(b.n).padStart(2, "0"), options = parseOpts(b.opts), l = lang([...b.q, ...b.opts, ...b.sol]);
    res[l]++;
    if (options.length !== 4) res.warnings.push("প্রশ্ন " + num + ": " + options.length + "টি অপশন পাওয়া গেছে (৪টি দরকার)");
    let ans = b.ans;
    if (!ans && opts.guess && options.length === 4) { ans = guess(options, b.sol); if (ans) res.guessed.push(num + "→" + ans); }
    if (!ans) res.noAnswer.push(num);
    const lines = [num + " || " + subject, put(b.q.join(" <br> "), l)];
    for (let i = 0; i < 4; i++) {
      const lab = "(" + L[i] + ")", o = options[i] || "";
      lines.push(l === "bn" ? lab + " " + o + " || " + lab : lab + " || " + lab + " " + o);
    }
    const sol = b.sol.join(" <br> "), W1 = "[এখানে বিস্তারিত সমাধানের ব্যাখ্যা: ", W2 = "[Detailed explanation text: ";
    lines.push(l === "bn" ? W1 + sol + "] || " + W2 + "]" : W1 + "] || " + W2 + sol + "]");
    lines.push((ans || "-") + " || " + marks);
    out.push(lines.join("\n")); res.count++;
  }
  res.text = out.join("\n\n");
  return res;
}
