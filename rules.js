/* Shared rules used by both background and content scripts. */
var GR = (function () {
  var WORDS = [
    "porn\\w*", "xxx", "nude\\w*", "naked", "nsfw", "hentai", "onlyfans",
    "bikini\\w*", "lingerie", "topless", "twerk\\w*", "thot", "boobs?",
    "nipples?", "milf", "erotic\\w*", "cam ?girls?", "sexy", "strip ?tease",
    "sex ?tape", "sex ?videos?", "cleavage", "underboob", "hot girls?",
    "swimsuit models?", "see[- ]?through", "upskirt", "lap dance", "sexual",
    "escorts?", "fetish\\w*", "brazzers", "pornhub", "xvideos", "xnxx"
  ];
  var TEXT_RE = new RegExp("\\b(?:" + WORDS.join("|") + ")\\b", "i");
  var STRONG_RE = /\b(?:porn\w*|xxx|hentai|nsfw|onlyfans|sex ?cams?|nudes?)\b/i;
  var HOST_KEYWORD_RE = /(porn|xxx|hentai|rule34|xnxx|xvideo|redtube|youporn|onlyfans|camgirl|nsfw)/i;

  var SEARCH_HOST_RE = /(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|yahoo\.com|yandex\.[a-z]+|brave\.com|ecosia\.org|startpage\.com|youtube\.com|reddit\.com|x\.com|twitter\.com|pinterest\.[a-z.]+|tiktok\.com|instagram\.com|giphy\.com|tenor\.com)$/i;
  var SEARCH_PARAMS = ["q", "query", "search_query", "p", "text", "k", "s"];

  var CARD_SELECTOR = [
    "ytd-rich-item-renderer", "ytd-video-renderer", "ytd-compact-video-renderer",
    "ytd-grid-video-renderer", "ytm-rich-item-renderer", "ytm-video-with-context-renderer",
    "ytm-compact-video-renderer", "ytm-media-item", "ytm-shorts-lockup-view-model",
    "ytm-reel-item-renderer", "li", "article"
  ].join(",");

  function hostBlocked(host, domainSet) {
    host = (host || "").toLowerCase().replace(/\.$/, "");
    if (!host) return false;
    var parts = host.split(".");
    for (var i = 0; i < parts.length - 1; i++) {
      if (domainSet.has(parts.slice(i).join("."))) return true;
    }
    return HOST_KEYWORD_RE.test(host);
  }

  function searchBlocked(urlString) {
    try {
      var u = new URL(urlString);
      if (!SEARCH_HOST_RE.test(u.hostname)) return false;
      for (var i = 0; i < SEARCH_PARAMS.length; i++) {
        var v = u.searchParams.get(SEARCH_PARAMS[i]);
        if (v && TEXT_RE.test(v)) return true;
      }
      if (/\/(search|results|hashtag|tag|explore)\b/i.test(u.pathname) &&
          TEXT_RE.test(decodeURIComponent(u.pathname))) return true;
    } catch (e) {}
    return false;
  }

  return {
    TEXT_RE: TEXT_RE,
    STRONG_RE: STRONG_RE,
    CARD_SELECTOR: CARD_SELECTOR,
    hostBlocked: hostBlocked,
    searchBlocked: searchBlocked
  };
})();
