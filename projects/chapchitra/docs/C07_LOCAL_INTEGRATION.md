# C07 final order confirmation — isolated local integration

Approved input: CHAPCHITRA-C07-Final-4.40s(3).zip; SHA-256 a5ce5b42e6bb13bb831fca2649cc0d7868a7fbb3e3d41059b3a4fbabe14181de.
Base application: PR #182 candidate 19d52a5e1700ecd72022f40c90568106cef05e3e. Animation Integration lane, not staging admission.

- Exact supplied JSON (345157 bytes, SHA-256 75059b1acb217101d3f28735aed2e21e4eb19d1917034b518940b8718961c61d), 512 x 512, 30 fps, 132 frames. No retiming/recoloring or source edits.
- Exact supplied frame-111 completed-package PNG (24651 bytes, SHA-256 5e84ed9abdcd16a99b81b901598359001296dc95b0aec762d39eb3dc7bf7c2ed). Original final frames 130 and 131 are empty per supplied export QA.
- Reuse the existing self-hosted lottie-web SVG runtime; no new library or duplicated dotLottie runtime payload. Checkout idle prefetch is held in session-scoped temporary storage, verified on consume, with bounded fetch and fallback; no C07 payload on the homepage. Checkout is never blocked by prefetch.
- Arm only after the existing validated demo order is stored and existing cart clearing succeeds. Consume the order-bound marker before confirmation paint. Immediate order copy/details, one non-looping animation, dispose on pagehide, no replay on reload/back, static completed package for reduced motion and failure.
- Preserve all existing demo-only restrictions; no real order, payment, delivery, or server-side storage added.
- Run npm run check; build the exact committed source; use existing F-drive snapshot manager. scripts/c07-confirmation-browser-qa.mjs runs isolated real Chromium/WebKit checkout flows, evidence recording, reduced/failure checks and comparison with supplied offline reference. CC_C07_ROOT, CC_C07_SHA, CC_C07_OUT and CC_C07_REFERENCE bind exact evidence to a local snapshot. Do not run against production.
- Creative approval covers the uploaded source animation only; integrated page layout remains subject to owner review. No Render/Vercel deployment, staging merge, production change or hosting change authorized.
