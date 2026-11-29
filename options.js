var api = typeof browser !== "undefined" ? browser : chrome;
var WAIT_MS = 72 * 3600 * 1000, WINDOW_MS = 24 * 3600 * 1000, PAUSE_MS = 3600 * 1000;
var $ = function (id) { return document.getElementById(id); };

function fmt(ms) {
  var h = Math.floor(ms / 3600000), m = Math.ceil((ms % 3600000) / 60000);
  return h + "h " + m + "m";
}

function render() {
  api.storage.local.get({ pausedUntil: 0, requestedAt: 0 }).then(function (s) {
    var now = Date.now();
    $("status").textContent = now < s.pausedUntil ? "PAUSED (" + fmt(s.pausedUntil - now) + " left)" : "ACTIVE";
    var ready = s.requestedAt && now >= s.requestedAt + WAIT_MS;
    var expired = s.requestedAt && now > s.requestedAt + WAIT_MS + WINDOW_MS;
    if (expired) { api.storage.local.set({ requestedAt: 0 }); s.requestedAt = 0; ready = false; }
    $("request").disabled = !!s.requestedAt;
    $("pause").disabled = !ready;
    $("info").textContent = !s.requestedAt ? "No request pending."
      : ready ? "Your window is open for 24 hours. You can pause now."
      : "Request made. Available in " + fmt(s.requestedAt + WAIT_MS - now) + ".";
  });
}

$("request").addEventListener("click", function () {
  api.storage.local.set({ requestedAt: Date.now() }).then(render);
});
$("pause").addEventListener("click", function () {
  api.storage.local.set({ pausedUntil: Date.now() + PAUSE_MS, requestedAt: 0 }).then(render);
});
render();
setInterval(render, 30000);
