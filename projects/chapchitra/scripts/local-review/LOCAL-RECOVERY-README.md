# CHAPCHITRA Windows local review infrastructure — 2026-12-05

Local-only operational backup; NEVER merge these files into staging/production merely to recover localhost.

Installed root: F:\CHAPCHITRA-Local. Node: F:\CHAPCHITRA-tooling-20261128\node-v22.23.2-win-x64\node.exe. Install server.mjs, manager.mjs, recovery.mjs, install-launchers.mjs and configure-task.ps1 in root\tools; .cmd launchers in root. Keep previous snapshots and browser storage. Existing build.cmd is for the original clean development checkout; integrated reviews build in a separate F-drive worktree.

- start.cmd checks expected HTTP service/SHA before opening http://localhost:4173/.
- restart.cmd requests a bounded restart through the existing scheduler supervisor; health.cmd reports identity.
- recovery.mjs install creates only CHAPCHITRA-Local-Review. Run configure-task.ps1 as the same interactive Windows user to set logon + one-minute repeat, IgnoreNew, unlimited duration, working directory F drive, and battery settings. Do not elevate or broaden access.
- The scheduler owns the monitor and child process, independent of terminal invocation. It probes via fresh HTTP connection with 8-second deadline, checks service/SHA/PID/token, stops only its own child, backs off, permits three attempts per ten minutes, and resets budget after 60 seconds of sustained health. Foreign port occupants are not killed.
- recovery.log is rotated at 1 MiB (one previous log). Old logs remain as historical evidence. All project paths F drive. Task runs after user sign-in; pre-login/reboot was not tested.
- To publish an isolated build: verify its exact release marker, run recovery.mjs stage SHA F:\CHAPCHITRA-Local\incoming\...\projects\chapchitra\dist, then manager.mjs activate SHA and recovery.mjs ensure. No snapshot overwrite. Revert by activating a preserved previous SHA.
- Exact integrated app SHA 19d52a5e1700ecd72022f40c90568106cef05e3e. Previous fallback 02830eb49ee8fb2b048d4b84ea437b6fdfb0eb85. Native 376/376 and build passed. First supervisor controlled child termination recovered PID 16940 -> 22152 at same SHA. Initial health configuration later hit timeout and retry-budget hold during host load; hardened probe and stable-budget reset were installed and HTTP health verified at PID 15312. Browser QA is separate and may remain incomplete. This is NOT staging admission.
- No Render/Vercel deployment, merge, production mutation, reboot, or normal browser storage change. PR #182 remains unchanged; original application source not modified by this backup.

## 2026-12-10 desktop shortcut correction
The desktop link targets F:\CHAPCHITRA-tooling-20261128\node-v22.23.2-win-x64\node.exe with argument F:\CHAPCHITRA-Local\tools\launch-website.mjs. Copy launch-check.mjs and launch-website.mjs plus install-desktop-shortcut.ps1 into tools. Run the installer as the existing Windows user. start.cmd is optional, not the shortcut dependency. HTTP, service identity and release marker are checked before explicit Chrome launch. Direct shortcut recovery test: closed only test window, stopped verified owned server PID 5996, recovered PID 5160 at de400c06408f8440a5a36f0c90788bb52ef21959 in 6.1 seconds, one desktop link. The old start.cmd was missing; no deletion cause established. Keep all scripts/logs on F, never include in hosted application integration.
