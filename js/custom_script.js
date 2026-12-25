const customNode = document.getElementById("custom");

const pill = (name, value, label) => `<label><input type="checkbox" name="${name}" value="${value}" checked><span class="chip">${label}</span></label>`;
const checked = (name) => [...customNode.querySelectorAll(`input[name=${name}]:checked`)].map(e => e.value);

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

async function createTest() {
  const message = document.getElementById("message");
  const subjects = checked("subject");
  const papers = checked("paper");
  const count = Math.floor(Number(document.getElementById("count").value));
  const minutes = Math.max(0, Math.floor(Number(document.getElementById("minutes").value) || 0));
  if (!subjects.length || !papers.length || !(count > 0)) {
    message.textContent = t("Choose at least one subject and paper.");
    return;
  }
  const button = document.getElementById("create");
  button.disabled = true;
  try {
    const pool = [];
    const seen = new Set(); // some papers have the same question twice
    for (const [i, exam] of papers.entries()) {
      message.textContent = `${t("Loading ...")} ${i + 1} / ${papers.length}`;
      (await loadPaper(exam)).forEach(q => {
        const same = q.question + JSON.stringify(q.options);
        if (!subjects.includes(q.subject) || !hasKey(q) || seen.has(same)) return;
        seen.add(same);
        pool.push({ exam, q });
      });
    }
    if (!pool.length) {
      message.textContent = t("No questions match your choice.");
    } else {
      const picked = shuffle(pool).slice(0, count)
        .sort((a, b) => a.q.subject.localeCompare(b.q.subject) || a.q.type.localeCompare(b.q.type));
      const id = `custom-${Date.now()}`;
      if (!writeStore("customs", { ...getCustoms(), [id]: { refs: picked.map(p => [p.exam, p.q.id]), minutes } })) throw new Error("storage is full");
      window.location.href = `test_preview.html#${id}`;
      return;
    }
  } catch (err) {
    console.log(err.message);
    message.textContent = t("Could not load. Please refresh.");
  }
  button.disabled = false;
}

async function loadForm() {
  let available;
  try {
    available = await getAvailable();
  } catch (err) {
    customNode.innerHTML = `<div class="card">${t("Could not load. Please refresh.")}</div>`;
    return;
  }
  const ids = Object.entries(available).flatMap(([exam, years]) => Object.entries(years).flatMap(([y, l]) => l.map(d => `${EXAMS[exam][2]}${y}${d}`)));
  customNode.innerHTML = `<div class="card form">
    <b>${t("Subjects")}</b><div class="pills">${["physics", "chemistry", "mathematics"].map(s => pill("subject", s, t(s))).join("")}</div>
    <b>${t("Papers")}</b><div class="pills">${ids.map(id => pill("paper", id, testName(id))).join("")}</div>
    <label class="row">${t("Number of questions")}<input type="number" id="count" min="1" max="300" value="30"></label>
    <label class="row">${t("Time in minutes (0 = no timer)")}<input type="number" id="minutes" min="0" max="600" value="60"></label>
    <button type="button" class="btn" id="create">${t("Create test")}</button>
    <p id="message"></p>
  </div>`;
  document.getElementById("create").addEventListener("click", createTest);
}

loadForm();
