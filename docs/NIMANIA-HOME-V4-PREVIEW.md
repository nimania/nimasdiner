# Personal homepage V4 — release record (2026-12-26)

**Approved for release.** The owner approved publication in chat on 2026-12-26: personal site at `/`, current Diner landing at `/diner/`. Gates: [NIMANIA-HOME-PHASE1-RELEASE.md](NIMANIA-HOME-PHASE1-RELEASE.md).

- `/` and new `/nima/` are imported from `nimania/nimaafsharnaderi` with `tools/import-personal-home.py`. The current Diner landing is at `/diner/`. The existing Diner `/about/` stays.
- Base: `preview/personal-home-phase1-ci-20261225`; `main` was `c32cd05`.
- Local result: build and test suite passed; URL stability passed (501 HTML paths, 273 sitemap URLs). `/b4/` and `/b5/` differ only in the home link.
- New test paths: `/projects/`, `/social-responsibility/`, `/social-responsibility/report-2010/`; two PDFs in `assets/personal/docs/` (UNESCO school journalism project report and workshop guide). Student photos and the report that names schools are not published.

## Release gate status (2026-12-26)

- Domain: registry RDAP shows expiry 2028-01-04, last changed 2026-12-25. Renewal confirmed.
- Printed QR (books 01–03): existing audit of 2026-12-14 in nimania/ai-memory found 13 QR positions. Twelve go to Telegram and are unaffected. One, on the back cover of book 01, goes to `nimania.github.io/nimasdiner/`, which redirects to `/`; the same address is printed as text in all three books. Those readers will land on the personal home, so its top menu links straight to `/diner/`. A phone scan of the paper copies is still open.
- Search Console: not accessible from this work, so no ranking or click baseline exists. The technical baseline below is the documented alternative, used with the owner's approval.

## Technical baseline (main `31bfb78` against this release)

- All 502 existing HTML paths and all 274 sitemap URLs are kept.
- Title, description, canonical, robots and H1 are unchanged on every existing page except `/`, where title, description and H1 change on purpose. Canonical of `/` stays `https://nimania.net/`.
- `/diner/` carries the former title, description and H1 of `/`, with its own canonical `https://nimania.net/diner/`.
- `robots.txt` is identical; the Google verification tag is kept; no new page has `noindex`.
- New paths: `/diner/`, `/nima/`, `/projects/`, `/jadval/`, `/nameh/`, `/social-responsibility/`, `/social-responsibility/report-2010/`.
- Page weight of `/` with local CSS, JS, fonts and images: 416 KB before, 316 KB after.
- Known effect: Diner searches that used to land on `/` need time to move to `/diner/`. Rankings are not guaranteed.

## Rollback and monitoring

- Rollback: `git revert -m 1 <merge commit>` on a branch, then a PR through the same CI. This would remove the new paths above, so the URL check needs an explicit owner decision at that point. No DNS change is involved.
- Monitor at 24 and 72 hours, 7 and 28 days: Search Console coverage and queries for `/` and `/diner/`, 404s, sitemap processing.


## Videos, writings and project pages (2026-12-26)

- New paths: `/videos/`, `/writing/`, `/projects/retro/`, `/projects/pendar/`, `/projects/pishkhan/`. No existing path, title, canonical or robots tag changed.
- `content/personal-home/SOURCE` holds the approved commit of `nimania/nimaafsharnaderi`. Design and text come from that commit only. To release a new version: import with `tools/import-personal-home.py`, update SOURCE, open a PR.
- Before each deploy, and every four hours, `tools/refresh-personal-data.sh` takes only the video and writing lists and the covers from that repository's main. If it fails, the committed pages are deployed.
