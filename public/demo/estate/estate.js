/* Mount Quiet estate preview: step 5 of the load order (after window load and the hero video).
   Two scroll mechanics only. No timelines: everything here reads scroll position. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var mq = matchMedia("(prefers-reduced-motion: reduce)");
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var CROPS = [
    // [name, planting months, harvest months] (0 = January). Typical Jamaican windows; placeholder estate.
    ["Coffee", [4, 5, 6], [7, 8, 9, 10, 11, 0, 1, 2]],
    ["Cocoa", [4, 5], [9, 10, 11, 0, 1, 2]],
    ["Pimento", [5, 6], [6, 7, 8]],
    ["Ginger", [2, 3], [11, 0, 1]],
    ["Yellow yam", [1, 2, 3], [10, 11, 0, 1]]
  ];
  root.classList.add("has-js");

  /* ---------- sound: off by default, room tone under the drone only ---------- */
  var btn = d.getElementById("sound"), hero = d.getElementById("top");
  var audio = null, soundOn = false, heroVisible = true;
  function syncAudio() {
    if (!audio) return;
    if (soundOn && heroVisible) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
    else audio.pause();
  }
  if (btn) {
    btn.hidden = false;
    btn.addEventListener("click", function () {
      soundOn = !soundOn;
      if (soundOn && !audio) {             // created on the first click, never before
        audio = new Audio("/demo/estate/media/room-tone.m4a");
        audio.loop = true; audio.volume = 0.6;
      }
      btn.setAttribute("aria-pressed", String(soundOn));
      btn.lastElementChild.textContent = soundOn ? "Sound on" : "Sound off";
      syncAudio();
    });
  }
  if ("IntersectionObserver" in window && hero) {
    new IntersectionObserver(function (es) {
      heroVisible = es[0].isIntersecting;
      syncAudio();
      var v = window.__heroVideo;        // stop decoding the loop once the hero is off screen
      if (v) { if (heroVisible) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
    }, { threshold: 0 }).observe(hero);
  }

  /* ---------- mechanic 1: season ruler ---------- */
  var season = d.getElementById("season"), track = d.getElementById("track"), ruler = d.getElementById("ruler");
  var bars = ruler ? [].slice.call(ruler.querySelectorAll(".bar")) : [];
  var ticks = ruler ? [].slice.call(ruler.querySelectorAll(".axis span")) : [];
  var roM = d.getElementById("ro-m"), roP = d.getElementById("ro-p"), roH = d.getElementById("ro-h");
  var current = -1;
  function list(i, k) {
    var out = CROPS.filter(function (c) { return c[k].indexOf(i) > -1; }).map(function (c) { return c[0]; });
    return out.length ? out.join(", ") : "Nothing";
  }
  function setMonth(i) {
    if (i === current) return;
    current = i;
    track.style.setProperty("--mi", i);
    bars.forEach(function (b) {
      var r = b.getAttribute("data-m").split("-");
      b.classList.toggle("now", i >= +r[0] && i <= +r[1]);
    });
    ticks.forEach(function (t, k) { t.classList.toggle("now", k === i); });
    roM.textContent = MONTHS[i]; roP.textContent = list(i, 1); roH.textContent = list(i, 2);
  }
  // bars draw in as they enter view, 40 ms stagger. Reduced motion: static, no stagger.
  if (!mq.matches && "IntersectionObserver" in window && ruler) {
    var r = ruler.getBoundingClientRect();
    if (r.top > innerHeight) {           // only arm if the ruler is still below the fold
      ruler.classList.add("armed");
      bars.forEach(function (b, k) { b.style.transitionDelay = k * 40 + "ms"; });
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        bars.forEach(function (b) { b.classList.add("in"); });
        setTimeout(function () { bars.forEach(function (b) { b.style.transitionDelay = ""; }); }, bars.length * 40 + 600);
        io.disconnect();
      }, { threshold: 0.25 });
      io.observe(ruler);
    }
  }

  /* ---------- mechanic 2: trail walk ---------- */
  var walk = d.getElementById("walk");
  // stills are step 5 of the load order: requested only now, and only as the walk comes near
  var stills = [].slice.call(walk.querySelectorAll("img[data-src]"));
  function show(img) {
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    img.removeAttribute("data-src");
  }
  if ("IntersectionObserver" in window) {
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); sio.unobserve(e.target); } });
    }, { rootMargin: "150% 0px" });
    stills.forEach(function (i) { sio.observe(i); });
  } else stills.forEach(show);

  function frame() {
    ticking = false;
    var vh = innerHeight;
    if (mq.matches) { setMonth(new Date().getMonth()); return; } // playhead fixed on today
    // scroll through the pinned season block -> month, snapped to month centres
    var s = season.getBoundingClientRect(), run = s.height - vh;
    var p = run > 0 ? Math.min(1, Math.max(0, -s.top / run)) : 0;
    setMonth(Math.min(11, Math.floor(p * 12)));
    var w = walk.getBoundingClientRect(), wr = w.height - vh;
    var q = wr > 0 ? Math.min(1, Math.max(0, -w.top / wr)) : 0;
    walk.style.setProperty("--walk", q.toFixed(4));
  }
  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll, { passive: true });
  mq.addEventListener && mq.addEventListener("change", function () { current = -1; frame(); });
  frame();

  /* ---------- viewing request: three fields. Concept page: nothing leaves the browser. ---------- */
  var form = d.getElementById("form"), msg = d.getElementById("msg");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = null;
    [].forEach.call(form.elements, function (el) {
      if (!el.name) return;
      var ok = el.checkValidity() && String(el.value).trim() !== "";
      el.setAttribute("aria-invalid", String(!ok));
      if (!ok && !bad) bad = el;
    });
    msg.className = "msg";
    if (bad) {
      msg.textContent = bad.name === "email" ? "Check the email address." : bad.name === "month" ? "Choose a month." : "Add your name.";
      bad.focus();
      return;
    }
    var ref = "MQ-" + String(Math.floor(1000 + Math.random() * 9000));
    msg.className = "msg ok";
    msg.textContent = "Logged as " + ref + ". Concept page: nothing was sent.";
    form.reset();
  });
})();
