# CHAPCHITRA — Lottie Performance V2: lossless release candidate

## Integration scope and source integrity

Target repository: `SaamVR/WebAnimation/projects/chapchitra/`. V2 originates from integrated V1 Render-review SHA `ce9b62883f28a63bb6b023b358b6b674148baf20`. Final release integration remains with the designated Development Continuation serial staging owner. This branch must **never** push or merge shared staging, `main`, production or permanent approved development.

Approved masters, layered source packages and C05/Art7 reconstructible base64 parts remain **byte-for-byte unchanged**. V2 generates derivatives *only* inside `dist/assets`, **after** materializing and verifying those masters. Source and derivative SHA-256 digests and exact removal counts are checked on **every build** by `scripts/lottie-v2-lossless-build.mjs`. Any unexpected original/master change fails the build closed.

The V2 production build makes **no changes** to layers, backgrounds, colors, vector coordinates, topology, masks, sizes, choreography, easing for moving spans, animation timing, FPS, static fallbacks, C01/C02/C05/C08 behavior, responsive layout, typography, Artist's Edit, bag or checkout. V21's complete original background and artwork extensions are untouched.

### Accepted, source-preserving build derivatives

| Animation | Original raw | V2 raw | Saved raw | Brotli Q6 before → after | Constant-value keyframes removed | FPS / duration |
|---|---:|---:|---:|---:|---:|---|
| Worker 4 — People | 5,753,327 B | 3,735,358 B | 2,017,969 B (35.1%) | 91,632 → 88,861 B | 2,645 | 60 / 4.8 s |
| Original monochrome Book | 5,867,171 B | 5,737,411 B | 129,760 B (2.2%) | 578,772 → 576,125 B | 236 | 30 / 5.033 s |
| Art 7 — Worker 5 V21 | 3,405,002 B | 3,145,593 B | 259,409 B (7.6%) | 719,209 → 712,386 B | 841 | 60 / 5.0 s |
| **Combined** | **15,025,500 B** | **12,618,362 B** | **2,407,138 B (16.0%)** | **1,389,613 → 1,377,372 B** | **3,722** | **Unchanged** |

These are modeled local Brotli-Q6 values, not a claim of identical live Render transfer headers. Brotli network reduction across these three is only 12,241 bytes; the larger improvement is avoiding raw JSON parsing and SVG initialization complexity, particularly for Worker 4.

### Dense frame-aligned creative QA

| Asset | Chromium | WebKit | Result |
|---|---:|---:|---|
| Worker 4 | 575 integer/half-frame positions | 575 | 0 differing pixels |
| Monochrome Book | 301 positions | 301 | 0 differing pixels |
| Art 7 V21 | 599 positions | 599 | 0 differing pixels |
| **Total** | **1,475 positions** | **1,475 positions** | **2,950 exact frame comparisons passed** |

Source and optimized are rendered with the **same existing site-hosted Lottie Web runtime**, frame-aligned SVG at unchanged viewport sizes. Strict screenshot equality (maximum channel delta **zero**) is required. Half-frame positions exercise interpolation in addition to every authored frame; first/last frames, hold spans and morphs are included. Separate static-schema tests verify that pruning only occurs where the neighboring `s` values and declared `e` values establish a mathematically constant segment, with original keyframe endpoints and easing of changing spans untouched. Source and output are SHA-pinned, making these results reproducible.

Evidence: `docs/optimization/v2-experiments/worker4-full.json`, `book-full.json`, `art7-full.json`; paired still-image previews under `docs/optimization/evidence/v2` when captured. The implementation QA scripts remain in `scripts/lottie-v2-*.mjs`.

### Post-build real-time playback and replay QA

The production-equivalent V2 build passed **394/394** native tests. A separate portable test, `scripts/lottie-v2-built-browser-qa.mjs`, reconstructs the original C05 Book from checksum-verified gzip/base64 shards, Art 7 V21 from its 24 immutable base64 parts, and Worker 4 from `src`. It compares each against actual `dist` derivatives in Chromium and WebKit, asserts exact sampled-frame pixels, and plays **two complete authored cycles per asset**. All six browser/animation combinations passed: Worker 4 approximately 4.8 s/cycle, Book approximately 5.03 s/cycle, Art 7 approximately 5.0 s/cycle. `docs/optimization/v2-built-browser-qa.json` records each measured cycle and source identity.

Actual source-versus-built first/mid/final PNG previews were generated under `docs/optimization/evidence/v2/` and inspected alongside the dense frame-aligned QA reports. No additional clipping, oversized backgrounds, character deformation or timing drift was observed.

### Actual repeatable local browser measurements

