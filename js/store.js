// Shared data and functions used by all pages.
// Everything is saved in the browser (localStorage). No backend is needed.

const EXAMS = {
  jee_mains: ["icons/jee_mains.webp", "icons/jee_mains.webp", "jm"],
  jee_advanced: ["icons/jee_mains.webp", "icons/jee_mains.webp", "ja"],
  neet: ["icons/jee_mains.webp", "icons/jee_mains.webp", "neet"],
  cuet: ["icons/jee_mains.webp", "icons/jee_mains.webp", "cuet"],
  bitsat: ["icons/jee_mains.webp", "icons/jee_mains.webp", "bitsat"],
  viteee: ["icons/jee_mains.webp", "icons/jee_mains.webp", "viteee"],
  cat: ["icons/jee_mains.webp", "icons/jee_mains.webp", "cat"],
  gate: ["icons/jee_mains.webp", "icons/jee_mains.webp", "gate"],
  upsc: ["icons/jee_mains.webp", "icons/jee_mains.webp", "upsc"],
  clat: ["icons/jee_mains.webp", "icons/jee_mains.webp", "clat"],
  nda: ["icons/jee_mains.webp", "icons/jee_mains.webp", "nda"],
  gre: ["icons/jee_mains.webp", "icons/jee_mains.webp", "gre"],
};
const MONTH_NAMES = ["", "Jan", "Feb", "March", "April", "May", "June", "July", "Aug", "Sep", "Oct", "Nov", "Dec"];
const TEST_DURATION = 10800; //s
const MARKS = { correct: 4, incorrect: -1 }; // same for mcq and numerical

// "jm2026040802" => { id, exam, examName, year, month, day, shift, name }
function parseExamId(id) {
  const m = /^([a-z]+)(\d{4})(\d{2})(\d{2})(\d{2})$/.exec(id || "");
  if (!m) return null;
  const exam = Object.keys(EXAMS).find(e => EXAMS[e][2] === m[1]);
  if (!exam || !MONTH_NAMES[Number(m[3])]) return null;
  const examName = exam.replace("_", " ").toUpperCase();
  const month = MONTH_NAMES[Number(m[3])];
  return {
    id, exam, examName, year: m[2], month: m[3], day: m[4], shift: m[5],
    name: `${examName} ${Number(m[4])} ${month} ${m[2]} Shift ${Number(m[5])}`
  };
}

// paths are relative, so that the site also works under /test/ on GitHub Pages
async function getPaper(id) {
  const response = await fetch(`json/${id}.json`);
  if (!response.ok) throw new Error(`Error ${response.status}`);
  return response.json();
}

// list of papers whose json file exists. Add an entry in this file when you add a paper.
async function getAvailable() {
  const response = await fetch("json/available.json", { cache: "no-cache" });
  if (!response.ok) throw new Error(`Error ${response.status}`);
  return response.json();
}

function readStore(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch (err) {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.log("Could not save: " + err.message);
    return false;
  }
}

const getAttempts = () => readStore("attempts", []);
const getProgress = (id) => readStore(`progress:${id}`, null);
const clearProgress = (id) => localStorage.removeItem(`progress:${id}`);

function hasKey(q) {
  if (q.type === "mcq") return [0, 1, 2, 3].includes(q.answer);
  return String(q.answer).trim() !== "" && Number.isFinite(Number(q.answer));
}

// returns "correct", "incorrect", "unattempted" or "nokey"
function questionStatus(q, response) {
  if (!hasKey(q)) return "nokey";
  if (response === null || response === undefined) return "unattempted";
  return Number(response) === Number(q.answer) ? "correct" : "incorrect";
}

function emptyCount() {
  return { total: 0, correct: 0, incorrect: 0, unattempted: 0, nokey: 0, marks: 0, max: 0, time: 0 };
}

// responses = { questionId: [response, timeSpent] }
function evaluate(questions, responses) {
  const total = emptyCount();
  const subjects = {};
  const time = { correct: 0, incorrect: 0, unattempted: 0, nokey: 0 };
  questions.forEach(q => {
    const [response, spent] = responses[q.id] || [null, 0];
    const status = questionStatus(q, response);
    subjects[q.subject] ??= emptyCount();
    [total, subjects[q.subject]].forEach(c => {
      c.total += 1;
      c[status] += 1;
      c.time += spent;
      if (status !== "nokey") c.max += MARKS.correct;
      c.marks += MARKS[status] || 0;
    });
    time[status] += spent;
  });
  return { ...total, subjects, statusTime: time };
}

function formatTime(s) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
}

// bookmarks: { "jm2026040802:12": { exam, qid, subject, note, at } }
const getBookmarks = () => {
  const b = readStore("bookmarks", {});
  return b && typeof b === "object" && !Array.isArray(b) ? b : {};
};
const getBookmark = (exam, qid) => getBookmarks()[`${exam}:${qid}`];

function setBookmark(exam, qid, value) {
  const all = getBookmarks();
  if (value) all[`${exam}:${qid}`] = value;
  else delete all[`${exam}:${qid}`];
  return writeStore("bookmarks", all);
}

// older version kept bookmarks inside each attempt. Move them once.
(function migrateBookmarks() {
  if (readStore("bookmarksMoved", false)) return;
  const all = getBookmarks();
  const add = (exam, ids, at) => (ids || []).forEach(qid => { all[`${exam}:${qid}`] ??= { exam, qid, subject: "", note: "", at }; });
  getAttempts().forEach(a => add(a.exam, a.bookmarks, a.uid));
  Object.keys(localStorage).filter(k => k.startsWith("progress:")).forEach(k => add(k.slice(9), readStore(k, {}).bookmarks, Date.now()));
  if (writeStore("bookmarks", all)) writeStore("bookmarksMoved", true);
})();
