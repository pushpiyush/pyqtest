// Icons, bookmark button, animations and question view shared by the pages.
const svg = (d) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICONS = {
  menu: svg('<path d="M4 7h16M4 12h11M4 17h16"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  home: svg('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'),
  results: svg('<path d="M7 4h10v4a5 5 0 01-10 0zM7 6H4a3 3 0 003 4m10-4h3a3 3 0 01-3 4M12 13v4M8 20h8M10 17h4"/>'),
  progress: svg('<path d="M4 19h16M5 15l5-5 4 3 5-7"/>'),
  bookmark: svg('<path d="M6 4h12v16l-6-4-6 4z"/>'),
  report: svg('<path d="M5 21V4h11l-2 4 2 4H5"/>'),
  theme: svg('<circle cx="12" cy="12" r="8"/><path d="M12 4v16a8 8 0 000-16z" fill="currentColor"/>'),
  language: svg('<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3 3 3 13 0 16-3-3-3-13 0-16"/>'),
  coffee: svg('<path d="M5 9h11v5a5 5 0 01-5 5h-1a5 5 0 01-5-5zM16 10h2a2.5 2.5 0 010 5h-2M8 3v3M12 3v3"/>'),
  faq: svg('<circle cx="12" cy="12" r="8"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.200-1.5 2.500M12 17v.1"/>'),
  terms: svg('<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3"/>'),
  about: svg('<circle cx="12" cy="12" r="8"/><path d="M12 11v6M12 7.5v.1"/>'),
  chevron: svg('<path d="M9 5l7 7-7 7"/>'),
  filter: svg('<path d="M4 6h16M7 12h10M10 18h4"/>')
};

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dateText = (uid) => new Date(uid).toLocaleString(LANG === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const testName = (id) => parseExamId(id)?.name || "Test";
const percent = (c) => c.max ? Math.round(c.marks / c.max * 100) : 0;
const accuracy = (c) => (c.correct + c.incorrect) ? Math.round(c.correct / (c.correct + c.incorrect) * 100) : 0;

const paperCache = {};
const loadPaper = (id) => paperCache[id] ??= getPaper(id).catch(err => { delete paperCache[id]; throw err; });

function typesetMath(nodes) {
  window.MathJax?.typesetPromise?.(nodes).catch(err => console.log(err));
}

// elements with class "reveal" appear when scrolled into view
const revealObserver = new IntersectionObserver((entries) => {
  entries.filter(e => e.isIntersecting).forEach((e, i) => {
    e.target.style.transitionDelay = `${Math.min(i, 8) * 60}ms`;
    e.target.classList.add("in");
    e.target.querySelectorAll("[data-count]").forEach(countUp);
    revealObserver.unobserve(e.target);
  });
});
const reveal = (root = document) => root.querySelectorAll(".reveal:not(.in)").forEach(e => revealObserver.observe(e));

function countUp(node) {
  const end = Number(node.dataset.count);
  const start = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - start) / 900);
    node.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- bookmark ----------
let noteDialog;

function openNote(exam, q, done) {
  if (!noteDialog) {
    noteDialog = document.createElement("dialog");
    noteDialog.className = "sheet";
    document.body.append(noteDialog);
  }
  if (noteDialog.open) return;
  const saved = getBookmark(exam, q.id);
  noteDialog.innerHTML = `<h3>${t("Note")} · Q${q.id}</h3>
    <textarea rows="4" maxlength="500" placeholder="${t("Write why you saved this question")}">${esc(saved?.note)}</textarea>
    <div class="actions">
      ${saved ? `<button type="button" class="btn ghost" data-act="remove">${t("Remove bookmark")}</button>` : ""}
      <button type="button" class="btn ghost" data-act="cancel">${t("Cancel")}</button>
      <button type="button" class="btn" data-act="save">${t("Save")}</button>
    </div>`;
  noteDialog.onclick = (e) => {
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (!act) return;
    if (act === "save") {
      const note = noteDialog.querySelector("textarea").value.trim();
      setBookmark(exam, q.id, { exam, qid: q.id, subject: q.subject, note, at: saved?.at || Date.now() });
    }
    if (act === "remove") setBookmark(exam, q.id, null);
    noteDialog.close();
    done();
  };
  noteDialog.showModal();
}

// click: add or remove. long press or right click: add a note.
function bindBookmark(button, exam, getQuestion, done = () => {}) {
  let timer, long = false;
  const paint = () => button.classList.toggle("saved", !!getBookmark(exam, getQuestion().id));
  const changed = () => { paint(); done(); };
  const note = () => { long = true; openNote(exam, getQuestion(), changed); };
  button.innerHTML = ICONS.bookmark;
  button.title = t("Bookmark (long press or right click to add a note)");
  button.addEventListener("pointerdown", (e) => {
    long = false;
    if (e.button === 0) timer = setTimeout(note, 500);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach(n => button.addEventListener(n, () => clearTimeout(timer)));
  button.addEventListener("contextmenu", (e) => { e.preventDefault(); clearTimeout(timer); note(); });
  button.addEventListener("click", (e) => {
    e.preventDefault();
    if (long) return;
    const q = getQuestion();
    const saved = getBookmark(exam, q.id);
    if (saved?.note) return openNote(exam, q, changed); // don't lose a note by a single click
    setBookmark(exam, q.id, saved ? null : { exam, qid: q.id, subject: q.subject, note: "", at: Date.now() });
    changed();
  });
  paint();
  return paint;
}

// ---------- question view ----------
// reveal = true shows the correct answer. response = user's answer (or null)
function questionHTML(q, response = null, showAnswer = false) {
  let answers = "";
  if (q.type === "mcq") {
    answers = q.options.map((o, i) => {
      const right = showAnswer && i === q.answer ? " right" : "";
      const wrong = showAnswer && i === response && hasKey(q) && i !== q.answer ? " wrong" : "";
      const yours = i === response ? `<small class="tag">${t("Your answer")}</small>` : "";
      return `<div class="q-option${right}${wrong}"><b>${"ABCD"[i]}</b><div>${o}</div>${yours}</div>`;
    }).join("");
  } else if (response !== null) {
    answers = `<p>${t("Your answer")}: <b>${esc(response)}</b></p>`;
  }
  let key = "";
  if (showAnswer) {
    const value = !hasKey(q) ? t("Not available") : q.type === "mcq" ? "ABCD"[q.answer] : esc(q.answer);
    const solution = q.solution && /<(p|img|mjx-container)/.test(q.solution) ? `<h4>${t("Solution")}</h4>${q.solution}` : "";
    key = `<div class="answer-box"><p>${t("Correct answer")}: <b>${value}</b></p>${solution}</div>`;
  }
  return `<div class="q-body">${q.question}${answers}${key}</div>`;
}
