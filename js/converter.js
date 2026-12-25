function qbConvert(docx, text, opts) {
  opts = opts || {};
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType } = docx;
  const BN = { ascii: "SolaimanLipi", hAnsi: "SolaimanLipi", cs: "SolaimanLipi", eastAsia: "SolaimanLipi" };
  const EN = { ascii: "Times New Roman", hAnsi: "Times New Roman", cs: "Vrinda" };
  const split = (s) => { const i = s.indexOf("||"); return i < 0 ? [s.trim(), ""] : [s.slice(0, i).trim(), s.slice(i + 2).trim()]; };
  const optLabel = (s) => s.replace(/^\(?\s*[a-dA-Dক-ঘ]\s*\)\s*/, "");
  const unwrap = (s, re) => s.replace(/^\[\s*/, "").replace(re, "").replace(/\s*\]$/, "").trim();
  const stats = { questions: 0, warnings: [] };
  const ln = (text || "").replace(/\r/g, "").split("\n").map((l) => l.trim()).filter((l) => l && !/^Text\s*:$/i.test(l) && !/^\[Topic Name:/.test(l));

  const cellParas = (t, font, last) => (t === "" ? [""] : t.split(/<br\s*\/?>/i)).map((part) =>
    new Paragraph({ keepNext: !last, spacing: { before: 0, after: 0, line: 276 }, children: [new TextRun({ text: part.trim(), font, size: 22 })] }));
  const mkRow = (a, b, last) => new TableRow({ cantSplit: true, children: [[a, BN], [b, EN]].map(([t, f]) =>
    new TableCell({ width: { size: 5400, type: WidthType.DXA }, margins: { top: 20, bottom: 20, left: 108, right: 108 }, children: cellParas(t, f, last) })) });
  const line = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
  const mkTable = (rows) => new Table({ width: { size: 10800, type: WidthType.DXA }, indent: { size: 108, type: WidthType.DXA }, columnWidths: [5400, 5400],
    borders: { top: line, bottom: line, left: line, right: line, insideHorizontal: line, insideVertical: line },
    rows: rows.map((r, i) => mkRow(r[0], r[1], i === rows.length - 1)) });
  const gap = () => new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: "", size: 22 })] });

  const kids = [];
  if (opts.title) kids.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [new TextRun({ text: opts.title, bold: true, size: 22, font: "Times New Roman" })] }));
  if (opts.section) kids.push(new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: opts.section, bold: true, size: 36, font: BN })] }));

  let i = 0;
  while (i < ln.length) {
    const m = ln[i].match(/^(\d+)\s*\|\|\s*(.*)$/);
    if (m) {
      const rows = [[m[1], m[2]]];
      const q = ln[i + 1]; i += 2;
      if (q === undefined) { stats.warnings.push("প্রশ্ন " + m[1] + ": প্রশ্নের লাইন পাওয়া যায়নি"); break; }
      rows.push(split(q));
      let n = 0;
      while (i < ln.length && /^\(\s*[a-dA-Dক-ঘ]\s*\)/.test(ln[i]) && n < 4) { const [b, e] = split(ln[i]); rows.push([optLabel(b), optLabel(e)]); i++; n++; }
      if (n !== 4) stats.warnings.push("প্রশ্ন " + m[1] + ": ৪টি অপশন পাওয়া যায়নি (" + n + "টি)");
      if (i < ln.length && ln[i].startsWith("[")) {
        const [b, e] = split(ln[i]); i++;
        rows.push([unwrap(b, /^এখানে বিস্তারিত সমাধানের ব্যাখ্যা\s*:\s*/), unwrap(e, /^Detailed explanation text\s*:\s*/i)]);
      } else stats.warnings.push("প্রশ্ন " + m[1] + ": ব্যাখ্যা পাওয়া যায়নি");
      if (i < ln.length && /^(?:[a-dA-D]|-)\s*\|\|\s*\S+$/.test(ln[i])) { const a = split(ln[i]); if (a[0] === "-") a[0] = ""; rows.push(a); i++; }
      else stats.warnings.push("প্রশ্ন " + m[1] + ": উত্তর লাইন (যেমন b || 1) পাওয়া যায়নি");
      kids.push(mkTable(rows), gap()); stats.questions++;
    } else if (ln[i].includes("||")) {
      const rows = [];
      while (i < ln.length && !/^(\d+)\s*\|\|/.test(ln[i]) && ln[i].includes("||")) rows.push(split(ln[i++]));
      kids.push(mkTable(rows), gap());
    } else { stats.warnings.push("বোঝা যায়নি, বাদ দেওয়া হয়েছে: " + ln[i].slice(0, 40)); i++; }
  }
  const doc = new Document({
    styles: { default: { document: { run: { font: "Times New Roman", size: 22 } } } },
    sections: [{ properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 432, bottom: 432, left: 720, right: 720, header: 288, footer: 288 } } }, children: kids }],
  });
  return { doc, stats, Packer };
}
if (typeof module !== "undefined") module.exports = { qbConvert };
