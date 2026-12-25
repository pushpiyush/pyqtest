const practiceNode = document.getElementById("practice");
let list = [];      // { exam, q }
let index = 0;
let correct = 0;
let ticker;         // timer of the current question
let states = [];    // { response, checked, time } of each question

// practice.html#mistakes, practice.html#mistake:jm...:5 or the setup form
async function start() {
  const hash = decodeURIComponent(location.hash.slice(1));
  if (!hash.startsWith("mistake")) return setup();
  const only = hash.startsWith("mistake:") ? hash.slice(8) : null;
  const refs = Object.entries(getMistakes()).filter(([key]) => !only || key === only).map(e => e[1]);
  practiceNode.innerHTML = `<p><small>${t("Loading ...")}</small></p>`;
  const items = [];
  for (const m of refs) {
    const q = (await loadPaper(m.exam)).find(e => e.id === m.qid);
    if (q) items.push({ exam: m.exam, q });
  }
  begin(items);
}

async function setup() {
  let available;
  try {
    available = await getAvailable();
  } catch (err) {
    practiceNode.innerHTML = `<div class="card">${t("Could not load. Please refresh.")}</div>`;
    return;
  }
  const ids = Object.entries(available).flatMap(([exam, years]) => Object.entries(years).flatMap(([y, l]) => l.map(d => `${EXAMS[exam][2]}${y}${d}`)));
  practiceNode.innerHTML = `<div class="card form">
    <label class="row">${t("Paper")}<select id="paper">${ids.map(id => `<option value="${id}">${testName(id)}</option>`).join("")}</select></label>
    <label class="row">${t("Subject")}<select id="subject">${["all", "physics", "chemistry", "mathematics"].map(s => `<option value="${s}">${t(s === "all" ? "All" : s)}</option>`).join("")}</select></label>
    <button type="button" class="btn" id="go">${t("Start")}</button>
    <p id="message"></p>
  </div>`;
  document.getElementById("go").addEventListener("click", async () => {
    const exam = document.getElementById("paper").value;
    const subject = document.getElementById("subject").value;
    const message = document.getElementById("message");
    message.textContent = t("Loading ...");
    try {
      const items = (await loadPaper(exam)).filter(q => subject === "all" || q.subject === subject).map(q => ({ exam, q }));
      if (items.length) begin(items);
      else message.textContent = t("No questions match your choice.");
    } catch (err) {
      message.textContent = t("Could not load. Please refresh.");
    }
  });
}

function begin(items) {
  list = items;
  index = 0;
  states = items.map(() => ({ response: null, checked: false, time: 0 }));
  show();
}

function move(step) {
  index = Math.max(0, Math.min(list.length, index + step));
  show();
}

