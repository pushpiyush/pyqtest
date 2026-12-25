// Icons, bookmark button, animations and question view shared by the pages.
const svg = (d) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICONS = {
  search: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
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
  filter: svg('<path d="M4 6h16M7 12h10M10 18h4"/>'),
  practice: svg('<path d="M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3"/>'),
  mistakes: svg('<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM9 9l6 6M15 9l-6 6"/>'),
  custom: svg('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'),
  flame: svg('<path d="M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-3 2-4 3-7 1.5 1 2 2 2 3 1-2 1-4 1-7z"/>'),
  offline: svg('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M10.3 3h3.4l.5 2.4 1.7 1 2.3-.8 1.700 3-1.800 1.600v2l1.800 1.600-1.700 3-2.300-.8-1.700 1-.5 2.400h-3.400l-.5-2.400-1.700-1-2.300.8-1.700-3 1.800-1.600v-2L4.100 8.600l1.700-3 2.300.8 1.700-1z"/>'),
  pencil: svg('<path d="M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3"/>'),
  trash: svg('<path d="M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'),
  clock: svg('<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>'),
  check: svg('<path d="M5 12l5 5 9-10"/>'),
  cross: svg('<path d="M7 7l10 10M17 7L7 17"/>'),
  minus: svg('<path d="M6 12h12"/>'),
  target: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>'),
  snow: svg('<path d="M12 3v18M4.200 7.500l15.600 9M4.200 16.500l15.600-9"/>'),
  star: svg('<path d="M12 4l2.400 5 5.400.7-4 3.700 1 5.400-4.800-2.600-4.800 2.600 1-5.400-4-3.700 5.400-.7z"/>')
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

function openNote(testId, question, done) {
  const { exam, qid } = origin(testId, question);
  const q = { id: qid, subject: question.subject };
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
  const isSaved = () => {
    const src = origin(exam, getQuestion());
    return getBookmark(src.exam, src.qid);
  };
  const paint = () => button.classList.toggle("saved", !!isSaved());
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
    const src = origin(exam, q);
    const saved = isSaved();
    if (saved?.note) return openNote(exam, q, changed); // don't lose a note by a single click
    setBookmark(src.exam, src.qid, saved ? null : { ...src, subject: q.subject, note: "", at: Date.now() });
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
  return `<div class="q-body"><div class="q-text">${q.question}</div>${answers}${key}</div>`;
}

// shown once when the daily goal is reached
function celebrate() {
  if (!sessionStorage.getItem("celebrate") || document.body.dataset.page === "test") return;
  sessionStorage.removeItem("celebrate");
  const box = document.createElement("div");
  box.className = "celebrate";
  box.innerHTML = `${Array.from({ length: 36 }, (_, i) => `<i style="left: ${Math.random() * 100}%; animation-delay: ${Math.random() * 0.6}s; background: hsl(${i * 47}, 85%, 60%)"></i>`).join("")}
    <div>${ICONS.flame}<b>${streakInfo().streak}</b><span>${t("Daily goal reached!")}</span></div>`;
  document.body.append(box);
  box.addEventListener("click", () => box.remove());
  setTimeout(() => box.remove(), 3500);
}
window.addEventListener("load", celebrate);

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(err => console.log(err.message));

// numbers in one panel, with an icon for each
const statPanel = (items) => `<div class="panel-stats reveal">${items.map(([icon, value, label, color, suffix = ""]) => `<div style="--c: ${color}">
    <span class="stat-icon">${ICONS[icon]}</span>
    <b><i data-count="${value}">0</i>${suffix}</b><small>${t(label)}</small></div>`).join("")}</div>`;

// ---------- keyboard ----------
const typing = (e) => e.target.closest?.("input, textarea, select") || e.ctrlKey || e.metaKey || e.altKey;
const SHORTCUTS = [["← →", "Previous / next question"], ["↑ ↓", "Move between options or cards"], ["1-4 / A-D", "Choose an option"], ["Enter", "Open, check or save"], ["M", "Mark for review"], ["C", "Clear response"], ["B", "Bookmark"], ["S", "Submit test"], ["Esc", "Close or go back"], ["?", "Show shortcuts"]];

function showShortcuts() {
  if (document.querySelector("dialog[open]")) return;
  const dialog = document.createElement("dialog");
  dialog.className = "sheet";
  dialog.innerHTML = `<h3>${t("Keyboard shortcuts")}</h3>
    ${SHORTCUTS.map(([key, text]) => `<p class="shortcut"><kbd>${key}</kbd><span>${t(text)}</span></p>`).join("")}
    <div class="actions"><button type="button" class="btn">${t("Close")}</button></div>`;
  document.body.append(dialog);
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => dialog.remove());
  dialog.showModal();
}

// arrows move between the cards and menu rows
document.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || typing(e) || document.querySelector("dialog[open]")) return;
  if (e.key === "?") return showShortcuts();
  if (document.body.dataset.page === "test") return;
  const menu = window.matchMedia("(min-width: 900px)").matches ? document.activeElement?.closest("#menu-modal.open") : document.querySelector("#menu-modal.open");
  if (e.key === "Escape" && !menu) {
    const page = location.pathname.split("/").pop() || "index.html";
    if (page === "index.html") { if (location.hash) location.hash = ""; }
    else if (page === "result.html" && location.hash) location.hash = "";
    else if (!(page === "practice.html" && document.querySelector(".practice"))) location.href = "index.html";
    return;
  }
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (!step || document.querySelector(".practice")) return;
  const scope = menu ? (menu.querySelector(".panel.sub.open") || menu.querySelector("#panel-main")) : document.querySelector("main");
  const items = [...scope.querySelectorAll(menu ? ".option, .theme-card, .btn" : ".exam-card, .test-card, .row-link")].filter(n => n.offsetParent);
  if (!items.length) return;
  e.preventDefault();
  const at = items.indexOf(document.activeElement);
  items[at < 0 ? 0 : (at + step + items.length) % items.length].focus();
});
