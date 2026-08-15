# Work Log

This file is the persistent handoff/status record for agents.

## Status vocabulary

- `TODO` — not started
- `IN PROGRESS` — actively being implemented
- `BLOCKED` — cannot proceed without an external decision or dependency
- `DONE` — acceptance criteria satisfied
- `DEFERRED` — intentionally postponed

## Current state

**Current phase:** Phase 0 — Foundation

**Current work item:** `0.4` — Configure MagicMirror server-only mode

**Current status:** BLOCKED — requires Ubuntu server access

**Next recommended work:** Obtain Ubuntu server access (hostname/IP, SSH user/key). Once available: configure MagicMirror server-only mode on Ubuntu, bind to the LAN address, set the IP whitelist for LAN clients, and confirm a second machine can reach the dashboard.

## Completed

- [DONE] Defined server-centric architecture: Ubuntu server as system host.
- [DONE] Chose Raspberry Pi 4 as display appliance/client rather than primary application host.
- [DONE] Preserved multi-display capability.
- [DONE] Preserved future touch/interaction capability.
- [DONE] Established MagicMirror² as presentation layer.
- [DONE] Established the future option for a shared home-information service.
- [DONE] Defined initial product domains: time/date, weather, calendar, traffic, flights.
- [DONE] Defined phased roadmap.
- [DONE] Created agent documentation structure.
- [DONE] Created the ordered execution roadmap with independently verifiable work items.
- [DONE] Established the Current Work Item and persistent status-tracking protocol in `.goosehints`.
- [DONE] `0.1` — Repository and environment audit (completed 2026-08-15).
- [DONE] `0.2` — Establish the Node/MagicMirror development toolchain (completed 2026-08-15).
- [DONE] `0.3` — Install and run MagicMirror locally (completed 2026-08-15).

## Baseline — 0.1 audit findings (2026-08-15)

### Accessible environment (developer workstation)

- **OS:** macOS 26.3 (Darwin 25.3.0, arm64) — "Lukes-MacBook-Air." This is the developer workstation, **not** the Ubuntu target host.
- **Node.js:** v20.16.0 installed at `/usr/local/bin/node` (default on PATH). nvm is present (`~/.nvm`) with **v26.1.0** available but not active.
- **npm:** 10.8.1 (bundled with Node 20.16.0). No yarn, no pnpm.
- **MagicMirror²:** not installed. No `~/MagicMirror`, `/opt/magic_mirror`, or any MagicMirror-related directory found.
- **Process manager:** no pm2, no systemd (macOS).
- **Network:** LAN IP `192.168.1.29` (home network). Internet access confirmed.

### Repository state

- **Git:** initialized, **zero commits** on `main`. Remote: `origin https://github.com/lukemelong/info-screen.git`. User: `Luke Melong / 43002203+lukemelong@users.noreply.github.com`.
- **Contents:** documentation-only baseline. No code, no `package.json`, no config files, no `.gitignore`, no tests. `.DS_Store` was present (now covered by `.gitignore`).
- **Docs:** all target documents present and internally consistent with the server-centric architecture vision. `README.md` had a stray citation artifact (corrected this session).
- **`.gitignore`** created with entries for `.DS_Store`, `node_modules/`, `.env*`, and `MagicMirror/`.

### Upstream MagicMirror version check

- **Latest:** 2.37.0 (per GitHub `master` and npm registry).
- **Node engines:** `>=22.21.1 <23 || >=24`.
- **ⓘ Compatibility note:** the default macOS `node` v20.16.0 is **incompatible** with MagicMirror 2.37.0. The nvm-installed v26.1.0 is compatible. Version pinning is deferred to 0.2.

### Ubuntu server

- **Not accessible** this session. No SSH config entry (only `github.com`). No Ubuntu hostname/IP documented in the repo. No `/etc/hosts` reference.

### Raspberry Pi / display client

- **Not accessible** this session. No Pi hostname/IP, no client config, no OS/browser configuration documented in repo.

### Document numbering discrepancy

- `docs/features/phase-0-foundation.md` uses a coarser sub-numbering (0.1 repo bootstrap, 0.2 Ubuntu deployment, 0.3 Pi client, 0.4 ops).
- `docs/roadmap/execution-roadmap.md` uses the granular numbering (0.1 audit → 0.7 failure/recovery) that the work log tracks.
- **Resolution:** `execution-roadmap.md` is the authoritative numbering. The feature doc should be aligned during or after Phase 0 to avoid confusion.

### Discrepancies / blockers summary

| Item | Severity | Detail |
|------|----------|--------|
| Ubuntu server inaccessible | **BLOCKER (0.3–0.7)** | No hostname/IP/SSH config. Tasks 0.3 (install MagicMirror), 0.4 (server-only config), 0.5 (Ubuntu service), 0.6 (Pi client), and 0.7 (failure verification) all require the Ubuntu host. |
| Raspberry Pi inaccessible | **BLOCKER (0.6)** | No hostname/IP documented. Task 0.6 depends on Pi access. |
| Node v20.16.0 vs MM 2.37.0 | Resolvable in 0.2 | Default node is incompatible; nvm v26.1.0 is compatible. 0.2 will pin the version. |
| Feature doc numbering | Minor | `phase-0-foundation.md` numbering diverges from execution-roadmap. |

