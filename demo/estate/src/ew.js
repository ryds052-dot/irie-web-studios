/* Mount Quiet: interaction engine for the ELSEWHERE layout (MIT, OpenLandingPage). No dependencies; Lenis is optional. */
(function () {
  "use strict";
  var d = document, w = window, root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var mq = w.matchMedia("(prefers-reduced-motion: reduce)");
  var RM = mq.matches;
  var FINE = w.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var prog = function (v, a, b) { return clamp((v - a) / (b - a), 0, 1); };
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var fmt = function (n) { return Math.round(n).toLocaleString("en-GB"); };
  var TOTAL = 40;

  var vw = 0, vh = 0, sy = 0, lastY = 0, docH = 0;

  /* ---------- lazy images ---------- */
  function show(img) {
    if (!img.dataset.src) return;
    img.decoding = "async";
    if (img.dataset.srcset) { img.srcset = img.dataset.srcset; img.removeAttribute("data-srcset"); }
    img.src = img.dataset.src;
    img.removeAttribute("data-src");
  }
  var lazy = $$("img[data-src]");
  if ("IntersectionObserver" in w) {
    var lio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { $$("img[data-src]", e.target).forEach(show); lio.unobserve(e.target); } });
    }, { rootMargin: "120% 0px" });
    $$(".ew-walk-photo, .ew-threshold, .ew-room-photo, .ew-season-frame, .ew-plate-band").forEach(function (el) { lio.observe(el); });
  } else lazy.forEach(show);

  /* ---------- reveals, count-ups, marquee ---------- */
  function countUp(el) {
    var to = +el.dataset.count, suf = el.dataset.suffix || "", out = el.firstElementChild;
    if (!out || RM || !to) return;
    var t0 = performance.now(), dur = 1400;
    (function tick(t) {
      var k = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 4);
      out.textContent = fmt(to * e) + suf;
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }
  if ("IntersectionObserver" in w) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.setAttribute("data-in", "true");
        $$(".ew-count[data-count]", el).forEach(countUp);
        rio.unobserve(el);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.01 });
    $$("[data-reveal], .ew-absent-item").forEach(function (el) { rio.observe(el); });
    var mio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.setAttribute("data-running", e.isIntersecting ? "true" : "false"); });
    });
    $$(".ew-marquee").forEach(function (el) { mio.observe(el); });
  } else {
    $$("[data-reveal], .ew-absent-item").forEach(function (el) { el.setAttribute("data-in", "true"); });
  }

  /* ---------- header: state, progress, readout, nav blaze ---------- */
  var header = $("[data-ew-header]");
  var nav = $("[data-ew-navbar]");
  var navLinks = $$("[data-ew-nav]");
  var navBlaze = $(".ew-nav-blaze");
  var meter = $("[data-ew-meter]");
  var readout = $("[data-ew-readout]");
  var sections = navLinks.map(function (a) { return d.getElementById(a.dataset.ewNav); });
  var menuOpen = false;

  function setNav(id) {
    if (nav.getAttribute("data-active") === id) return;
    nav.setAttribute("data-active", id);
    navLinks.forEach(function (a) {
      var on = a.dataset.ewNav === id;
      on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
      if (on && navBlaze) {
        nav.style.setProperty("--ew-nav-x", a.offsetLeft + 12 + "px");
        nav.style.setProperty("--ew-nav-s", ((a.offsetWidth - 24) / 100).toFixed(3));
      }
    });
  }

  /* ---------- hero ---------- */
  var hero = $("[data-ew-hero]");
  var heroH = 0;

  /* ---------- walk ---------- */
  var walk = $("[data-ew-walk]");
  var posts = $$("[data-ew-post]");
  var walked = $("[data-ew-walked]");
  var anchors = [];
  function measureWalk() {
    anchors = posts.map(function (p) {
      var r = p.getBoundingClientRect();
      return { y: r.top + sy - 0.55 * vh, m: +p.dataset.metres, el: p, bars: +$(".ew-bars", p).dataset.bars };
    });
  }
  function metresAt(y) {
    if (!anchors.length) return 0;
    if (y <= anchors[0].y) return 0;
    for (var i = 1; i < anchors.length; i++) {
      var a = anchors[i - 1], b = anchors[i];
      if (y < b.y) return a.m + (b.m - a.m) * prog(y, a.y, b.y);
    }
    return TOTAL;
  }
  var lastM = -1, lastBars = -1;
  function updateWalk() {
    var m = Math.round(metresAt(sy));
    if (m === lastM) return;
    lastM = m;
    var bars = 4;
    anchors.forEach(function (a) {
      var on = m >= a.m;
      a.el.setAttribute("data-reached", on ? "true" : "false");
      if (on) bars = a.bars;
    });
    walk.style.setProperty("--ew-trail", (m / TOTAL).toFixed(4));
    if (walked) walked.textContent = m + " min";
    readout.textContent = m >= TOTAL ? "At the pavilion" : (TOTAL - m) + " min to the pavilion";
    if (bars !== lastBars) {
      lastBars = bars;
      meter.setAttribute("data-bars", bars);
      meter.title = bars ? bars + (bars === 1 ? " bar" : " bars") + " of signal" : "No signal";
    }
  }

  /* ---------- threshold: push in over the hill ---------- */
  var th = $("[data-ew-threshold]");
  var stage = $("[data-ew-stage]");
  var world = $(".ew-th-world");
  var interior = $(".ew-th-interior");
  var interiorIn = $(".ew-th-interior-in");
  var thTop = 0, thLen = 1, door = null, beat = -1, thOn = !RM;
  /* The "door" is a patch of canopy on the crest in the world frame: centre and size as fractions of the stage. */
  function measureTh() {
    var r = th.getBoundingClientRect();
    thTop = r.top + sy;
    thLen = Math.max(1, th.offsetHeight - vh);
    var W = stage.clientWidth || vw, H = stage.clientHeight || vh;
    var cx = (vw / vh > 1 ? 0.62 : 0.56) * W, cy = 0.46 * H;
    var dw = Math.min(W, H) * 0.34, dh = dw * 1.3;
    door = { W: W, H: H, cx: cx, cy: cy, w: dw, h: dh,
      sEnd: 1 };
    world.style.setProperty("--ew-ox", (cx / W * 100).toFixed(2) + "%");
    world.style.setProperty("--ew-oy", (cy / H * 100).toFixed(2) + "%");
    interiorIn.style.transformOrigin = cx + "px " + cy + "px";
  }
  function updateTh() {
    var p = clamp((sy - thTop) / thLen, 0, 1);
    var b = p < 0.3 ? 0 : p < 0.7 ? 1 : 2;
    if (b !== beat) { beat = b; stage.setAttribute("data-beat", b); }
    if (!thOn || !door) return;
    if (sy < thTop - vh || sy > thTop + thLen + vh) return;
    /* No big zoom: the aerial drifts in a touch, then the interior opens from a window on the ridge to the full frame. */
    var k = ease(prog(p, 0.08, 0.84));
    world.style.setProperty("--ew-ws", (1 + 0.06 * k).toFixed(4));
    var o = ease(prog(p, 0.4, 0.8)), r = 1 - o;
    var t = door.cy - door.h / 2, l = door.cx - door.w / 2;
    var bm = door.H - (door.cy + door.h / 2), rr = door.W - (door.cx + door.w / 2);
    var arch = (door.w / 2 * r).toFixed(1) + "px";
    interior.style.setProperty("--ew-clip", (t * r).toFixed(1) + "px " + (rr * r).toFixed(1) + "px " + (bm * r).toFixed(1) + "px " + (l * r).toFixed(1) + "px round " + arch + " " + arch + " 0 0");
    world.style.setProperty("--ew-dim", (0.7 * prog(p, 0.3, 0.6) * (1 - o * 0.5)).toFixed(3));
    interior.style.setProperty("--ew-io", prog(p, 0.34, 0.44).toFixed(3));
    interiorIn.style.setProperty("--ew-is", "1");
  }

  /* ---------- scroll loop ---------- */
  var ticking = false;
  function frame() {
    ticking = false;
    sy = w.scrollY || w.pageYOffset;
    var max = Math.max(1, docH - vh);
    root.style.setProperty("--ew-page", (sy / max).toFixed(4));
    if (!menuOpen) {
      var st = sy < 40 ? "top" : sy > lastY + 2 && sy > 400 ? "hidden" : sy < lastY - 2 ? "up" : header.getAttribute("data-state");
      if (st === "top" && header.getAttribute("data-state") !== "top") st = "top";
      header.setAttribute("data-state", st);
    }
    lastY = sy;
    if (!RM) {
      hero.style.setProperty("--ew-hero", prog(sy, 0, heroH).toFixed(4));
    }
    var away = sy > heroH + 4;
    if (hero.getAttribute("data-away") !== String(away)) {
      hero.setAttribute("data-away", String(away));
      var v = w.EWvideo;
      if (v) away || d.hidden ? v.pause() : v.play().catch(function () {});
    }
    updateWalk();
    updateTh();
    var id = "none";
    sections.forEach(function (s) { if (s && s.getBoundingClientRect().top < vh * 0.45) id = s.id; });
    if (sy < heroH * 0.5) id = "none";
    setNav(id);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  function measure() {
    vw = w.innerWidth; vh = w.innerHeight;
    sy = w.scrollY || w.pageYOffset;
    docH = root.scrollHeight;
    heroH = hero.offsetHeight;
    measureWalk();
    measureTh();
    lastM = -1; beat = -1; nav.removeAttribute("data-active");
    frame();
  }
  var rt;
  w.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(measure, 120); });
  w.addEventListener("scroll", onScroll, { passive: true });
  d.addEventListener("visibilitychange", function () {
    var v = w.EWvideo;
    if (!v) return;
    d.hidden || hero.getAttribute("data-away") === "true" ? v.pause() : v.play().catch(function () {});
  });
  if ("ResizeObserver" in w) new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(measure, 120); }).observe(d.body);

  /* ---------- pointer: hero lean, magnetic button, logbook light ---------- */
  if (FINE && !RM) {
    var lean = 0;
    hero.addEventListener("pointermove", function (e) {
      if (lean) return;
      lean = requestAnimationFrame(function () {
        lean = 0;
        hero.style.setProperty("--ew-px", ((e.clientX / vw) * 2 - 1).toFixed(3));
        hero.style.setProperty("--ew-py", ((e.clientY / vh) * 2 - 1).toFixed(3));
      });
    });
    $$(".ew-magnetic").forEach(function (m) {
      var inner = m.firstElementChild;
      m.addEventListener("pointermove", function (e) {
        var r = m.getBoundingClientRect();
        var x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
        m.style.transition = "transform .2s cubic-bezier(.22,1,.36,1)";
        m.style.transform = "translate(" + (x * 0.28).toFixed(1) + "px," + (y * 0.36).toFixed(1) + "px)";
        if (inner) inner.style.transform = "translate(" + (x * 0.08).toFixed(1) + "px," + (y * 0.1).toFixed(1) + "px)";
      });
      m.addEventListener("pointerleave", function () {
        m.style.transition = "transform .9s cubic-bezier(.34,1.56,.64,1)";
        m.style.transform = "";
        if (inner) inner.style.transform = "";
      });
    });
    $$(".ew-entry").forEach(function (en) {
      en.addEventListener("pointermove", function (e) {
        var r = en.getBoundingClientRect();
        en.style.setProperty("--mx", (e.clientX - r.left).toFixed(0) + "px");
        en.style.setProperty("--my", (e.clientY - r.top).toFixed(0) + "px");
      });
    });
  }

  /* ---------- menu ---------- */
  var toggle = $(".ew-menu-toggle");
  var menu = $("#ew-menu");
  function setMenu(open, noFocus) {
    menuOpen = open;
    toggle.setAttribute("aria-expanded", String(open));
    $(".ew-sr", toggle).textContent = open ? "Close menu" : "Open menu";
    menu.setAttribute("data-open", String(open));
    header.setAttribute("data-menu", String(open));
    open ? menu.removeAttribute("inert") : menu.setAttribute("inert", "");
    root.classList.toggle("ew-locked", open);
    if (w.EW.l) open ? w.EW.l.stop() : w.EW.l.start();
    if (open) { header.setAttribute("data-state", "up"); setTimeout(function () { var a = $("a", menu); a && a.focus(); }, 60); }
    else if (!noFocus) toggle.focus();
  }
  toggle.addEventListener("click", function () { setMenu(!menuOpen); });
  d.addEventListener("keydown", function (e) {
    if (!menuOpen) return;
    if (e.key === "Escape") { e.preventDefault(); setMenu(false); return; }
    if (e.key !== "Tab") return;
    var f = [toggle].concat($$("a", menu));
    var i = f.indexOf(d.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });

  /* ---------- in-page links ---------- */
  d.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href").slice(1);
    var t = id ? d.getElementById(id) : null;
    if (!t) return;
    e.preventDefault();
    if (menuOpen) setMenu(false, true);
    root.setAttribute("data-ew-layout", "all");
    requestAnimationFrame(function () {
      measure();
      var y = id === "top" ? 0 : t.getBoundingClientRect().top + w.scrollY - (id === "hill" ? 0 : 72);
      if (w.EW.l) w.EW.l.scrollTo(y, { duration: 1.4 });
      else w.scrollTo({ top: y, behavior: RM ? "auto" : "smooth" });
      history.replaceState(null, "", "#" + id);
      if (id !== "top") { t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); }
    });
  });

  /* ---------- seasons ---------- */
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var ORDER = ["dry", "summer", "rainy"];
  var SEASON = {
    dry: { name: "Dry season", span: "December to April", first: 1,
      valley: "Clear, cool highland air. The canopy holds the morning and the view runs north to the sea.",
      bring: "Lantern light on stone after dark." },
    summer: { name: "Summer", span: "May to August", first: 5,
      valley: "Long days on the ridge. The spring and the gully stay cool under the canopy.",
      bring: "Exposed rafters at dusk." },
    rainy: { name: "Rainy season", span: "September to November", first: 9,
      valley: "Mist in the canopy. The spring and the gully run full.",
      bring: "Glass to the drop, the forest dripping below." }
  };
  var seasonOf = function (m) { return m >= 5 && m <= 8 ? "summer" : m >= 9 && m <= 11 ? "rainy" : "dry"; };
  function daylight(m) {
    var doy = [15, 46, 74, 105, 135, 166, 196, 227, 258, 288, 319, 349][m - 1];
    var lat = 18.4 * Math.PI / 180;
    var dec = 23.44 * Math.PI / 180 * Math.sin(2 * Math.PI * (284 + doy) / 365);
    var hrs = 24 / Math.PI * Math.acos(-Math.tan(lat) * Math.tan(dec));
    var hh = Math.floor(hrs), mm = Math.round((hrs - hh) * 60);
    if (mm === 60) { hh++; mm = 0; }
    return hh + " h " + mm + " min";
  }
  var season = $(".ew-season");
  var ruler = $("#ew-month");
  var ticks = $$(".ew-ruler-ticks span");
  var plates = $$(".ew-season-plate");
  var tabs = $$('input[name="ew-season"]');
  var sel = $("#ew-stay-month");
  var panel = $(".ew-stay-panel");
  var cur = { month: +ruler.value, season: season.dataset.season };
  var wasT;
  function setText(el, t) { if (el && el.textContent !== t) el.textContent = t; }
  function retick(el, t) {
    if (!el || el.textContent === t) return;
    el.textContent = t;
    if (!RM) { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; }
  }
  function setMonth(m, from) {
    m = clamp(Math.round(m), 1, 12);
    var sn = seasonOf(m), S = SEASON[sn];
    if (from !== "ruler") ruler.value = m;
    if (from !== "select") sel.value = String(m);
    ruler.setAttribute("aria-valuetext", MONTHS[m - 1] + ", " + S.name.toLowerCase());
    ticks.forEach(function (t, i) { t.setAttribute("data-current", String(i === m - 1)); });
    retick($("[data-ew-month-name]"), MONTHS[m - 1]);
    setText($("[data-ew-month-season]"), S.name);
    setText($('[data-ew-f="daylight"]'), daylight(m));
    setText($('[data-ew-f="valley"]'), S.valley);
    setText($('[data-ew-f="bring"]'), S.bring);
    setText($("[data-ew-select-season]"), S.name);
    panel.setAttribute("data-season", sn);
    cur.month = m;
    if (sn !== cur.season) {
      var dir = ORDER.indexOf(sn) > ORDER.indexOf(cur.season) ? "forward" : "back";
      plates.forEach(function (p) {
        var on = p.dataset.plate === sn, was = p.dataset.plate === cur.season;
        p.setAttribute("data-active", String(on));
        p.setAttribute("data-was", String(was));
        p.setAttribute("aria-hidden", String(!on));
        if (on) $$("img[data-src]", p).forEach(show);
      });
      season.setAttribute("data-dir", dir);
      season.setAttribute("data-season", sn);
      season.setAttribute("data-switched", "false");
      void season.offsetWidth;
      season.setAttribute("data-switched", "true");
      clearTimeout(wasT);
      wasT = setTimeout(function () { plates.forEach(function (p) { p.setAttribute("data-was", "false"); }); }, 1000);
      var cap = $("[data-ew-season-caption]");
      cap.textContent = S.name + " · " + S.span;
      if (!RM) { cap.style.animation = "none"; void cap.offsetWidth; cap.style.animation = ""; }
      tabs.forEach(function (t) { t.checked = t.value === sn; });
      cur.season = sn;
    }
    summary();
  }
  ruler.addEventListener("input", function () { setMonth(+ruler.value, "ruler"); });
  sel.addEventListener("change", function () { setMonth(+sel.value, "select"); });
  tabs.forEach(function (t) {
    t.addEventListener("change", function () { if (t.checked && seasonOf(cur.month) !== t.value) setMonth(SEASON[t.value].first, "tab"); });
  });
  ticks.forEach(function (t, i) {
    t.style.cursor = "pointer";
    t.addEventListener("click", function () { setMonth(i + 1); });
  });

  /* ---------- viewing panel ---------- */
  var WORDS = ["one", "two", "three", "four", "five", "six"];
  var people = 2, MAXP = 6;
  var peopleOut = $("[data-ew-people]");
  var steps = $$(".ew-step");
  var ACRES = { "0.25": "¼ acre", "0.5": "½ acre", "1": "1+ acre" };
  var AWORD = { "0.25": "about a quarter acre", "0.5": "about half an acre", "1": "an acre or more" };
  function walkChoice() { var r = $('input[name="ew-walk"]:checked'); return r ? r.value : "0.5"; }
  function summary() {
    var a = walkChoice();
    setText($('[data-ew-q="walk-label"]'), "Ridge place");
    retick($('[data-ew-q="walk"]'), ACRES[a]);
    var tot = $('[data-ew-q="total"]');
    if (tot) retick(tot, "$" + fmt(+a * 100000) + (a === "1" ? "+" : ""));
    setText($("[data-ew-summary]"), "A viewing in " + MONTHS[cur.month - 1] + ", for " + WORDS[people - 1] + ", " +
      AWORD[a] + (w.EW_PLACE ? ", starting at place " + w.EW_PLACE : "") + ". Or call +1 876 520 6119.");
    var hf = function (n, v) { var el = document.querySelector('.ew-hold-form input[name="' + n + '"]'); if (el) el.value = v; };
    hf("month", MONTHS[cur.month - 1]); hf("party", String(people)); hf("size", ACRES[a]);
    hf("indicative", "$" + fmt(+a * 100000) + (a === "1" ? "+" : "")); hf("place", w.EW_PLACE || "");
  }
  function setPeople(n) {
    people = clamp(n, 1, MAXP);
    retick(peopleOut, String(people));
    steps[0].disabled = people <= 1;
    steps[1].disabled = people >= MAXP;
    summary();
  }
  steps.forEach(function (b) { b.addEventListener("click", function () { setPeople(people + +b.dataset.step); }); });
  $$('input[name="ew-walk"]').forEach(function (r) { r.addEventListener("change", summary); });

  /* ---------- form ---------- */
  var hold = $(".ew-hold");
  var form = $(".ew-hold-form");
  var fields = $(".ew-fields");
  var tag = $(".ew-tag");
  var submit = $(".ew-hold-submit");
  var note = $("#ew-note"), hint = $("#ew-note-hint");
  var shake = "b";
  function fnv(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(36).toUpperCase().slice(-5).padStart(5, "0");
  }
  function err(input, msg) {
    var f = input.closest(".ew-field");
    f.setAttribute("data-invalid", String(!!msg));
    $(".ew-field-error", f).textContent = msg || "";
    msg ? input.setAttribute("aria-invalid", "true") : input.removeAttribute("aria-invalid");
    return !msg;
  }
  function check(input) {
    var v = input.value.trim();
    if (input.name === "name") return err(input, v ? "" : "Tell us who is coming.");
    if (input.name === "email") return err(input, !v ? "We need an email for the parcel plans." : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "That email does not look right.");
    if (input.name === "note") return err(input, input.value.length > 280 ? "Keep it to 280 characters." : "");
    if (input.name === "phone") return err(input, !v ? "A number for WhatsApp or a call." : /^[+()\d][\d\s().-]{5,24}$/.test(v) ? "" : "That number does not look right.");
    return true;
  }
  note.addEventListener("input", function () {
    hint.textContent = note.value.length + " / 280";
    if (note.closest(".ew-field").getAttribute("data-invalid") === "true") check(note);
  });
  $$(".ew-field input, .ew-field textarea", form).forEach(function (i) {
    i.addEventListener("blur", function () { if (i.value) check(i); });
    i.addEventListener("input", function () { if (i.closest(".ew-field").getAttribute("data-invalid") === "true") check(i); });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (submit.getAttribute("data-busy") === "true") return;
    var bad = $$(".ew-field input, .ew-field textarea", form).filter(function (i) { return !check(i); });
    if (bad.length) {
      shake = shake === "a" ? "b" : "a";
      if (!RM) fields.setAttribute("data-shake", shake);
      bad[0].focus();
      return;
    }
    submit.setAttribute("data-busy", "true");
    submit.setAttribute("aria-disabled", "true");
    var alertEl = $(".ew-form-alert");
    alertEl.hidden = true;
    var done = function () { submit.setAttribute("data-busy", "false"); submit.removeAttribute("aria-disabled"); };
    var fail = function () {
      done();
      alertEl.innerHTML = 'That did not go through. Please try again, or call or WhatsApp <a href="tel:+18765206119">+1 876 520 6119</a>.';
      alertEl.hidden = false;
    };
    var ctl = "AbortController" in w ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" }, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { clearTimeout(to); if (!r.ok) throw new Error(String(r.status)); return r; })
      .then(function () {
      done();
      var name = $("#ew-name").value.trim(), first = name.split(/\s+/)[0];
      var ref = "EF-" + fnv(name.toLowerCase() + "|" + $("#ew-email").value.trim().toLowerCase() + "|" + cur.month + "|" + people);
      var acre = ACRES[walkChoice()];
      tag.innerHTML =
        '<div class="ew-tag-card"><span class="ew-tag-hole" aria-hidden="true"></span>' +
        '<svg class="ew-tag-mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M4 28V14.5L16 4l12 10.5V28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect class="ew-mark-door" x="15.5" y="17" width="7" height="11" rx="0.8"/></svg>' +
        '<p class="ew-post">Viewing reference</p><p class="ew-tag-ref"></p>' +
        '<p class="ew-tag-stay"></p><span class="ew-tag-stamp" aria-hidden="true">Noted</span></div>' +
        '<h3 class="ew-display ew-tag-title"></h3>' +
        '<p class="ew-tag-copy">Your request is with the farm. The masterplan and parcel sheet follow by email, and we will be in touch on WhatsApp to set a viewing date.</p>' +
        '<button type="button" class="ew-link">Change the details</button>';
      $(".ew-tag-ref", tag).textContent = ref;
      $(".ew-tag-stay", tag).textContent = MONTHS[cur.month - 1].slice(0, 3) + " · " + people + (people === 1 ? " person" : " people") + " · " + acre.replace(" acre", " ac");
      $(".ew-tag-title", tag).textContent = "Received, " + first + ". The plan is on its way.";
      $("button", tag).addEventListener("click", function () {
        hold.setAttribute("data-state", "idle");
        tag.hidden = true;
        $("#ew-name").focus();
      });
      hold.setAttribute("data-state", "success");
      tag.hidden = false;
      tag.focus({ preventScroll: true });
      form.reset(); w.EW_PLACE = ""; summary();
    }).catch(function () { clearTimeout(to); fail(); });
  });
  fields.addEventListener("animationend", function () { fields.removeAttribute("data-shake"); });

  /* ---------- the drawing: filter + pick a place, hand it to the form ---------- */
  var plan = $(".ew-plan");
  if (plan) {
    var ROW = { A: "Row A · top of the ridge", B: "Row B · upper slope", C: "Row C · mid slope", D: "Row D · by the gate" };
    var VIEW = { A: "Widest sea view on the land, morning sun first.", B: "Sea over the treeline, a short walk to the ridge.",
      C: "Sheltered by the canopy, closest to the spring.", D: "Easiest access from the main road, flattest ground." };
    var ST = { open: "Open · can be asked about now", held: "Held · can still move while approval is pending",
      reserved: "Reserved · can still move while approval is pending" };
    var chips = $$(".ew-chip"), plots = $$(".ew-plot", plan), card = $(".ew-plot-card"), ask = $(".ew-plot-ask");
    var picked = null;
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        chips.forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); });
        plan.setAttribute("data-filter", c.dataset.f);
      });
    });
    plots.forEach(function (b) {
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", "Place " + b.dataset.plot + ", " + b.dataset.status);
      b.addEventListener("click", function () {
        picked = b;
        plots.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        var id = b.dataset.plot, st = b.dataset.status, r = id.charAt(0);
        card.setAttribute("data-status", st);
        setText($('[data-pc="row"]', card), ROW[r]);
        retick($('[data-pc="id"]', card), id);
        setText($('[data-pc="status"]', card), ST[st]);
        setText($('[data-pc="copy"]', card), VIEW[r] + " About a quarter to half an acre, sited to the plan as drawn.");
        ask.disabled = st !== "open";
        setText($(".ew-btn-label", ask), st === "open" ? "Ask about " + id : "Pick an open place to ask");
      });
    });
    ask.addEventListener("click", function () {
      if (!picked || picked.dataset.status !== "open") return;
      w.EW_PLACE = picked.dataset.plot;
      summary();
      var t = $("#viewings");
      if (w.EW && w.EW.l) w.EW.l.scrollTo(t, { offset: -40 });
      else t.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" });
      setTimeout(function () { var n = $("#ew-name"); if (!n) return; var r = n.getBoundingClientRect(); n.focus({ preventScroll: r.top > 60 && r.bottom < innerHeight - 40 }); }, RM ? 0 : 1100);
    });
  }

  /* ---------- invest: parcel size × use, illustrative ---------- */
  var rng = $("#ew-inv-acres");
  if (rng) {
    var FR = ["", "¼", "½", "¾"];
    var acreWord = function (a) {
      var whole = Math.floor(a), f = FR[Math.round((a - whole) * 4)];
      var t = (whole ? whole : "") + f;
      return t + (a <= 1 ? " acre" : " acres");
    };
    var bars = $$(".ew-bar");
    var inv = function (k) { return $('[data-inv="' + k + '"]'); };
    var calc = function () {
      var a = +rng.value * 0.25, y = +($('input[name="ew-use"]:checked') || { value: 8 }).value;
      var basis = a * 100000, y5 = basis * Math.pow(1.05, 5);
      var word = acreWord(a);
      rng.style.setProperty("--p", ((+rng.value - +rng.min) / (+rng.max - +rng.min) * 100).toFixed(1) + "%");
      rng.setAttribute("aria-valuetext", word);
      retick(inv("acres"), word);
      retick(inv("basis"), "$" + fmt(basis));
      retick(inv("y5"), "$" + fmt(y5));
      retick(inv("gain"), "$" + fmt(y5 - basis));
      retick(inv("income"), "$" + fmt(basis * y / 100));
      setText(inv("yield"), y + "% illustrative gross yield");
      var top = +rng.max * 25000 * Math.pow(1.05, 5);
      bars.forEach(function (b, i) { b.style.setProperty("--h", Math.max(0.06, Math.sqrt(basis * Math.pow(1.05, i) / top)).toFixed(3)); });
    };
    rng.addEventListener("input", calc);
    $$('input[name="ew-use"]').forEach(function (r) { r.addEventListener("change", calc); });
    calc();
  }

  /* ---------- Lenis (loaded last by the boot script) ---------- */
  w.EW = {
    l: null,
    lenis: function () {
      if (RM || !w.Lenis || w.EW.l) return;
      w.EW.l = new w.Lenis({ autoRaf: true, lerp: 0.1, anchors: false });
      w.EW.l.on("scroll", onScroll);
    }
  };
  mq.addEventListener && mq.addEventListener("change", function (e) { RM = e.matches; if (RM && w.EW.l) { w.EW.l.destroy(); w.EW.l = null; } });

  setMonth(cur.month, "init");
  setPeople(people);
  measure();
  if (location.hash && location.hash.length > 1) { root.setAttribute("data-ew-layout", "all"); }
})();
