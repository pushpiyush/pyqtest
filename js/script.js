const examNode = document.getElementById("exam");
const examCountNode = document.getElementById("exam-count");
const testNode = document.getElementById("test");
const testSectionNode = document.getElementById("test-section");
const navExamNode = document.getElementById("nav-exam-name");
const selectYearNode = document.getElementById("select-year");
const filterNode = document.getElementById("filter");
const filterModalNode = document.getElementById("filter-modal");

const testCardDisplayDelay = 0.04; //s

let testDate = {};     // papers of the open exam: { year: ["MMDDSS"] }
let available = {};    // content of json/available.json
let currentExam = "";
let filterModalOpen = false;

function examCard(name, image) {
  const name2 = name.replace("_", " ").toUpperCase();
  const count = Object.values(available[name]).flat().length;
  return `<div class="exam-card" title="${name}" tabindex="0" onclick="examCardClick(this)" onkeydown="if (event.key === 'Enter') examCardClick(this)">
    <img src="${image}" alt="">
    <h4>${name2}<small>${count} ${t("Tests")}</small></h4>
    ${ICONS.chevron}
  </div>`;
}

const homeRow = (href, icon, title, sub, end = ICONS.chevron) => `<a class="home-row row-link" href="${href}">${ICONS[icon]}<div>${title}<small>${sub}</small></div>${end}</a>`;
const homeBlock = (title, rows, link = "") => rows ? `<h3 class="section-title"><span>${t(title)}</span>${link}</h3><div class="home-list">${rows}</div>` : "";

// running tests, recent results and things to revise, on the exam list
function showHome(show) {
  const continueNode = document.getElementById("continue");
  const moreNode = document.getElementById("home-more");
  continueNode.classList.toggle("hide", !show);
  moreNode.classList.toggle("hide", !show);
  if (!show) return;

  const running = Object.keys(localStorage).filter(k => k.startsWith("progress:")).map(k => k.slice(9)).filter(id => parseExamId(id));
  continueNode.innerHTML = homeBlock("Continue where you left off", running.map(id => homeRow(`test.html#${id}`, "clock", testName(id), t("Resume"))).join(""));

  const attempts = getAttempts();
  const recent = attempts.slice(-3).reverse().map(a => homeRow(`result.html#${a.uid}`, "results", testName(a.exam), dateText(a.uid), `<b>${a.marks}/${a.max}</b>`)).join("");
  const mistakes = Object.keys(getMistakes()).length;
  const bookmarks = Object.keys(getBookmarks()).length;
  const revise = homeRow("mistakes.html", "mistakes", t("Mistake book"), `${mistakes} ${t("to revise")}`) + homeRow("bookmarks.html", "bookmark", t("Bookmarks"), `${bookmarks} ${t("saved")}`);
  const steps = [["practice", "Practise without a timer", "See the answer and solution at once"], ["clock", "Take a full mock test", "180 minutes, +4 and -1 marking"], ["progress", "Track your progress", "By date, paper and subject"]];
  moreNode.innerHTML = attempts.length
    ? homeBlock("Recent results", recent, `<a href="result.html">${t("All results")}</a>`) + homeBlock("Revise", revise)
    : homeBlock("How it works", steps.map(([icon, title, sub], i) => homeRow(["practice.html", "index.html#jee_mains", "progress.html"][i], icon, t(title), t(sub))).join(""));
}

// a test which was already given opens its latest result
function testCard(year, date, num, name = "jee_mains") {
  const month = MONTH_NAMES[Number(date.slice(0, 2))];
  const EXAM = `${EXAMS[name][2]}${year}${date}`;
  const last = getAttempts().filter(a => a.exam === EXAM).at(-1);
  const running = getProgress(EXAM);
  let href = `test_preview.html#${EXAM}`;
  let preview = "";
  if (running) preview = t("Resume");
  else if (last) {
    preview = `${last.marks} / ${last.max}`;
    href = `result.html#${last.uid}`;
  }
  return `<a class="test-card" style="animation-delay: ${(num - 1) * testCardDisplayDelay}s" href="${href}">
        <img class="test-img" src="icons/jee_mains9.png" alt="">
        <div class="test-body">
          <div class="test-date">${Number(date.slice(2, 4))} ${month}</div>
          <div class="test-year">${year}</div>
        </div>
        <div class="result-preview">${preview}</div>
        <div class="test-right">
          <span class="test-shift">${t("Shift")} ${Number(date.slice(4, 6))}</span>
          ${ICONS.chevron}
        </div>
    </a>`;
}

function createExamCards(EXAMS) {
  examNode.innerHTML = Object.keys(EXAMS).filter(name => available[name]) // exams without any paper are hidden
    .map(name => examCard(name, EXAMS[name][0])).join("");
}

function createTestCards(tests, order = "dsc", name = currentExam) {
  const list = [];
  for (let y in tests) tests[y].forEach((v) => list.push([y, v]));
  list.sort((a, b) => (a[0] + a[1]).localeCompare(b[0] + b[1]));
  if (order == "dsc") list.reverse();
  testNode.innerHTML = list.map(([y, v], i) => testCard(y, v, Math.min(i + 1, 20), name)).join("")
    || `<p class="empty">${t("No tests found.")}</p>`;
}

