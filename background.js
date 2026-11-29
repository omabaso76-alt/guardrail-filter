var api = typeof browser !== "undefined" ? browser : chrome;
var domains = new Set();
var state = { pausedUntil: 0 };
var BLOCK_PAGE = api.runtime.getURL("blocked.html");

fetch(api.runtime.getURL("domains.json"))
  .then(function (r) { return r.json(); })
  .then(function (list) { domains = new Set(list); });

function loadState() {
  api.storage.local.get({ pausedUntil: 0 }).then(function (s) { state.pausedUntil = s.pausedUntil || 0; });
}
loadState();
api.storage.onChanged.addListener(loadState);

function active() { return Date.now() >= state.pausedUntil; }

function blockUrl(reason) { return BLOCK_PAGE + "?reason=" + encodeURIComponent(reason); }

api.webRequest.onBeforeRequest.addListener(
  function (d) {
    if (!active()) return {};
    if (d.url.indexOf(BLOCK_PAGE) === 0) return {};
    try {
      var u = new URL(d.url);
      if (GR.hostBlocked(u.hostname, domains)) return { redirectUrl: blockUrl("site") };
      if (d.type === "main_frame" && GR.searchBlocked(d.url)) return { redirectUrl: blockUrl("search") };
    } catch (e) {}
    return {};
  },
  { urls: ["http://*/*", "https://*/*"], types: ["main_frame", "sub_frame"] },
  ["blocking"]
);

// Content script asks us to block pages that change URL without a reload (single-page apps).
api.runtime.onMessage.addListener(function (msg, sender) {
  if (!active() || !msg || msg.type !== "block" || !sender.tab) return;
  api.tabs.update(sender.tab.id, { url: blockUrl(msg.reason || "content") });
});
