// K&K Wonderland — theme switch and the tappable lock demo. No network, no cookies.
(function () {
  "use strict";
  var root = document.documentElement;

  // Light/dark: follows the system until the visitor picks one; the pick is kept in localStorage.
  var themeBtn = document.querySelector("[data-theme-toggle]");
  function currentTheme() {
    return root.getAttribute("data-theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) { /* private mode: pick lasts for this page */ }
    });
  }

  // Language menu: close on a click outside and on Escape (it opens and closes without script anyway).
  var lang = document.querySelector("details.lang");
  if (lang) {
    // A language picked here is remembered (localStorage "lang"); the root page then stops guessing from the browser language.
    lang.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[data-lang]");
      if (a) { try { localStorage.setItem("lang", a.getAttribute("data-lang")); } catch (err) { /* private mode */ } }
    });
    document.addEventListener("click", function (e) { if (lang.open && !lang.contains(e.target)) lang.open = false; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && lang.open) { lang.open = false; lang.querySelector("summary").focus(); } });
  }

  // Lock demo: a button (the phone screen on the app page, the lock on the home page) switches the whole page between free and locked.
  var screen = document.querySelector("[data-lock-toggle]");
  var state = document.querySelector("[data-lock-state]");
  if (screen && state) {
    screen.addEventListener("click", function () {
      var locked = document.body.getAttribute("data-lock") !== "locked";
      document.body.setAttribute("data-lock", locked ? "locked" : "free");
      screen.setAttribute("aria-pressed", locked ? "true" : "false");
      state.textContent = locked ? state.getAttribute("data-locked") : state.getAttribute("data-free");
    });
  }
})();