const SKELETON = {
  main: function (text = t("Loading ...")) {
    testNode.innerHTML = `${'<div class="skeleton-test-card"></div>'.repeat(4)}<p class="empty">${text}</p>`;
  }
};

function createYearFilter(tests, year = false) {
  const button = (value, label, active) => `<button type="button" title="${value}" class="${active ? "active" : ""}" onclick="selectYearFilter(this.title)">${label}</button>`;
  selectYearNode.innerHTML = button("All", t("All"), !year)
    + Object.keys(tests).sort().reverse().map(y => button(y, y, y == year)).join("");
}

function changeExamName(name) {
  navExamNode.textContent = name ? `/ ${name.replace("_", " ").toUpperCase()}` : "";
}

// goes back to the exam list
function navExamNameClick() {
  if (currentExam) window.location.hash = "";
}

function openExamDetail(name) {
  currentExam = name;
  showHome(false);
  testDate = available[name];
  examNode.classList.add("hide");
  examCountNode.classList.remove("hide");
  testSectionNode.classList.remove("hide");

  const ids = Object.entries(testDate).flatMap(([y, list]) => list.map(d => `${EXAMS[name][2]}${y}${d}`));
  const done = new Set(getAttempts().map(a => a.exam).filter(id => ids.includes(id)));
  const values = examCountNode.querySelectorAll(".val");
  [done.size, ids.length, Object.keys(testDate).length].forEach((v, i) => {
    values[i].dataset.count = v;
    countUp(values[i]);
  });

  changeExamName(name);
  createYearOptions(testDate);
  resetFilter();
  createYearFilter(testDate);
}

function showExamList() {
  currentExam = "";
  testDate = {};
  examNode.classList.remove("hide");
  examCountNode.classList.add("hide");
  testSectionNode.classList.add("hide");
  changeExamName("");
  createExamCards(EXAMS);
  showHome(true);
}

// index.html#jee_mains opens the exam, index.html shows the exam list
function route() {
  const name = window.location.hash.slice(1);
  if (available[name]) openExamDetail(name);
  else showExamList();
}

function selectYearFilter(year) {
  createTestCards(year == "All" ? testDate : { [year]: testDate[year] });
  createYearFilter(testDate, year == "All" ? false : year);
}

async function loadHome() {
  testSectionNode.classList.remove("hide");
  SKELETON.main();
  try {
    available = await getAvailable();
  } catch (err) {
    console.log("Error in fetching available.json: " + err.message);
    SKELETON.main(t("Could not load. Please refresh."));
    return;
  }
  route();
}

function examCardClick(node) {
  window.location.hash = node.title;
}

function setFilterButton() {
  filterNode.innerHTML = `${ICONS.filter}<span>${t(filterModalOpen ? "Apply" : "Filter")}</span>`;
}

function openFilterModal() {
  if (filterModalOpen) applyFilter();
  filterModalOpen = !filterModalOpen;
  filterModalNode.classList.toggle("open", filterModalOpen);
  setFilterButton();
}

function resetFilter() {
  filterModalNode.querySelectorAll("input").forEach(input => { input.checked = input.defaultChecked; });
  createTestCards(testDate);
  createYearFilter(testDate);
}

function getChecked(name) {
  return Array.from(document.querySelectorAll(`input[name=${name}]:checked`)).map((e) => e.value);
}

function applyFilter() {
  const sort = getChecked("sort")[0];
  const evaluated = getChecked("au");
  const year = getChecked("yf");
  const shift = getChecked("shift");
  const session = getChecked("session");
  const done = new Set(getAttempts().map(a => a.exam));

  const newDate = {};
  year.forEach((y) => {
    if (!testDate[y]) return;
    const list = testDate[y].filter(p => {
      const status = done.has(`${EXAMS[currentExam][2]}${y}${p}`) ? "attempt" : "unattempt";
      const part = Number(p.slice(0, 2)) <= 3 ? "01" : "02"; // Jan-March: First session, later: Second
      return shift.includes(p.slice(4, 6)) && session.includes(part) && evaluated.includes(status);
    });
    if (list.length) newDate[y] = list;
  });

  createTestCards(newDate, sort);
  createYearFilter(testDate);
}

function createYearOptions(test) {
  document.getElementById("years-options").innerHTML = Object.keys(test).sort().reverse()
    .map(y => `<label class="checks"><input type="checkbox" name="yf" value="${y}" checked><span>${y}</span></label>`).join("");
}

function showStreak() {
  const info = streakInfo();
  const goal = getGoal();
  const value = goalValue(info.today, goal);
  const node = document.getElementById("streak-card");
  node.classList.toggle("lit", !!info.today?.met);
  node.innerHTML = `${ICONS.flame}<div><b>${info.streak} ${t("day streak")}</b> · ${Math.min(value, goal.target)} / ${goal.target} ${t(GOAL_TYPES[goal.type])}
    <span class="bar"><i style="width: ${Math.min(100, value / goal.target * 100)}%"></i></span></div>${ICONS.chevron}`;
}

document.querySelectorAll("[data-tile]").forEach(e => e.insertAdjacentHTML("afterbegin", ICONS[e.dataset.tile]));
showStreak();
addOldAttempts().then(showStreak);
setFilterButton();
window.addEventListener("hashchange", route);
window.addEventListener("pageshow", (e) => { if (e.persisted) route(); }); // refresh scores on browser back
loadHome();
