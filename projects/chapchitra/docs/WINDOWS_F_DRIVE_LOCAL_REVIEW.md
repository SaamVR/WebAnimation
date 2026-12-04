# F-drive-only local review (owner mandate, 2026-12-04)

The Main Website lane owns this infrastructure. All CHAPCHITRA development,
build output, assets, snapshots, local QA and logs belong on F:. No access to,
modification of, or deletion on any other development drive. No online
hosting or connected-branch changes. The safe development branch remains
dev/chapchitra-worker1-rest-20261130.

- Source: F:\CHAPCHITRA-FinalLocal-20261128\projects\chapchitra
- Node: F:\CHAPCHITRA-tooling-20261128\node-v22.23.2-win-x64\node.exe
- Browser cache: F:\CHAPCHITRA-tooling-20261128\pw-browsers
- Review root: F:\CHAPCHITRA-Local (tools, snapshots, state, qa, logs, incoming, tmp, cache)
- Canonical address: http://localhost:4173/ (loopback only).
- Temporary isolated local technical QA: port 4174, never public.

Use the F-drive Node executable with TEMP/TMP, npm cache, and browser cache
pointing to the above F-drive directories. Use the existing installed
dependencies; run the native suite and scripts/build.mjs on a clean committed
source before staging. Copy the tracked scripts/local-review/*.mjs to the
review root tools directory. The manager stages dist into snapshots/<SHA>,
validates the release stamp, and never overwrites a snapshot. Test the staged
SHA on port 4174 before changing the canonical port. Only replace a listener
whose identity and SHA have been verified as CHAPCHITRA. Save the prior
snapshot on F for rollback; do not inspect or copy the former infrastructure.
Record exact native, browser and HTTP evidence before activation. Use
manager.mjs activate SHA and manager.mjs start active 4173. Opening the
F-drive start.cmd must never rebuild or deploy. No desktop shortcut outside
the authorized drive is changed. If port 4173 is occupied by anything other
than the verified review instance, stop and report the conflict.

Artwork transfers: place owner-supplied original assets in F:\CHAPCHITRA-Local\incoming.
Verify their SHA-256 and alpha/dimensions before copying to the source.
No replacement with an unverified approximation. Maintain safe GitHub commits
and the deployment register, with no automatic preview.

Copy the tracked start.cmd and build.cmd into F:\CHAPCHITRA-Local. The first opens the active local snapshot without rebuilding; the second checks clean source, runs native tests, builds, and stages a new immutable snapshot. It does not switch port 4173 or push/deploy. Use browser QA before activation. The former shortcut is not changed.
