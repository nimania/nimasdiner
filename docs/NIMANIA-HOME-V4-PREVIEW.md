# Personal homepage V4 — test branch (2026-12-26)

**TEST ONLY. Do not merge before the release gates in [NIMANIA-HOME-PHASE1-RELEASE.md](NIMANIA-HOME-PHASE1-RELEASE.md) pass and the owner approves publication.**

- `/` and new `/nima/` are imported from `nimania/nimaafsharnaderi` with `tools/import-personal-home.py`. The current Diner landing is at `/diner/`. The existing Diner `/about/` stays.
- Base: `preview/personal-home-phase1-ci-20261225`; `main` was `c32cd05`.
- Local result: build and test suite passed; URL stability passed (501 HTML paths, 273 sitemap URLs). `/b4/` and `/b5/` differ only in the home link.
- Rollback before release: delete this branch. Nothing is live from it.
