# CHAPCHITRA — Permanent Development, Approval & Deployment Rule

**Owner directive:** 2026-12-10 · Active until explicitly revised by owner.
**Repository:** SaamVR/WebAnimation · **Application:** projects/chapchitra/
**Precedence:** This rule supersedes previous development and deployment procedures where they conflict. Mandatory security, enforced repository protections, approved artwork, exclusive feature ownership and unrelated-project boundaries remain binding.

## Canonical environments and source custody

| Purpose | Canonical location |
| --- | --- |
| Approved development (non-deploying) | `development/chapchitra-approved` |
| Initial approved application source | `d1a549048ff497d888656d311fe6ab72c4186b6a` (merged PR #183, verified Render release) |
| Candidate development | Isolated feature branches based on latest approved development |
| Primary visual review | http://localhost:4173/ |
| Windows review infrastructure | F:\CHAPCHITRA-Local |
| Desktop shortcut | CHAPCHITRA — Local Website |
| Explicitly authorized online staging | `deploy/chapchitra-render-review` |
| Stable Render URL | https://chapchitra-webanimation.onrender.com/ |
| Existing Render service | chapchitra-webanimation · srv-dbmu3ubbc2fs73auj78g · workspace tea-d1ihdsbipnbc73bpc8f0 |

The approved branch is authoritative for accumulated approved development. It must not be connected to automatic Render deployment. The Render branch is a publication destination, not the day-to-day development baseline. Keep Windows-only infrastructure separate from hosted application source.

## 1. Develop and immediately publish to localhost

- At task start, recover this rule, the latest approved branch head, the active local snapshot, and any candidate work. Identify the responsible feature owner and coordinate shared files.
- Implement the requested website change directly on an isolated branch from the current approved baseline. Preserve all approved functionality, artwork and animation.
- Run focused functional, visual and responsive checks as appropriate. Once ready for review, publish immediately to the existing localhost; verify HTTP responsiveness, exact source SHA and actual browser rendering. Do not require full staging certification for a local visual preview.
- Keep the existing desktop shortcut working; use the F drive only for Windows project work. Do not access G or expand permissions.
- Candidate code/assets may be committed and pushed to non-deploying feature branches before approval. They must not be merged into the approved baseline before approval.
- If the owner requests corrections, implement and republish locally. Clearly identify which candidate SHA the owner is reviewing.

## 2. Visual approval and immediate GitHub integration

- The owner's **Approved** (or clear equivalent referring to the reviewed change) is creative approval and authorization to integrate that exact reviewed implementation into the permanent approved development branch. It is not Render deployment authorization.
- Do not ask for approval again for the same reviewed implementation. Record owner approval scope, reviewed SHA, source/asset changes and test evidence.
- Ensure source and artwork assets are committed to GitHub. Check ancestry, conflicts, scope and applicable enforced merge checks. Integrate through the existing feature PR, or an equivalent source-preserving PR, into `development/chapchitra-approved` only. Preserve the full approved baseline, without force pushes or destructive resets.
- Record exact approved integrated SHA and PR link; reconcile superseded feature PRs only after confirming their approved content is preserved. Keep unapproved work isolated.
- Relevant checks should be done before visual approval where possible. Do not invent additional full-site gates for isolated minor visual changes. Do not weaken enforced checks or ignore critical defects.
- Continue the next task from the latest approved branch. Maintain one consolidated version instead of accumulating disconnected approved PRs. If the merge adds only commit identity, retain the equivalent approved local application, and align the local snapshot SHA when practicable without unnecessary retesting.
- Never trigger Render merely because a feature was approved or integrated.

## 3. Explicit consolidated Render publication

Only a new explicit owner instruction **Deploy to Render** or equivalent authorizes a consolidated online release. Approval alone does not authorize deployment.

1. Refresh the approved branch, Render staging branch, hosting configuration and latest live SHA. Verify the candidate contains all accumulated approved changes and excludes unapproved work, Windows-only infrastructure and unrelated projects.
2. Open one consolidated staging PR from the approved baseline (or a source-equivalent integration candidate) to `deploy/chapchitra-render-review`. Resolve actual merge conflicts and genuine blockers, not cosmetic release requirements.
3. Reuse valid exact-source/equivalent-tree QA evidence. Run applicable enforced staging checks and necessary release regression. As of adoption, active ruleset 27090105 requires Scope + native test + build; Home Shop Artist invoice navbar Chromium/WebKit mobile; Exact merged C02, when present. Refresh the actual ruleset at release time; do not treat this historical list as immutable. Separate reviewer approval is not currently enforced by that ruleset. Preserve any applicable mandatory security or repository restrictions.
4. Merge once after eligibility; use auto-merge if eligible and checks are pending, otherwise exact-head guarded merge. Never bypass protection. With the existing Render auto-deploy enabled for the staging branch, this single merge triggers the deployment; do not trigger a redundant manual build. Do not create another service, alter main/production, or deploy to Vercel.
5. Verify Render reports live at the merged SHA, fetch the exact public release marker, and exercise representative actual browser journeys for the changed features. Preserve simulated checkout/payment restrictions; no live commerce. Verify localhost and Render application equivalence and align local merged SHA where appropriate. Use safe rollback for critical regressions. Record PR, merged SHA, deployment ID, URL and actual QA outcome.
6. A release's authorization is consumed by its single deployment. Subsequent approvals return to the non-deploying approved development branch until a new explicit deployment request. Keep staging unchanged otherwise.

## 4. Proportionate verification

| Change type | Relevant evidence |
| --- | --- |
| Minor visual | Focused visual and responsive checks |
| Animation | Playback, relevant performance and regression checks |
| Functional | Targeted functional and regression checks |
| Consolidated Render | Applicable full release checks and enforced branch gates |

Reuse valid existing evidence for unchanged source. Do not repeatedly restart complete suites without a genuine technical reason, add self-imposed certification gates, claim independent approval without independent evidence, or suppress real failures. Report incomplete verification honestly. No production certification is implied by a demonstration staging release.

## 5. Infrastructure and boundaries

- Localhost is primary review; GitHub is authoritative approved development; Render is periodic consolidated online preview.
- F drive exclusively for Windows project scripts, assets, logs and snapshots; only the desktop shortcut belongs on the Windows desktop. Preserve server health checks, safe recovery, duplicate prevention, Chrome launcher and existing permissions.
- No G-drive access, unauthorized permission expansion, new hosting services, Vercel deploy, or production deployment without separate authorization.
- No unrelated project changes, real payments, commercial orders, unapproved artwork, force-push or destructive reset.
- Only the designated serial integrator writes the approved and staging integration branches; feature lanes retain source ownership. Do not confuse integration authority with unrestricted cross-lane development.
- Keep non-deploying branch and Vercel Git deployment settings verified; never route the approved branch to Render. If hosting linkage is uncertain, inspect it before publishing any branch.

## 6. Standard report and handoff

After every task report these five statuses separately and concisely:
- Implementation: completed/pending and actual scope.
- Localhost: updated/not updated, exact candidate SHA and link.
- Visual approval: pending/approved, exact reviewed scope.
- GitHub integration: isolated candidate/approved integrated, PR and SHA.
- Render: not requested/authorized pending/live, deployment ID and live SHA when verified.

Read this rule at the start of every future CHAPCHITRA development chat; include its canonical GitHub link, approved branch, exact current head and relevant approval state in all handoffs. Refresh actual state rather than restarting from an obsolete handoff. Update the existing deployment register with approval and publication receipts or use immutable PR receipts where a documentation-only staging push would trigger another deployment.

**Standing rule: Develop → Localhost → Visual approval → GitHub merge → Continue development → Explicit Render deployment.**
