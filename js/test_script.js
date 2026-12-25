const idNode = document.querySelector("#q-num h5 span");
const qDivNode = document.getElementById("q-div");
const oDivNode = document.getElementById("o-div");
const nDivNode = document.getElementById("n-div");
const nextNode = document.getElementById("next");
const backNode = document.getElementById("back");
const submitNode = document.getElementById("submit");
const kbdNode = document.getElementById("kbd");
const nInputNode = document.getElementById("n-input");
const saveNode = document.getElementById("save");
const saveReviewNode = document.getElementById("save-review");
const clearResponseNode = document.getElementById("clear-response");
const reviewNode = document.getElementById("review");
const reportNode = document.getElementById("report");
const secDivNode = document.getElementById("sec-div");
const menuNode = document.getElementById("menu");
const bookmarkNode = document.getElementById("bookmark");

const EXAM = window.location.hash.substring(1);
const mapping = { "physics": "p", "chemistry": "c", "mathematics": "m", "mcq": "a", "numerical": "b" }
let questions = [];
let choice = [];    //objects of type {id, response, time} for each question viewed. response is option number for mcq or input string for numerical type
let review = [];    //ids of questions marked for review
let paintBookmark;  //updates the bookmark button
let res = null;     //currently selected option of a mcq question
let currentq = {};  //currently displayed question object
let startTime;      //time from which the time of current question is not yet counted
let endTime;        //time at which the test ends
let duration;       //length of the test in seconds. 0 = no timer
let finished = false;
let pausedAt = 0;       //set while the user is away from the test, the timer is stopped
let intervalId1;    //test countdown
let previousSubName = "";

// saves the running test, so that it can be resumed after refresh
function saveProgress() {
  if (finished || !questions.length) return;
  const left = endTime - (pausedAt || Date.now()); // only the remaining time is saved, so the timer pauses
  writeStore(`progress:${EXAM}`, { left, choice, review, current: currentq.id });
}

function pauseTest() {
  if (finished || !questions.length || pausedAt) return;
  updateTime();
  pausedAt = Date.now();
  saveProgress();
}

function resumeTest() {
  if (!pausedAt) return;
  endTime += Date.now() - pausedAt;
  startTime = Date.now();
  pausedAt = 0;
}

function getEntry(id) {
  let q = choice.find(e => e.id === id);
  if (!q) {
    q = { id, response: null, time: 0 };
    choice.push(q);
  }
  return q;
}

//to start the countdown of the entire test
function stopwatch() {
  const timerNode = document.getElementById("timer");
  const tick = () => {
    if (finished || pausedAt) return;
    const timer = duration ? Math.max(0, Math.round((endTime - Date.now()) / 1000)) : choice.reduce((sum, e) => sum + e.time, 0) + Math.round((Date.now() - startTime) / 1000);
    timerNode.innerText = formatTime(timer);
    timerNode.classList.toggle("low", duration > 0 && timer < 600);

    const q = getEntry(currentq.id);
    const spent = q.time + Math.round((Math.min(Date.now(), endTime) - startTime) / 1000);
    document.getElementById("q-timer").innerText = formatTime(Math.max(0, spent)).slice(3);

    if (duration && timer <= 0) return submit();
    if (timer % 5 === 0) {
      updateTime();
      saveProgress();
    }
  };
  intervalId1 = setInterval(tick, 1000);
  tick();
}

function kbdfn() {
  [...kbdNode.querySelectorAll("button")].forEach((e) => {
    e.addEventListener("click", () => keyboardinput(e.id));
  })
}

function keyboardinput(id) {
  const value = nInputNode.innerText;
  if (id == "bb") {
    nInputNode.innerText = value.slice(0, -1);
  } else if (id == "bc") {
    nInputNode.innerText = "";
  } else if (id == "bm") {
    nInputNode.innerText = value.startsWith("-") ? value.slice(1) : "-" + value;
  } else if (id == "bd") {
    if (!value.includes(".")) nInputNode.innerText = value + ".";
  } else if (value.length < 12) {
    nInputNode.innerText = value + id.slice(-1);
  }
}

