// Makes the site work without internet.
const SHELL = "pyq-shell-v4";
const PAGES = ["", "index", "practice", "custom", "mistakes", "goals", "result", "progress", "bookmarks", "about", "test", "test_preview"].map(p => p ? `${p}.html` : "./");
const FILES = [
  ...PAGES,
  ...["boot", "i18n", "store", "common", "header", "script", "test_script", "result_script", "progress_script", "bookmark_script", "about_script", "practice_script", "mistake_script", "custom_script", "goal_script"].map(f => `js/${f}.js`),
  ...["theme", "header", "styles", "pages", "test_styles"].map(f => `styles/${f}.css`),
  "json/available.json", "icons/jee_mains.webp", "icons/jee_mains9.png", "icons/app-192.png", "icons/app-512.png", "manifest.webmanifest"
];
const OUTSIDE = ["cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com", "app-content.cdn.examgoal.net", "app-content.fly-assets.uk", "imagex.cdn.examgoal.net"];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    await cache.addAll(FILES);
    const url = "https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js";
    try {
      await (await caches.open("pyq-cdn")).put(url, await fetch(url, { mode: "no-cors" }));
    } catch (err) {
      console.log("MathJax not saved: " + err.message);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);

  if (url.origin === location.origin) {
    // newest from internet, saved copy when offline
    e.respondWith((async () => {
      try {
        const response = await fetch(e.request, { cache: "no-cache" });
        if (response.ok) {
          const name = /\/json\/[a-z]+\d+\.json$/.test(url.pathname) ? "pyq-data" : SHELL;
          const copy = response.clone();
          e.waitUntil(caches.open(name).then(c => c.put(e.request, copy)));
        }
        return response;
      } catch (err) {
        return (await caches.match(e.request, { ignoreSearch: true })) || Response.error();
      }
    })());
  } else if (OUTSIDE.includes(url.hostname)) {
    // fonts, maths and pictures: saved copy first
    e.respondWith((async () => {
      const saved = await caches.match(e.request);
      if (saved) return saved;
      const response = await fetch(e.request);
      const copy = response.clone();
      e.waitUntil(caches.open("pyq-cdn").then(c => c.put(e.request, copy)));
      return response;
    })());
  }
});
