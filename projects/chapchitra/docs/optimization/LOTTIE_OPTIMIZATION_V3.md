# CHAPCHITRA — Lottie V3: Strict Lossless Optimization and Mobile Runtime Evidence

**Repository:** `SaamVR/WebAnimation` → `projects/chapchitra/`
**Isolated feature branch:** `feature/chapchitra-lottie-optimization-v3-20261214`
**V3 parent:** frozen PR #211 head `de525dd1f616b84879fb74a1691323272ef0bb83`
**Staging owner:** Development Continuation / Artist's Edit serial coordinator, **not this feature lane**
**Current integration status:** CANDIDATE ONLY. V2 PR #211 has a **failed mandatory combined website/nav CI check** and is unmerged. This V3 branch must not merge, deploy or restart V2 checks.

## Final 22-animation cumulative register (V1 baseline through V3 build)

The immutable original materialized set of **22 animation JSON files** (`lottie-v1-inventory.json`) is compared with the same 22 asset paths in `lottie-v3-register.json`, after all V1, V2 and V3 approved lossless derivative generation. See `lottie-22-final-cumulative.csv` and `lottie-22-final-cumulative.json` (reproducible using `node scripts/lottie-final-cumulative-register.mjs`). Exact totals:

| Same 22 assets | Before V1 | After V3 | Reduction |
|---|---:|---:|---:|
| Raw JSON bytes | 32,002,465 | 27,430,948 | **4,571,517 (14.285%)** |
| Modeled Brotli Q6 bytes | 6,724,325 | 5,498,294 | **1,226,031 (18.233%)** |

This is **not a live Render or per-page transfer claim**: 22 static paths measured once, deterministic Brotli Q6. The separately preserved Stories final static WebP saves 56,571 bytes against the same original PNG and is **not among the 22 JSON files**. Original Lottie source masters and their frame rates remain unchanged. The highest materialized transfer savings come from V1 lossless Delivery/C08 PNG→WebP re-encodings. V2/V3 constant-span pruning provides more significant measured **runtime heap/parsing benefits** than Brotli savings. No other unverified or potentially lossy asset is accepted merely for a marginal compressed-size change.

## 1. Source and artwork preservation

The release candidate is strictly lossless. No artwork source master, vector path vertices, shape topology, morph correspondence, positioning, FPS, keyframe duration, ease on changing spans, color, backdrop, first/last pose, replay timing or approved responsive layout is replaced. Original JSON/PNG sources remain recoverable and SHA-pinned. Only build-materialized files under `dist/assets` are transformed and verified against exact precomputed output SHA-256 on **every build**.

**No** adaptive precision reduction, numeric rounding, vertex simplification, 60→30 FPS conversion, geometry flattening, external Delivery raster, or reduced-quality static replacement is integrated.

### V3 accepted source-preserving JSON derivatives

| Asset | Original raw | V3 raw | Raw saved | Brotli Q6 before → after | Keyframes removed | FPS / duration |
|---|---:|---:|---:|---:|---:|---|
| Artist's Edit Worker 2 `worktable-workers/worker2-roller.json` | 1,279,752 | 1,059,440 | 220,312 (17.2%) | 153,175 → 149,687 | 996 | 30 / 3.4 s |
| About Us Worker 2 `about/worker2-about.json` | 1,243,767 | 1,059,438 | 184,329 (14.8%) | 151,312 → 149,680 | 996 | 30 / 3.4 s |
| Home unpacking `about/section4/unpacking.json` | 1,826,693 | 1,659,642 | 167,051 (9.1%) | 265,196 → 258,189 | 874 | 30 / 5.0 s |
| **Total JSON** | **4,350,212** | **3,778,520** | **571,692 (13.1%)** | **569,683 → 557,556** | **2,866** | **Unchanged** |

The decoded representation is smaller than the network reduction. Brotli-Q6 savings are **12,127 bytes** across the three. This is measured on deterministic local materialized assets, **not** purported live Render transfer.

### V3 exact-RGBA static fallback

Homepage Section 4 Stories final approved poster: original `stories-final.png` **131,387 bytes** → lossless `stories-final.webp` **74,816 bytes**, saving **56,571 bytes (43.1%)** on a request for that asset. The approved PNG remains in `src` **and** `dist`; runtime `error` handler uses the original PNG if the derived WebP cannot load. Sharp decoding to full RGBA demonstrates **byte-for-byte identical pixels**, rather than relying on a visual metric.

The original PNG SHA-256 is `3aac55d3319a28723f2a2e50337faf11b58f65b22535213e6a3aeb70973a9cbb`; derived WebP SHA-256 is `5aebc653e0d82b38a6fd4ad726a97aab2a32582fb44b133be9cf79498cc6f6d9`. Neither JPEG, palette quantization nor lossy WebP is allowed.

