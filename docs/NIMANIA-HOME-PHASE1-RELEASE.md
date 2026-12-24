# Personal homepage V3 — phase 1 release candidate (2026-12-25)

**DRAFT / TEST ONLY. Do not merge while the SEO release gates remain unverified.** This branch prepares exactly the approved V3 personal homepage for `/` and duplicates the current Diner landing into `/diner/` without moving any existing URLs. It does not activate the broader migration. The existing `main` deployment is unchanged.

## Scope and evidence before preparation

- Owner approved the V3 visual design and asked to put it on the homepage (Sentinel_88c5859aca1c8191841ea9fe077bd429). Prior explicit instruction: preserve SEO with real HTTP redirects for any later migration. This does not constitute a waiver of the SEO release gates.
- Current live check: 2026-12-24 22:25 UTC, `https://nimania.net/` HTTP 200 (GitHub Pages), `https://nimania.net/diner/` HTTP 404. DNS/registrar unchanged. Domain renewal receipt remains unverified.
- Recorded production preflight base `main`: `c32cd05f73a51b69e8b1e063541b064a962a2952`. Approved V3 preview: `ef15ebe762ac089532de43efe1417bf5789e9823`.
- Locally generated V3 retains 500 old HTML routes and 272 existing sitemap URL entries, checks 17 internal home references and 107 Diner references, retains root Google verification, legacy `#get-book` links and a self-canonical (and new Diner self-canonical).
- Compared baseline/generated HTML: only the home title, description, H1 and structured data change; existing canonical and robots meta are unchanged for all existing HTML. `robots.txt` and all three existing Mermaid QR HTML routes are byte-identical.
- Existing deep pages' content and metadata are retained; only Diner/personal home branding links are re-targeted. No routes are deleted, renamed, redirected, or de-indexed. No registrar, DNS, backend, QR, pricing or ordering change.
- The complete existing test suite was attempted locally but stops at a missing rendered world-book summary PDF because WeasyPrint is absent in this computer. Do not disregard or weaken this gate. The existing reading/reviews/booking/header/Diner search/academy/full-width assertions now follow the Diner homepage to `/diner/`; assertions remain intact. Root invariants remain on `/`. The suite also imports the approved V3-specific root/Diner tests.

## Release gate — still required

1. Confirm domain renewal (domain is currently responsive; this does not prove renewal), and confirm authoritative GitHub Pages deployment settings.
2. Run full PR workflow including PDFs, existing unit/flow tests, V3 checks and unmodified URL-stability comparison against current main. Require green CI. Review current main again before any merge.
3. Review desktop/mobile visually; capture available technical performance, live-page SEO and Search Console baselines including `/` (no Search Console data has been verified yet) and printed QR destination inventory. If unavailable, perform and document the alternative required by the SEO charter before changing live root content.
4. Record the owner's final release decision after these gates. A draft pull request is not publication approval. Merge only the verified phase-one commit; verify live HTTP 200 for `/`, `/diner/`, existing legacy routes and QR routes, metadata, canonical, sitemap, crawlability, and compare performance. In case of failure revert through the same tested build/deploy pipeline to the pre-release tree; do not force-push or bypass CI.
5. The deeper URL migration is deliberately deferred. Do not mechanically redirect legacy URLs or claim that GitHub Pages implements server HTTP 301/308. A separate exact one-to-one mapping, capable routing layer, verified redirect status, canonicals, sitemap and owner approval will be needed. No domain/DNS/host change is authorized by this branch.
