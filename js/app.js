window.__appVersion = "5";
const $ = (id) => document.getElementById(id);
const SAMPLE_STD = `01 || ICT
প্রশ্ন বাংলায় || Question in English
(a) অপশন ক || (a) Option A
(b) অপশন খ || (b) Option B
(c) অপশন গ || (c) Option C
(d) অপশন ঘ || (d) Option D
[এখানে বিস্তারিত সমাধানের ব্যাখ্যা: বাংলা ব্যাখ্যা] || [Detailed explanation text: English explanation]
b || 1`;
const SAMPLE_AI = `1. ত্রিভুজের ভূমি ৮ মি. ও উচ্চতা ৫ মি. হলে ক্ষেত্রফল কত?
a) ২০ বর্গ মি. b) ৪০ বর্গ মি. c) ১৩ বর্গ মি. d) ৮০ বর্গ মি.
Solve: ক্ষেত্রফল = 1/2 × ৮ × ৫
=২০ বর্গ মি.`;
const detect = (t) => (qbHasPipe(t) ? "pipe" : /^\s*\d+\s*\|\|/m.test(t) ? "std" : "ai");

function convertInput() {
  const src = $("input").value, info = $("info");
  if (!src.trim()) { $("output").value = ""; info.textContent = ""; return false; }
  const mode = $("mode").value, kind = mode === "auto" ? detect(src) : mode;
  if (kind === "pipe") {
    const t = qbPipeToBox(src);
    $("output").value = t;
    info.textContent = "AI Teacher Word টেবিল (| 01 | Phy |) ধরা হয়েছে: " + (t.match(/^\s*\d+\s*\|\|/gm) || []).length + "টি প্রশ্ন।";
    return true;
  }
  if (kind === "std") {
    $("output").value = src.trim();
    info.textContent = "|| ফরম্যাট ধরা হয়েছে (" + (src.match(/^\s*\d+\s*\|\|/gm) || []).length + "টি প্রশ্ন)।";
    return true;
  }
  const r = aiToStandard(src, { subject: $("subject").value.trim() || "Math", marks: $("marks").value.trim() || "1", guess: $("guess").checked });
  $("output").value = r.text;
  let t = "AI Teacher স্টাইল ধরা হয়েছে: " + r.count + "টি প্রশ্ন (বাংলা " + r.bn + "টি → বাম বক্স, ইংরেজি " + r.en + "টি → ডান বক্স)।";
  if (r.guessed.length) t += "\nঅনুমান করা উত্তর (যাচাই করুন): " + r.guessed.join(", ");
  if (r.noAnswer.length) t += "\nউত্তর পাওয়া যায়নি (বক্সে ফাঁকা থাকবে, ডান বক্সে 'b || 1' এভাবে বসাতে পারেন): প্রশ্ন " + r.noAnswer.join(", ");
  if (r.warnings.length) t += "\nসতর্কতা: " + r.warnings.join("; ");
  info.textContent = t;
  return r.count > 0;
}
let timer; const later = () => { clearTimeout(timer); timer = setTimeout(convertInput, 350); };
$("input").addEventListener("input", later);
["mode", "subject", "marks", "guess"].forEach((id) => $(id).addEventListener("input", later));
$("conv").onclick = convertInput;

async function loadFiles(files) {
  const msg = $("msg"), parts = [];
  try {
    for (const f of files) parts.push(/\.docx$/i.test(f.name) ? await readDocxToText(f) : await f.text());
    $("input").value = parts.join("\n\n"); convertInput();
    msg.innerHTML = '<span class="ok">' + files.length + 'টি ফাইল পড়া হয়েছে। ডান বক্সে দেখে নিন, তারপর "Word ফাইল বানাও" চাপুন।</span>';
  } catch (e) { msg.innerHTML = '<span class="warn">ফাইল পড়তে সমস্যা: ' + e.message + "</span>"; }
}
$("pick").onclick = () => $("file").click();
$("file").onchange = (e) => { if (e.target.files.length) loadFiles(Array.from(e.target.files)); e.target.value = ""; };
["dragenter", "dragover"].forEach((ev) => $("drop").addEventListener(ev, (e) => { e.preventDefault(); $("drop").classList.add("on"); }));
["dragleave", "drop"].forEach((ev) => $("drop").addEventListener(ev, (e) => { e.preventDefault(); $("drop").classList.remove("on"); }));
$("drop").addEventListener("drop", (e) => { const fs = Array.from(e.dataTransfer.files).filter((f) => /\.(docx|txt)$/i.test(f.name)); if (fs.length) loadFiles(fs); });
$("sample").onclick = () => { $("input").value = SAMPLE_STD; convertInput(); };
$("sampleAi").onclick = () => { $("input").value = SAMPLE_AI; convertInput(); };

$("go").onclick = async () => {
  const msg = $("msg");
  try {
    if (!$("output").value.trim()) convertInput();
    const text = $("output").value;
    if (!text.includes("||")) { msg.innerHTML = '<span class="warn">কোনো প্রশ্ন পাওয়া যায়নি। প্রথমে টেক্সট দিন বা ফাইল আপলোড করুন।</span>'; return; }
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
