const listNode = document.getElementById("bookmark-list");
const filtersNode = document.getElementById("bookmark-filters");
let subjectFilter = "all";

function bookmarkCard(b) {
  const info = parseExamId(b.exam);
  const node = document.createElement("div");
  node.className = "card q-card reveal";
  node.innerHTML = `<div class="q-head">
      <span class="dot"></span>
      <div class="q-title">Q${Number(b.qid)} · ${t(b.subject || "Question")}
        <small>${info.name}</small>
        <small>${t("Saved on")} ${dateText(b.at)}</small></div>
      <button type="button" class="icon-btn mark"></button>
    </div>
    ${b.note ? `<div class="note">${esc(b.note)}</div>` : ""}
    <div class="card-actions">
      <button type="button" class="btn ghost show">${t("Show question")}</button>
      <button type="button" class="btn ghost edit">${t(b.note ? "Edit note" : "Add note")}</button>
    </div>`;

  const q = { id: b.qid, subject: b.subject };
  bindBookmark(node.querySelector(".mark"), b.exam, () => q, render);
  node.querySelector(".edit").addEventListener("click", () => openNote(b.exam, q, render));

  // answer stays hidden until "Show answer" is clicked
  const showButton = node.querySelector(".show");
  showButton.addEventListener("click", async () => {
    showButton.disabled = true;
    try {
      const question = (await loadPaper(b.exam)).find(e => e.id === b.qid);
      const content = document.createElement("div");
      content.className = "q-content";
      let shown = false;
      const draw = () => {
        content.innerHTML = `${questionHTML(question, null, shown)}<button type="button" class="btn answer">${t(shown ? "Hide answer" : "Show answer")}</button>`;
        content.querySelector(".answer").addEventListener("click", () => { shown = !shown; draw(); });
        typesetMath([content]);
      };
      draw();
      node.append(content);
      showButton.remove();
    } catch (err) {
      console.log(err.message);
      showButton.disabled = false;
      showButton.textContent = t("Could not load. Please refresh.");
    }
  });
  return node;
}

// bookmarks of the older version don't have a subject. Take it from the paper.
async function fillSubjects() {
  const missing = Object.values(getBookmarks()).filter(b => !b.subject);
  for (const b of missing) {
    try {
      const q = (await loadPaper(b.exam)).find(e => e.id === b.qid);
      if (q) setBookmark(b.exam, b.qid, { ...b, subject: q.subject });
    } catch (err) {
      console.log(err.message);
    }
  }
  if (missing.length) render();
}

function render() {
  const all = Object.values(getBookmarks()).filter(b => parseExamId(b.exam)).sort((a, b) => b.at - a.at);
  const subjects = [...new Set(all.map(b => b.subject).filter(Boolean))];
  if (subjectFilter !== "all" && !subjects.includes(subjectFilter)) subjectFilter = "all";
  filtersNode.innerHTML = all.length ? ["all", ...subjects].map(s => `<button type="button" class="chip ${s === subjectFilter ? "active" : ""}" data-subject="${esc(s)}">${t(s === "all" ? "All" : s)}</button>`).join("") : "";
  filtersNode.querySelectorAll("button").forEach(e => e.addEventListener("click", () => { subjectFilter = e.dataset.subject; render(); }));

  const list = all.filter(b => subjectFilter === "all" || b.subject === subjectFilter);
  listNode.replaceChildren(...list.map(bookmarkCard));
  if (!list.length) listNode.innerHTML = `<div class="card"><p>${t("No bookmarks yet.")}</p><a class="btn" href="index.html">${t("Take a test")}</a></div>`;
  reveal(listNode);
}

render();
fillSubjects();
