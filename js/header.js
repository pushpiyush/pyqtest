// Add your payment details here. Nothing else needs to be changed.
const COFFEE = { upi: "", link: "" };   // e.g. { upi: "name@bank", link: "https://buymeacoffee.com/name" }

const headerNode = document.getElementsByTagName("header")[0];
const footerNode = document.getElementsByTagName("footer")[0];
let menuOpen = false;
const DESKTOP = window.matchMedia("(min-width: 900px)"); // the menu stays beside the page

const THEMES = { light: "Sand", dark: "Midnight", light2: "Ocean", dark2: "Forest", light3: "Lilac", dark3: "Neon", light4: "Indigo", dark4: "Nebula" };
const NAV = [["index.html", "home", "Home"], ["practice.html", "practice", "Practice"], ["custom.html", "custom", "Custom test"], ["mistakes.html", "mistakes", "Mistake book"], ["goals.html", "flame", "Streak & goals"], ["result.html", "results", "Results"], ["progress.html", "progress", "Progress"], ["bookmarks.html", "bookmark", "Bookmarks"]];
const PAGE = location.pathname.split("/").pop() || "index.html";

headerNode.innerHTML = `<button type="button" class="icon-btn" id="header-menu" onclick="toggleMenu()" title="${t("Menu")}">${ICONS.menu}</button>
<h1 id="header-title" title="PYQtest" onclick="window.location.assign('index.html')">PYQ<em>test</em></h1>
<a class="streak-pill ${streakInfo().today?.met ? "lit" : ""}" href="goals.html" title="${t("Streak & goals")}">${ICONS.flame}<b>${streakInfo().streak}</b></a>`;

const footColumn = (title, links) => `<nav><b>${t(title)}</b>${links.map(([href, label]) => `<a href="${href}">${t(label)}</a>`).join("")}</nav>`;
footerNode.innerHTML = `<div class="foot">
    <div><p class="foot-brand">PYQ<em>test</em></p><p><small>${t("Practise real previous year papers, free.")}</small></p></div>
    ${footColumn("Practise", [["index.html", "Tests"], ["practice.html", "Practice"], ["custom.html", "Custom test"]])}
    ${footColumn("Review", [["result.html", "Results"], ["mistakes.html", "Mistake book"], ["bookmarks.html", "Bookmarks"]])}
    <nav><b>${t("More")}</b><a href="about.html">${t("About Us")}</a><a href="about.html#faq">${t("FAQs")}</a><button type="button" onclick="showShortcuts()">${t("Keyboard shortcuts")}</button></nav>
  </div>
  <div class="foot-end"><span>${t("Designed and built by")} <a href="https://github.com/pushpiyush" target="_blank" rel="noopener">pushpiyush</a>, ${t("so that previous year practice stays free for everyone.")}</span><span>© ${new Date().getFullYear()}</span></div>`;

const menuModalNode = document.createElement("article");
menuModalNode.id = "menu-modal";
document.body.append(menuModalNode);

const row = (icon, label, attrs, tag = "button") => `<${tag} class="option" ${attrs}>${ICONS[icon]}<span>${t(label)}</span></${tag}>`;

menuModalNode.innerHTML = `<div id="menu">
  <div class="panel" id="panel-main">
    <p class="menu-title">PYQ<em>test</em></p>
    ${NAV.map(([href, icon, label]) => row(icon, label, `href="${href}"${PAGE === href ? ' aria-current="page"' : ""}`, "a")).join("")}
    <hr>
    ${row("theme", "Theme", `onclick="openPanel('theme')"`)}
    ${row("language", "Language", `onclick="openPanel('language')"`)}
    ${row("coffee", "Buy Me A Coffee", `onclick="openPanel('coffee')"`)}
    ${row("offline", "Offline & install", `onclick="openPanel('offline')"`)}
    <hr>
    ${row("faq", "FAQs", 'href="about.html#faq"', "a")}
    ${row("terms", "Terms & Conditions", 'href="about.html#terms"', "a")}
    ${row("about", "About Us", 'href="about.html"', "a")}
  </div>
  <div class="panel sub" id="panel-theme">
    <button class="option back" onclick="openPanel()">${ICONS.chevron}<span>${t("Theme")}</span></button>
    <div class="theme-grid">
      ${Object.entries(THEMES).map(([key, name]) => `<button type="button" class="theme-card" data-theme="${key}" onclick="theme.changeTheme('${key}')">
        <span class="preview"><i></i><i></i><i></i></span><span>${name}</span></button>`).join("")}
    </div>
  </div>
  <div class="panel sub" id="panel-language">
    <button class="option back" onclick="openPanel()">${ICONS.chevron}<span>${t("Language")}</span></button>
    <button class="option lang" data-lang="en" onclick="changeLanguage('en')">English</button>
    <button class="option lang" data-lang="hi" onclick="changeLanguage('hi')">हिन्दी</button>
  </div>
  <div class="panel sub" id="panel-coffee">
    <button class="option back" onclick="openPanel()">${ICONS.chevron}<span>${t("Buy Me A Coffee")}</span></button>
    <div class="coffee"></div>
  </div>
  <div class="panel sub" id="panel-offline">
    <button class="option back" onclick="openPanel()">${ICONS.chevron}<span>${t("Offline & install")}</span></button>
    <div class="coffee">
      <p>${t("Pages you have opened work without internet. Download the papers you want to take offline.")}</p>
      <div id="paper-list"></div>
      <p><small id="download-status"></small></p>
      <button type="button" class="btn ghost hide" id="install">${t("Install app")}</button>
    </div>
  </div>
</div>`;