### Deterministic source and output identity

- Worktable Worker2 source `367b3f5d10a1f8dce6af0e1ce7f34a86d6b538d62614b97cd62d222ffe8620a0` → build SHA `1ff358b723e134eccf9e4b3d63fb7a3872482411536016e0048ef4f854ead1b4`.
- About Worker2 source `92c0647ba5596a016e6511cf59cc73e637d9e3ca5ada02c140ee8206e0d30c04` → build SHA `2dfb4ba8c5ff2b33c4295219ceaae118e1b0a5dd734b26de0f1c277fab3fb67e`.
- Unpacking source `ed976562506212d4a934ad97520998201326e4c9e5bdcc6b4e1160c625dd8f41` → build SHA `d62bd4339d795cacfd9a8bbd0f8327a968e5788ecd3f066e58c5ae7609366f23`.

Every build fails closed on unexpected original/source SHA or candidate digest, frame counts, layers or FPS. Run `node scripts/lottie-v3-verify-built.mjs` after build.

## 2. Visual and actual website lifecycle validation

**Already completed V2 research** on the exact V3 output hashes: **1,410 pixel-exact screenshot comparisons** (all whole/half-frame positions, 203 Worktable Worker2 + 203 About Worker2 + 299 Unpacking frames per browser × Chromium and WebKit), **zero differing pixels in every comparison**. The preserved evidence is `v3-dense-visual-evidence.json`.

New production-equivalent `dist` website and actual Worktable component tests:
- `npm run check`: **398/398 native tests PASS**; three new V3 source/derivative and PNG preservation tests included.
- `node scripts/build.mjs`: PASS; V2 derivative and V3 derivative digests independently verified. No original sources modified.
- `scripts/lottie-v3-built-lifecycle-qa.mjs`: **22/22 PASS**: real Worktable Worker2 native SVG, two full *three-cycle* replay sessions, exact rest/first pose, reduced-motion restriction and actor-disposal/no registered Lottie instances; missing Worker2 asset correctly surfaces original failure state; About Worker2 three-cycle/complete/rest and reduced motion; Unpacking twice-play/replay and offscreen pause, reduced-motion original poster; Stories WebP rendered at 512 px with reduced motion and deliberately blocked WebP successfully activates approved original PNG. **All in Chromium and WebKit**.
- The QA first emitted 22 passes but its summary expected 18. Corrected the expected count to 22, verified all actual 22 test rows true, no engine exceptions, without needlessly repeating browser tests.

## 3. V3 browser performance — repeated, actual Brotli HTTP and Lottie Web SVG

For each version: local Brotli-compressed HTTP response (not simulated file sizes), fresh browser context per sample, alternating order, same runtime and sample frames. Chromium mobile emulates 4× CPU throttling, 6 measurements per version; Chromium desktop 5/version; WebKit desktop 4/version. Full raw observations/medians in `v3-performance-comparison.json`.

| Animation | Mobile JSON.parse median original → V3 | Mobile SVG initialization | 45 native frame-work ops | Brotli Q6 |
|---|---:|---:|---:|---:|
| Worktable Worker2 | 76.7 → **61.9 ms** | 646.6 → 642.9 ms | 100.3 → 93.1 ms | 153,175 → 149,687 |
| About Worker2 | 76.2 → **65.9 ms** | 619.4 → 618.2 ms | 122.6 → 99.8 ms | 151,312 → 149,680 |
| Unpacking | 115.8 → **106.5 ms** | 1637.0 → 1535.9 ms | 1736.3 → **1773.4 ms (regression)** | 265,196 → 258,189 |

On initial WebKit 4-pair samples both Worker2 variants had **slower synchronous frame operations** (approx. 27→33 ms/45 samples). A controlled extended 12-pair WebKit study independently confirmed ~27→33 ms (6ms total over 45 operations), while JSON parsing improved 22→17 ms Worktable and 20→17 ms About. That ~0.13 ms additional synthetic per-operation cost must be disclosed; no claim of universal render-speed improvement is supported. The animation timing/appearance is unchanged and lifecycle/replays passed at the original 30 FPS. A 45-operation synthetic microbenchmark is **not** actual field animation FPS.

## 4. V2 mobile regression investigation (separate frozen V2 PR)

Original two-pair simultaneous-playback probe produced 109 MB original vs 131 MB V2 and was correctly flagged as unverified. That early result did **not** control forced garbage collection consistently.

A new **78-run** controlled original-versus-V2 Chromium study (8 A/B pairs each asset mobile, 5 A/B pairs each asset desktop; forced double V8 GC, identical native renderer, fresh browser context, own source reconstructed from approved originals) found:

