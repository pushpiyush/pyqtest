const practiceNode = document.getElementById("practice");
let list = [];      // { exam, q }
let index = 0;
let correct = 0;
let started = 0;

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
  correct = 0;
  show();
}

function show() {
  if (index >= list.length) {
    practiceNode.innerHTML = `<div class="card flame-hero"><h3>${t("Practice finished")}</h3><b>${correct} / ${list.length}</b><span>${t("Correct")}</span>
      <p><a class="btn" href="practice.html" onclick="location.hash = ''; setup(); return false;">${t("Again")}</a></p></div>`;
    return;
  }
  const { exam, q } = list[index];
  let response = null;
  started = Date.now();
  practiceNode.innerHTML = `<div class="card q-card">
      <div class="q-head"><span class="dot"></span>
        <div class="q-title">${index + 1} / ${list.length} · ${t(q.subject)}<small>${testName(exam)} · Q${q.id}</small></div>
        <button type="button" class="icon-btn mark"></button></div>
      <div class="q-content">${questionHTML(q)}
        ${q.type === "numerical" ? `<input class="answer-input" inputmode="decimal" placeholder="${t("Type your answer")}">` : ""}
      </div>
      <div class="card-actions"><button type="button" class="btn" id="check">${t("Check")}</button><button type="button" class="btn ghost" id="next">${t("Skip")}</button></div>
    </div>`;
  const node = practiceNode.firstElementChild;
  bindBookmark(node.querySelector(".mark"), exam, () => q);
  const options = [...node.querySelectorAll(".q-option")];
  options.forEach((option, i) => {
    option.classList.add("choose");
    option.tabIndex = 0;
    const pick = () => {
      if (!option.classList.contains("choose")) return;
      response = i;
      options.forEach(o => o.classList.toggle("picked", o === option));
    };
    option.addEventListener("click", pick);
    option.addEventListener("keydown", (e) => { if (e.key === "Enter") pick(); });
  });
  typesetMath([node]);

  node.querySelector("#next").addEventListener("click", () => { index += 1; show(); });
  node.querySelector("#check").addEventListener("click", (e) => {
    const input = node.querySelector(".answer-input");
    if (input) response = input.value.trim() !== "" && Number.isFinite(Number(input.value)) ? Number(input.value) : null;
    if (response === null) return;
    const status = questionStatus(q, response);
    if (status === "correct") correct += 1;
    recordResult(exam, q, status);
    logActivity({ q: 1, sec: Math.min(600, Math.round((Date.now() - started) / 1000)), correct: status === "correct" ? 1 : 0 });
    node.querySelector(".q-content").innerHTML = `${questionHTML(q, response, true)}${status === "nokey" ? "" : `<p><b>${t(status === "correct" ? "Correct" : "Incorrect")}</b></p>`}`;
    e.target.remove();
    node.querySelector("#next").textContent = t("Next");
    typesetMath([node]);
    celebrate();
  });
}

window.addEventListener("hashchange", start);
start();
