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

  const M = "http://schemas.openxmlformats.org/officeDocument/2006/math";
  const SUP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "+": "⁺", "-": "⁻", "−": "⁻", "n": "ⁿ" };
  const SUB = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
  const mapAll = (str, map) => { const t = str.trim(); return t && Array.from(t).every((c) => map[c]) ? Array.from(t).map((c) => map[c]).join("") : null; };
  const child = (el, name) => Array.from(el.children).find((c) => c.localName === name);

  // Word-এর ভগ্নাংশ (m:f), সূচক (m:sSup), নিম্নসূচক (m:sSub), মূল (m:rad), বন্ধনী (m:d) সহ টেক্সট বের করে
  const inline = (el, brText) => {
    let s = "";
    for (const n of Array.from(el.children)) {
      const nm = n.localName, isM = n.namespaceURI === M;
      if (nm === "t") s += n.textContent;
      else if (nm === "br") s += brText;
      else if (nm === "tab") s += " ";
      else if (/Pr$/.test(nm) || nm === "delText" || nm === "instrText") continue;
      else if (isM && nm === "f") {
        const a = inline(child(n, "num") || n, brText).trim(), b = inline(child(n, "den") || n, brText).trim();
        const w = (x) => (/^[\p{N}._]+$/u.test(x) || /^\p{L}$/u.test(x) ? x : "(" + x + ")");
        s += w(a) + "/" + w(b);
      } else if (isM && nm === "sSup") {
        const b = inline(child(n, "e") || n, brText), u = inline(child(n, "sup") || n, brText).trim();
        s += b + (/^[∘◦°]$/.test(u) ? "°" : mapAll(u, SUP) || "^(" + u + ")");
      } else if (isM && nm === "sSub") {
        const b = inline(child(n, "e") || n, brText), u = inline(child(n, "sub") || n, brText).trim();
        s += b + (mapAll(u, SUB) || (/^[A-Za-z0-9]{1,4}$/.test(u) ? "_" + u : "_(" + u + ")"));
      } else if (isM && nm === "rad") {
        const dg = child(n, "deg"), d = dg ? inline(dg, brText).trim() : "";
        s += (d ? mapAll(d, SUP) || "(" + d + ")" : "") + "√(" + inline(child(n, "e") || n, brText) + ")";
      } else if (isM && nm === "d") {
        s += "(" + Array.from(n.children).filter((c) => c.localName === "e").map((c) => inline(c, brText)).join(", ") + ")";
      } else s += inline(n, brText);
    }
    return s;
  };
  // keep2=true হলে পরপর ২টি স্পেস রেখে দেয় (AI Teacher টেবিলে এটাই "নতুন লাইন" চিহ্ন)
  const paraText = (p, brText = "<br>", keep2 = false) =>
    inline(p, brText).replace(/∘/g, "°").replace(/[\u2000-\u200a\u202f]/g, "\u00a0")
      .replace(/[ \t\u00a0]+/g, (m) => (/[\t\u00a0]/.test(m) ? " " : keep2 && m.length > 1 ? "  " : " "))
      .replace(/ ?\n ?/g, "\n").trim();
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
      let t = paraText(el, "\n", true);   // Shift+Enter থাকলেও আলাদা লাইন ধরা হবে
      const pipe = /^\s*\|.*\|\s*$/m.test(t);            // AI Teacher-এর "| 01 | Phy |" টেবিল
      if (!pipe) t = t.replace(/ {2,}/g, " ");
      if (t) allParas.push(t);
      if (t.includes("||") || pipe || t.startsWith("[Topic Name:")) blocks.push(t);
    }
  }
  // || ফরম্যাট বা বক্স না থাকলে (AI Teacher স্টাইল) সব প্যারাগ্রাফ নেওয়া হয়
  const found = blocks.filter(Boolean);
  return found.length ? found.join("\n\n") : allParas.join("\n");
}