const menuNode = document.getElementById("menu");
const headerMenuNode = document.getElementById("header-menu");

function renderCoffee() {
  const node = menuNode.querySelector(".coffee");
  let html = `<div class="cup">${ICONS.coffee}</div><p>${t("PYQtest is free. If it helped you, you can support it.")}</p>`;
  if (COFFEE.upi) {
    html += `<p><b>${esc(COFFEE.upi)}</b></p><button type="button" class="btn ghost" id="copy-upi">${t("Copy UPI ID")}</button>
      <a class="btn" href="upi://pay?pa=${encodeURIComponent(COFFEE.upi)}&pn=PYQtest&cu=INR">${t("Support")} (UPI)</a>`;
  }
  if (COFFEE.link) html += `<a class="btn" href="${esc(COFFEE.link)}" target="_blank" rel="noopener">${t("Support")}</a>`;
  if (!COFFEE.upi && !COFFEE.link) html += `<p><small>${t("Support link is coming soon. Thank you!")}</small></p>`;
  node.innerHTML = html;
  node.querySelector("#copy-upi")?.addEventListener("click", (e) => {
    navigator.clipboard?.writeText(COFFEE.upi).then(() => { e.target.textContent = t("Copied"); });
  });
}
renderCoffee();

function openPanel(name) {
  if (name === "offline") listPapers();
  menuNode.querySelectorAll(".panel.sub").forEach(p => p.classList.toggle("open", p.id === `panel-${name}`));
}

function setMenu(open) {
  menuOpen = open;
  menuModalNode.classList.toggle("open", menuOpen);
  document.body.classList.toggle("menu-open", menuOpen);
  headerMenuNode.innerHTML = menuOpen ? ICONS.close : ICONS.menu;
  headerMenuNode.classList.toggle("spin", menuOpen);
  if (!menuOpen) openPanel();
}

function toggleMenu() {
  setMenu(!menuOpen);
  if (DESKTOP.matches) localStorage.setItem("menu", menuOpen ? "open" : "closed");
}

// open by default on desktop, unless the user has closed it
const dockMenu = () => setMenu(DESKTOP.matches && localStorage.getItem("menu") !== "closed");
dockMenu();
DESKTOP.addEventListener("change", dockMenu);
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("menu-ready")));

menuModalNode.addEventListener("click", (event) => { if (event.target === menuModalNode) toggleMenu(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && menuOpen && !DESKTOP.matches) toggleMenu(); });

const theme = {
  changeTheme(themeName) {
    document.documentElement.setAttribute("data-theme", themeName);
    localStorage.setItem("theme", themeName);
    markChoices();
  }
};

function changeLanguage(lang) {
  localStorage.setItem("lang", lang);
  window.location.reload();
}

function markChoices() {
  const current = document.documentElement.getAttribute("data-theme");
  menuNode.querySelectorAll(".theme-card").forEach(e => e.classList.toggle("active", e.dataset.theme === current));
  menuNode.querySelectorAll(".lang").forEach(e => e.classList.toggle("active", e.dataset.lang === LANG));
}
markChoices();
applyI18n();
reveal();

// ---------- offline ----------
async function savePaper(id) {
  const cache = await caches.open("pyq-data");
  const url = `json/${id}.json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(url);
  await cache.put(url, response.clone());
  // pictures of the questions
  const text = JSON.stringify(await response.json());
  const images = [...new Set(text.match(/https:\/\/[^"'\\ )]+\.(png|jpe?g|webp|gif)[^"'\\ )]*/gi) || [])];
  const cdn = await caches.open("pyq-cdn");
  await Promise.allSettled(images.map(async u => cdn.put(u, await fetch(u, { mode: "no-cors" }))));
}

// one row for each paper, with download or remove button
async function listPapers() {
  const node = document.getElementById("paper-list");
  const status = document.getElementById("download-status");
  try {
    const ids = Object.entries(await getAvailable()).flatMap(([exam, years]) => Object.entries(years).flatMap(([y, list]) => list.map(d => `${EXAMS[exam][2]}${y}${d}`)));
    const cache = await caches.open("pyq-data");
    const rows = await Promise.all(ids.map(async id => {
      const saved = !!(await cache.match(`json/${id}.json`));
      const row = document.createElement("div");
      row.className = "paper-row";
      row.innerHTML = `<span>${parseExamId(id).name}</span><button type="button" class="icon-btn ${saved ? "saved" : ""}" title="${t(saved ? "Remove download" : "Download")}">${saved ? ICONS.trash : ICONS.offline}</button>`;
      row.querySelector("button").addEventListener("click", async (e) => {
        const button = e.currentTarget;
        button.disabled = true;
        status.textContent = t("Loading ...");
        try {
          if (saved) await cache.delete(`json/${id}.json`);
          else await savePaper(id);
          status.textContent = "";
          await listPapers();
        } catch (err) {
          console.log(err.message);
          status.textContent = t("Download failed. Please try again.");
          button.disabled = false;
        }
      });
      return row;
    }));
    node.replaceChildren(...rows);
  } catch (err) {
    console.log(err.message);
    status.textContent = t("Could not load. Please refresh.");
  }
}

let installPrompt;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e;
  document.getElementById("install").classList.remove("hide");
});
document.getElementById("install").addEventListener("click", () => installPrompt?.prompt());
