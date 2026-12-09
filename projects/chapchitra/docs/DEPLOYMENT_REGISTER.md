# CHAPCHITRA cumulative development and deployment register

Last updated 2026-11-28. Current authorization: development, GitHub saves, Windows localhost only. NO online preview or deployment.

| Status | Work | Immutable checkpoint / source |
|---|---|---|
| Previously deployed to protected Vercel review | PR166/169/168/170; Artist's Edit, Journal V1/magazine, About, bag/checkout/confirmation validation | 4e0996db89f9e7a2215b28a81395d2cc51658da8 (last verified review alias) |
| Development pending local QA and owner approval | C03 hidden-navbar coordination, confirmation entrance, permanent deployment gate | Current isolated local-review commit; exact SHA in Git and QA report |
| Development completed; owner review pending; NOT approved for deployment | Artist's Edit three exact miniature Lottie workers; 343 native tests, 10/10 playback cases; WebKit frame pacing remains below target | PR #173; implementation c3da7e08478d28e5109a4fedab44d0e5942aa848; Windows performance report |
| Development in local review; NOT approved for deployment | Artist's Edit three-cycle miniature worker playback, native finite repeats at original speed; no customization changes | PR #173; current branch HEAD; playback QA required |
| Owner-approved awaiting deployment | None newly authorized for deployment | Explicit scoped approval required |
| Render | No deployment authorized; keep linked branch unchanged while auto-deploy is enabled | deploy/chapchitra-render-review; verify service and deployed SHA before future authorized deploy |

Stable Vercel URL: https://chapchitra-motion-demo-git-feature-chapchitra-wor-bf5ac1-samvrc.vercel.app/
Routine review: http://localhost:4173/ (Windows). Use actual screenshots and MP4 evidence, never new online preview builds.
Render reported autoDeploy=yes, previews=off; no service-update action exposed. Vercel ignored-build command requested as exit 0; read-back response omits setting. App vercel.json disables Git deployments. Do not claim hosting-wide enforcement from documentation alone.
Historical source chain: PR166 → PR169 → PR168 → PR170 → Journal V1/magazine → About → PR171 simulated purchase and checkout fix.
Future handoffs: read both AGENTS.md and UNIFIED_STAGING_WORKFLOW.md, this register, then verify local/Git/host state. Only "Approve and deploy" allows approved consolidated publication.

## 2026-12-05 — Owner-authorized consolidated Render staging candidate

- Existing live baseline: PR #177, c8012aa0cd9fe4744082bd5d5263ee9415d4fd8a, Render deployment dep-dc90uu15efls73aop900. Existing static service srv-dbmu3ubbc2fs73auj78g, autoDeploy=yes, branch deploy/chapchitra-render-review, previews off. Stable URL https://chapchitra-webanimation.onrender.com/.
- Approved About Us source: 02830eb49ee8fb2b048d4b84ea437b6fdfb0eb85, remote dev/chapchitra-worker1-rest-20261130. Common ancestor 0076193c254c42ba99076d1eea518484f33f0c7f. Seven overlapping app files (pricing QA, C03 QA, Hero01 QA, purchase artwork, navbar, worktable and related tests: exact matching blob checks) retained from staging. Full historical local evidence remains at the development checkpoint, including its deployment register.
- Integration branch integration/chapchitra-about-consolidated-20261205. Includes completed hero, Workers 1/2/4, portraits, storefront, CNG, Prints tee/frog, palette, geometry, simplified carousel and 8-second inactivity reset. Existing Section 4 placeholders preserved. No new C07 or unfinished creative work.
- Excluded Windows-only local publishing scripts, their companion test and Windows operational documentation from hosted source. Existing mandatory staging workflow is unchanged; portable About Us Chromium/WebKit/responsive + exact live release gate added to existing browser QA entrypoint. No protection bypass, no unrelated changes.
- Status: CANDIDATE ONLY. Merge only upon exact combined candidate CI and applicable independent gates passing. One automatic Render staging deployment authorized; no manual duplicate, Vercel, production/main or new service. Record merge and deployment receipts on the integration PR (do not cause a second deploy with a register-only staging push). Permanent no-automatic-preview policy resumes after this single deployment.
