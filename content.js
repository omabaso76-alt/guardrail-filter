(function () {
  var api = typeof browser !== "undefined" ? browser : chrome;
  var paused = false;
  function loadPause() {
    api.storage.local.get({ pausedUntil: 0 }).then(function (s) { paused = Date.now() < (s.pausedUntil || 0); });
  }
  loadPause();
  api.storage.onChanged.addListener(loadPause);

  var lastUrl = "";
  function checkUrl() {
    if (paused || location.href === lastUrl) return;
    lastUrl = location.href;
    if (window.top === window && GR.searchBlocked(location.href)) {
      api.runtime.sendMessage({ type: "block", reason: "search" });
    }
  }

  function textOf(el) {
    return [el.getAttribute("alt"), el.getAttribute("title"), el.getAttribute("aria-label"),
            el.getAttribute("src"), el.getAttribute("poster")].filter(Boolean).join(" ");
  }

  function hideCard(el) {
    var card = el.closest(GR.CARD_SELECTOR) || el;
    card.style.setProperty("display", "none", "important");
  }

  function blurMedia(el) {
    el.style.setProperty("filter", "blur(40px) grayscale(1)", "important");
    el.style.setProperty("pointer-events", "none", "important");
  }

  function scan(root) {
    if (paused || !root.querySelectorAll) return;
    root.querySelectorAll("img:not([data-gr]),video:not([data-gr])").forEach(function (el) {
      el.setAttribute("data-gr", "1");
      var t = textOf(el);
      try { t = decodeURIComponent(t); } catch (e) {}
      t = t.replace(/[_\-./]+/g, " ");
      if (GR.TEXT_RE.test(t)) blurMedia(el);
    });
    root.querySelectorAll("a[href]:not([data-gr]),h1:not([data-gr]),h2:not([data-gr]),h3:not([data-gr]),h4:not([data-gr]),[title]:not([data-gr]),[aria-label]:not([data-gr])")
      .forEach(function (el) {
        el.setAttribute("data-gr", "1");
        var t = (el.textContent || "").slice(0, 300) + " " + (el.getAttribute("title") || "") + " " + (el.getAttribute("aria-label") || "");
        if (GR.TEXT_RE.test(t)) hideCard(el);
      });
  }

  function pageLevelCheck() {
    if (paused || window.top !== window) return;
    var t = (document.title || "");
    var h1 = document.querySelector("h1");
    if (GR.STRONG_RE.test(t) || (h1 && GR.STRONG_RE.test(h1.textContent || ""))) {
      api.runtime.sendMessage({ type: "block", reason: "page" });
    }
  }

  var timer = null;
  function schedule() {
    if (timer) return;
    timer = setTimeout(function () {
      timer = null;
      checkUrl();
      scan(document);
    }, 250);
  }

  checkUrl();
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", function () { scan(document); pageLevelCheck(); });
  window.addEventListener("popstate", schedule);
  setInterval(checkUrl, 1000);
})();
