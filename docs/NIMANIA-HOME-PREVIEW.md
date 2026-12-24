# Nimania – personal-home migration staging (2026-12-25)

This is **an opt-in design preview**, not a production migration. The existing main-branch deployment remains unchanged. Do not merge this to activate the new homepage or flip the preview flag on production until the owner-approved SEO migration plan is satisfied.

## Preview
```sh
NIMANIA_PERSONAL_PREVIEW=1 node tools/build-site.mjs
node tools/test-personal-home-preview.mjs
python -m http.server 8766 --directory site-dist
```
Open / for the personal homepage and /diner/ for the preserved Diner homepage. Old pages stay under their original paths in this staging version. Preview copies the restaurant landing page without moving protected client apps or QR routes; the product catalog, library, consultation entry and independent media stay available.

## Release gate
1. Confirm domain renewal and current DNS/hosting; do not change DNS as part of this preview.
2. Review one-to-one URL migration, preserve printed QR codes, legacy fragments and query strings; routes requiring authentication, local data or branch QR checks remain excluded until reviewed.
3. Create and test equivalent destinations before **real HTTP 301/308** routing. GitHub Pages alone cannot provide arbitrary server-side redirects; verify the routing layer instead of using a client-side redirect as if it were HTTP 301.
4. Capture Search Console baseline and test paths, canonical, sitemap, indexability, internal navigation and mobile layout. Never weaken the existing URL-stability CI gate.
5. Seek review of the preview and the final routing plan; deploy only after approval and verified redirect capability. Post-release checks at 24–72h, 7 and 28 days; rollback if faults occur.

No change to the domain, production homepage, public routes, private client workflows or existing content is authorized by the preview flag alone.
