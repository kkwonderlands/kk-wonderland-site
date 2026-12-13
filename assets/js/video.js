// K&K Wonderland — the ad video plays inside the front phone of the product card, in place and tilted as the phone is;
// the page stays visible and scrollable. Nothing of the video is requested before the tap. It starts with sound.
(function () {
  "use strict";
  var opener = document.querySelector("[data-video-open]"), player = document.querySelector("[data-cinema]"), front = document.querySelector(".product .dev.front");
  if (!opener || !player || !front) return;   // without this script the button is a plain link to the video file
  var visual = player.parentNode, video = player.querySelector("video"), shot = player.querySelector(".cin-shot"), line = player.querySelector(".cin-line i");
  var bPause = player.querySelector("[data-video-pause]"), bSound = player.querySelector("[data-video-sound]"), bClose = player.querySelector("[data-video-close]");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)"), narrow = window.matchMedia("(max-width: 55.99rem)");
  var open = false, timer = 0, away = false, MOVE = 620;

  function label(btn, alt) { btn.setAttribute("aria-label", btn.getAttribute(alt ? "data-alt" : "data-label")); }
  function sync() {
    player.classList.toggle("paused", video.paused); player.classList.toggle("muted", video.muted);
    label(bPause, video.paused); label(bSound, video.muted);
  }
  // On narrow screens the phone may grow within the card (the tilted frame still fits, and it is never taller than the window),
  // so the text in the video stays readable.
  function playWidth() {
    var w = front.offsetWidth;
    if (narrow.matches) w = Math.max(w, Math.min(visual.clientWidth / 1.15, (window.innerHeight - 96) * 540 / 1170));
    return Math.round(w);
  }
  // Once the phone has its playing size: if part of it is outside the window, bring it into view.
  function settle() { if (open && !inView()) player.scrollIntoView({ block: "center", behavior: reduce.matches ? "auto" : "smooth" }); }
  function inView() { var r = player.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; }

  function show() {
    if (open) return;
    open = true; away = false; window.clearTimeout(timer);
    var cur = front.querySelector(document.body.getAttribute("data-lock") === "locked" ? ".is-locked" : "img");
    shot.src = cur.currentSrc || cur.src;   // already loaded: the player starts as the very same phone, in the same place
    var pw = playWidth();
    visual.style.setProperty("--pw", pw + "px"); visual.classList.toggle("grown", pw > front.offsetWidth);
    player.hidden = false;
    front.style.visibility = opener.style.visibility = "hidden";
    void player.offsetWidth;
    player.classList.add("on"); visual.classList.add("playing");
    document.body.classList.add("video-on");   // the lock demo and its status line step aside while the video plays
    line.style.transform = "scaleX(0)";
    video.poster = player.getAttribute("data-poster"); video.src = player.getAttribute("data-src"); video.muted = false;   // starts with sound; the speaker button turns it off
    var p = video.play();
    // A browser that refuses sound gets the video muted instead; if that fails too, the play button of the player shows it.
    if (p && p.catch) p.catch(function () { video.muted = true; var q = video.play(); if (q && q.catch) q.catch(sync); });
    sync();
    bPause.focus({ preventScroll: true });
    timer = window.setTimeout(settle, reduce.matches ? 0 : MOVE);
  }
  function hide() {
    if (!open) return;
    open = false; window.clearTimeout(timer);
    var hadFocus = player.contains(document.activeElement);
    video.pause(); player.classList.remove("on"); visual.classList.remove("playing"); document.body.classList.remove("video-on");
    timer = window.setTimeout(function () {
      if (open) return;
      player.hidden = true;
      front.style.visibility = opener.style.visibility = "";
      video.removeAttribute("src"); video.removeAttribute("poster"); video.load();   // stops any download still running
      if (hadFocus) opener.focus({ preventScroll: true });
    }, reduce.matches ? 0 : MOVE);
  }
  function toggle() { away = false; if (video.paused) video.play(); else video.pause(); }

  opener.addEventListener("click", function (e) { e.preventDefault(); show(); });
  player.addEventListener("transitionend", function (e) { if (e.target === player && e.propertyName === "width") settle(); });
  bClose.addEventListener("click", hide);
  bPause.addEventListener("click", toggle);
  video.addEventListener("click", toggle);
  bSound.addEventListener("click", function () { video.muted = !video.muted; });
  ["play", "pause", "volumechange"].forEach(function (n) { video.addEventListener(n, sync); });
  video.addEventListener("ended", hide);
  video.addEventListener("error", function () { if (open && video.getAttribute("src")) hide(); });
  video.addEventListener("timeupdate", function () {
    if (!video.duration) return;
    line.style.transform = "scaleX(" + (video.currentTime / video.duration).toFixed(4) + ")";
    if (video.currentTime >= video.duration - 0.05) hide();   // some browsers stall on the last frame instead of firing "ended"
  });
  document.addEventListener("keydown", function (e) { if (open && e.key === "Escape") { e.preventDefault(); hide(); } });
  // Scrolled out of sight: the video pauses, and goes on when the phone is back in view.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      if (!open) return;
      var seen = es[es.length - 1].intersectionRatio >= 0.4;
      if (!seen && !video.paused) { video.pause(); away = true; }
      else if (seen && away) { away = false; video.play(); }
    }, { threshold: [0, 0.4, 1] }).observe(player);
  }
})();
