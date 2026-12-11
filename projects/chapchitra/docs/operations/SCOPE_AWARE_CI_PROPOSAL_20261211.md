# Scope-aware CHAPCHITRA release gates — proposal, owner approval required

Status: PROPOSED ONLY. No workflow or ruleset modification authorized by this document.
Evidence: PR #199, run 48681046926, successful required checks on 7f5faee3e5a550a6fccd1bb9a2a8c80450718dc1. Existing .github/workflows/chapchitra-shared-staging.yml and ruleset 27090105.

## Observed bottleneck
The shared workflow uses one repository-wide serial concurrency group, rebuilds the application independently in several jobs, and runs unrelated pricing, two-sided editor, full navbar/mobile, C02 and C08 checks even for an isolated About animation. The browser-smoke job serializes multiple expensive suites; live push runs repeat broad premerge work. Failed tests have included a test-harness screenshot timing race and unrelated Artist direct-entry regressions. Required checks are Scope + native test + build; Home Shop Artist invoice navbar Chromium/WebKit mobile; Exact merged C02, when present. Keep them enforced until a separately approved migration.

## Proposed architecture
- Always-run trusted diff classifier: compare exact PR merge candidate to current staging base; compute changed files and transitive route impact using explicit allowlist. Unknown paths, shared CSS/JS, runtime/vendor, build scripts, dependencies, workflow/test policy changes or mixed impact default to full QA. Record base/head/tree, classification, reasons, chosen suites. Never trust PR labels or manually asserted scope.
- Always require scope/asset integrity, native tests and one production-equivalent build. Share exact built artifact with browser jobs via GitHub Actions, verify tree/digest, no stale build reuse. Run focused suites in parallel by browser/device where economical.
- Isolated About/visual: affected section plus adjacent layout, page mount, asset loading, light/dark responsive, native Chromium/WebKit motion, reduced motion, fallback and relevant screenshot/video evidence; basic route and shared shell sanity. No exhaustive pricing/invoice, checkout, editor, C02 or C08 replay unless dependencies changed.
- Shared navigation/theme/runtime/build, commerce/editor or unknown: full existing relevant suites; unknown and mixed broad changes fail closed to full. Keep checkout/payment simulation and protected source paths.
- Use always-run aggregate required gate that checks classification and each selected job's actual success, rejects missing, failed, cancelled or unexpectedly skipped required jobs. Do not use a skipped job itself as proof of success. Preserve exact-head and strict up-to-date checks. Initially keep current required contexts while shadow-running classifier/new gate; test representative diffs and failures. Only after explicit owner approval and validation, migrate ruleset to named scope/build and aggregate browser gate, optionally retain C02 context as separately evaluated dependency gate.
- PR validation keyed by PR instead of one global concurrency group; cancel superseded revisions of same candidate only, preserve serial staging merges. Avoid duplicate push-wide validation for exact premerge-equivalent trees after approved migration; always verify published SHA and affected live browser behavior. No additional service.
- Maintain independent evidence and artifact retention, last-approved rollback and no production/main changes. Reuse exact equivalent-tree evidence only with documented verification, never falsely mark a failed check as passed.

## Acceptance before migration
Shadow comparison on About-only, commerce, navbar/shared CSS, dependency/workflow, unknown, mixed and intentionally failing samples. Prove no missing suite can pass aggregate gate, correct strict head/base behavior, reliable artifact provenance, and rollback of CI policy. Measure actual median and p95 durations; target isolated visual PR readiness in 3–5 minutes when runners are available (engineering target, not guarantee). Full regressions remain mandatory where impact requires them. Owner approves proposed workflow/ruleset changes separately before activation.

## Current timing evidence
- Scope + native test + build: 30 s
- Published Render Section 4 native playback: -1 s
- Hero carousel C08 exact timing Chromium/WebKit: 357 s
  - Initialize containers: 28 s
  - Play two uninterrupted cycles and assert strict original timing: 314 s
- Home Shop Artist invoice navbar Chromium/WebKit mobile: 1125 s
  - Initialize containers: 22 s
  - Section 4 native Lottie playback and responsive review: 315 s
  - Front/back pricing, invoice, and demo bag: 22 s
  - Home, Shop, Journal, About and Artist navbar / responsive smoke: 719 s
- Exact merged C02, when present: 426 s
  - Initialize containers: 30 s
  - Gate actual C02 navigation and adaptive loader when added to staging: 378 s
- Navbar favorites isolated Chromium/WebKit QA: -1 s
