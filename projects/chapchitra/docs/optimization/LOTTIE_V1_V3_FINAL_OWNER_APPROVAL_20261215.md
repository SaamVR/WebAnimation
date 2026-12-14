# CHAPCHITRA — Final owner approval and V1–V3 optimization closure

**Owner decision:** 15 December 2026 — complete visual acceptance of all eight integrated animation/responsive review areas.
**Assignment:** Lottie performance optimization V1–V3, **CLOSED; no V4 or follow-on work authorized**.
**Repository/application:** `SaamVR/WebAnimation`, `projects/chapchitra/`.
**Permanent destination:** `development/chapchitra-approved` — **non-deploying**.
**Exact reviewed source:** pre-typography V3 staging merge `91daa2957fdd94350a8f5562789fab54f5dd4031`.

## Final accepted visual inventory

All of the following are now explicitly **OWNER APPROVED**, not merely technically admitted:

1. Homepage four full-colour illustrations.
2. Light/dark theme logo animation.
3. About Us *People, Places, Prints* carousel.
4. Art 7 paint transformation.
5. Artist's Edit worker animations.
6. Delivery animation.
7. Monochrome book animation.
8. Mobile responsiveness.

The first five were approved previously. Delivery, monochrome book and mobile responsiveness were approved together in the final owner decision on 15 December 2026. These eight collectively close the V1–V3 animation/responsive review; acceptance does not imply any additional, unrequested development.

## Source provenance and permanent integration scope

The exact V1–V3 release comprises source-preserving lossless derivatives, original source artwork and the integrated animation/mounting dependencies of the actual reviewed V3 website, **not** an arbitrary subset that would leave broken imports. The permanent promotion intentionally combines:

- Existing, unique permanent-governance baseline `74fb91c5106f4babac9fed02ee6baea7c173161c` (preserved, including later non-deployment policy and scope-aware CI proposal).
- V1 review integration [PR #209](https://github.com/SaamVR/WebAnimation/pull/209), merge `ce9b62883f28a63bb6b023b358b6b674148baf20`.
- V2 review integration [PR #211](https://github.com/SaamVR/WebAnimation/pull/211), merge `29f0b3ac70ca398db8a306c6160fde9e020e3f77`.
- V3 review integration [PR #212](https://github.com/SaamVR/WebAnimation/pull/212), merge `91daa2957fdd94350a8f5562789fab54f5dd4031`; [owner's explicit final approval receipt](https://github.com/SaamVR/WebAnimation/pull/212#issuecomment-7714113332).
- Source-preserving two-parent promotion merge `ca4d7a2db649cab9c120420d2f9f7f0efd304bc7`, parents `74fb91c5106f4babac9fed02ee6baea7c173161c` and `91daa2957fdd94350a8f5562789fab54f5dd4031`.

The promotion merge preserves the **complete byte-identical V3 application source/scripts/tests/optimization evidence** in the reviewed snapshot. Only the four unique permanent-branch governance commits (the canonical development rule and its CI proposal) differ from the V3 application-doc tree. The prior review branch itself is **not** modified.

### Important exception — Stories original PNG identity and lossless derived WebP

Retain this exactly as documented and tested; do not normalize, re-export or replace the original file:

- `src/assets/about/section4/stories-final.png`: **131,387 bytes**, SHA-256 `3aac55d3319a28723f2a2e50337faf11b58f65b22535213e6a3aeb70973a9cbb`; source master and build fallback remain the original PNG bytes.
- `dist/assets/about/section4/stories-final.webp`: **74,816 bytes**, SHA-256 `5aebc653e0d82b38a6fd4ad726a97aab2a32582fb44b133be9cf79498cc6f6d9`. This is an **additional**, losslessly generated *dist-only* format. Its decoded full-RGBA pixels are exactly identical to the original PNG, **not** file-byte identical to a PNG because WebP is a different encoding.
- The runtime's WebP-load `error` fallback continues to load `stories-final.png`; its Lottie JSON `about/section4/stories.json` remains unchanged/opt-out of optimization and hash-pinned. Do not change PNG master bytes, fallback behavior, Story artwork or its vector animation as a convenience "cleanup."

The `tests/lottie-v3-stories-fallback.test.mjs`, V3 built-artifact verifier, and original PNG/WebP hash evidence are binding.

## Optimization evidence retained — no altered original motion

The 22-materialized-asset cumulative register reports **32,002,465 → 27,430,948 raw bytes** (4,571,517 bytes, 14.285% saved) and modeled **Brotli Q6 6,724,325 → 5,498,294 bytes** (1,226,031 bytes, 18.233%). These are reproducible static total/model metrics, **not real network savings, not 22 simultaneous page loads, and not proof of universal playback CPU gains**. The 22 immutable asset paths and SHA pins remain in `docs/optimization/lottie-22-final-cumulative.json`.

V1/V2/V3 preserve unchanged source masters, original FPS/timing/easing/changing-value choreography/morph geometry, reduced-motion behavior and required fallback. Rejected lossy precision / external Delivery fetch experiments remain excluded. Retain all V1–V3 reports, source art, tests and published SHA evidence.

### Technical admission

- Final V3 original staging CI [run #49332310203](https://github.com/SaamVR/WebAnimation/actions/runs/49332310203): source/build, C02, C08, live Section 4, cross-page browser QA **PASS**.
- V3 live Render deployment (historical reviewed snapshot) `dep-dcg1c5p5efls7382lpag`; exact live animation verification previously **22/22 SHA-256 PASS**, Stories original PNG and derived WebP hashes **PASS**.
- Source-preserving permanent promotion preparation: **398/398 native tests PASS**, production-equivalent build **PASS**, V2/V3 optimized build-artifact verifier **PASS**, source PNG SHA identity **PASS**. The approved V3 app source is byte-identical in the promotion tree. Further exact topic commit/PR verification is recorded on the permanent integration PR.

## Explicitly not approved or promoted

**Typography PR #210 is technically deployed but remains visually unapproved.** Its later merge `59fae36e9fe5982d3bb6b8d76572d90803a712d5`, typography styling and the WebKit ring-overflow correction are **excluded** from this permanent approved snapshot. Do not infer typography owner acceptance from Lottie V1–V3 acceptance.

The existing Render review branch continues to serve the later typography candidate for a separate review. **No Render redeploy or staging push merely to record approval.** No update to `main`, production, checkout commerce, unrelated apps or creation of any new deployment service. Promotion is only a normal protected GitHub PR into the non-deploying approved branch. No further animation development assignment begins without a new owner instruction.

**Governing process:** [Permanent Development, Approval & Deployment Rule](../operations/DEVELOPMENT_APPROVAL_DEPLOYMENT_RULE.md).
