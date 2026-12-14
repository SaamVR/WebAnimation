# CHAPCHITRA — animation production/performance standard V1

1. Every approved master and editable source is immutable and SHA-referenced; create `dist` derivatives, never overwrite authored `src`.
2. For every change record raw JSON, gzip, Brotli, actual live transfer, FPS, layers, keyframes, image bytes, parse cost, rendering/memory data when measurable, and rollback SHA. Never label local compression as live transfer.
3. Optimize in order: verify existing compactness -> normalize only provably lossless embedded raster delivery -> near-viewport load -> pause offscreen -> release actors on lifecycle teardown. Do not modify original animation timing, masks, clipping, path topology or paint order.
4. Raster WebP conversion requires decoded **visible RGB and alpha equality**, full RGBA equality where feasible, and frame-aligned Chrome+WebKit screenshots. A per-channel browser difference >1/255 or perceptually evident degradation rejects the candidate.
5. For every C08/theme variant test the complete composition, first/mid/final frames, replay, dark/light toggle, keyboard/hover behavior and the original fallback. Shared `lottie.min.js` must remain single-copy.
6. 30 FPS is a **candidate**, never a metadata edit. Only perform true time-preserving keyframe resampling with full motion QA. Retain 60 FPS when any degradation or timing drift appears.
7. Preferred *compressed transfer* budgets: simple 20–100 KB; illustrated 100–250 KB; characters 150–400 KB; exceptional preferably under 500 KB. Preserve art even when a target cannot be met.
8. Check source/build invariants, reduced-motion, desktop/mobile, Worker lifecycle, C01/C08 and Artist's Edit before staged publication. Use one serial integration owner, one existing review service, and mandatory CI; never deploy main/production without new approval.
9. Browser baseline, staging evidence, scope, PR, commit, rollback path and any unmet targets must be documented. Compressing assets does not prove lower CPU use; measure them separately.

## V2 strict visual-admission addendum (December 2026)

10. Approved appearance, timing, choreography, silhouettes, masks, anatomy, backdrop and intentional out-of-background extensions have absolute priority over performance. Lossless claims require pixel-exact native Chromium and WebKit comparisons across **all authored and intermediate positions** plus replay checks; mere JSON validity or size reduction is not acceptance.
11. Coordinate rounding, morph-vertex removal, path topology changes, frame-rate conversion and time resampling are research-only until the owner explicitly approves a particular candidate after human side-by-side playback review. Statistical metrics (SSIM, RMSE or mean image error) never replace that approval and cannot justify a visible change.
12. Before integration, measure both network transfer and actual browser parsing, SVG initialization, main-thread workload and memory under repeated conditions; report regressions and uncertainty without claiming GPU or CPU improvements solely from raw byte savings. Every accepted derivative must have an immutable original source SHA, a deterministic build-only transformation, pixel/frame QA, real-time replay and a rollback reference.