function selectOption(index) {
  res = index;
  [...oDivNode.children].forEach((e, i) => e.classList.toggle("clicked", i === index));
}

function typeset() {
  if (window.MathJax?.typesetPromise) {
    MathJax.typesetPromise([qDivNode, oDivNode]).catch(err => console.log(err));
  }
}

function displayQuestion(i) {
  const q = questions.find(e => e.id == i);

  // if question is not found, simply return without any error
  if (!q) return;

  currentq = q;
  idNode.innerText = q.id;
  if (window.MathJax?.typesetClear) MathJax.typesetClear([qDivNode, oDivNode]);
  qDivNode.innerHTML = q.question;
  startTime = Date.now();

  const p = getEntry(q.id);

  if (q.type == "mcq") {
    nDivNode.style.display = "none";
    oDivNode.style.display = "";
    [...oDivNode.querySelectorAll("p")].forEach((e, index) => { e.innerHTML = q.options[index]; });
    selectOption(p.response);
  } else {
    oDivNode.style.display = "none";
    nDivNode.style.display = "";
    nInputNode.innerText = p.response ?? "";
    res = null;
  }
  typeset();
  document.getElementById("content-div").scrollTop = 0;
  paintBookmark();

  // get the subject name from current question in form of: ma, mb, pa, pb, ca, cb.
  const SUBJECT_NAME = `${mapping[q.subject]}${mapping[q.type]}`;
  if (SUBJECT_NAME !== previousSubName) {
    document.getElementById(previousSubName)?.classList.remove("active");
    document.getElementById(SUBJECT_NAME)?.classList.add("active");
    document.getElementById(SUBJECT_NAME)?.scrollIntoView({ block: "nearest", inline: "nearest" });
    previousSubName = SUBJECT_NAME;
  }

  MENU.createQuestionBoxes();
  nextNode.disabled = q.id == questions.at(-1).id;
  backNode.disabled = q.id == questions[0].id;
  saveProgress();
}

function save() {
  let responseValue = res;
  if (currentq.type !== "mcq") {
    const raw = nInputNode.innerText.trim();
    responseValue = raw === "" || !Number.isFinite(Number(raw)) ? null : raw;
  }
  getEntry(currentq.id).response = responseValue;
}

function setReview(marked) {
  review = review.filter(e => e !== currentq.id);
  if (marked) review.push(currentq.id);
}

// adds the time spent on the current question
function updateTime() {
  const now = Math.min(Date.now(), endTime);
  const spent = Math.round((now - startTime) / 1000);
  if (spent > 0) {
    getEntry(currentq.id).time += spent;
    startTime = now;
  }
}

function goTo(id) {
  updateTime();
  displayQuestion(id);
}

// moves to next question after saving. On the last question it only refreshes.
function goNext() {
  goTo(currentq.id < questions.at(-1).id ? currentq.id + 1 : currentq.id);
}

function submit() {
  if (finished || !questions.length) return;
  updateTime();
  finished = true;
  clearInterval(intervalId1);

  const responses = {};
  choice.forEach(e => { responses[e.id] = [e.response, e.time]; });
  const uid = Date.now();
  const attempts = getAttempts();
  const taken = duration ? duration - Math.max(0, Math.round((endTime - uid) / 1000)) : choice.reduce((sum, e) => sum + e.time, 0);
  const attempt = { uid, exam: EXAM, duration: taken, responses, review, logged: true, ...evaluate(questions, responses) };
  attempts.push(attempt);

  if (!writeStore("attempts", attempts)) {
    finished = false;
    window.alert("Could not save the result. Please free some browser storage and submit again.");
    return;
  }
  logAttempt(attempt, questions);
  clearProgress(EXAM);
  window.location.replace(`result.html#${uid}`);
}

