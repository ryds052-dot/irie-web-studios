// Runs before the app bundle. Kept external so the CSP can forbid inline script.
(function () {
  // retire any service worker and cache left by older builds
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.getRegistrations().then(function (rs) {
      rs.forEach(function (r) { r.unregister(); });
    });
  }
  if (window.caches) {
    caches.keys().then(function (ks) { ks.forEach(function (k) { caches.delete(k); }); });
  }
  // first-touch attribution for the inquiry form (utm + referrer), once per session
  try {
    if (!sessionStorage.getItem("irie:attr")) {
      var q = new URLSearchParams(location.search), a = {};
      ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"].forEach(function (k) {
        if (q.get(k)) a[k] = q.get(k).slice(0, 120);
      });
      if (document.referrer && document.referrer.indexOf(location.origin) !== 0) a.referrer = document.referrer.slice(0, 200);
      a.landing = location.pathname;
      sessionStorage.setItem("irie:attr", JSON.stringify(a));
    }
  } catch { /* storage blocked: attribution is optional */ }
  // never let the boot screen outlive a failed bundle
  setTimeout(function () {
    var b = document.getElementById("boot");
    if (b) {
      b.remove();
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
  }, 5000);
})();
