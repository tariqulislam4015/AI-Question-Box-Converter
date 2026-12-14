const $ = (id) => document.getElementById(id);
const SAMPLE = `01 || ICT
প্রশ্ন বাংলায় || Question in English
(a) অপশন ক || (a) Option A
(b) অপশন খ || (b) Option B
(c) অপশন গ || (c) Option C
(d) অপশন ঘ || (d) Option D
[এখানে বিস্তারিত সমাধানের ব্যাখ্যা: বাংলা ব্যাখ্যা] || [Detailed explanation text: English explanation]
b || 1`;
$("file").onchange = (e) => { const f = e.target.files[0]; if (f) f.text().then((t) => ($("text").value = t)); };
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
