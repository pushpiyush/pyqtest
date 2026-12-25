const titleNode = document.getElementById("page-title");
const subNode = document.getElementById("page-sub");
const actionsNode = document.getElementById("page-actions");
const viewNode = document.getElementById("result-view");

const COLORS = ["#3b82f6", "#f59e0b", "#14b8a6", "#8b5cf6"];
const STATUS = { correct: ["Correct", "var(--good)"], incorrect: ["Incorrect", "var(--bad)"], unattempted: ["Not attempted", "var(--idle)"], nokey: ["No answer key", "#d9a400"] };
const FILTERS = { all: "All", correct: "Correct", incorrect: "Incorrect", unattempted: "Not attempted", nokey: "No answer key", review: "Marked for review", bookmarked: "Bookmarked" };

let current = null;   // attempt which is being shown
let paper = [];       // questions of that attempt

const stat = (value, label, color, suffix = "") => `<div class="stat" style="--c: ${color}"><b><i data-count="${value}" style="font-style: normal">0</i>${suffix}</b><span>${t(label)}</span></div>`;

function scoreRing(a) {
  return `<div class="ring">
      <svg viewBox="0 0 120 120"><circle class="track" cx="60" cy="60" r="52"/>
        <circle class="value" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="${Math.max(0, percent(a))} 100" ${percent(a) > 0 ? "" : 'style="opacity: 0"'}/></svg>
      <div><b data-count="${a.marks}">0</b><span>/ ${a.max} ${t("Marks")}</span></div>
    </div>`;
}

function subjectBars(a) {
  return Object.entries(a.subjects).map(([name, s]) => {
    const parts = Object.entries(STATUS).map(([key, [label, color]]) => s[key] ? `<i style="width: ${s[key] / s.total * 100}%; background: ${color}" title="${t(label)}: ${s[key]}"></i>` : "").join("");
    return `<div class="meter-row">
        <div><span>${t(name)}</span><span>${s.marks} / ${s.max}</span></div>
        <div class="meter">${parts}</div>
        <small>${s.correct} ${t("Correct")} · ${s.incorrect} ${t("Incorrect")} · ${t("Accuracy")} ${accuracy(s)}%</small>
      </div>`;
  }).join("");
}

function timeDonut(a) {
  let from = 0;
  let slices = "";
  let legend = "";
  Object.entries(a.subjects).forEach(([name, s], i) => {
    const size = a.time ? s.time / a.time * 100 : 0;
    if (size) slices += `<circle cx="60" cy="60" r="50" pathLength="100" stroke="${COLORS[i % 4]}" stroke-dasharray="${size} 100" stroke-dashoffset="${-from}"/>`;
    legend += `<span style="--c: ${COLORS[i % 4]}">${t(name)}: ${formatTime(s.time)}</span>`;
    from += size;
  });
  return `<div class="donut-wrap">
      <svg class="donut" viewBox="0 0 120 120">${slices || '<circle cx="60" cy="60" r="50" stroke="var(--border)"/>'}</svg>
      <div class="legend">${legend}</div>
    </div>`;
}

function reviewCard(q) {
  const [response, time] = current.responses[q.id] || [null, 0];
  const status = questionStatus(q, response);
  const node = document.createElement("div");
  node.className = "card q-card";
  node.innerHTML = `<div class="q-head">
      <span class="dot" style="--c: ${STATUS[status][1]}"></span>
      <button type="button" class="q-title" aria-expanded="false">Q${q.id} · ${t(q.subject)}<small>${t(STATUS[status][0])} · ${formatTime(time)}</small></button>
      <button type="button" class="icon-btn mark"></button>
    </div>`;
  bindBookmark(node.querySelector(".mark"), current.exam, () => q);
  // the question is created only when it is opened, as the papers are large
  node.querySelector(".q-title").addEventListener("click", (e) => {
    const open = node.querySelector(".q-content");
    e.currentTarget.setAttribute("aria-expanded", !open);
    if (open) return open.remove();
    node.insertAdjacentHTML("beforeend", `<div class="q-content">${questionHTML(q, response, true)}</div>`);
    typesetMath([node]);
  });
  return node;
}

