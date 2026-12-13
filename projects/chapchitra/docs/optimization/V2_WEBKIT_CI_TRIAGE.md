# V2 mandatory CI failure: WebKit About Us motion forensic triage

**Scope:** GitHub Actions workflow `49063251225`, job `150923277348`, consolidated motion test `scripts/perf/about-consolidated-qa.cjs`. This is a **CI and test-harness resource correction only**, with no changes to production animation files, artwork, navigation logic, FPS, durations, timings, easing or motion data.

## What the exact failed job proves

- Earlier mandatory native/build, C02, C08 checks passed.
- Combined browser job ran many successive browser suites for over 20 minutes; the About Us Chromium real motion case passed entirely.
- On the two WebKit attempts, three hero cycles, People/Places/Prints automatic slides, CNG loops and 11-second Prints dwell completed and were recorded as passing; only then, at the next `locator('.ccab-dots button[aria-label="Prints"]').click()`, the browser/page/context had already closed.
- Neither log reports a failed visual assertion nor an explicit process OOM/kill signal. **Do not claim the log proves OOM**.
- Previous test did not instrument WebKit page crash, browser disconnected, /dev/shm capacity or cgroup memory; it retried once under identical conditions, and that attempt also failed.

## Focused reproduction against unchanged V2

On SAMAI with original V2 `de525dd1f616b84879fb74a1691323272ef0bb83` built to `dist`, a separate WebKit headless browser and exact local About Us DOM were exercised twice from the hero three-cycle condition through People→Places→Prints→People and manual Prints click. Both passed. Before clicking, all three dot buttons were present, Prints selector had count exactly 1, visible width/height 44×44, and manual Prints selection correctly paused/reset the carousel. Browser/page disconnection events occurred only after deliberate `browser.close()`. Original native timing/visual behavior passed. Linux WebKit WPE content processes were observed near ~800–850 MB RSS during these complex playback pages; measurement is process RSS, **not** V8 JS heap nor definitive proof of OOM.

**Interpretation (strong inference, not established fact):** the historical failure is consistent with browser-process or container-lifecycle instability after a large suite rather than a reproducible app selector/animation defect.

## Narrow resource and test correction

1. Existing pinned Playwright Docker image and browser job stay unchanged except adding `container.options: --shm-size=1g`; Docker defaults commonly expose 64 MiB shared memory. The 1 GiB allocation remains isolated inside the existing container, and we explicitly fail the job if this memory isn't actually allocated.
2. About Us motion gate now records page crash/browser disconnection, /dev/shm usage, cgroup memory and actual Prints locator status before manual interaction. A missing/invisible button produces an explicit assertion failure, rather than a misleading browser-close message.
3. The previous WebKit same-candidate retry was **removed**, not extended or masked. Any browser closure remains a **hard mandatory CI failure**, and every original 3-cycle/autoplay/replay/reduced-motion/offscreen assertion remains intact.
4. Validate the exact source first in SAMAI; next mandatory GitHub PR head run uses the **actual Docker environment**. If the fixed CI still fails, inspect its new crash/resource telemetry; do not rerun an unchanged candidate.

No V2 visual optimization assets or Art 7/Book/Worker 4 keys are changed. PR #210 typography remains parked; PR #212 V3 draft remains dependent on V2 and must not deploy before serial integration.

Relevant official documentation: https://playwright.dev/docs/docker and https://docs.github.com/en/actions/how-tos/write-workflows/choose-where-workflows-run/run-jobs-in-a-container .