### Validation performed

- Inspected every document listed in `.goosehints` and `AGENTS.md`.
- Enumerated all repository files; confirmed zero code/config.
- Checked git state (branch, remotes, commits).
- Audited macOS environment (OS, Node, npm, nvm, MagicMirror, pm2/systemd, network).
- Verified current MagicMirror `package.json` engines field against installed Node versions.
- Checked SSH config and hosts for Ubuntu/Pi access details.
- Walked feature doc sub-numbering against execution-roadmap numbering.

### Minimal fixes applied

- Created `.gitignore` (`.DS_Store`, `node_modules/`, `.env*`, `MagicMirror/`).
- Removed stray citation artifact from `README.md` line 9.

## Toolchain — 0.2 record (2026-08-15)

### Established

- **Node pinned to 26.1.0** via `.nvmrc` (compatible with MagicMirror 2.37.0 engines `>=22.21.1 <23 || >=24`). nvm 0.40.3 present.
- **Package manager: npm** (bundled with Node). Node 26.1.0 bundles npm 11.13.0; project requires `npm >=10`. No yarn/pnpm.
- **Root `package.json`** added: `name: kitchen-dashboard`, `private: true`, `engines` field, `npm run check` script. No runtime dependencies yet.
- **Toolchain self-check** `scripts/check-toolchain.js` validates Node/npm against the required range and exits non-zero on mismatch.
- **`.gitignore`** already covers `.env*`, `node_modules/`, `.DS_Store`, `MagicMirror/`.
- **Documented** the toolchain in `docs/operations/development-workflow.md` (Node, npm, version manifest, basic checks, secrets, and deferred lint/test conventions).

### Validation performed

- Ran `node scripts/check-toolchain.js` with default Node 20.16.0 → correctly fails (exit 1), flags incompatible Node.
- Ran `npm run check` with `nvm use 26.1.0` → passes (exit 0): Node 26.1.0 + npm 11.13.0.
- Confirmed nvm 26.1.0 resolves and is runnable in this shell environment.

### Deferred (not introduced yet — no custom code exists)

- Formatting/linting/testing tooling (planned for Phase 2 first custom module: ESLint + Prettier; Vitest).
- `.env.example` template (deferred until the first real secret is required).

## Local MagicMirror — 0.3 record (2026-08-15)

### Established

- MagicMirror **v2.37.0** cloned into `MagicMirror/` (git-ignored) at commit `4b4a5953` (master).
- Installed production dependencies via `npm run install-mm` under Node 26.1.0 (207 packages).
- Created `config/config.js` and `config/custom.css` from the shipped samples.
- Documented install/start/stop in `docs/operations/development-workflow.md`.

### Validation performed

- `npm run config:check` → no syntax errors; module structure valid (exit 0).
- Started `node ./serveronly` (server-only mode) → bound to `localhost:8080`.
- `curl http://localhost:8080/` → **HTTP 200**, 2956 bytes, `<title>MagicMirror²</title>`. Page loads `js/main.js`, `defaultmodules/*`, `socket.io`, etc. (module markup injected client-side by `js/main.js`).
- Server log: "All module helpers loaded", "Server started", "Ready to go! Please point your browser to: http://localhost:8080".
- System info record: MM v2.37.0, node 26.1.0, platform darwin / macOS 26.3.
- Stopped the server; confirmed no process remains on port 8080.

### Decisions / notes

- Local development uses **server-only mode** (`npm run server`), not the Electron shell (`npm start`).
- `npm run install-mm` (production deps only) is sufficient for server-only; Electron/dev tooling omitted.
- The vendored `MagicMirror/` clone is git-ignored and must not be committed.

## Pending decisions

These are intentionally left open until implementation or provider research requires them:

- **Ubuntu server access (active blocker for 0.4):** hostname/IP, SSH credentials/key, user account.
- **Raspberry Pi access:** hostname/IP, credentials, OS version, display hardware (needed before 0.6).
- Exact Raspberry Pi OS/browser configuration.
- Physical display/touchscreen hardware.
- Flight data provider.
- Traffic provider.
- Weather provider.
- Calendar provider/authentication strategy.
- Whether/when to introduce Docker.
- Whether/when a database is justified.
- Whether/when a separate home-information service is justified.

## Handoff notes

### For the next agent session

1. Read `AGENTS.md`, this file, and `docs/roadmap/execution-roadmap.md` item `0.4`.
2. The current work item is **0.4 — Configure MagicMirror server-only mode**, status **BLOCKED**.
3. **Do not begin 0.4 until the user provides Ubuntu server access** (hostname/IP, SSH user/key). Record access details safely outside Git.
4. MagicMirror 2.37.0 is already installed and verified locally in `MagicMirror/` (git-ignored). Local server-only run: `cd MagicMirror && nvm use && npm run server` → http://localhost:8080.
5. Toolchain: `nvm use` → Node 26.1.0 / npm 11.13.0. Run `npm run check` to verify.
6. Use `execution-roadmap.md` numbering (0.1–0.7), not the coarser numbering in `phase-0-foundation.md`.

### When completing work

1. Update the relevant status.
2. Record validation performed.
3. Record important decisions.
4. Identify the next logical work item.
5. Note unresolved questions rather than burying them in implementation details.