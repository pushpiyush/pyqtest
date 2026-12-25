const goalsNode = document.getElementById("goals");

let editing = !readStore("goal", null); // the form is open until a goal is saved

function editGoal() {
  editing = true;
  render();
  document.getElementById("goal-target").focus();
}

function render() {
  const info = streakInfo();
  const goal = getGoal();
  const activity = getActivity();
  const value = goalValue(info.today, goal);

  // last 5 weeks, ending on this week's Saturday
  const end = new Date();
  end.setHours(12);
  end.setDate(end.getDate() + 6 - end.getDay());
  const days = Array.from({ length: 35 }, (_, i) => {
    const d = new Date(end);
    d.setDate(end.getDate() - 34 + i);
    const key = dayKey(d);
    const cls = activity[key]?.met ? "met" : info.frozen.has(key) ? "frozen" : "";
    return `<span class="${cls} ${key === dayKey() ? "today" : ""}">${d.getDate()}</span>`;
  }).join("");

  goalsNode.innerHTML = `
    <div class="card flame-hero reveal ${info.today?.met ? "lit" : ""}">${ICONS.flame}<b data-count="${info.streak}">0</b><span>${t("day streak")}</span></div>
    ${statPanel([["star", info.best, "Best streak", "var(--brand)"], ["snow", info.freezes, "Streak freezes", "#38bdf8"], ["flame", info.xp, "Total XP", "#ff8a00"]])}
    <small>${t("A freeze is earned every 7 days (at most 2) and protects your streak on a missed day.")}</small>
    <div class="card form reveal">
      <div class="goal-head"><span>${t("Daily goal")}</span>${editing ? "" : `<button type="button" class="icon-btn" title="${t("Edit goal")}" onclick="editGoal()">${ICONS.pencil}</button>`}</div>
      <div class="meter-row"><div><span>${Math.min(value, goal.target)} / ${goal.target} ${t(GOAL_TYPES[goal.type])}</span></div>
        <div class="meter"><i style="width: ${Math.min(100, value / goal.target * 100)}%; background: #ff8a00"></i></div></div>
      ${editing ? `<form id="goal-form" class="form"><label class="row">${t("Count")}<select id="goal-type">${Object.entries(GOAL_TYPES).map(([k, l]) => `<option value="${k}" ${k === goal.type ? "selected" : ""}>${t(l)}</option>`).join("")}</select></label>
      <label class="row">${t("Target")}<input type="number" id="goal-target" min="1" max="1000" value="${goal.target}"></label>
      <button type="submit" class="btn">${t("Save")}</button></form>` : ""}
    </div>
    <h3 class="section-title">${t("Last 5 weeks")}</h3>
    <div class="card calendar reveal">${days}</div>
    <h3 class="section-title">${t("Milestones")}</h3>
    <div class="card badges reveal">${MILESTONES.map(m => `<span class="${info.best >= m ? "won" : ""}">${m}</span>`).join("")}</div>`;

  document.getElementById("goal-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const target = Math.floor(Number(document.getElementById("goal-target").value));
    if (!(target > 0)) return;
    setGoal({ type: document.getElementById("goal-type").value, target });
    editing = false;
    render();
    celebrate();
  });
  reveal(goalsNode);
}

render();
addOldAttempts().then(() => { if (!document.activeElement?.closest("input, select")) render(); });
