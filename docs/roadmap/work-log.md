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

**Current work item:** `0.2` — Establish the Node/MagicMirror development toolchain

**Current status:** TODO

**Next recommended work:** Determine/pin the Node.js version (nvm v26.1.0 is compatible with MagicMirror 2.37.0; default macOS node v20.16.0 is not). Establish npm conventions, dependency commands, environment-variable handling, and document the toolchain. See baseline findings below for known constraints.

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

## Pending decisions

These are intentionally left open until implementation or provider research requires them:

- **Ubuntu server access:** hostname/IP, SSH credentials/key, user account (needed before 0.3).
- **Raspberry Pi access:** hostname/IP, credentials, OS version, display hardware (needed before 0.6).
- **Exact Node.js version to pin** (resolve in 0.2; nvm v26.1.0 is the lead candidate given MagicMirror 2.37.0 engines).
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

1. Read `AGENTS.md`, this file, and `docs/roadmap/execution-roadmap.md` item `0.2`.
2. The current work item is **0.2 — Establish the Node/MagicMirror development toolchain**.
3. This task can proceed on the macOS workstation without the Ubuntu server.
4. Key constraint to carry forward: MagicMirror 2.37.0 requires Node `>=22.21.1 <23 || >=24`. nvm v26.1.0 is present and compatible; the default `node` v20.16.0 on PATH is not.
5. Before starting 0.3+, obtain Ubuntu server access details from the user (hostname/IP, SSH config, user account). These are not documented anywhere in the repo.
6. Use `execution-roadmap.md` numbering (0.1–0.7), not the coarser numbering in `phase-0-foundation.md`.

### When completing work

1. Update the relevant status.
2. Record validation performed.
3. Record important decisions.
4. Identify the next logical work item.
5. Note unresolved questions rather than burying them in implementation details.