// Word (.docx) ফাইল থেকে টেক্সট বের করে কনভার্টারের ইনপুট ফরম্যাটে (a || b) সাজায়।
// সাধারণ Word ফাইল (|| ফরম্যাটের প্যারাগ্রাফ) এবং আগে বানানো "বক্স কপি" (টেবিল) ফাইল— দুটোই চলে।
async function readDocxToText(file) {
  const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const entry = zip.file("word/document.xml");
  if (!entry) throw new Error(file.name + " একটি সঠিক .docx ফাইল নয়");
  const xml = new DOMParser().parseFromString(await entry.async("string"), "application/xml");
  const body = xml.getElementsByTagNameNS(W, "body")[0];
  const kids = (el, name) => Array.from(el.children).filter((c) => c.localName === name);

  const paraText = (p, brText = "<br>") => {
    let s = "";
    const walker = xml.createTreeWalker(p, NodeFilter.SHOW_ELEMENT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.localName === "t") s += n.textContent;
      else if (n.localName === "br") s += brText;
      else if (n.localName === "tab") s += " ";
    }
    return s.replace(/[ \t\u00a0]+/g, " ").replace(/ ?\n ?/g, "\n").trim();
  };
  const cellText = (tc) => kids(tc, "p").map(paraText).filter(Boolean).join(" <br> ");
  const pair = (r) => (r ? (r[0] || "") + " || " + (r[1] || "") : "");

  const tableLines = (tbl) => {
    const rows = kids(tbl, "tr").map((tr) => kids(tr, "tc").map(cellText));
    if (rows.length >= 7 && /^\d+$/.test(rows[0][0] || "")) {            // প্রশ্নের বক্স
      const out = [pair(rows[0]), pair(rows[1])];
      "abcd".split("").forEach((l, i) => out.push("(" + l + ") " + (rows[2 + i][0] || "") + " || (" + l + ") " + (rows[2 + i][1] || "")));
      const last = rows[rows.length - 1];
      const hasAns = /^[a-dA-D]$/.test((last[0] || "").trim());
      if (rows.length >= 8 || !hasAns) {
        const ex = rows[6];
        out.push("[এখানে বিস্তারিত সমাধানের ব্যাখ্যা: " + (ex[0] || "") + "] || [Detailed explanation text: " + (ex[1] || "") + "]");
      }
      if (hasAns) out.push(pair(last));
      return out;
    }
    return rows.filter((r) => r.length >= 2).map(pair);                     // উদ্দীপক বা অন্য বক্স
  };

  const blocks = [], allParas = [];
  for (const el of Array.from(body.children)) {
    if (el.localName === "tbl") blocks.push(tableLines(el).join("\n"));
    else if (el.localName === "p") {
      const t = paraText(el, "\n");   // Shift+Enter থাকলেও আলাদা লাইন ধরা হবে
      if (t) allParas.push(t);
      if (t.includes("||") || t.startsWith("[Topic Name:")) blocks.push(t);
    }
  }
  // || ফরম্যাট বা বক্স না থাকলে (AI Teacher স্টাইল) সব প্যারাগ্রাফ নেওয়া হয়
  const found = blocks.filter(Boolean);
  return found.length ? found.join("\n\n") : allParas.join("\n");
}