function showReview(filter) {
  const list = paper.filter(q => {
    if (filter === "all") return true;
    if (filter === "review") return current.review.includes(q.id);
    if (filter === "bookmarked") {
      const src = origin(current.exam, q);
      return !!getBookmark(src.exam, src.qid);
    }
    return questionStatus(q, current.responses[q.id]?.[0]) === filter;
  });
  document.getElementById("review-filters").innerHTML = Object.entries(FILTERS).map(([key, label]) =>
    `<button type="button" class="chip ${key === filter ? "active" : ""}" onclick="showReview('${key}')">${t(label)}</button>`).join("");
  const listNode = document.getElementById("review-list");
  listNode.replaceChildren(...list.map(reviewCard));
  if (!list.length) listNode.innerHTML = `<small>${t("No questions here.")}</small>`;
}

async function showAttempt(a) {
  current = a;
  titleNode.textContent = testName(a.exam);
  subNode.textContent = dateText(a.uid);
  actionsNode.innerHTML = `<a class="btn ghost" href="result.html">${t("All results")}</a> <a class="btn" href="test_preview.html#${a.exam}">${t("Retest")}</a>`;
  viewNode.innerHTML = `
    <div class="card hero reveal">
      ${scoreRing(a)}
      <div class="stats">
        ${stat(a.correct, "Correct", "var(--good)")}
        ${stat(a.incorrect, "Incorrect", "var(--bad)")}
        ${stat(a.unattempted, "Not attempted", "var(--idle)")}
        ${stat(accuracy(a), "Accuracy", "var(--brand)", "%")}
      </div>
    </div>
    <p><small>${t("Time taken")}: ${formatTime(a.duration)}${a.nokey ? ` · ${t("No answer key")}: ${a.nokey}` : ""}</small></p>
    <h3 class="section-title">${t("Subjects")}</h3>
    <div class="card stack reveal">${subjectBars(a)}
      <div class="legend">${Object.values(STATUS).map(([label, color]) => `<span style="--c: ${color}">${t(label)}</span>`).join("")}</div>
    </div>
    <h3 class="section-title">${t("Time spent")}</h3>
    <div class="card reveal">${timeDonut(a)}</div>
    <h3 class="section-title">${t("Question review")}</h3>
    <div id="review-filters" class="filters"></div>
    <div id="review-list" class="stack"><small>${t("Loading ...")}</small></div>`;
  reveal(viewNode);

  try {
    const questions = await loadPaper(a.exam);
    if (current !== a) return;
    paper = questions;
    showReview("all");
  } catch (err) {
    console.log(err.message);
    document.getElementById("review-list").innerHTML = `<small>${t("Could not load. Please refresh.")}</small>`;
  }
}

// list of every test which was given
function showList(attempts) {
  current = null;
  titleNode.textContent = t("Results");
  subNode.textContent = "";
  actionsNode.innerHTML = "";
  viewNode.innerHTML = attempts.length ? `<div class="stack">${[...attempts].reverse().map(a => `<div class="card list-row reveal">
      <div><b>${testName(a.exam)}</b><br><small>${dateText(a.uid)}</small></div>
      <b class="score">${a.marks} / ${a.max}</b>
      <div>
        <a class="btn ghost" href="#${a.uid}">${t("View")}</a>
        <a class="btn" href="test_preview.html#${a.exam}">${t("Retest")}</a>
        <button type="button" class="btn ghost" onclick="deleteAttempt(${a.uid})">${t("Delete")}</button>
      </div>
    </div>`).join("")}</div>`
    : `<div class="card"><p>${t("No results yet.")}</p><a class="btn" href="index.html">${t("Take a test")}</a></div>`;
  reveal(viewNode);
}

function deleteAttempt(uid) {
  if (!window.confirm(t("Delete this attempt?"))) return;
  writeStore("attempts", getAttempts().filter(a => a.uid !== uid));
  render();
}

// result.html lists all results, result.html#<uid> shows one
function render() {
  const attempts = getAttempts();
  const a = attempts.find(e => e.uid === Number(window.location.hash.slice(1)));
  if (a) showAttempt(a);
  else showList(attempts);
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
