# CHAPCHITRA — Permanent Development, Approval & Deployment Rule

**Owner directive:** 2026-12-10 · Render-first revision · Active until explicitly revised.
**Repository:** SaamVR/WebAnimation · **Application:** projects/chapchitra/
**Precedence:** Supersedes the localhost-dependent rule and all earlier conflicting preview, approval and deployment procedures. Preserve enforced repository protections, security, approved artwork, exclusive feature ownership and unrelated-project boundaries.

## 1. Canonical environments and source custody

| Purpose | Canonical location |
| --- | --- |
| Permanent approved development (non-deploying) | `development/chapchitra-approved` |
| Candidate development | Isolated GitHub feature branches based on latest approved development |
| Primary visual review | https://chapchitra-webanimation.onrender.com/ |
| Render review publication branch | `deploy/chapchitra-render-review` |
| Existing Render service | chapchitra-webanimation · srv-dbmu3ubbc2fs73auj78g · workspace tea-d1ihdsbipnbc73bpc8f0 |
| Last approved review release at adoption | PR #192, `b031747b3695193a22764f84539c06179ff548b5`, deployment `dep-dcd237vb9u1s7392j3h0` |

Approved development remains authoritative for approved source. The Render branch may contain explicitly reviewable, not-yet-visually-approved candidates. Keep them identifiable by exact PR, commit, asset checksums and approval state. Never treat a Render preview or CI pass as owner visual approval.

## 2. Develop, test, and publish for owner review

1. At task start read this rule; refresh approved and review heads, existing open candidate PRs, actual Render service configuration, live deployment and owner approval state. Identify responsible feature lane and coordinate shared files with the designated serial integrator.
2. Implement within an isolated GitHub candidate from the latest approved baseline. Preserve all approved functionality and artwork, scope changes to this application, and retain source assets with checksum evidence. Use GitHub Actions or authorized cloud development environments wherever practical.
3. Run focused QA, including relevant native browser, accessibility, reduced-motion, responsive, performance and regression checks. Reuse valid exact-source/equivalent-tree evidence. Do not restart unrelated work or duplicate completed checks. Never bypass enforced repository rules or suppress genuine defects.
4. When a website change is assigned for review, the owner's standing Render-first direction authorizes publication of the reviewable candidate to the existing Render review site after applicable mandatory checks. Do not deploy unfinished standalone artwork prototypes, unrelated work, or unrequested changes. Consolidate ready changes in one staging PR to `deploy/chapchitra-render-review`; retain a recoverable last-approved revision. Preserve approved source and any specifically requested active review work, and avoid accumulating unrelated unapproved experiments.
5. Refresh applicable enforced checks before merge. Explicit authorization to deploy includes executing the normal GitHub PR merge directly, with exact-head protection, once required checks pass, and verifying the ensuing Render deployment in the same assigned task. Do not request repeated authorization or stop merely because repository auto-merge is disabled. Auto-merge is optional convenience, not a release gate. If a mandatory check fails, inspect the exact assertion, fix genuine issues and rerun affected checks; never bypass or weaken enforced protections. Existing Render auto-deploy on this branch should produce one deployment; do not trigger a second identical manual deployment.
6. Verify actual live deployment ID and commit, direct review URL, release marker, relevant browser behavior and limitations. Record candidate PR, source SHA, deployed SHA, evidence and approval state. On critical regression use a safe rollback to the known last-approved deployment. Render visual preview is not production publication.

## 3. Owner visual approval and permanent integration

- Owner **Approved** (or equivalent for the exact reviewed scope) authorizes integration of that exact visual candidate into `development/chapchitra-approved` via a source-preserving PR. Do not re-request approval for already approved work.
- Keep unapproved visual work out of the permanent approved baseline. If a candidate needs corrections, update its isolated feature branch, retest and publish an updated review candidate through the same serial process.
- Before approved merge verify exact reviewed changes, relevant checks, ancestry, scope, and no unrelated/unapproved content. Record owner approval, source and integration SHA and PR.
- If the live Render source already equals the approved implementation, do not redeploy solely for commit identity or documentation changes. Keep the approved branch non-deploying. Record approval receipts in PRs/register without gratuitous staging pushes.
- Maintain one consolidated approved version and one stable review website; new production or commercial release requires separate authorization.

## 4. Verification and boundaries

- Minor visual changes: focused visual and responsive checks. Animation: native playback, relevant performance, accessibility and regression checks. Functional: targeted functional/regression checks. Render release: applicable enforced branch gates and representative live verification.
- Check current rulesets; historical requirements included Scope + native test + build; Home Shop Artist invoice navbar Chromium/WebKit mobile; Exact merged C02 when present. Do not weaken protection or claim independent approval without evidence.
- Windows localhost, Desktop Commander, F-drive transfers, desktop shortcut maintenance, and local server recovery are discontinued as development/review dependencies. Do not spend project time repairing or deleting that infrastructure. Existing source, artwork, backups, local snapshots and files are preserved.
- No G-drive access or unauthorized permission expansion. No new hosting services, Vercel deploy, production/main modification, real orders or real payments. Simulated checkout and payment restrictions remain.
- Preserve strict feature ownership and one serial integration owner. Do not force-push or destructively reset branches. Verify hosting linkage before touching a connected branch. Preserve current Render service and URL.

## 5. End-to-end execution and proportionate QA

**Owner clarification, 2026-12-11:** Explicit release authorization covers implementation, integration, merge, existing Render deployment and live verification as one task. A committed candidate, open PR or running check is an intermediate checkpoint, not completion. Within available active execution time, advance independent preparation and recheck release gates; do not unnecessarily end the task at a running CI job. Do not claim background execution, schedule chats or create automations without explicit permission. If the session cannot continue or a genuine enforced gate prevents completion, record exact SHA, run, failure/pending check and next action honestly; no repeated approval is required.

Classify changes by actual diff and dependency impact, not branch names or developer labels. For isolated artwork, animation, typography and spacing changes prioritize exact asset integrity, production-equivalent build, affected-page native browser checks, visual correctness, responsive layout and relevant accessibility/motion checks. Reserve exhaustive cross-site suites for shared infrastructure, navigation, commerce, application-wide functionality or ambiguous scope. Existing required checks remain mandatory until the owner explicitly approves a CI architecture change and it is independently validated. No branch-protection changes, status spoofing, blanket skip or bypass is authorized. Proposal: see [scope-aware CI proposal](SCOPE_AWARE_CI_PROPOSAL_20261211.md).

**Release completion checklist:** committed exact candidate; required QA passes; normal PR merge; existing Render service successfully serves intended commit; live affected-page behavior verified; direct review URL delivered. Creative approval remains after Render review and before permanent visual integration.

## 6. Standard report and handoff

Report implementation and exact scope, candidate PR/SHA, applicable QA and limitations, Render review deployment ID/live SHA/URL, owner visual approval status, and permanent approved integration PR/SHA separately. Include the direct relevant route. Future chats must read this canonical document at task start, refresh actual repository and hosting state, and carry its link and current approval state into every handoff.

**Standing rule: Development → GitHub candidate → Focused QA → Render visual preview → Owner review → Approval and permanent GitHub integration.**
