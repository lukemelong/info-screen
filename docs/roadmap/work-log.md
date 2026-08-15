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

**Current work item:** `0.3` — Install and run MagicMirror locally

**Current status:** TODO

**Next recommended work:** Install MagicMirror² 2.37.0 following current official guidance, get the default dashboard rendering in a browser, and document start/stop. This step can be done on the macOS workstation; Ubuntu server access becomes necessary starting at 0.4.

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

## Pending decisions

These are intentionally left open until implementation or provider research requires them:

- **Ubuntu server access:** hostname/IP, SSH credentials/key, user account (needed before 0.4; 0.3 can run on the workstation).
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

1. Read `AGENTS.md`, this file, and `docs/roadmap/execution-roadmap.md` item `0.3`.
2. The current work item is **0.3 — Install and run MagicMirror locally**.
3. **This can proceed on the macOS workstation.** Ubuntu server access is not required for 0.3.
4. Toolchain is ready: `nvm use` → Node 26.1.0 with npm 11.13.0. Run `npm run check` to verify.
5. Install MagicMirror 2.37.0 per current official guidance. Use the smallest viable configuration. Document start/stop.
6. **Warning:** the latest MagicMirror (2.37.0) requires Node >=22.21.1 — the default macOS Node 20.16.0 will NOT work. Run `nvm use` first.
7. Ubuntu server access is needed starting at **0.4** (server-only mode, LAN binding). Obtain hostname/IP/SSH credentials from the user before or during 0.4.
8. Use `execution-roadmap.md` numbering (0.1–0.7), not the coarser numbering in `phase-0-foundation.md`.

### When completing work

1. Update the relevant status.
2. Record validation performed.
3. Record important decisions.
4. Identify the next logical work item.
5. Note unresolved questions rather than burying them in implementation details.