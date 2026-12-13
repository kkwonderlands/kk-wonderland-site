// K&K Wonderland — home page motion. Own work, no library, no network.
// The lights in the stage circle the studio's mark; closing the lock on the product card (site.js sets body[data-lock]) brings them to rest.
// With prefers-reduced-motion one still frame is drawn and nothing follows pointer or scroll.
(function () {
  "use strict";
  var stage = document.querySelector(".stage");
  if (!stage) return;
  var root = document.documentElement, body = document.body;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var canvas = stage.querySelector(".sky"), ctx = canvas.getContext("2d");
  var emblem = document.querySelector(".emblem"), mark = stage.querySelector(".mark");
  var product = document.querySelector(".product"), visual = document.querySelector(".visual");
  root.classList.add("fx");

  // ---- the mark assembles when the visitor actually sees the page; a click or tap plays it again ----
  // (A phone often paints late or restores a tab: an animation that starts with the stylesheet is over before anybody looks.)
  function assemble() { mark.classList.remove("wait", "play"); void mark.offsetWidth; mark.classList.add("play"); }
  mark.addEventListener("click", assemble);
  if (!reduce) {
    var timer = 0, hiddenAt = 0;
    var later = function () {
      window.clearTimeout(timer); mark.classList.remove("play"); mark.classList.add("wait");
      if (document.visibilityState === "hidden") return;   // visibilitychange starts it
      timer = window.setTimeout(assemble, 600);
    };
    mark.classList.remove("play"); mark.classList.add("wait");
    if (document.readyState === "complete") later(); else window.addEventListener("load", later);
    window.addEventListener("pageshow", function (e) { if (e.persisted) later(); });
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") { hiddenAt = Date.now(); return; }
      if (mark.classList.contains("wait") || (hiddenAt && Date.now() - hiddenAt > 20000)) later();
    });
  }

  // ---- reveal on scroll ----
  var items = [].slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // ---- lights ----
  function disc(rgb) {       // soft bokeh disc, like the circles in the app's store pictures
    var s = document.createElement("canvas"); s.width = s.height = 128;
    var g = s.getContext("2d"), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(" + rgb + ",0.55)"); gr.addColorStop(0.72, "rgba(" + rgb + ",0.5)");
    gr.addColorStop(0.86, "rgba(" + rgb + ",0.2)"); gr.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return s;
  }
  function spark(rgb) {      // small glowing point
    var s = document.createElement("canvas"); s.width = s.height = 64;
    var g = s.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.18, "rgba(" + rgb + ",0.85)");
    gr.addColorStop(0.5, "rgba(" + rgb + ",0.18)"); gr.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return s;
  }
  var FREE = ["77,184,255", "126,96,255", "196,128,255", "120,226,255"];
  var LOCK = ["255,122,92", "255,78,116", "206,96,255", "255,186,96"];
  var SPR = { free: [FREE.map(disc), FREE.map(spark)], lock: [LOCK.map(disc), LOCK.map(spark)] };

  var seedN = 20261213;
  function rnd() { seedN = (seedN * 1664525 + 1013904223) >>> 0; return seedN / 4294967296; }
  var W = 0, H = 0, cx = 0, cy = 0, R = 0, parts = [];
  function seed() {
    var n = W < 700 ? 48 : 110, i;
    parts = [];
    for (i = 0; i < n; i++) {
      var big = i % 5 === 0;
      parts.push({
        a: rnd() * 6.2832, r: 0.14 + Math.pow(rnd(), 0.8) * 0.95, big: big,
        s: big ? 40 + rnd() * 120 : 6 + rnd() * 16, d: big ? 0.25 + rnd() * 0.45 : 0.5 + rnd(),
        c: i % 4, tw: rnd() * 6.2832, tws: 0.5 + rnd() * 1.7, al: big ? 0.2 + rnd() * 0.24 : 0.5 + rnd() * 0.5
      });
    }
  }
  function measure() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), sr = stage.getBoundingClientRect(), mr = mark.getBoundingClientRect();
    W = Math.round(sr.width); H = Math.round(sr.height);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = mr.left - sr.left + mr.width / 2; cy = mr.top - sr.top + mr.height / 2;   // the lights circle the mark
    R = Math.max(W, H) * 0.72;
    if (!parts.length) seed();
  }

  var touching = false, rest = 0, t = 0, spin = 1, mix = 0, px = 0, py = 0, tpx = 0, tpy = 0, sp = 0, ex = 0, ey = 0, tex = 0, tey = 0;
  function draw(dt) {
    var i, p, x, y, al, kind, size;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      p.a += dt * spin * 0.075 * (0.35 + p.d) / (p.r + 0.3);
      x = cx + Math.cos(p.a) * p.r * R * 1.2 - px * 46 * p.d;
      y = cy + Math.sin(p.a) * p.r * R * 0.78 - py * 34 * p.d - sp * 260 * p.d;
      al = p.al * (0.62 + 0.38 * Math.sin(t * p.tws + p.tw));   // every light twinkles on its own beat
      kind = p.big ? 0 : 1; size = p.s;
      if (mix < 0.995) { ctx.globalAlpha = al * (1 - mix); ctx.drawImage(SPR.free[kind][p.c], x - size, y - size, size * 2, size * 2); }
      if (mix > 0.005) { ctx.globalAlpha = al * mix; ctx.drawImage(SPR.lock[kind][p.c], x - size, y - size, size * 2, size * 2); }
    }
    ctx.globalAlpha = 1;
  }

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { return v * v * (3 - 2 * v); }
  var lastSp = -1, lastCp = -1;
  function scrollVars() {
    var vh = window.innerHeight;
    sp = clamp(window.scrollY / (H || 1));
    if (Math.abs(sp - lastSp) > 0.001) { stage.style.setProperty("--sp", sp.toFixed(3)); lastSp = sp; }
    if (visual) {
      var r = visual.getBoundingClientRect();
      var cp = ease(clamp((vh - r.top - r.height * 0.15) / (vh * 0.62)));
      if (Math.abs(cp - lastCp) > 0.001) { product.style.setProperty("--cp", cp.toFixed(3)); lastCp = cp; }
    }
  }

  var last = 0;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; t += dt;
    var locked = body.getAttribute("data-lock") === "locked";
    spin += ((locked ? 0 : 1) - spin) * Math.min(1, dt * 2.4);
    mix += ((locked ? 1 : 0) - mix) * Math.min(1, dt * 3);
    if (!fine) { tex = Math.sin(t * 0.55) * 0.55; tey = Math.cos(t * 0.42) * 0.45; }   // touch devices: the lock sways on its own
    var quick = touching ? 14 : 5;
    px += (tpx - px) * Math.min(1, dt * quick); py += (tpy - py) * Math.min(1, dt * quick);
    // the mark follows the mouse; on touch devices it sways and also follows the finger or the tilt of the phone
    var calm = touching ? 0 : 1;   // a finger takes over from the idle sway
    var mx = fine ? px : ex * calm + px * 1.7, my = fine ? py : ey * calm + py * 1.7;
    mark.style.setProperty("--ry", (mx * 20).toFixed(2) + "deg"); mark.style.setProperty("--rx", (-my * 16).toFixed(2) + "deg");
    ex += (tex - ex) * Math.min(1, dt * 5); ey += (tey - ey) * Math.min(1, dt * 5);
    if (emblem) { emblem.style.setProperty("--ry", (ex * 22).toFixed(2) + "deg"); emblem.style.setProperty("--rx", (-ey * 18).toFixed(2) + "deg"); }
    scrollVars();
    if (sp < 1) draw(dt);
    window.requestAnimationFrame(frame);
  }

  measure();
  window.addEventListener("resize", function () { measure(); if (reduce) draw(0); });
  if (reduce) {
    draw(0);
    new MutationObserver(function () { mix = body.getAttribute("data-lock") === "locked" ? 1 : 0; draw(0); })
      .observe(body, { attributes: true, attributeFilter: ["data-lock"] });
    return;
  }
  window.addEventListener("load", measure);
  window.requestAnimationFrame(frame);

  if (!fine) {
    // The mark leans towards the finger, also while the page is being scrolled; without a finger it follows the tilt of the phone.
    var b0 = null, g0 = null;
    var unit = function (v) { return v < -1 ? -1 : v > 1 ? 1 : v; };
    var follow = function (e) {
      var f = e.touches[0];
      if (!f) return;
      touching = true; window.clearTimeout(rest);
      tpx = unit((f.clientX / window.innerWidth - 0.5) * 2.4);   // from the middle of the screen, so both sides lean alike
      tpy = unit((f.clientY / window.innerHeight - 0.5) * 2.4);
    };
    var release = function () {   // the lean stays for a moment, then the mark settles
      window.clearTimeout(rest);
      rest = window.setTimeout(function () { touching = false; tpx = 0; tpy = 0; }, 900);
    };
    window.addEventListener("touchstart", follow, { passive: true });
    window.addEventListener("touchmove", follow, { passive: true });
    window.addEventListener("touchend", release, { passive: true });
    window.addEventListener("touchcancel", release, { passive: true });
    window.addEventListener("deviceorientation", function (e) {
      if (touching || e.beta === null || e.gamma === null) return;
      if (b0 === null) { b0 = e.beta; g0 = e.gamma; }
      b0 += (e.beta - b0) * 0.01; g0 += (e.gamma - g0) * 0.01;   // the way the phone is held becomes the new middle
      tpx = unit((e.gamma - g0) / 18); tpy = unit((e.beta - b0) / 18);
    });
  }

  if (fine) {
    stage.addEventListener("pointermove", function (e) {
      var r = stage.getBoundingClientRect();
      tpx = ((e.clientX - r.left) / r.width - 0.5) * 2; tpy = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    stage.addEventListener("pointerleave", function () { tpx = 0; tpy = 0; });
    if (product) {
      product.addEventListener("pointermove", function (e) {
        var r = product.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
        product.classList.add("tracking"); tex = (nx - 0.5) * 2; tey = (ny - 0.5) * 2;
        product.style.setProperty("--mx", (nx * 100).toFixed(1) + "%"); product.style.setProperty("--my", (ny * 100).toFixed(1) + "%");
        product.style.setProperty("--try", ((nx - 0.5) * 5).toFixed(2) + "deg"); product.style.setProperty("--trx", ((0.5 - ny) * 4).toFixed(2) + "deg");
        product.style.setProperty("--tx", ((0.5 - nx) * 26).toFixed(1)); product.style.setProperty("--ty", ((0.5 - ny) * 20).toFixed(1));
      });
      product.addEventListener("pointerleave", function () {
        product.classList.remove("tracking"); tex = 0; tey = 0;
        ["--try", "--trx"].forEach(function (k) { product.style.setProperty(k, "0deg"); });
        product.style.setProperty("--tx", "0"); product.style.setProperty("--ty", "0");
        product.style.setProperty("--mx", "70%"); product.style.setProperty("--my", "0%");
      });
    }
  }
})();
