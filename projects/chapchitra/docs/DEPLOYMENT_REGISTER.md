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

## 2026-12-04 - Final About Us geometry / owner-authorized single Render review update

- Owner authorization: one consolidated deployment to the existing Render review service only; no Vercel, no production/main and no new service.
- Exact locally built and published application source: 0076193c254c42ba99076d1eea518484f33f0c7f; development branch dev/chapchitra-worker1-rest-20261130.
- Local review: http://localhost:4173/about/; 353/353 native, 6/6 browser profiles, 10/10 candidate HTTP routes and 14/14 publication smoke checks. Art 1 285x620, Art 2 200x200, Art 3 450x220, Art 4 unchanged 378x189, Art 5 345x795 in reference viewport. Browser evidence: F:/CHAPCHITRA-F-ARTIFACTS/AboutFinalHero-20261204.
- Existing Render service srv-dbmu3ubbc2fs73auj78g, connected branch deploy/chapchitra-render-review, current live commit 4d92d78c66b88f60f3795fc706a0e5c1deea423c, live deployment dep-dc71n1cipgvc73aelbvg. No new deployment triggered.
- Actual GitHub staging ruleset 27090105 requires scope/native/build, Chromium/WebKit and exact C02 statuses. Scope-only local integration candidate 93d620e7b153c64f5048012eef02ae36be714b94 preserves the exact verified application tree and removes historical root AGENTS.md and checkout workflow deltas relative to staging without modifying either on staging.
- Remaining blocker: the required shared-staging workflow uses line-based git diff --name-only with default quoting. It rejects 30 quoted Unicode Journal paths that are actually inside projects/chapchitra. Do not bypass or weaken the required gate or remove the owner-supplied Journal source package; narrowly correct the path parsing only with explicit workflow-change authorization and validate all three required statuses before the one authorized Render deployment.
- Permanent no-automatic-preview policy remains. The Vercel project's latest deployment ID remained unchanged (dpl_FosWvTPQSjnvyDpKsXJgyeKLWjgC) after the development save.