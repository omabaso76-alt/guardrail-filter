# Guardrail

A Firefox (desktop + Android) extension that:
- blocks ~76k adult domains plus any host containing obvious adult keywords
- blocks explicit/revealing search terms on major search, social and video sites
- blurs images and hides video/post titles that match revealing keywords
- has a 72-hour cooldown before it can be paused (1 hour window)

## Build
    zip -r guardrail.xpi manifest.json *.js *.html domains.json

`domains.json` is generated from the public StevenBlack/hosts porn-only list (see `build_domains.py`).

## Install on Android
Install Firefox for Android, submit the .xpi to addons.mozilla.org as an *unlisted* add-on for free signing, then install the signed file.

## Limits
It can still be uninstalled from Firefox settings. Pair it with Google Family Link (managed by someone else) and a DNS filter so it can't be removed or bypassed.
