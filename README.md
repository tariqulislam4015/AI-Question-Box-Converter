# AI Question Box Converter

<p align="center">
  <a href="https://tariqulislam4015.github.io/AI-Question-Box-Converter/"><img src="https://img.shields.io/badge/%F0%9F%9A%80%20LIVE%20DEMO-Click%20Here-22c55e?style=for-the-badge" alt="Live Demo"></a>
</p>

প্রশ্নের টেক্সটকে এক ক্লিকে **বক্স-ফরম্যাটের Word (.docx)** ফাইলে রূপান্তর করার টুল। ইন্টারনেট ছাড়াও চলে (লাইব্রেরি রিপোর মধ্যেই আছে), সবকিছু ব্রাউজারেই হয়।

## ব্যবহার
1. `index.html` ডাবল-ক্লিক করে ব্রাউজারে খুলুন (অথবা GitHub Pages লিংকে যান)।
2. টেক্সট পেস্ট করুন বা `.txt` ফাইল বেছে নিন।
3. **Word ফাইল বানাও** চাপুন।

## দুই ধরনের ইনপুট (অটো শনাক্ত)
1. **AI Teacher স্টাইল:** `1. প্রশ্ন` → `a) b) c) d)` → `Solve: ...` (অপশন এক লাইনে বা আলাদা লাইনে, বাংলা/ইংরেজি সংখ্যা দুটোই চলে; `নিচের উদ্দীপকের আলোকে...` অংশ আলাদা বক্স হয়)। উত্তর না থাকলে সমাধান থেকে সঠিক অপশন **অনুমান** করা হয় (যাচাই করে নিন)। উদাহরণ: `sample/ai_teacher_sample.txt`
2. **`||` ফরম্যাট:** নিচে দেখুন।

**শুধু বাংলা** প্রশ্ন বাম কলামে এবং **শুধু ইংরেজি** প্রশ্ন ডান কলামে বসে (প্রতিটি প্রশ্ন আলাদাভাবে শনাক্ত হয়)। উদাহরণ: `sample/ai_teacher_english_sample.txt`

বাম বক্সে ইনপুট দিলে ডান বক্সে বক্স-ফরম্যাট তৈরি হয়; সেখানে এডিট করে Word বানানো যায়।

## ফাইল আপলোড
`.txt` ও **Word (.docx)** ফাইল আপলোড করা যায় (ড্র্যাগ-ড্রপও চলে, একসাথে একাধিক ফাইলও)।
- সাধারণ Word ফাইল: প্রতিটি লাইন নিচের ফরম্যাটে (`বাংলা || English`) থাকতে হবে।
- আগে বানানো **বক্স-কপি Word ফাইল**: টেবিলের বক্সগুলো পড়ে নিজে থেকে ফরম্যাটে সাজিয়ে নেয়, এডিট করে আবার বানানো যায়।

## ইনপুট ফরম্যাট
```
01 || ICT
প্রশ্ন বাংলায় || Question in English
(a) অপশন || (a) Option
(b) ... (c) ... (d) ...
[এখানে বিস্তারিত সমাধানের ব্যাখ্যা: ...] || [Detailed explanation text: ...]
b || 1
```
`<br>` দিলে নতুন লাইন হয়। `নিচের উদ্দীপকের আলোকে ... || ...` ধরনের লাইন আলাদা বক্স হয়। `[Topic Name: ...]` লাইন বাদ যায়। উদাহরণ: `sample/` ফোল্ডার।

## ফোল্ডার
`index.html` · `css/` · `js/converter.js` (মূল কনভার্টার) · `js/app.js` · `assets/` · `sample/`

## লেখক
**তারিকুল ইসলাম (সুমন)** — Msc Mathematics  
[YouTube](https://www.youtube.com/@tis.academy24) · [Facebook](https://www.facebook.com/tariqul.islam.422531/) · [WhatsApp](https://wa.me/8801755489719) · [GitHub](https://github.com/tariqulislam4015)

License: MIT. ব্যবহৃত লাইব্রেরি: [docx](https://github.com/dolanmiu/docx) (MIT).
