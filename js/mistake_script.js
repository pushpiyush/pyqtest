const listNode = document.getElementById("mistake-list");
const filtersNode = document.getElementById("mistake-filters");
const settingsNode = document.getElementById("settings");
let subjectFilter = "all";

function render() {
  const all = Object.entries(getMistakes()).filter(([, m]) => parseExamId(m.exam)).sort((a, b) => b[1].at - a[1].at);
  const subjects = [...new Set(all.map(([, m]) => m.subject).filter(Boolean))];
  if (subjectFilter !== "all" && !subjects.includes(subjectFilter)) subjectFilter = "all";
  filtersNode.innerHTML = all.length ? ["all", ...subjects].map(s => `<button type="button" class="chip ${s === subjectFilter ? "active" : ""}" data-subject="${esc(s)}">${t(s === "all" ? "All" : s)}</button>`).join("") : "";
  filtersNode.querySelectorAll("button").forEach(e => e.addEventListener("click", () => { subjectFilter = e.dataset.subject; render(); }));
  document.getElementById("practise-all").classList.toggle("hide", !all.length);

  const list = all.filter(([, m]) => subjectFilter === "all" || m.subject === subjectFilter);
  listNode.innerHTML = list.map(([key, m]) => `<div class="card list-row reveal">
      <div><b>Q${Number(m.qid)} · ${t(m.subject || "Question")}</b><br><small>${testName(m.exam)} · ${t("Wrong")} ${Number(m.wrong)} ${t("times")}</small></div>
      <div><a class="btn" href="practice.html#mistake:${key}">${t("Reattempt")}</a>
        <button type="button" class="btn ghost" data-remove="${key}">${t("Remove")}</button></div>
    </div>`).join("") || `<div class="card"><p>${t("No mistakes. Well done!")}</p></div>`;
  listNode.querySelectorAll("[data-remove]").forEach(e => e.addEventListener("click", () => { removeMistake(e.dataset.remove); render(); }));
  reveal(listNode);
}

settingsNode.innerHTML = ICONS.gear;
settingsNode.addEventListener("click", () => {
  const dialog = document.createElement("dialog");
  dialog.className = "sheet";
  const rule = getSettings().mistakeRule;
  dialog.innerHTML = `<h3>${t("Remove a question from the mistake book")}</h3>
    ${[[1, "After 1 correct retry"], [2, "After 2 correct retries"], [0, "Only when I remove it"]].map(([v, label]) =>
      `<p><label><input type="radio" name="rule" value="${v}" ${v === rule ? "checked" : ""}> ${t(label)}</label></p>`).join("")}
    <div class="actions"><button type="button" class="btn">${t("Save")}</button></div>`;
  document.body.append(dialog);
  dialog.querySelector("button").addEventListener("click", () => {
    writeStore("settings", { ...getSettings(), mistakeRule: Number(dialog.querySelector("input:checked").value) });
    dialog.close();
  });
  dialog.addEventListener("close", () => dialog.remove());
  dialog.showModal();
});

render();
addOldAttempts().then(render);
