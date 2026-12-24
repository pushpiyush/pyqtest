const ABOUT = {
  en: [
    ["about", "About PYQtest", ["PYQtest is a free place to practise previous year question papers as timed mock tests.", "Review every answer, bookmark questions with your own notes and compare your progress across dates, papers and subjects."]],
    ["faq", "FAQs", ["<b>Is it free?</b><br>Yes. No account is needed.", "<b>Where is my data saved?</b><br>Only in this browser. Clearing browser data removes it, so export a backup from the Progress page.", "<b>What if I close the page during a test?</b><br>Your saved answers are kept and you can resume. The timer keeps running.", "<b>How are tests marked?</b><br>+4 for a correct answer, -1 for a wrong one, 0 if unattempted. Questions without an answer key are not marked.", "<b>How do I add a note to a bookmark?</b><br>Long press or right click the bookmark icon."]],
    ["terms", "Terms & Conditions", ["PYQtest is a free practice tool. It is not affiliated with any examination authority.", "Questions and answer keys may contain mistakes. Please check important answers with official sources.", "Your attempts and notes stay in your browser and are not sent to us. Fonts, maths rendering and some images are loaded from third-party servers."]]
  ],
  hi: [
    ["about", "PYQtest के बारे में", ["PYQtest पिछले वर्षों के प्रश्नपत्रों को समयबद्ध मॉक टेस्ट के रूप में हल करने की मुफ़्त जगह है।", "हर उत्तर की समीक्षा करें, अपने नोट के साथ प्रश्न बुकमार्क करें और तारीख, प्रश्नपत्र व विषय के अनुसार अपनी प्रगति देखें।"]],
    ["faq", "सामान्य प्रश्न", ["<b>क्या यह मुफ़्त है?</b><br>हाँ। किसी खाते की ज़रूरत नहीं।", "<b>मेरा डेटा कहाँ सहेजा जाता है?</b><br>केवल इसी ब्राउज़र में। ब्राउज़र डेटा हटाने से यह मिट जाएगा, इसलिए प्रगति पेज से बैकअप एक्सपोर्ट करें।", "<b>टेस्ट के बीच पेज बंद हो जाए तो?</b><br>सहेजे गए उत्तर रहेंगे और आप जारी रख सकते हैं। टाइमर चलता रहता है।", "<b>अंक कैसे मिलते हैं?</b><br>सही उत्तर पर +4, गलत पर -1, न देने पर 0। बिना उत्तर कुंजी वाले प्रश्न नहीं जाँचे जाते।", "<b>बुकमार्क पर नोट कैसे जोड़ें?</b><br>बुकमार्क आइकन को देर तक दबाएँ या राइट क्लिक करें।"]],
    ["terms", "नियम और शर्तें", ["PYQtest मुफ़्त अभ्यास साधन है। इसका किसी परीक्षा प्राधिकरण से संबंध नहीं है।", "प्रश्नों और उत्तर कुंजी में गलतियाँ हो सकती हैं। महत्वपूर्ण उत्तर आधिकारिक स्रोत से जाँचें।", "आपके प्रयास और नोट आपके ब्राउज़र में ही रहते हैं और हमें नहीं भेजे जाते। फ़ॉन्ट, गणित रेंडरिंग और कुछ चित्र बाहरी सर्वर से लोड होते हैं।"]]
  ]
};

document.getElementById("about").innerHTML = ABOUT[LANG].map(([id, title, list]) =>
  `<div class="card reveal" id="${id}"><h2>${title}</h2>${list.map(p => `<p>${p}</p>`).join("")}</div>`).join("");
reveal();
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
