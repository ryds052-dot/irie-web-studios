/* Load order after the poster: type, then the hero video, then everything else (ew.js, then Lenis). */
(function () {
  var d = document, w = window, h = d.documentElement;
  var rm = w.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var c = navigator.connection || {};
  var lite = !!c.saveData || /(^|-)2g$/.test(c.effectiveType || "");
  var poster = d.getElementById("poster");
  var box = d.getElementById("hero-media");
  var started = false;

  function script(src, cb) {
    var s = d.createElement("script");
    s.src = src; s.async = true;
    if (cb) s.onload = cb;
    d.body.appendChild(s);
  }
  function rest() {
    if (started) return;
    started = true;
    script("/demo/estate/ew.js", function () {
      if (!rm) script("/demo/estate/lenis.min.js", function () { w.EW && w.EW.lenis && w.EW.lenis(); });
    });
  }
  function sharp() {
    var src = poster.getAttribute("data-sharp");
    if (!src) return;
    var i = new Image();
    i.src = src;
    var done = function () { poster.src = src; poster.removeAttribute("data-sharp"); };
    i.decode ? i.decode().then(done, function () {}) : (i.onload = done);
  }
  function video() {
    if (rm || lite) return rest();
    var v = d.createElement("video");
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("loop", "");
    v.setAttribute("preload", "none"); v.setAttribute("aria-hidden", "true"); v.tabIndex = -1;
    v.disablePictureInPicture = true;
    /* 1080p when the hero is drawn wider than ~1400 device px, else 720p. */
    var big = (w.innerWidth || 0) * (w.devicePixelRatio || 1) > 1400 && (w.innerWidth || 0) > 760;
    var r = big ? "1080" : "720";
    [["/demo/estate/media/estate-hero-" + r + ".webm", 'video/webm; codecs="av01.0.' + (big ? "08" : "05") + 'M.08"'],
     ["/demo/estate/media/estate-hero-" + r + ".mp4", 'video/mp4; codecs="avc1.640028"']].forEach(function (a) {
      var s = d.createElement("source"); s.src = a[0]; s.type = a[1]; v.appendChild(s);
    });
    v.addEventListener("playing", function () { v.className = "on"; }, { once: true });
    v.addEventListener("loadstart", rest, { once: true });
    setTimeout(rest, 1500);
    box.appendChild(v);
    w.EWvideo = v;
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }
  function fonts() {
    var cap = new Promise(function (r) { setTimeout(r, 4000); });
    var f = d.fonts ? Promise.all(["700 1em 'National Park'", "1em Spectral", "1em 'Reddit Mono'"].map(function (q) {
      return d.fonts.load(q).catch(function () {});
    })) : Promise.resolve();
    return Promise.race([f, cap]);
  }
  function go() {
    h.classList.add("f");
    fonts().then(function () { sharp(); video(); });
  }
  d.readyState === "complete" ? go() : w.addEventListener("load", go, { once: true });
})();
