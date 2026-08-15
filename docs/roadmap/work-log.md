# Work Log

This file is the persistent handoff/status record for agents.

## Status vocabulary

- `TODO` — not started
- `IN PROGRESS` — actively being implemented
- `BLOCKED` — cannot proceed without an external decision or dependency
- `DONE` — acceptance criteria satisfied
- `DEFERRED` — intentionally postponed

## Current state

**Current phase:** Phase 1 — Baseline Dashboard (developing on the macOS workstation; Ubuntu/Pi infrastructure deferred)

**Current work item:** `1.2` — Weather

**Current status:** TODO

**Next recommended work:** Select a weather provider (stop and ask before choosing anything paid or rate-limited), then configure the default `weather` module to show current conditions/temperature and a short forecast for the household location with graceful failure handling.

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
- [DONE] `1.1` — Clock and date (completed 2026-08-15).

## Sequencing decision — 2026-08-15 (user redirect)

**Decision:** Develop dashboard features locally on the macOS workstation first; defer Ubuntu server and Raspberry Pi infrastructure until the application is in place.

**Effect on roadmap:**

- Phase 0 items **0.4, 0.5, 0.6, 0.7** are **DEFERRED** — they require the Ubuntu server and/or Raspberry Pi. Their full work + acceptance criteria remain in `docs/roadmap/execution-roadmap.md`.
- Phase 0's exit condition ("do not begin Phase 1 until the system reliably boots into a working dashboard on the intended display path") is **superseded by this decision** for local feature development.
- The Ubuntu server remains the intended production host (ADR-001/ADR-002). This is a **sequencing change only**, not an architecture change.

## Deferred infrastructure work (pick up later)

Paused, not dropped. Full instructions remain in `docs/roadmap/execution-roadmap.md`.

| Item | Requires | Resume when |
|------|----------|-------------|
| 0.4 — Configure MagicMirror server-only mode | Ubuntu server | Ubuntu hostname/IP + SSH access available |
| 0.5 — Ubuntu service and restart behavior | Ubuntu server | After 0.4 |
| 0.6 — Raspberry Pi display client | Ubuntu + Raspberry Pi | After 0.4; Pi OS/browser + display hardware chosen |
| 0.7 — Failure and recovery verification | Ubuntu + Pi | After 0.5 and 0.6 |

Key facts already established for when these resume:

- MagicMirror **2.37.0** requires Node `>=22.21.1 <23 || >=24` (Node 26.1.0 verified working).
- Server-only mode: `cd MagicMirror && npm run server` (default `localhost:8080` per `config/config.js`).
- For LAN access later: set `address` to the LAN interface and extend `ipWhitelist` (see comments in `MagicMirror/config/config.js.sample`).
- Secrets stay server-side; never commit `.env` files.

## Baseline — 0.1 audit findings (2026-08-15)

### Accessible environment (developer workstation)

- **OS:** macOS 26.3 (Darwin 25.3.0, arm64). This is the developer workstation, **not** the Ubuntu target host.
- **Node.js:** v20.16.0 installed at `/usr/local/bin/node` (default on PATH). nvm is present (`~/.nvm`) with **v26.1.0** available but not active.
- **npm:** 10.8.1 (bundled with Node 20.16.0). No yarn, no pnpm.
- **MagicMirror²:** not installed. No `~/MagicMirror`, `/opt/magic_mirror`, or any MagicMirror-related directory found.
- **Process manager:** no pm2, no systemd (macOS).
- **Network:** Internet access confirmed.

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

## Clock and date — 1.1 record (2026-08-15)

### Established

- `clock` module (`position: "top_left"`) configured with:
  - `timezone: "America/Toronto"` — pins time/date to the household timezone independent of the host's own timezone.
  - `displaySeconds: false` — calmer, glance-first display.
  - Global `timeFormat: 24` (inherited) → 24-hour time.
  - Date rendered via module defaults (`showDate: true`, `dateFormat: "dddd, LL"`) → e.g. "Saturday, August 15, 2026" (day name + full date + year).
- Locale: global `language: "en"` drives `moment.locale("en")` for English day/month names.

### Validation performed

- `npm run check` → Node 26.1.0 + npm 11.13.0 pass.
- `npm run config:check` → no syntax errors; module structure valid.
- Replicated the clock module's exact rendering path with the shipped `moment-timezone` library (`moment.locale("en")`; `now.tz("America/Toronto")`; `dateFormat "dddd, LL"`; `timeFormat 24` → `"HH:mm"`):
  - Date: `Saturday, August 15, 2026` ✓
  - Time: `19:21` (24-hour) ✓
  - `America/Toronto` matched system local time (EDT, UTC−4) ✓
- Started server-only mode → HTTP 200, `All module helpers loaded`, `Ready to go! ... http://localhost:8080`.
- Stopped server (SIGTERM) → graceful shutdown, port 8080 released.
- Restarted server → HTTP 200 again; re-verified time/date render correctly after restart. **Survives restart.** ✓

### Decisions / notes

- Kept the clock config minimal: only `timezone` and `displaySeconds` are set explicitly. The date format stays on the well-tested module default (`dddd, LL`) rather than over-configuring.
- `MagicMirror/config/config.js` is git-ignored (vendored install), so this record documents the config decisions for reproducibility.
- Headless-Chrome DOM capture was not viable this session (MagicMirror's socket.io page keeps headless Chrome busy). Correctness was verified at the config + served-resource + module-logic level, which is deterministic for the clock because it has no remote/async data dependency.

## Pending decisions

These are intentionally left open until implementation or provider research requires them:

- **Ubuntu server access:** hostname/IP, SSH credentials/key, user account (deferred; needed to resume 0.4–0.7).
- **Raspberry Pi access:** hostname/IP, credentials, OS version, display hardware (deferred; needed to resume 0.6).
- Exact Raspberry Pi OS/browser configuration (deferred).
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

1. Read `AGENTS.md`, this file, and `docs/roadmap/execution-roadmap.md` item `1.2`.
2. The current work item is **1.2 — Weather**, status TODO.
3. Development happens on the macOS workstation. MagicMirror 2.37.0 is installed in `MagicMirror/` (git-ignored). Local server-only run: `cd MagicMirror && nvm use && npm run server` → http://localhost:8080.
4. **Do not attempt Phase 0 items 0.4–0.7** — they are deferred until Ubuntu/Pi infrastructure is set up (see "Deferred infrastructure work" above).
5. Toolchain: `nvm use` → Node 26.1.0 / npm 11.13.0. Run `npm run check` to verify.
6. **1.2 requires a weather provider selection.** The sample config already uses the free `openmeteo` provider (no API key required), but with New York coordinates — the household location (America/Toronto area) will need to be set. Stop and ask before selecting a paid or rate-limited provider; keep credentials server-side.
7. Use `execution-roadmap.md` numbering.

### When completing work

1. Update the relevant status.
2. Record validation performed.
3. Record important decisions.
4. Identify the next logical work item.
5. Note unresolved questions rather than burying them in implementation details.