const MENU = {
  isOpen: false,

  toggle: function () {
    if (window.matchMedia("screen and (min-width: 700px)").matches) return;
    if (this.isOpen == true) {
      this.close();
    } else {
      this.open();
    }
  },

  close: function () {
    menuNode.innerText = "⟨";
    secDivNode.style.animation = "slideRight 0.3s ease-in-out";
    window.removeEventListener("keydown", MENU._handleMenuEscape);
    window.removeEventListener("click", MENU._handleOutsideMenuClick);
    setTimeout(() => {
      secDivNode.style.display = "none";
      this.isOpen = false;
    }, 300);
  },

  open: function () {
    secDivNode.style.animation = "slideLeft 0.3s ease-in-out";
    secDivNode.style.display = "block";
    menuNode.innerText = "⟩";
    window.addEventListener("click", MENU._handleOutsideMenuClick);
    window.addEventListener("keydown", MENU._handleMenuEscape);

    this.isOpen = true;
    this.createQuestionBoxes();
  },

  _getQuestionStates: function () {
    const ans = [];
    const nans = [];

    choice.forEach(e => {
      if (e.response !== null) {
        ans.push(e.id);
      } else {
        nans.push(e.id);
      }
    });

    const ansr = ans.filter(e => review.includes(e));

    return { ans, nans, ansr };
  },

  _getClassName: function (qId, ans, nans, ansr) {
    if (ansr.includes(qId)) return "amfr";
    if (ans.includes(qId)) return "a";
    if (review.includes(qId)) return "mfr";
    if (nans.includes(qId)) return "na";
    return "nv";
  },

  _updateSummaryCounts: function (ans, nans, ansr) {
    document.getElementById("a").innerText = ans.length - ansr.length;
    document.getElementById("na").innerText = nans.filter(e => !review.includes(e)).length;
    document.getElementById("nv").innerText = (questions.length - choice.length);
    document.getElementById("mfr").innerText = review.length - ansr.length;
    document.getElementById("amfr").innerText = ansr.length;
  },

  createQuestionBoxes: function () {
    let el = "";
    const { ans, nans, ansr } = this._getQuestionStates();

    questions.forEach(({ id }) => {
      let class2 = this._getClassName(id, ans, nans, ansr);
      if (id === currentq.id) class2 += " current";
      el += `<div class="num-box ${class2}" onclick="goTo(${id})" title="${id}">${id}</div>`;
    });

    document.getElementById("sec2").innerHTML = el;
    this._updateSummaryCounts(ans, nans, ansr);
  },

  _handleOutsideMenuClick: function (e) {
    if (!secDivNode.contains(e.target) && e.target !== menuNode && e.target.isConnected) {
      MENU.close();
    }
  },

  _handleMenuEscape: function (e) {
    if (e.key === "Escape") MENU.close();
  }
};

function getSubjectInitial() {
  ["mathematics", "physics", "chemistry"].forEach(subject => {
    ["mcq", "numerical"].forEach(type => {
      const tab = document.getElementById(`${mapping[subject]}${mapping[type]}`);
      const first = questions.find(e => e.subject == subject && e.type == type);
      if (!first) tab.classList.add("hide");
      else tab.addEventListener("click", () => goTo(first.id));
    });
  });
}