function show() {
  clearInterval(ticker);
  if (index >= list.length) {
    const total = states.reduce((sum, s) => sum + s.time, 0);
    practiceNode.innerHTML = `<div class="card flame-hero"><h3>${t("Practice finished")}</h3><b>${correct} / ${list.length}</b><span>${t("Correct")}</span>
      <p class="time-taken">${ICONS.clock}${formatTime(total)}</p>
      <p><button type="button" class="btn ghost" onclick="move(-1)">← ${t("Previous")}</button> <button type="button" class="btn" onclick="leave()">${t("Again")}</button></p></div>`;
    return;
  }
  const { exam, q } = list[index];
  const state = states[index];
  practiceNode.innerHTML = `<div class="card q-card practice">
      <div class="q-head"><span class="dot"></span>
        <div class="q-title">${index + 1} / ${list.length} · ${t(q.subject)}<small>${testName(exam)} · Q${q.id}</small></div>
        <span class="q-time">${ICONS.clock}<span id="q-time"></span></span>
        <button type="button" class="icon-btn mark"></button></div>
      <div class="q-content">${questionHTML(q, state.response, state.checked)}</div>
    </div>`;
  const node = practiceNode.firstElementChild;
  bindBookmark(node.querySelector(".mark"), exam, () => q);

  // buttons are between the question and the options
  const result = state.checked && questionStatus(q, state.response);
  node.querySelector(".q-text").insertAdjacentHTML("afterend", `<div class="practice-bar">
      <button type="button" class="btn ghost" id="prev" ${index ? "" : "disabled"}>← ${t("Previous")}</button>
      ${state.checked ? `<b>${result === "nokey" ? "" : t(result === "correct" ? "Correct" : "Incorrect")}</b>` : `<button type="button" class="btn" id="check">${t("Check")}</button>`}
      <button type="button" class="btn ghost" id="next">${t("Next")} →</button>
    </div>${q.type === "numerical" && !state.checked ? `<input class="answer-input" inputmode="decimal" placeholder="${t("Type your answer")}" value="${state.response ?? ""}">` : ""}`);

  if (!state.checked) {
    const options = [...node.querySelectorAll(".q-option")];
    options.forEach((option, i) => {
      option.classList.add("choose");
      option.classList.toggle("picked", state.response === i);
      option.tabIndex = 0;
      option.addEventListener("click", () => pick(i));
    });
    node.querySelector(".answer-input")?.addEventListener("input", (e) => {
      const value = e.target.value.trim();
      state.response = value !== "" && Number.isFinite(Number(value)) ? Number(value) : null;
    });
    node.querySelector(".answer-input")?.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
  }
  node.querySelector("#prev").addEventListener("click", () => move(-1));
  node.querySelector("#next").addEventListener("click", () => move(1));
  node.querySelector("#check")?.addEventListener("click", check);
  typesetMath([node]);

  const timeNode = node.querySelector("#q-time");
  const draw = () => { timeNode.textContent = formatTime(state.time).slice(3); };
  draw();
  if (!state.checked) ticker = setInterval(() => {
    if (document.hidden) return;
    state.time += 1;
    draw();
  }, 1000);
}

function pick(i) {
  const options = practiceNode.querySelectorAll(".q-option.choose");
  if (i < 0 || i >= options.length) return;
  states[index].response = i;
  options.forEach((o, n) => o.classList.toggle("picked", n === i));
}

function check() {
  const { exam, q } = list[index];
  const state = states[index];
  if (state.checked || state.response === null) return;
  state.checked = true;
  const status = questionStatus(q, state.response);
  if (status === "correct") correct += 1;
  recordResult(exam, q, status);
  logActivity({ q: 1, sec: Math.min(600, state.time), correct: status === "correct" ? 1 : 0 });
  show();
  celebrate();
}

function leave() {
  clearInterval(ticker);
  history.replaceState(null, "", "practice.html");
  setup();
}

document.addEventListener("keydown", (e) => {
  if (!practiceNode.querySelector(".practice") || typing(e) || document.querySelector("dialog[open]") || document.querySelector("#menu-modal.open") && window.matchMedia("(max-width: 899px)").matches) return;
  const state = states[index];
  const letter = e.key.toLowerCase();
  const number = "1234".indexOf(e.key) >= 0 ? "1234".indexOf(e.key) : letter.length === 1 ? "abcd".indexOf(letter) : -1;
  // "b" is both bookmark and option B, so bookmark uses it only for numerical or checked questions
  const hasOptions = !!practiceNode.querySelector(".q-option.choose");
  if (e.key === "ArrowRight") move(1);
  else if (e.key === "ArrowLeft") move(-1);
  else if (e.key === "Escape") leave();
  else if (e.key === "Enter" && !e.target.closest("button, a")) state.checked ? move(1) : check();
  else if (hasOptions && (e.key === "ArrowDown" || e.key === "ArrowUp")) pick(((state.response ?? (e.key === "ArrowDown" ? -1 : 0)) + (e.key === "ArrowDown" ? 1 : 3)) % 4);
  else if (hasOptions && number >= 0) pick(number);
  else if (letter === "b") practiceNode.querySelector(".mark").click();
  else return;
  e.preventDefault();
});

window.addEventListener("hashchange", start);
start();
