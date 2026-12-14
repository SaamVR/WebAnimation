# CHAPCHITRA — Lottie Optimization V1.0 | Technical register

**Baseline review deployment**: `3825c8d5e22d5489a4dd1d32d8b86a68f7701634` on `deploy/chapchitra-render-review`.
**Source**: `SaamVR/WebAnimation/projects/chapchitra`. The baseline Art 7 is native V21 and remains byte-exact.
**Deployment and promotion**: this register describes local candidates; staging promotion is separate and requires passing the mandatory integration checks. No main/production promotion.

## Measured inventory / honest limitations

- **22** generated/materialized animations; reconstructed C05/Art7 storage shards are not double-counted.
- Original raw **32,002,465 bytes (32.00 MB)**; local build derivatives **30,409,778 bytes (30.41 MB)**. Raw reduction: **4.98%**.
- Source Brotli Q6 **6,724,325 bytes**; optimized candidate Q6 **5,522,662 bytes**. Combined modeled compressed reduction: **17.87%**.
- The **actual live baseline transfer**, when all 22 asset URLs are individually downloaded with `Accept-Encoding: br`, totals **7,265,896 bytes**. Render already serves Brotli for every tested JSON. This is **not** the amount transferred during one webpage view.
- Original JSONs were already free of compaction-eligible outer whitespace; minification alone reduced file sizes by **0%**. The whitespace optimizer preserves exact numeric lexical tokens, including `-0`.
- LCP/CLS/long-task/JS-heap measurements are in `lottie-v1-browser-baseline.json`, `lottie-v1-browser-candidate.json`, and `lottie-v1-browser-final-candidate.json` where available. These are **single Chromium lab runs**, not field data or statistically significant comparisons. Do not infer per-animation heap/CPU improvements from the aggregate.
- dotLottie sizes are **not measured**; migration was intentionally not performed because the existing lottie-web runtime is shared, stable and source-approved.

## Lossless accepted candidates

1. **Delivery C01:** the source asset stays intact and SHA-pinned. The embedded 1366×1188 PNG is encoded into lossless WebP *only in dist*. All visible pixels and alpha values match; hidden RGB in transparent pixels is normalized by the codec. Chromium and WebKit frame-aligned comparisons pass with at most one display-channel value difference in Chromium and zero in WebKit. Exact animation frame counts, dimensions and layers preserved.
2. **C08 light and dark:** keep BOTH original compositions, same hero/nav placement, same four-second 60 FPS motion, same prewarming and theme-switching behavior. The original 1416×1271 clothing raster is replaced in dist only. Full decoded RGBA bytes (including transparent RGB) are identical to source; 48 frame/profile samples across Chromium/WebKit desktop/mobile pass. The shared runtime decodes PNG originals or WebP delivery derivatives without changing visual choreography.
3. **Worker 4:** the 5.75 MB JSON and 60 FPS native source remain unmodified. Load/parse is deferred until its About People panel is within an 850px viewport margin and selected. The existing visibility-based playback, three cycles, 250 rest frame, reduced-motion pose, abort/disposal and theme behavior remain intact. Browser checks verify deferred first load for far-away mobile panels and exactly one load on approach.

## P0 / P1 technical constraints

- **C05 book**: 5.87 MB original raw, 717,576 bytes observed HTTP, 3,867 source keyframes. Current file is already compact JSON. Any structural simplification would require artistic source editing and paired full-frame QA.
- **Worker 4**: 5.75 MB raw, but only 122,874 bytes over actual live Brotli. Scheduling/main-thread is more important than reducing compressed bytes; no indiscriminate rounding or 60→30 metadata rewrite.
- **Art 7 V21**: exact 3,405,002-byte owner source, 60 FPS, 300 frames, 700×735, 21 layers; 794,528 live Brotli bytes. Build verifies exact owner checksum on every run. No new background clipping, no extra circle, no duration change.
- **Delivery**: remaining ~1.16 MB modeled Brotli exceeds target despite lossless optimization. An experimental external WebP candidate shrinks JSON to 55,469 bytes and preserves pixel frames but adds an independent image-network dependency. Keep **outside the accepted build** pending explicit cold-network/first-paint gating; preserving atomic art load takes precedence over the JSON byte target.

## Candidate register (bytes, not KB)

