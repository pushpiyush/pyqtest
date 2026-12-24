// Runs before the page is drawn: applies the saved theme and language.
(function () {
  const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.setAttribute("data-theme", localStorage.getItem("theme") || (dark ? "dark" : "light"));
  document.documentElement.setAttribute("lang", localStorage.getItem("lang") === "hi" ? "hi" : "en");
})();
