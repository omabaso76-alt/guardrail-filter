import re, json, urllib.request
URL = "https://raw.githubusercontent.com/StevenBlack/hosts/master/alternates/porn-only/hosts"
doms = set()
for l in urllib.request.urlopen(URL).read().decode("utf-8", "ignore").splitlines():
    p = l.strip().split()
    if len(p) >= 2 and p[0] in ("0.0.0.0", "127.0.0.1") and re.fullmatch(r"[a-z0-9.-]+\.[a-z0-9-]+", p[1].lower()):
        doms.add(p[1].lower())
for safe in ["google.com", "youtube.com", "reddit.com", "twitter.com", "x.com", "facebook.com", "wikipedia.org"]:
    doms.discard(safe)
json.dump(sorted(doms), open("domains.json", "w"), separators=(",", ":"))
print(len(doms))