| Animation | Original raw | Derivative raw | Original Brotli Q6 | Derivative Brotli Q6 | Live baseline HTTP | Visual QA |
|---|---|---|---|---|---|---|
| c05/icon01-final.json | 5867171 | 5867171 | 578772 | 578772 | 717576 | UNCHANGED; owner source preserved |
| about/worker4-people.json | 5753327 | 5753327 | 91632 | 91632 | 122874 | UNCHANGED; owner source preserved |
| about/section5/art7-worker5.json | 3405002 | 3405002 | 719209 | 719209 | 794528 | UNCHANGED; owner source preserved |
| c01/icon-03-delivery-v2.json | 2269885 | 1579896 | 1679818 | 1156498 | 1679130 | PASS visual Chromium+WebKit; max channel delta 1 |
| about/section4/ordinary.json | 2097139 | 2097139 | 344301 | 344301 | 419250 | UNCHANGED; owner source preserved |
| about/section4/unpacking.json | 1826693 | 1826693 | 265196 | 265196 | 305340 | UNCHANGED; owner source preserved |
| about/section4/stories.json | 1724129 | 1724129 | 391389 | 391389 | 480176 | UNCHANGED; owner source preserved |
| worktable-workers/worker2-roller.json | 1279752 | 1279752 | 153175 | 153175 | 167699 | UNCHANGED; owner source preserved |
| about/worker2-about.json | 1243767 | 1243767 | 151312 | 151312 | 164828 | UNCHANGED; owner source preserved |
| about/section4/bengal.json | 1221445 | 1221445 | 145830 | 145830 | 162627 | UNCHANGED; owner source preserved |
| c08-final/CHAPCHITRA_C08_INVERTED_WORDMARK_REPRINT.json | 1000845 | 555010 | 705039 | 370031 | 703909 | PASS dark logo 24 frame/profile samples; exact image RGBA |
| c08-final/CHAPCHITRA_C08_WORDMARK_REPRINT_NEG90_WITH_CLOTHING_PATCH.json | 989888 | 533025 | 696890 | 353555 | 695850 | PASS light logo 24 frame/profile samples; exact image RGBA |
| c01/icon-01-print-care-v4.json | 673053 | 673053 | 76387 | 76387 | 84009 | UNCHANGED; owner source preserved |
| about/CHAPCHITRA_CNG_RUNNING.json | 477344 | 477344 | 357380 | 357380 | 357061 | UNCHANGED; owner source preserved |
| c05/icon02-final.json | 443579 | 443579 | 56770 | 56770 | 60831 | UNCHANGED; owner source preserved |
| c05/icon04-final.json | 385190 | 385190 | 54371 | 54371 | 80289 | UNCHANGED; owner source preserved |
| c07/chapchitra-c07.json | 345157 | 345157 | 125593 | 125593 | 127612 | UNCHANGED; owner source preserved |
| worktable-workers/Worker1_Brush_Presentation_VECTOR.json | 316989 | 316989 | 35694 | 35694 | 39258 | UNCHANGED; owner source preserved |
| about/worker1-about.json | 312455 | 312455 | 35285 | 35285 | 38436 | UNCHANGED; owner source preserved |
| worktable-workers/worker3-cloth-v2.json | 275487 | 275487 | 40638 | 40638 | 44232 | UNCHANGED; owner source preserved |
| c01/icon-04-order-support-v2.json | 71748 | 71748 | 15798 | 15798 | 16389 | UNCHANGED; owner source preserved |
| c01/icon-02-easy-payment-v2.json | 22420 | 22420 | 3846 | 3846 | 3992 | UNCHANGED; owner source preserved |

## Repeatable tests / review

```bash
# Run with Node 22+ from projects/chapchitra
npm run build
node scripts/lottie-optimization-v1.mjs --report=docs/optimization/lottie-v1-inventory.json
node scripts/lottie-delivery-visual-qa-v1.mjs
node scripts/lottie-c08-visual-qa-v1.mjs
node scripts/lottie-worker4-lazy-qa-v1.mjs
node scripts/lottie-site-benchmark-v1.mjs --mode=local --report=docs/optimization/lottie-v1-browser-repeat.json
```

Frame-aligned first/final source-vs-candidate screenshot pairs live in `docs/optimization/evidence/`. The player explicitly uses the existing self-hosted lottie-web, not a new renderer. Worker 4 QA also tests reduced motion. `src/assets`, `artwork-source`, `artwork-sources`, and C05 encoded sources remain unmodified.

## Release/rollback gate

An accepted derivative is produced by `scripts/build.mjs` only. Source SHA tests, actual-frame visual QA and homepage/theme lifecycle QA must pass. Merge only through the established serial integration owner into the existing Render review branch **after** mandatory CI, then confirm the deployed SHA and actual HTTP transfer. Roll back by reverting the build-only optimization and runtime MIME acceptance; the original source asset is still in `src` at the recorded SHA.

## Source-level escalation guidance

No source-level redesign is authorized by this optimization batch. If subsequent sustained measurements identify a specific performance failure, ask Making Lottie for the existing editable source of that *single* asset and a topologically equivalent reconstruction. Require original identity, colors, outside-background artwork, easing, duration and exact frame comparisons. Do not send all 22 files for artistic rework or assume 30 FPS is always safe.
