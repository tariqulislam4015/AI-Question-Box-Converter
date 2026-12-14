const $ = (id) => document.getElementById(id);
const SAMPLE = `01 || ICT
প্রশ্ন বাংলায় || Question in English
(a) অপশন ক || (a) Option A
(b) অপশন খ || (b) Option B
(c) অপশন গ || (c) Option C
(d) অপশন ঘ || (d) Option D
[এখানে বিস্তারিত সমাধানের ব্যাখ্যা: বাংলা ব্যাখ্যা] || [Detailed explanation text: English explanation]
b || 1`;
async function loadFiles(files) {
  const msg = $("msg"), parts = [];
  try {
    for (const f of files) parts.push(/\.docx$/i.test(f.name) ? await readDocxToText(f) : await f.text());
    $("text").value = parts.join("\n\n");
    const n = ($("text").value.match(/^\d+\s*\|\|/gm) || []).length;
    msg.innerHTML = '<span class="ok">' + files.length + 'টি ফাইল পড়া হয়েছে, ' + n + 'টি প্রশ্ন পাওয়া গেছে। নিচের বক্সে দেখে নিন, তারপর "Word ফাইল বানাও" চাপুন।</span>';
  } catch (e) { msg.innerHTML = '<span class="warn">ফাইল পড়তে সমস্যা: ' + e.message + "</span>"; }
}
$("pick").onclick = () => $("file").click();
$("file").onchange = (e) => { if (e.target.files.length) loadFiles(Array.from(e.target.files)); e.target.value = ""; };
["dragenter", "dragover"].forEach((ev) => $("drop").addEventListener(ev, (e) => { e.preventDefault(); $("drop").classList.add("on"); }));
["dragleave", "drop"].forEach((ev) => $("drop").addEventListener(ev, (e) => { e.preventDefault(); $("drop").classList.remove("on"); }));
$("drop").addEventListener("drop", (e) => { const fs = Array.from(e.dataTransfer.files).filter((f) => /\.(docx|txt)$/i.test(f.name)); if (fs.length) loadFiles(fs); });
$("sample").onclick = () => { $("text").value = SAMPLE; };
$("go").onclick = async () => {
  const msg = $("msg"), text = $("text").value;
  try {
    if (!text.includes("||")) { msg.innerHTML = '<span class="warn">কোনো প্রশ্ন পাওয়া যায়নি। প্রথমে টেক্সট পেস্ট করুন।</span>'; return; }
    const r = qbConvert(docx, text, { title: $("title").value.trim(), section: $("section").value.trim() });
    const blob = await r.Packer.toBlob(r.doc), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "questions.docx";
    document.body.appendChild(a); a.click(); a.remove();
    msg.innerHTML = '<span class="ok">' + r.stats.questions + 'টি প্রশ্ন কনভার্ট হয়েছে। ফাইল ডাউনলোড হচ্ছে।</span>' +
      (r.stats.warnings.length ? '<br><span class="warn">সতর্কতা:\n' + r.stats.warnings.join("\n") + "</span>" : "");
  } catch (e) { msg.innerHTML = '<span class="warn">ত্রুটি: ' + e.message + "</span>"; }
};

// অনলাইন (github.io) পেজে LIVE DEMO বাটন লুকানো থাকবে
if (location.hostname.endsWith("github.io")) $("demoBtn").style.display = "none";