[...oDivNode.children].forEach((e, index) => {
  e.addEventListener("click", () => selectOption(res === index ? null : index));
});
submitNode.addEventListener("click", () => {
  document.querySelector("#submit-dialog").showModal();
});
saveNode.addEventListener("click", () => {
  save();
  setReview(false);
  goNext();
});
saveReviewNode.addEventListener("click", () => {
  save();
  setReview(true);
  goNext();
});
clearResponseNode.addEventListener("click", () => {
  selectOption(null);
  nInputNode.innerText = "";
  getEntry(currentq.id).response = null;
  MENU.createQuestionBoxes();
  saveProgress();
});
reviewNode.addEventListener("click", () => {
  save();
  setReview(true);
  goNext();
});
backNode.addEventListener("click", () => goTo(currentq.id - 1));
nextNode.addEventListener("click", () => goTo(currentq.id + 1));
reportNode.addEventListener("click", () => document.getElementById("myModal").showModal());
document.getElementById("closeBtn").addEventListener("click", () => document.getElementById("myModal").close());
menuNode.addEventListener("click", function () { MENU.toggle(); });
document.addEventListener("visibilitychange", () => document.hidden ? pauseTest() : resumeTest());
window.addEventListener("pagehide", pauseTest);
window.addEventListener("pageshow", resumeTest);

async function startTest() {
  const info = parseExamId(EXAM);
  if (!info) return window.location.replace("index.html");
  document.getElementById("test-name").innerText = info.name;

  try {
    questions = await getPaper(EXAM);
  } catch (err) {
    console.log(`Error in fetching ${EXAM}.json: ` + err.message);
    qDivNode.innerHTML = `<p>Could not load the questions. Please refresh. <a href="index.html">Back to tests</a></p>`;
    return;
  }

  const old = getProgress(EXAM);
  duration = testSeconds(EXAM);
  let left = (duration || 1e8) * 1000;
  if (old) {
    ({ choice = [], review = [] } = old);
    // progress saved by an older version has no remaining time: count it from the time spent on questions
    left = old.left ?? left - choice.reduce((sum, e) => sum + e.time, 0) * 1000;
  }
  endTime = Date.now() + Math.max(0, left);

  currentq = questions.find(e => e.id === old?.current) || questions[0];
  startTime = Math.min(Date.now(), endTime);
  if (document.hidden) pausedAt = Date.now();
  getSubjectInitial();
  kbdfn();
  paintBookmark = bindBookmark(bookmarkNode, EXAM, () => currentq);
  displayQuestion(currentq.id);
  stopwatch();
}

document.addEventListener("keydown", (e) => {
  if (!questions.length || finished || typing(e) || document.querySelector("dialog[open]")) return;
  const mcq = currentq.type === "mcq";
  const letter = e.key.toLowerCase();
  const option = "1234".indexOf(e.key) >= 0 ? "1234".indexOf(e.key) : letter.length === 1 ? "abcd".indexOf(letter) : -1;
  if (e.key === "ArrowRight") nextNode.click();
  else if (e.key === "ArrowLeft") backNode.click();
  else if (mcq && (e.key === "ArrowDown" || e.key === "ArrowUp")) selectOption(((res ?? (e.key === "ArrowDown" ? -1 : 0)) + (e.key === "ArrowDown" ? 1 : 3)) % 4);
  else if (mcq && option >= 0) selectOption(option); // A-D select options, so B bookmarks only on numerical questions
  else if (!mcq && /^[0-9]$/.test(e.key)) keyboardinput(`b${e.key}`);
  else if (!mcq && e.key === "-") keyboardinput("bm");
  else if (!mcq && e.key === ".") keyboardinput("bd");
  else if (!mcq && e.key === "Backspace") keyboardinput("bb");
  else if (e.key === "Enter" && !e.target.closest("button, a")) saveNode.click();
  else if (letter === "m") reviewNode.click();
  else if (letter === "c") clearResponseNode.click();
  else if (letter === "b") bookmarkNode.click();
  else if (letter === "s") submitNode.click();
  else if (e.key === "Escape") {
    if (MENU.isOpen) MENU.close();
    else if (window.confirm(t("Leave the test? Your saved answers are kept and the timer is paused."))) window.location.href = "index.html";
  } else return;
  e.preventDefault();
});

reportNode.innerHTML = ICONS.report;
reportNode.title = t("Report a problem");
applyI18n();
startTest();
