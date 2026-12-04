# CHAPCHITRA Development Guardrails

## Mandatory owner deployment gate — 2026-11-28 (supersedes earlier preview/redeploy guidance)

**NO ONLINE PREVIEW OR DEPLOYMENT WITHOUT EXPLICIT OWNER AUTHORIZATION.** Applies to CHAPCHITRA on Vercel and Render. Routine development, GitHub commits and Windows localhost QA are allowed; online builds, previews, deploys and promotion are not. A build or Git merge is not approval. Prevent automatic hosting builds; verify Git deployment/preview settings before pushing or merging a connected branch. If settings cannot be verified or disabled, keep hosting-connected branches unchanged and use an isolated non-deploying development branch. App vercel.json disables Git deployment; project settings must be verified separately. Render auto-deploy must be disabled before touching its linked branch. Never alter unrelated services.

Routine reviews use unified Windows localhost, real screenshots and MP4 recordings. Track completed/unapproved, owner-approved/undeployed and deployed SHAs in projects/chapchitra/docs/DEPLOYMENT_REGISTER.md. Carry this policy and register in every handoff. Only the owner's explicit **"Approve and deploy"** authorizes one consolidated deployment of approved work after comprehensive regression to the authorized existing stable review URL. Never include unapproved changes, create another hosting project or promote production without separate authorization.


## 2026-11-22 — owner-approved global Cream revision
The canonical brand Cream is **#F4EBE4** everywhere the Cream token is intended, in both light and dark themes. Keep all other canonical swatches unchanged. Never recolor existing approved illustration, logo, Lottie or original theme-toggle artwork during this token-only implementation. A replacement hand-drawn toggle will be supplied separately. Keep staging unmodified until explicit merge/deploy authorization.


## STRICT LANES — DO NOT DUPLICATE FEATURE DEVELOPMENT (2026-11-12)

**The Artist's Edit chat is the serial staging integrator, NOT the animation developer.** A new developer MUST identify its assigned lane, read the unified staging runbook, and not take over another lane's scope.

- **Artist's Edit/Main Website** exclusively develops worktable, garments, artwork editing, print guides, pricing/invoice and general site UI. It may review Animation PRs **after a ready-for-integration handoff** for merge compatibility, routing, tests, conflicts and shared staging regression ONLY. It must not code, redesign, debug, re-plan or independently solve C02/GSAP/Lottie internals.
- **Animation Integration** exclusively develops and corrects C02 ink-swipe and other C-series SVG/GSAP/Lottie website motion. It submits PRs, SHAs and QA evidence; it does not take over Artist's Edit functions or directly push the shared staging integration branch.
- **Making Lottie** exclusively produces standalone C05 icon prototypes, individually approved by owner before handoff to Animation Integration. Integrator does not publish unfinished individual Lottie prototypes.
- **Serial staging integrator** merges ready, reviewed contributions one at a time into the *verified* shared branch and tests the combined website. If a cross-route QA test exposes a C02 bug, report it to Animation Integration; do NOT implement a rival fix. If a merge conflict occurs inside an animation-owned file, return it to Animation for a corrected PR.
- **No constant animation status review** by Artist's Edit while animation is in progress. Keep working on own features until a ready-for-integration handoff arrives.
- **Cross-lane source changes** require explicit assignment and file ownership handoff; split tasks rather than having two agents edit the same code.
- All approved changes ultimately appear at the **same permanent CHAPCHITRA staging URL**. Existing one-site staging and owner approval gates remain mandatory.

## Latest owner directive — unified staging and development handoff (2026-11-12)

**Read this section first and read [UNIFIED_STAGING_WORKFLOW.md](docs/UNIFIED_STAGING_WORKFLOW.md) before starting any CHAPCHITRA task.** Applies to all human and AI developers, including new chats, when working on this repository.

1. **ONE CHAPCHITRA website; ONE permanent staging/review URL.** The Artist's Edit/main website and animation integration lanes both contribute to the same staging site. Do not proliferate new long-lived Render/Vercel sites or change the owner-facing URL for every refinement. Use ephemeral previews only for isolated technical QA.
2. **Parallel authoring, serial integration.** Artist's Edit owns its feature branch/files; Animation owns C-series integration branches/files; no shared-branch concurrent pushes. One Integration Owner (currently coordinated by Artist's Edit) alone integrates PRs into the designated staging branch, resolves conflicts, runs tests, and triggers/validates one staging deployment.
3. **Verify, do not assume.** At task start inspect live branches, PRs, changed file lists, deployment settings, and confirmed staging URL. `deploy/chapchitra-render-review` is an existing candidate staging branch; don't force it to be authoritative without checking the hosting configuration. Do not claim an integrated site is updated until the deployed commit is verified.
4. **Review and release gates.** Integration to staging is not publication to production. Require smoke/regression/visual checks and owner approval before production merge or release. Do not silently auto-approve artwork. Standalone C05 Lottie prototypes remain isolated until the owner approves each one, and then move to the Animation integration lane.
5. **Protect unrelated projects.** Leave THREADS, `site/`, EcomCMS, repo-root deployment and other apps untouched. Never create new deployment services, modify production configuration or rewire hosting without explicit authorization.
6. **End every completed development run** with implemented files, PR/commit SHAs, integration status, **same staging link**, tests/visual evidence, outstanding blockers, and the next task. If work is feature-only, say "awaiting serial staging integration" rather than presenting an isolated preview as the shared site.