| Metric | Original | V2 | Reading |
|---|---:|---:|---|
| Worker4 mobile initialized V8 heap | 39.50 MB | 27.37 MB | **−30.7%** |
| Book mobile initialized heap | 26.44 MB | 26.32 MB | essentially unchanged |
| Art7 mobile initialized heap | 39.69 MB | 39.11 MB | ~1.5% lower |
| Worker4 heap after `destroy()` + GC | 29.78 MB | 17.64 MB | **−40.8%** |
| Worker4 mobile SVG init | 575.3 ms | 431.5 ms | observed improvement |
| Book mobile SVG init | 299.2 ms | **373.8 ms** | observed regression |
| Work4 mobile 60 frame ops | 208.2 ms | 205.6 ms | nearly unchanged |

All measured registry counts after `destroy()` were zero. The isolated actor measurements provide no evidence of V2 retained-instance leaks.

An additional **8-pair controlled concurrent 3-actor mobile Chromium** lab with forced double GC and repeated 2-second real-time playback found:
| Aggregate | Originals | All V2 derivatives |
|---|---:|---:|
| V8 heap after initialization | 102.13 MB | 89.31 MB |
| V8 heap after playback | 108.30 MB | 95.45 MB |
| V8 heap after destruction | 29.85 MB | 17.71 MB |
| Concurrent SVG init median | 1463 ms | 1359 ms |
| 32 synchronous frame operations on three actors | 819.2 ms | 843.6 ms |
| Approx. requestAnimationFrame samples in 2 s | 63 | 66 |
| Frames with gaps over 32ms | 38 | 39 |

These results **contradict** the original reported mobile heap increase under GC-controlled equal conditions and show ~12.8 MB lower V2 heap after concurrent playback. However, work-per-frame changes are mixed, so do not promise a user-visible FPS increase. The multi-actor rAF stream in this aggressively throttled synthetic lab was janky for both variants. The absence of an observed *heap regression* is not proof that GPU memory or all browser memory usage always improves. Raw reports `v3-memory-gc-investigation.json` and `v3-concurrent-gc-investigation.json`.

**V2 admission recommendation:** its pixel-exact preserved artwork and controlled memory behavior are supported. **Do not merge while mandatory CI is red**. PR #211 still failed a mandatory `Home Shop Artist invoice navbar Chromium/WebKit mobile` combined smoke job. The designated serial coordinator is responsible for triage/review, without weakening checks or allowing this V3 lane to modify V2.

## 5. Additional retention and workload investigation

**Same-page retained-actor / caching experiment COMPLETE:** five mount/destroy cycles with double GC each for Worker4 and Art7, original vs V2: all 20 cycles destroyed all registered actors and SVG DOM; no monotonically rising after-destroy heap beyond a small initial plateau. Worker4 after-destroy source heap was 29.66→29.78 MB over five cycles; V2 17.53→17.65 MB. Art7 source 10.90→11.00 MB; V2 10.32→10.42 MB. Mounted memory increased between first and second cycle (warm renderer/cache allocations), then stabilized for both source and V2; this supports normal warm-up/caching rather than an accumulating actor leak within five cycles. See `v3-remount-gc-investigation.json`. **Concurrent workload attribution COMPLETE:** in four 5-mode A/B cycles, compare original, Worker4-only, Book-only, Art7-only, all V2. All 20 runs completed with no errors or retained actors. Results in `v3-concurrent-mix-investigation.json`:

| Scenario, triple playback in mobile Chromium | Initialized V8 heap | Played V8 heap | Init time | 32 frame-ops workload |
|---|---:|---:|---:|---:|
| All originals | 102.13 MB | 108.30 MB | 1489 ms | 799 ms |
| **Worker4-only V2** | **90.01 MB** | **96.16 MB** | 1363 ms | 859 ms |
| Book-only V2 | 102.01 MB | 108.18 MB | 1401 ms | 791 ms |
| Art7-only V2 | 101.55 MB | 107.71 MB | 1490 ms | 804 ms |
| All V2 | **89.30 MB** | **95.44 MB** | **1285 ms** | 797 ms |

Worker4's static-keyframe reduction accounts for **~12 MB of the ~12.9 MB controlled playback-heap reduction**. Book and Art7 each contribute smaller bounded improvements. The synchronous workload has **substantial between-run variance**: the 8-pair all-V2 comparison showed a slight regression (819→844ms); this separate 4-pair mixed study found nearly equal original/all-V2 time (799→797ms). A consistent across-run universal render-speed improvement is **not established**. Controlled heap evidence, however, repeatedly favors V2. The absence of a retained actor leak in these tests does not rule out broader site-specific long-lived caches or GPU memory pressure.

