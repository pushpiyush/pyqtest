// Add your payment details here. Nothing else needs to be changed.
const COFFEE = { upi: "", link: "" };   // e.g. { upi: "name@bank", link: "https://buymeacoffee.com/name" }

const headerNode = document.getElementsByTagName("header")[0];
const footerNode = document.getElementsByTagName("footer")[0];
let menuOpen = false;

const THEMES = { light: "Sand", dark: "Midnight", light2: "Ocean", dark2: "Forest", light3: "Lilac", dark3: "Neon", light4: "Indigo", dark4: "Nebula" };
const NAV = [["index.html", "home", "Home"], ["result.html", "results", "Results"], ["progress.html", "progress", "Progress"], ["bookmarks.html", "bookmark", "Bookmarks"]];
const PAGE = location.pathname.split("/").pop() || "index.html";

headerNode.innerHTML = `<button type="button" class="icon-btn" id="header-menu" onclick="toggleMenu()" title="${t("Menu")}">${ICONS.menu}</button>
<h1 id="header-title" title="PYQtest" onclick="window.location.assign('index.html')">PYQ<em>test</em></h1>
<a class="icon-btn" href="bookmarks.html" title="${t("Bookmarks")}">${ICONS.bookmark}</a>`;

footerNode.innerHTML = `<p>© ${new Date().getFullYear()} PYQtest</p><p>(●'◡'●)</p><a href="https://github.com/pushpiyush" target="_blank">pushpiyush</a>`;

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
  menuNode.querySelectorAll(".panel.sub").forEach(p => p.classList.toggle("open", p.id === `panel-${name}`));
}

function toggleMenu() {
  menuOpen = !menuOpen;
  menuModalNode.classList.toggle("open", menuOpen);
  headerMenuNode.innerHTML = menuOpen ? ICONS.close : ICONS.menu;
  headerMenuNode.classList.toggle("spin", menuOpen);
  if (!menuOpen) openPanel();
}

menuModalNode.addEventListener("click", (event) => { if (event.target === menuModalNode) toggleMenu(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && menuOpen) toggleMenu(); });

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