Original and optimized assets were served separately with genuine Brotli HTTP content encoding by the same local server. Browser work uses the same Lottie Web SVG runtime. Alternating before/after order: 4 repetitions per variant on desktop Chromium/WebKit, 2 repetitions on 4× CPU-throttled Chromium mobile. Results in `v2-browser-performance.json`, including raw observations rather than just best-case scores.

| Worker 4 metric | Original median | V2 median | Direction |
|---|---:|---:|---|
| Chromium desktop JSON.parse | 113.3 ms | 64.5 ms | 43.1% lower |
| Chromium desktop SVG initialization | 154.7 ms | 128.6 ms | 16.9% lower |
| WebKit desktop JSON.parse | 124 ms | 76 ms | 38.7% lower |
| WebKit desktop SVG initialization | 132 ms | 99 ms | 25% lower |
| Chromium mobile (4× throttled) JSON.parse | 409.7 ms | 272.2 ms | 33.6% lower |
| Chromium mobile (4× throttled) SVG initialization | 522.3 ms | 431.2 ms | 17.4% lower |
| Chromium desktop reported JS heap | 58.7 MB | 36.2 MB | Lower in lab |
| Chromium desktop 40-frame synchronous work | 34.0 ms | 49.9 ms | **Higher** in lab |

**Important limitation:** Rendering operations, heap, and frame work are noisy; they do **not** establish a universal CPU/frame-rate improvement. The Worker 4 parsing/initialization advantage is consistent across engines. Book and Art 7 have minor compression reductions but no consistent rendering performance advantage. No LCP or INP field claims are made. A staged live Render check and real-user browsing remain release requirements.

### Controlled research, excluded from this release

- **Adaptive coordinate precision:** 0.001 and 0.0001 coordinate-only tolerances, with and without constant-span pruning. Worker 4 combined 0.001 is 3,541,555 bytes raw (38.4% reduction), versus accepted 3,735,358 bytes (35.1%). It is potentially lossy and has **no owner approval**, so it is excluded. Book and Art 7 precision2 altered rendered pixels (up to channel delta 56) and are rejected outright. SSIM/RMSE/affected-pixel/edge analysis is supporting research, never a waiver for original artwork.
- **30 FPS candidates:** Worker 4 and Art 7 temporal candidates were created with fractional keyframe time rescaling. Neither demonstrated material size savings. **No FPS change is integrated.** Changing only FPS metadata is never permitted.
- **Animated path topology:** conservative all-keyframe corresponding-index checks found no safe removable vector vertices for Worker 4 and Art 7. The apparent zero-length segments in Worker 4 are deliberately retained rather than risk morph correspondence.
- **Delivery external lossless WebP:** the V1-approved embedded lossless WebP remains unchanged. A separate-image candidate generates a 55,469-byte JSON and 1,143,328-byte WebP, but adds a second network dependency. **REJECTED for V2:** real-homepage delayed-network QA at 800 ms shows the C01 stage already reported animation ready and hid the fallback posters in both Chromium and WebKit, although the external image response was still pending. This creates a blank-image/late-reveal risk. The 2,500 ms tests also failed the conservative readiness gate. The currently approved embedded lossless WebP remains authoritative; no external request is integrated.
- **Other animated assets:** initial static-span research identified Worker 2 (both About and Artist's Edit) and homepage unpacking; 21 sampled frames in both browser engines passed exactly. These are **not** part of the first V2 merge batch. Continue full-frame tests before admitting a subsequent batch.

### Reproduction

From `projects/chapchitra`, under Node 22+ on SAMVR:

```bash
npm run build
node scripts/lottie-v2-verify-built.mjs
node scripts/lottie-v2-performance-lab.mjs
```

The last command expects read-only before/after evidence copies from the local SAMVR evidence folder; for portable QA, regenerate baseline originals from a pristine source build and compare to optimized build derivatives. `npm run build` itself is deterministic, independent of those evidence files.

### Serial staging release / rollback

1. Complete native tests, Chromium/WebKit replay and dense source comparisons; confirm exact feature HEAD and protected GitHub CI.
2. **Only the designated Development Continuation coordinator** merges the reviewed PR into the existing `deploy/chapchitra-render-review` branch, after refreshing against the latest integrated baseline and the concurrent typography work.
3. Allow the **existing** Render service to auto-deploy. Verify the actual deployed SHA, source/derivative digests, Brotli HTTP transfer, first/final frames, light/dark, reduced motion, Artist's Edit, bag and checkout.
4. Await owner acceptance before permanent approved-development promotion. No production release or new hosting service is authorized.
5. Rollback by reverting this branch's build-only derivative hook; original masters and C05/Art7 materializers remain intact. Do not overwrite original animation sources.

**Making Lottie escalation:** none currently justified for an accepted release. Source reconstruction is unnecessary for validated static-span reductions. Request a single targeted production prompt only if a subsequent source-level bottleneck is independently demonstrated and technical optimizations cannot preserve the visual original.
