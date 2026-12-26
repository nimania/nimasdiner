# Personal homepage V4 — test branch (2026-12-26)

**TEST ONLY. Do not merge before the release gates in [NIMANIA-HOME-PHASE1-RELEASE.md](NIMANIA-HOME-PHASE1-RELEASE.md) pass and the owner approves publication.**

- `/` and new `/nima/` are imported from `nimania/nimaafsharnaderi` with `tools/import-personal-home.py`. The current Diner landing is at `/diner/`. The existing Diner `/about/` stays.
- Base: `preview/personal-home-phase1-ci-20261225`; `main` was `c32cd05`.
- Local result: build and test suite passed; URL stability passed (501 HTML paths, 273 sitemap URLs). `/b4/` and `/b5/` differ only in the home link.
- Rollback before release: delete this branch. Nothing is live from it.
- New test paths: `/projects/`, `/social-responsibility/`, `/social-responsibility/report-2010/`; two PDFs in `assets/personal/docs/` (UNESCO school journalism project report and workshop guide). Student photos and the report that names schools are not published.

## Release gate status (2026-12-26)

- Domain: registry RDAP shows expiry 2028-01-04, last changed 2026-12-25. Renewal confirmed.
- Printed QR (books 01–03): existing audit of 2026-12-14 in nimania/ai-memory found 13 QR positions. Twelve go to Telegram and are unaffected. One, on the back cover of book 01, goes to `nimania.github.io/nimasdiner/`, which redirects to `/`; the same address is printed as text in all three books. Those readers will land on the personal home, so its top menu links straight to `/diner/`. A phone scan of the paper copies is still open.
- Open: Search Console baseline, or the documented alternative from the SEO charter; final owner approval to publish.