## 6. Scope, release sequence, rollback

V3 changed only `projects/chapchitra/scripts/build.mjs`, scoped V3 optimizer scripts/tests/reports and `src/about-values-lottie.mjs` to point the *single* approved Stories static poster to the lossless WebP with PNG error fallback. All original artwork images, fonts, C02 motion, Artist's Edit editor functions, CTA, navigation, checkout, production deployment and unrelated THREADS stay intact.

**Serial integration:** V2 PR #211 must be repaired and satisfy exact-head mandatory protected CI **by its owner** first. V3 should be submitted as a **separate draft dependency** PR with base at the existing V2 feature branch, never merged or deployed until the coordinator integrates V2 and refreshes V3 against the actual then-current approved/staging and typography work. The existing canonical review site is `https://chapchitra-webanimation.onrender.com/`. Do not create a new hosting service. The coordinator must run applicable protected checks and verify the live Render deployment SHA and actual HTTP transfers/visuals before reporting it reviewable. Permanent approved development requires separate owner visual approval. Revert the V3-only derivative and fallback build hooks to revert V3; original PNG and JSON masters still exist unchanged. Preserve V2 rollback separately.

**Making Lottie escalation:** none. No source-level reconstruction has been demonstrated necessary for this lossless batch. Future improvements should prioritize avoiding unnecessary offscreen parsing and maintaining bounded actor lifetimes over aggressive geometry or FPS changes.

## 7. Closure of remaining 22-animation lossless opportunities

After completing and re-verifying the V3 materialized build, a **read-only** scan applied the same exact-value static keyframe pruning to *copies* of the current 22 JSON assets. The report `v3-remaining-lossless-potential.json` records every still-eligible candidate. Nine files have further hypothetical constant-span savings, but all nine total **160,959 raw bytes** and **5,181 Brotli Q6 bytes**. None individually exceeds 100 KB of raw saving or 30 KB modeled Brotli saving. The largest individual opportunities are C05 icon02 (~53.9 KB raw / 1.0 KB Brotli), Bengal (~40.8 KB / 1.9 KB), and Worker3 Cloth (~29.8 KB / 1.2 KB). In contrast, current User-visible Lottie-memory savings are dominated by the already-admitted V2 Worker4 optimization (~12 MB after controlled concurrent playback).

**Admission/stop decision:** do **not** pursue additional micro-optimizations or force native JSON-path transformations without compelling user-facing timing/heap gains and full pixel-exact browser admission. No additional candidates are integrated in V3. Source filenames, original keyframes and FPS remain intact for the other 16 animations. The V3 assignment should move to protected-CI release rather than another indefinite experiment batch.

## Production release SHA and exact-asset verification

For the **actual merged commit**, and **only after** the designated serial integrator merges to the canonical existing Render review branch and Render auto-deploy becomes live, run the verified fail-closed network content check:

```bash
CC_LIVE_VERIFY_ROOT=https://chapchitra-webanimation.onrender.com \
CC_LIVE_VERIFY_SHA=<actual-40-character-merged-staging-sha> \
node scripts/lottie-final-live-verify.mjs
```

The verifier checks that the website serves the exact requested release marker, all 22 built asset SHA-256 hashes, the original PNG and lossless WebP SHA-256 fallback hashes, and the Home, About, Artist's Edit and Shop routes. All must pass; no skipped files or fallback success if the marker differs. It was tested locally against V3 SHA `a3c93088e0de1470f5a64f27f4add8127378ea10` (22/22 exact hash matches). Run again against live **after actual serial integration**, recording the true merge SHA. This validates HTTP content bytes *after automatic Brotli decompression*, not actual compressed wire-transfer sizes: measure transfer separately with `curl -H 'Accept-Encoding: br'` and sum the **same** 22 independently requested paths. Do not claim that V2 or V3 are published based on local proof alone.

## 8. Reproduction

From `projects/chapchitra` with Node 22+ and dependencies:

```sh
npm run check
node scripts/build.mjs
node scripts/lottie-v2-verify-built.mjs
node scripts/lottie-v3-verify-built.mjs
node scripts/lottie-v3-built-lifecycle-qa.mjs
node scripts/lottie-v3-performance-lab.mjs
node scripts/lottie-v3-memory-gc-lab.mjs
node scripts/lottie-v3-concurrent-gc-lab.mjs
node scripts/lottie-v3-remount-gc-lab.mjs
```

Repeatable lab artifacts are generated in `docs/optimization` and all comparisons use actual local browser contexts. Some labs are CPU-heavy (8 pairs/asset) and must run serially to avoid contaminating each other's measurements.
