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
  const c = /^custom-(\d+)$/.exec(id || "");
  if (c) {
    const day = new Date(Number(c[1])).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    return { id, exam: "custom", custom: true, name: `Custom test · ${day}` };
  }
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
  if (id.startsWith("custom-")) return getCustomPaper(id);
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

// ---------- custom test ----------
// saved as { "custom-123": { refs: [["jm2026040802", 5]], minutes: 30 } }
const getCustoms = () => readStore("customs", {});

async function getCustomPaper(id) {
  const def = getCustoms()[id];
  if (!def) throw new Error("This custom test was not found");
  const papers = {};
  for (const [exam] of def.refs) papers[exam] ??= await getPaper(exam);
  return def.refs.map(([exam, qid], i) => ({ ...papers[exam].find(q => q.id === qid), id: i + 1, src: { exam, qid } }));
}

const testSeconds = (id) => id.startsWith("custom-") ? (getCustoms()[id]?.minutes || 0) * 60 : TEST_DURATION; // 0 = no timer

// where the question really comes from
const origin = (exam, q) => q.src || { exam, qid: q.id };

// ---------- mistake book ----------
const getSettings = () => ({ mistakeRule: 1, ...readStore("settings", {}) }); // 1 or 2 correct retries, 0 = only by hand
const getMistakes = () => readStore("mistakes", {});

function recordResult(exam, q, status) {
  if (status !== "correct" && status !== "incorrect") return;
  const src = origin(exam, q);
  const key = `${src.exam}:${src.qid}`;
  const all = getMistakes();
  if (status === "incorrect") {
    all[key] = { exam: src.exam, qid: src.qid, subject: q.subject, wrong: (all[key]?.wrong || 0) + 1, right: 0, at: Date.now() };
  } else if (all[key]) {
    all[key].right += 1;
    const rule = getSettings().mistakeRule;
    if (rule && all[key].right >= rule) delete all[key];
  }
  writeStore("mistakes", all);
}

function removeMistake(key) {
  const all = getMistakes();
  delete all[key];
  writeStore("mistakes", all);
}

// ---------- daily goal and streak ----------
const GOAL_TYPES = { questions: "Questions", minutes: "Minutes", tests: "Tests" };
const MILESTONES = [3, 7, 14, 30, 50, 100, 200, 365];
const getGoal = () => ({ type: "questions", target: 20, ...readStore("goal", {}) });
const getActivity = () => readStore("activity", {});
const dayKey = (d = new Date()) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
};
const goalValue = (day, goal = getGoal()) => !day ? 0 : goal.type === "minutes" ? Math.floor(day.sec / 60) : goal.type === "tests" ? day.tests : day.q;

// adds today's work. When the goal is reached, the day counts for the streak.
function logActivity({ q = 0, sec = 0, tests = 0, correct = 0 }, at = Date.now()) {
  const all = getActivity();
  const key = dayKey(at);
  const day = all[key] ??= { q: 0, sec: 0, tests: 0, xp: 0, met: false };
  day.q += q;
  day.sec += sec;
  day.tests += tests;
  day.xp += q * 2 + correct * 8;
  if (!day.met && goalValue(day) >= getGoal().target) {
    day.met = true;
    if (key === dayKey()) sessionStorage.setItem("celebrate", "1");
  }
  writeStore("activity", all);
}

function setGoal(goal) {
  writeStore("goal", goal);
  logActivity({});
}

// Works like Duolingo's streak: +1 for every day with the goal reached. A streak freeze (earned every
// 7 days, at most 2) is used by itself on a missed day, otherwise the streak goes back to 0.
function streakInfo() {
  const all = getActivity();
  let streak = 0, best = 0, freezes = 0;
  const frozen = new Set();
  const first = Object.keys(all).sort()[0];
  const today = dayKey();
  if (first) {
    for (const d = new Date(`${first}T12:00:00`); dayKey(d) <= today; d.setDate(d.getDate() + 1)) {
      const key = dayKey(d);
      if (all[key]?.met) {
        streak += 1;
        best = Math.max(best, streak);
        if (streak % 7 === 0) freezes = Math.min(2, freezes + 1);
      } else if (key !== today) {
        if (streak && freezes) {
          freezes -= 1;
          frozen.add(key);
        } else streak = 0;
      }
    }
  }
  const xp = Object.values(all).reduce((sum, d) => sum + d.xp, 0);
  return { streak, best, freezes, frozen, xp, today: all[today] };
}

// adds a submitted test in the mistake book and the streak
function logAttempt(attempt, questions) {
  let q = 0;
  questions.forEach(question => {
    const response = attempt.responses[question.id]?.[0] ?? null;
    if (response !== null) q += 1;
    recordResult(attempt.exam, question, questionStatus(question, response));
  });
  logActivity({ q, sec: attempt.duration, tests: q ? 1 : 0, correct: attempt.correct }, attempt.uid);
}

// attempts given before these features are added once
async function addOldAttempts() {
  for (const a of getAttempts().filter(e => !e.logged)) {
    try {
      const questions = await getPaper(a.exam);
      const all = getAttempts();
      const saved = all.find(e => e.uid === a.uid);
      if (!saved || saved.logged) continue;
      saved.logged = true;
      writeStore("attempts", all);
      logAttempt(saved, questions);
    } catch (err) {
      console.log(err.message);
    }
  }
}
