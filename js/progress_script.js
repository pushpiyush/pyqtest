const progressNode = document.getElementById("progress");
const importFileNode = document.getElementById("import-file");
let subjectFilter = "all";

const average = (list, fn) => list.length ? Math.round(list.reduce((sum, a) => sum + fn(a), 0) / list.length) : 0;
const sumSubject = (list, subject) => list.reduce((c, a) => {
  const s = subject === "all" ? a : a.subjects[subject];
  ["correct", "incorrect", "marks", "max", "time"].forEach(k => { c[k] += s?.[k] || 0; });
  return c;
}, { correct: 0, incorrect: 0, marks: 0, max: 0, time: 0 });

function groupBy(list, fn) {
  const groups = {};
  list.forEach(a => (groups[fn(a)] ??= []).push(a));
  return Object.entries(groups);
}

const meter = (label, value, text) => `<div class="meter-row">
    <div><span>${label}</span><span>${value}%</span></div>
    <div class="meter"><i style="width: ${Math.max(0, value)}%; background: var(--brand)"></i></div>
    <small>${text}</small>
  </div>`;

function trend(list) {
  const last = list.slice(-20);
  const x = (i) => last.length === 1 ? 320 : 62 + i * 523 / (last.length - 1);
  const y = (v) => 170 - Math.max(-25, Math.min(100, v)) * 1.5;
  const grid = [0, 25, 50, 75, 100].map(v => `<line x1="52" x2="595" y1="${y(v)}" y2="${y(v)}" stroke="var(--border)" stroke-dasharray="3 5"/><text x="4" y="${y(v) + 4}">${v}%</text>`).join("");
  const values = last.map(a => percent(sumSubject([a], subjectFilter)));
  return `<svg id="trend" viewBox="0 0 600 215">${grid}
    <polyline class="line" pathLength="1" points="${values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}"/>
    ${values.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="5"><title>${testName(last[i].exam)} · ${dateText(last[i].uid)}: ${v}%</title></circle>`).join("")}
  </svg>`;
}

function setSubject(subject) {
  subjectFilter = subject;
  render();
}

function render() {
  const attempts = getAttempts();
  if (!attempts.length) {
    progressNode.innerHTML = `<div class="card"><p>${t("No results yet.")}</p><a class="btn" href="index.html">${t("Take a test")}</a></div>`;
    return;
  }
  const subjects = [...new Set(attempts.flatMap(a => Object.keys(a.subjects)))];
  const scores = attempts.map(a => percent(sumSubject([a], subjectFilter)));
  const all = sumSubject(attempts, subjectFilter);
  const stat = (value, label, suffix = "") => `<div class="stat"><b><i data-count="${value}" style="font-style: normal">0</i>${suffix}</b><span>${t(label)}</span></div>`;
  const days = groupBy(attempts, a => new Date(a.uid).toLocaleDateString(LANG === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" })).reverse();

  progressNode.innerHTML = `
    <div class="filters">${["all", ...subjects].map(s => `<button type="button" class="chip ${s === subjectFilter ? "active" : ""}" data-subject="${esc(s)}">${t(s === "all" ? "All" : s)}</button>`).join("")}</div>
    <div class="stats reveal">
      ${stat(attempts.length, "Tests given")}
      ${stat(average(scores, v => v), "Average score", "%")}
      ${stat(Math.max(...scores), "Best score", "%")}
      ${stat(accuracy(all), "Accuracy", "%")}
    </div>
    <p><small>${t("Total time")}: ${formatTime(all.time)}</small></p>
    <h3 class="section-title">${t("Score trend")}</h3>
    <div class="card reveal">${trend(attempts)}</div>
    <h3 class="section-title">${t("By subject")}</h3>
    <div class="card stack reveal">${subjects.map(s => {
      const c = sumSubject(attempts, s);
      return meter(t(s), accuracy(c), `${t("Accuracy")} · ${c.correct} ${t("Correct")} · ${c.incorrect} ${t("Incorrect")} · ${formatTime(c.time)}`);
    }).join("")}</div>
    <h3 class="section-title">${t("By date")}</h3>
    <div class="card stack reveal">${days.map(([day, list]) =>
      meter(day, average(list, a => percent(sumSubject([a], subjectFilter))), `${list.length} ${t("Tests")} · ${t("Accuracy")} ${accuracy(sumSubject(list, subjectFilter))}%`)).join("")}</div>
    <h3 class="section-title">${t("By paper")}</h3>
    <div class="card stack reveal">${groupBy(attempts, a => a.exam).map(([exam, list]) => {
      const values = list.map(a => percent(sumSubject([a], subjectFilter)));
      return meter(testName(exam), values.at(-1), `${t("latest")} ${values.at(-1)}% · ${t("best")} ${Math.max(...values)}% · ${list.length} ${t("attempts")}`);
    }).join("")}</div>`;
  progressNode.querySelectorAll("[data-subject]").forEach(e => e.addEventListener("click", () => setSubject(e.dataset.subject)));
  reveal(progressNode);
}

// ---------- backup ----------
// an imported file is not trusted: only known values are kept, the rest is calculated again
async function cleanAttempt(a) {
  if (!parseExamId(a?.exam) || !Number.isInteger(a.uid)) return null;
  const questions = await loadPaper(a.exam);
  const responses = {};
  questions.forEach(q => {
    const [response, time] = a.responses?.[q.id] || [null, 0];
    const valid = response !== null && response !== "" && Number.isFinite(Number(response));
    responses[q.id] = [valid ? Number(response) : null, Math.max(0, Math.round(Number(time)) || 0)];
  });
  return {
    uid: a.uid, exam: a.exam, duration: Math.max(0, Math.min(86400, Math.round(Number(a.duration)) || 0)),
    responses, logged: a.logged === true, review: Array.isArray(a.review) ? a.review.filter(Number.isInteger) : [], ...evaluate(questions, responses)
  };
}

function importBookmarks(data) {
  Object.values(data || {}).forEach(b => {
    if (!parseExamId(b?.exam) || !Number.isInteger(b.qid) || getBookmark(b.exam, b.qid)) return;
    const subject = ["physics", "chemistry", "mathematics"].includes(b.subject) ? b.subject : "";
    setBookmark(b.exam, b.qid, { exam: b.exam, qid: b.qid, subject, note: String(b.note || "").slice(0, 500), at: Number(b.at) || Date.now() });
  });
}

// custom tests, mistakes and streak. Only numbers and known values are taken.
function importExtras(data) {
  const num = (v) => Math.max(0, Math.round(Number(v)) || 0);
  const customs = getCustoms();
  Object.entries(data.customs || {}).forEach(([id, c]) => {
    const refs = (c?.refs || []).filter(r => Array.isArray(r) && /^[a-z]+\d{10}$/.test(r[0]) && Number.isInteger(r[1]));
    if (/^custom-\d+$/.test(id) && refs.length) customs[id] ??= { refs, minutes: num(c.minutes) };
  });
  writeStore("customs", customs);

  const mistakes = getMistakes();
  Object.values(data.mistakes || {}).forEach(m => {
    if (!parseExamId(m?.exam) || !Number.isInteger(m.qid)) return;
    const subject = ["physics", "chemistry", "mathematics"].includes(m.subject) ? m.subject : "";
    mistakes[`${m.exam}:${m.qid}`] ??= { exam: m.exam, qid: m.qid, subject, wrong: num(m.wrong) || 1, right: num(m.right), at: num(m.at) };
  });
  writeStore("mistakes", mistakes);

  const activity = getActivity();
  Object.entries(data.activity || {}).forEach(([day, d]) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(day)) activity[day] ??= { q: num(d.q), sec: num(d.sec), tests: num(d.tests), xp: num(d.xp), met: d.met === true };
  });
  writeStore("activity", activity);
  if (GOAL_TYPES[data.goal?.type] && num(data.goal.target)) writeStore("goal", { type: data.goal.type, target: num(data.goal.target) });
  if ([0, 1, 2].includes(data.settings?.mistakeRule)) writeStore("settings", { mistakeRule: data.settings.mistakeRule });
}

document.getElementById("export").addEventListener("click", () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify({ attempts: getAttempts(), bookmarks: getBookmarks(), customs: getCustoms(), mistakes: getMistakes(), activity: getActivity(), goal: getGoal(), settings: getSettings() })], { type: "application/json" }));
  link.download = "pyqtest-backup.json";
  link.click();
  URL.revokeObjectURL(link.href);
});

document.getElementById("import").addEventListener("click", () => importFileNode.click());

importFileNode.addEventListener("change", async () => {
  try {
    const data = JSON.parse(await importFileNode.files[0].text());
    importExtras(data);
    const attempts = getAttempts();
    for (const item of Array.isArray(data) ? data : data.attempts) {
      const a = await cleanAttempt(item);
      if (a && !attempts.some(e => e.uid === a.uid)) attempts.push(a);
    }
    attempts.sort((a, b) => a.uid - b.uid);
    if (!writeStore("attempts", attempts)) throw new Error("storage is full");
    importBookmarks(data.bookmarks);
    window.alert(t("Import finished."));
    render();
  } catch (err) {
    console.log(err.message);
    window.alert(t("Could not import this file."));
  }
  importFileNode.value = "";
});

render();