**Precedence:** The latest explicit owner approval and authoritative animation register supersede dated V3/C01–C04 planning-status statements below where they conflict; do not restart already approved assets or repurpose animation IDs. Older project and palette preservation rules still apply unless explicitly superseded.

---

Follow the repository-root `AGENTS.md` as binding policy.

This is a standalone creative portfolio demo. Its **12-color palette (2026-11-06) and existing HTML-derived layout** are owner-specified; it is not an operational commercial storefront.
- Scope every change to this directory. Vercel root = `projects/chapchitra`; no `site/` or THREADS dependency.
- The owner-approved CHAPCHITRA artwork is now integrated as cropped transparent WebP/PNG assets in `src/assets/` on the final-logo branch. Preserve its custom lettering and illustrated symbol exactly. Do not recreate it with fonts, invent vector paths, or claim the original editable SVG is available.
- Use exactly **12 canonical color tokens** from the owner's 2026-11-06 final palette in `src/styles.css` (no additional persistent greens/neutrals): Gallery White #F6F7F5, Silver Mist #E9EDEB, Warm Beige #D8CEC2, Cream #F4EBE4, Soft Gray #D9DCD7, Mushroom Gray #A6A29B, Deep Forest #172419, Press Green #293D2D, Dark Olive #1F2216, Walnut #6E523F, Terracotta #8A503B, Graphite #232323. Semantic roles and old aliases reference those tokens. The retired #1C241D and thirteenth muted-gray hex must not return. Keep artwork and product-color swatches unchanged; do not recolor logo/images. Gallery White is dominant, Silver Mist sparse, Warm Beige/Cream editorial, Soft Gray for borders/shadows only, Mushroom Gray decorative only (not small text), Press Green interactive and Deep Forest dark-brand surfaces.
- Assets are own neutral SVG or CSS shapes only; do not import photos or simulate real products.
- C01 story icons, C02 brass bell motion, C03 folding/packing and C04 ink-stamp add-to-cart have **no implementation authorization**. Static interface icons are not animation artwork.
- Cart: the owner approved a **sessionStorage-only demo bag** (card Add action, header quantity, bag +/- and remove) with explicit unavailable stock/pricing and no server persistence. Checkout, payment and newsletter must not pretend to accept orders/submit data; retain their explicit unavailable states.
- Accessible menus, semantic landmarks, keyboard interaction, reduced-motion, touch sizes and responsive breakpoints are expected.
- Motion assets and GSAP may be added later behind `src/motion/`; do not install dependencies or write timelines until approved.
- Verify no modifications outside this app on every PR. Keep owner-approved THREADS intact.

## V3 approval boundaries
- Approved: exact eleven-section structural architecture, responsive menus, filters, pagers, accessible hero/Journal carousel UI.
- Owner-approved for this milestone: final 12-color hierarchy, the existing Hind Siliguri/Noto Serif Bengali font families, homepage composition and normal V3 controls. Final logo raster placement is integrated for review; merchandise photography, real pricing, commerce, C01–C04 and street motion remain unapproved. Physical iPad Safari sticky confirmation and final owner visual acceptance remain pending.
- Synthetic 64-item catalog is marked as placeholders and displays Tk — pending real prices. Do not imply inventory.
- Always default to logged out with no bell until genuine authentication exists.
- Keep all work inside this application and do not edit THREADS, EZCOMO or root deployment.

## Final 12-color role fidelity (2026-11-06)
- The 2026-11-06 owner color specification supersedes the prior uploaded HTML for colors. Preserve its layout and composition; do not replace beige, cream, silver-mist, Gallery White or image/card artwork surfaces with one generic green.
- Explicit mapping: announcement/Featured Deep Forest #172419; nav/hero base/categories/Service Benefits/Shop/supporting pages Gallery White; collection may use Silver Mist; category artwork retains approved Cream/Press/Terracotta composition; product imagery and original logo art remain untouched; editorial banners Beige/Cream with Terracotta/Walnut accents; Featured print frames may use Mist/Cream; story Cream and existing Dark Olive footer fade.
- First hero has updated Deep Forest overlay; other slides preserve the approved Terracotta/Press/Walnut/Mist background compositions. Five registration-mark dots rotate at four seconds; Featured carousel is independent at 8.2 seconds.
- Preserve all existing routes and interactions, responsive QA, logged-out bell hidden; C01–C04 remain reserved.

## Mandatory Windows F-drive-only development (owner directive, 2026-12-04)

This supersedes every earlier Windows local installation path. All CHAPCHITRA local development assets, source, builds, snapshots, tooling, temporary files and QA evidence belong on F:. Use F:/CHAPCHITRA-FinalLocal-20261128/projects/chapchitra and F:/CHAPCHITRA-Local. Use the tracked scripts/local-review tools and docs/WINDOWS_F_DRIVE_LOCAL_REVIEW.md. Launch the existing canonical http://localhost:4173/ via F:/CHAPCHITRA-Local/start.cmd. No access, modification or deletion on other development drives; no permission expansion. Preserve F-drive rollback snapshots and verify the candidate before switching the listener. No Render, Vercel, online previews, or deployment-connected branch changes without fresh explicit owner authorization.

## Mandatory artwork handling

Follow the verified attachment-to-F-drive transfer procedure in docs/WINDOWS_F_DRIVE_LOCAL_REVIEW.md. Recover, transfer, verify, optimize where appropriate, integrate and visually validate all attached artwork. Do not declare completion until the new artwork is visible on canonical localhost. Never request manual movement before attempting authorized transfers and documenting any failure.
