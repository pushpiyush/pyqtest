// Translations. The English text is the key. Questions of the papers are not translated.
const LANG = document.documentElement.lang;
const HI = {
  "Home": "होम", "Results": "परिणाम", "Progress": "प्रगति", "Bookmarks": "बुकमार्क", "Theme": "थीम", "Language": "भाषा",
  "Buy Me A Coffee": "मुझे कॉफ़ी पिलाएँ", "FAQs": "सामान्य प्रश्न", "Terms & Conditions": "नियम और शर्तें", "About Us": "हमारे बारे में",
  "Back": "वापस", "Menu": "मेनू", "Close": "बंद करें",
  "PYQtest is free. If it helped you, you can support it.": "PYQtest मुफ़्त है। अगर इससे आपको मदद मिली, तो आप सहयोग कर सकते हैं।",
  "Support link is coming soon. Thank you!": "सहयोग लिंक जल्द आएगा। धन्यवाद!", "Support": "सहयोग करें", "Copy UPI ID": "UPI ID कॉपी करें", "Copied": "कॉपी हो गया",
  "Exams": "परीक्षाएँ", "Tests": "टेस्ट", "Years": "वर्ष", "Attempted": "दिए गए", "Unattempted": "नहीं दिए गए", "All": "सभी",
  "Practise real previous year papers, free.": "पिछले वर्षों के असली प्रश्नपत्रों का मुफ़्त अभ्यास करें।",
  "Filter": "फ़िल्टर", "Apply": "लागू करें", "Reset": "रीसेट", "Sort By": "क्रम", "Status": "स्थिति", "Year": "वर्ष", "Shift": "शिफ़्ट", "Session": "सत्र",
  "Newest first": "नए पहले", "Oldest first": "पुराने पहले", "First": "पहला", "Second": "दूसरा",
  "Resume": "जारी रखें", "Start": "शुरू करें", "No tests found.": "कोई टेस्ट नहीं मिला।", "Loading ...": "लोड हो रहा है ...",
  "Could not load. Please refresh.": "लोड नहीं हो सका। पेज रीफ़्रेश करें।",
  "Retest": "दोबारा टेस्ट दें", "View": "देखें", "Delete": "हटाएँ", "Delete this attempt?": "यह प्रयास हटाएँ?",
  "All results": "सभी परिणाम", "Score": "अंक", "Marks": "अंक", "Accuracy": "सटीकता", "Time taken": "लगा समय",
  "Correct": "सही", "Incorrect": "गलत", "Not attempted": "अनुत्तरित", "No answer key": "उत्तर कुंजी नहीं",
  "Subjects": "विषय", "Time spent": "बिताया समय", "Question review": "प्रश्न समीक्षा", "Marked for review": "समीक्षा हेतु", "Bookmarked": "बुकमार्क किए",
  "Your answer": "आपका उत्तर", "Correct answer": "सही उत्तर", "Not available": "उपलब्ध नहीं", "Solution": "हल", "No questions here.": "यहाँ कोई प्रश्न नहीं।",
  "Take a test": "टेस्ट दें", "No results yet.": "अभी कोई परिणाम नहीं।",
  "physics": "भौतिकी", "chemistry": "रसायन", "mathematics": "गणित",
  "Tests given": "दिए गए टेस्ट", "Average score": "औसत अंक", "Best score": "सर्वश्रेष्ठ अंक", "Total time": "कुल समय",
  "Score trend": "अंकों का रुझान", "By date": "तारीख के अनुसार", "By subject": "विषय के अनुसार", "By paper": "प्रश्नपत्र के अनुसार",
  "latest": "नवीनतम", "best": "सर्वश्रेष्ठ", "attempts": "प्रयास",
  "Backup": "बैकअप", "Export": "एक्सपोर्ट", "Import": "इम्पोर्ट", "Import finished.": "इम्पोर्ट पूरा हुआ।", "Could not import this file.": "यह फ़ाइल इम्पोर्ट नहीं हो सकी।",
  "Your results and bookmarks are saved only in this browser.": "आपके परिणाम और बुकमार्क केवल इसी ब्राउज़र में सहेजे जाते हैं।",
  "Show answer": "उत्तर दिखाएँ", "Hide answer": "उत्तर छिपाएँ", "Show question": "प्रश्न दिखाएँ", "Note": "नोट", "Add note": "नोट जोड़ें", "Edit note": "नोट बदलें",
  "Save": "सहेजें", "Cancel": "रद्द करें", "Remove bookmark": "बुकमार्क हटाएँ", "Write why you saved this question": "लिखें कि यह प्रश्न क्यों सहेजा",
  "Bookmark (long press or right click to add a note)": "बुकमार्क (नोट के लिए देर तक दबाएँ या राइट क्लिक करें)",
  "No bookmarks yet.": "अभी कोई बुकमार्क नहीं।", "Report a problem": "समस्या बताएँ", "Saved on": "सहेजा गया",
  "Question": "प्रश्न", "SAVE & NEXT": "सहेजें और आगे", "SAVE & MARK FOR REVIEW": "सहेजें और समीक्षा हेतु चिह्नित करें", "CLEAR RESPONSE": "उत्तर हटाएँ",
  "MARK FOR REVIEW & NEXT": "समीक्षा हेतु चिह्नित करें और आगे", "BACK": "पीछे", "NEXT": "आगे", "SUBMIT": "जमा करें",
  "Not Visited": "नहीं देखे", "Not Answered": "अनुत्तरित", "Answered": "उत्तरित", "Marked for Review": "समीक्षा हेतु",
  "Answered & Marked for Review (will be considered for evaluation)": "उत्तरित और समीक्षा हेतु चिह्नित (मूल्यांकन में गिने जाएँगे)",
  "Confirm Submission": "जमा करने की पुष्टि", "Are you sure you want to submit your answers? This action cannot be undone.": "क्या आप उत्तर जमा करना चाहते हैं? इसे वापस नहीं किया जा सकता।",
  "Test will auto submit when the timer reaches 0:00:00": "समय समाप्त होने पर टेस्ट अपने आप जमा हो जाएगा", "No, Cancel": "नहीं", "Yes, Submit": "हाँ, जमा करें",
  "Found a wrong question or answer?": "कोई प्रश्न या उत्तर गलत है?", "Report it on GitHub": "GitHub पर बताएँ"
};

const t = (text) => (LANG === "hi" && HI[text]) || text;

// translates elements which have data-i18n attribute
function applyI18n(root = document) {
  root.querySelectorAll("[data-i18n]").forEach(e => { e.textContent = t(e.textContent.trim()); });
}
