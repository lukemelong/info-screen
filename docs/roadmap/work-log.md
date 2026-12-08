# Work Log

This file is the persistent handoff/status record for agents.

## Status vocabulary

- `TODO` — not started
- `IN PROGRESS` — actively being implemented
- `BLOCKED` — cannot proceed without an external decision or dependency
- `DONE` — acceptance criteria satisfied
- `DEFERRED` — intentionally postponed

## Current state

**Current phase:** Phase 3 — Cohesive Dashboard is **COMPLETE** (exit review passed 2026-08-18). Development proceeds on the macOS workstation; Ubuntu/Pi infrastructure deferred.

**Current work item:** **None eligible to start.** Phase 3 (3.1–3.6 + exit review) is DONE. The remaining roadmap items are all deferred or conditional:
- Phase 0 items **0.4–0.7** are **DEFERRED** pending Ubuntu server / Raspberry Pi setup (dependencies unsatisfied — no hostname/IP/SSH, no Pi hardware configured).
- **Phase 4** (Home Information Service) is **conditional** — do not start merely because it is next. It requires a demonstrated need (real duplicated logic or cross-client requirements) that does not currently exist.
- **Phase 5** (Interaction) and **Phase 6** (Household Intelligence) depend on the above (interaction needs the physical display/touch hardware; both benefit from Phase 4's extraction decision). They are not eligible without user redirection.

**Current status:** DONE (Phase 3 exit review completed 2026-08-18; see the Phase 3 exit review record below).

**Next recommended work:** None starts automatically. The project is at a natural decision point: the user should choose the next direction (e.g. resume 0.4–0.7 Ubuntu/Pi infrastructure, justify and begin Phase 4, or plan Phase 5 interaction). Do NOT begin Phase 4 or any Phase 0 deferred item without explicit user direction. See the "Phase 3 exit review record" below and the "Handoff prompt for the next work item" guidance in `AGENTS.md`.

## Pi deployment — 0.4 / 0.5 (2026-12-07, IN PROGRESS)

The user redirected deployment to a headless Raspberry Pi home server viewed from a laptop (ADR-011). This supersedes "None eligible to start" above and the Ubuntu wording in the deferred items.

- Repo side done: configurable listen address and allow-list, `MMM-CalendarFeed` (ADR-012), `scripts/setup-pi.sh` with a systemd service, commute refresh 10 → 20 min to stay within Google's free allowance.
- Checked on the dev machine with dummy data: allowed and blocked addresses, calendar renders through the proxy, link absent from served config and logs, `/cors` disabled. `setup-pi.sh` was dry-run with stand-in Linux tools only.
- **Not yet verified:** the install, boot start and live data on the Pi itself.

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
- [DONE] `1.2` — Weather (completed 2026-08-16).
- [DONE] `1.3` — Shared calendar (completed 2026-08-16).
- [DONE] `1.4` — Initial traffic/commute (completed 2026-08-17).
- [DONE] `1.5` — Initial dashboard layout (completed 2026-08-17).
- [DONE] `1.6` — Baseline household observation (completed 2026-08-17).
- [DONE] `2.1` — Flight provider research and selection (completed 2026-08-17; decision: FlightAware AeroAPI, Personal tier — see ADR-010).
- [DONE] `2.2` — `MMM-FlightStatus` module skeleton (completed 2026-08-17; mock-data path + node-helper seams — see the 2.2 record below).
- [DONE] `2.3` — Flight provider integration (completed 2026-08-17; AeroAPI lookup server-side, FLIGHT_DATA/FLIGHT_ERROR, minimal mechanical mapping — see the 2.3 record below).
- [DONE] `2.4` — Normalize flight state (completed 2026-08-17; full status normalization, airline names, delay rule, most-relevant-occurrence pick — see the 2.4 record below).
- [DONE] `2.5` — Basic flight display (completed 2026-08-17; at-a-glance identity line with airline display name, per-status state lines preserved, missing fields degrade per segment — see the 2.5 record below).
- [DONE] `2.6` — Flight state presentation (completed 2026-08-17; intentional per-state emphasis within the shared palette/type scale, bold+uppercase attention state words, live flight test — see the 2.6 record below).
- [DONE] `2.7` — Refresh and caching behavior (completed 2026-08-17; state-aware refresh timer 120 min quiescent / 10 min travel, stale marker on replayed data, exponential error backoff 5→60 min keeping lastData — see the 2.7 record below).
- [DONE] `2.8` — Flight UX (completed 2026-08-17; at-a-glance household-useful content: imminent departure countdown, enroute remaining time, landed late/early detail, dimmed Stale tag fed by the 2.7 payload flag, per-minute tick for live durations — see the 2.8 record below).
- [DONE] `2.9` — Flight integration testing (completed 2026-08-17; formalized the ad-hoc suites into a committed zero-dependency `test/` suite + `npm test` — 6 suites / 530 assertions incl. a new provider-unavailable / malformed-data / full-state-pipeline integration suite; live mock + provider + bad-key server runs verified; Phase 2 exit met — see the 2.9 record below).
- [DONE] `3.1` — Design tokens (completed 2026-08-18; shared token surface in `docs/ux/design-tokens.md` + the `:root` token layer in `config/custom.css`, zero visual change — see the 3.1 record below).
- [DONE] `3.2` — Layout redesign (completed 2026-08-18; information-hierarchy layout — time top-left + temperature top-right as the Tier 1 anchors, calendar under time, forecast under temperature — with the 1.6 Q2 observation applied as token value changes only: `--font-size` 26→24px, `--size-clock-time` 4.5→3.5rem, `--gap-band-top` normalized to `var(--space-5)`; see the 3.2 record below).
- [DONE] `3.3` — Priority states (completed 2026-08-18; shared normal/important/urgent prominence contract — `mm-priority-*` classes in `config/custom.css` — with `--color-status-alert` first applied as the `urgent` level on cancelled flights, the reference consumer; see the 3.3 record below).
- [DONE] `3.4` — Conditional prominence (completed 2026-08-18; the flight module's attention states — boarding / enroute / delayed / imminent-scheduled countdown — now carry the shared `mm-priority-important` class state-driven, the first real consumer of the *important* level; no rules engine / Phase 6, no per-module prominence CSS, zero visual change by design; see the 3.4 record below).
- [DONE] `3.5` — Transitions and state changes (completed 2026-08-18; first application of the reserved animation tokens — content changes cross-fade at `--duration-normal`, prominence changes at `--duration-slow`, steady ticking stays animation-free, `prefers-reduced-motion` always disables motion; no new token values, no per-module animation constants; see the 3.5 record below).
- [DONE] `3.6` — Error/loading/empty states (completed 2026-08-18; loading vs empty are now distinct and intentional in MMM-FlightStatus and MMM-Commute, the calendar list fade is removed per 1.6 Q4, and the state conventions are recorded as a durable rule — token-consistent calm fallbacks throughout, no new tokens/colors/sizes; see the 3.6 record below).
- [DONE] `Phase 3 exit review` (completed 2026-08-18; the dashboard reads as one product — human review confirmed; alert hue #ffb454 and 3.5 motion accepted; one residual gap — bottom-band flight overlay — mitigated via a single tracked flight and recorded in the roadmap backlog for the user's deferred deeper component dive; Phase 4 NOT started — conditional; see the Phase 3 exit review record below).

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

## Weather — 1.2 record (2026-08-16)

### Provider and location decision (user-confirmed)

- **Provider: `openmeteo`** — free, no API key, globally available, already wired into the shipped config. No credentials required, so no `.env`/`.env.example` change was needed.
- **Household location: Ottawa** — `lat: 45.421532`, `lon: -75.697189` (user-confirmed; replaces the sample New York coordinates `40.776676, -73.971321`).

### Config decisions

- Two `weather` module instances in `MagicMirror/config/config.js`, both at `position: "top_right"` per the Phase 1 layout concept (weather beside the clock):
  - `type: "current"` — current conditions + temperature (Tier 1, always visible).
  - `type: "forecast"` — short forecast with high/low (Tier 2), header "Weather Forecast".
- Both instances use `weatherProvider: "openmeteo"` with the Ottawa lat/lon.
- Left all other weather config at module defaults: units follow global `metric`, update interval defaults to 10 minutes (`updateInterval: 10 * 60 * 1000`), forecast defaults to `maxNumberOfDays: 5`.
- No custom UI/CSS changes: the default templates already render current conditions and a glanceable forecast.

### Validation performed

- `npm run check` → Node 26.1.0 + npm 11.13.0 pass.
- `npm run config:check` → no syntax errors; modules structure valid.
- Direct provider test (openmeteo provider driven via its own lifecycle with Node 26.1.0):
  - Location geocoded to **Ottawa, CA-ON** ✓
  - Current: **19.9 °C, day-sunny**, humidity 77%, wind 2.56 km/h ✓
  - High/low today: **23.6 / 12.4 °C** ✓
- Full server + socket.io client test (server-only mode on localhost:8080, client on the `/weather` namespace):
  - `INIT_WEATHER` for both instances → both providers initialized, `WEATHER_INITIALIZED` received with `locationName: "Ottawa, CA-ON"` ✓
  - `WEATHER_DATA` received for `current` (19.9 °C) and `forecast` (6 entries) ✓
  - Server log: both weather instances initialized with no errors ✓
  - HTTP 200 on `/` ✓
- Refresh: update interval confirmed at module default 10 minutes (`10 * 60 * 1000`); server-driven fetching via HTTPFetcher.
- Graceful failure: MagicMirror's HTTPFetcher provides retry with exponential backoff (base 15s, cap 5min, max 3 attempts) and emits `WEATHER_ERROR`; provider init failures are caught and logged by the node helper; client logs the error without crashing the dashboard. A failed/absent provider degrades to a logged error rather than breaking the screen.

### Decisions / notes

- Kept the config minimal: only provider, type, and lat/lon are set explicitly; the module defaults already meet the acceptance criteria (glanceable, reliable refresh, graceful failure).
- `MagicMirror/config/config.js` is git-ignored (vendored install), so this record documents the config decisions for reproducibility.
- Test artifacts (`/tmp/weather-test`, client scripts) were removed after verification.

## Config infrastructure — 1.3 setup record (2026-08-16)

### Problem addressed

Prior phases edited `MagicMirror/config/config.js` directly — inside the git-ignored `MagicMirror/` vendored install. The actual dashboard config was not version-controlled or visible to the user, and there was no place to put secrets (`.env`) for the calendar ICS URL.

### Established

- **`config/config.js`** (repo root, committed) — canonical, version-controlled dashboard config. Uses MagicMirror 2.37.0's native `${VAR}` env-var substitution for secrets (e.g. `url: "${ICS_URL}"`).
- **`.env.example`** (committed) — documents required secrets. Currently only `ICS_URL`.
- **`.env`** (git-ignored) — holds real secret values; user fills this in. Verified `.gitignore` correctly ignores `.env` while allowing `.env.example` (via `!.env.example`).
- **`scripts/start-mirror.sh`** (committed, executable) — start wrapper: loads `.env`, requires `ICS_URL`, copies `config/config.js` → `MagicMirror/config/config.js`, activates pinned Node via nvm, starts MagicMirror server-only mode.
- **`package.json`** — added `npm start` → `bash scripts/start-mirror.sh`.
- **`docs/operations/development-workflow.md`** — updated Start/stop and verify flow to reference `npm start` from repo root.

### Config decisions for the calendar module

- Replaced the sample "US Holidays" calendar with the household calendar (`header: "Calendar"`), sourced from `${ICS_URL}`.
- `maximumEntries: 10` (user-confirmed; may refine later).
- Defaults kept: `fetchInterval` 1 hour, relative time display, fade on.
- Google Calendar private ICS feed is the chosen source; the `calendars` array already supports adding more sources later (door left open for other services).

### Validation performed

- `npm run check` → Node 26.1.0 + npm 11.13.0 pass.
- `bash -n scripts/start-mirror.sh` → no syntax errors.
- `git check-ignore` → `.env` ignored ✓, `.env.example` NOT ignored ✓.
- Verified `${ICS_URL}` substitution resolves correctly against a test value.
- `npm run config:check` (with `ICS_URL` set) → config valid, module structure valid.
- Full server + socket.io client test with a public ICS feed (`/calendar` namespace): `ADD_CALENDAR` → calendar fetcher created → **5 events parsed and broadcast** (`CALENDAR_EVENTS`), HTTP 200 ✓.

### Real-calendar validation (completed 2026-08-16)

- User added the Google Calendar private ICS URL to `.env` (git-ignored).
- Full server + socket.io client test with the **real household calendar**:
  - Calendar fetcher created, **43 events fetched and parsed** ✓
  - `CALENDAR_EVENTS` broadcast with correct titles, times, and `fullDayEvent` flags (all-day events correctly detected) ✓
  - HTTP 200 ✓
- Graceful failure:
  - Malformed URL → `CALENDAR_ERROR` (`MODULE_ERROR_MALFORMED_URL`), cleanly rejected ✓
  - Unreachable URL (DNS failure) → `CALENDAR_ERROR` (`MODULE_ERROR_NO_CONNECTION`) with automatic retry (15s backoff) ✓
  - Server remained alive and served HTTP 200 after both failures ✓
- Refresh: default `fetchInterval` 1 hour confirmed; calendarfetcher fetches on creation and refetches on the interval / when stale.

### Notes

- The real Google Calendar ICS URL is a **secret** (contains the account email and a private token) and lives only in `.env`. It is not referenced anywhere in the committed repo; `config/config.js` uses `${ICS_URL}`.
- `maximumEntries: 10` is the display limit; the fetcher broadcasts all parsed events (43) and the client module slices to 10 for display.

### Bug fix — calendar stuck on "Loading…" (2026-08-16)

**Symptom:** the calendar widget showed "Loading…" indefinitely.

**Root cause:** when MagicMirror is started without `.env` sourced (e.g. MagicMirror's own `npm start` Electron shell, or `npm run server` run directly), `ICS_URL` is absent from `process.env`. MagicMirror leaves the literal `${ICS_URL}` placeholder in the served config. The calendar module then sends a malformed URL; the node helper's malformed-URL error path omits the `id` field, so the client silently ignores `CALENDAR_ERROR` and never leaves the loading state.

**Fix applied:**

- `config/config.js` now builds the `modules` array programmatically and includes the calendar module **only when `process.env.ICS_URL` is set**. When unset (dev mode), the calendar is omitted entirely, so no stuck "Loading…".
- Added `npm run dev` → `bash scripts/start-mirror.sh dev`. Dev mode tolerates a missing `.env`/`ICS_URL` (calendar omitted); prod mode (`npm start`) still requires `.env` + `ICS_URL`.
- Documented the distinction between repo-root `npm start`/`npm run dev` (server-only, no Electron) and MagicMirror's own `npm start` (Electron full-screen, does not source `.env`) in `docs/operations/development-workflow.md`.

**Validation performed:**

- Without `ICS_URL`: config check passes; `/config` endpoint omits the calendar module ✓
- With `ICS_URL`: calendar module present with real Google URL; socket.io test returns 43 events ✓
- `npm run check` → toolchain OK; `bash -n scripts/start-mirror.sh` → no syntax errors ✓

## Traffic/commute — 1.4 record (2026-08-17)

### Provider and route decisions (user-confirmed)

- **Provider: Google Maps Distance Matrix** — best live-traffic ETA; recurring free monthly credit is far larger than a two-commute household will use. The user opted in with the explicit requirement that fail-safes be built in for the credit/quota limit case.
- **Direction:** one-way, flips by time of day — home → work before the flip time, work → home at/after it. Flip time is per-commute config.
- **Two commutes:** two household members, each with a separate work address/route and independent `avoidHighways` preference.
- **Display:** simple at-a-glance ETA line per person (`Name · 22 min to Work`), no map/route detail — matches the Tier-2, glance-first UX direction.

### Implementation: first custom module

- Chose a **custom module** (`modules/MMM-Commute/`) rather than a third-party Google-traffic module: the available third-party options place the API key in the browser, which violates ADR-006 (server-side secrets).
- Files: `MMM-Commute.js` (client render), `node_helper.js` (server-side fetch), `MMM-Commute.css`, `README.md`.
- The API key is read **server-side only** via `process.env.GOOGLE_MAPS_API_KEY` in `node_helper.js`; it is never present in the client config.
- The module is included in `config/config.js` only when `GOOGLE_MAPS_API_KEY` is set (mirrors the calendar's `ICS_URL` conditional), so a missing key omits the module instead of rendering a stuck/error state.

### Config decisions

- `config/config.js` gains a clearly-commented commute block (the current "settings area"): `timezone`, `homeAddress`, `updateInterval` (10 min), and a `commutes[]` array of `{ name, workAddress, flipTime, avoidHighways }` with optional `destinationLabel`/`homeLabel`.
- Addresses are still **placeholders** (`""`) in the committed config; the user fills them in (see "Handoff notes"). They are configuration, not API secrets, so they live in `config/config.js`.
- `.env.example` documents `GOOGLE_MAPS_API_KEY`. `scripts/start-mirror.sh` now also syncs `modules/` → `MagicMirror/modules/`.
- Refresh cadence 10 min → ~2 Distance Matrix elements per refresh, well within the free credit (documented cost math in `modules/MMM-Commute/README.md`).

### Graceful-failure / fail-safe behavior

- Invalid key, provider outage, `OVER_QUERY_LIMIT`/`OVER_DAILY_LIMIT` (credit), and per-route `ZERO_RESULTS`/`NOT_FOUND` all degrade to a dimmed `Name · unavailable` line — the dashboard itself is never affected.
- The last good result is cached and re-sent on client reconnect; temporary failures do not blank the screen.
- Provider-level statuses are logged with `Log.warn` (not `Log.error`) so a quota hit is diagnosable from server logs without looking like a crash.

### Validation performed

- `npm run check` → Node 26.1.0 + npm 11.13.0 ✓
- `bash -n scripts/start-mirror.sh` ✓; `node --check` on `node_helper.js`, `MMM-Commute.js`, and `config/config.js` ✓
- `npm run config:check` both **without** the key (module omitted) and **with** a dummy key (module present) ✓
- Unit test of `fetchCommute` (12 assertions, mocked `fetch` + MM globals): success parsing, `duration_in_traffic` → `duration` fallback, direction flip (`23:59` → "Work", `00:00` → "Home"), quota error, route error, and thrown network error — all passed ✓
- Full server + socket.io client test (`/MMM-Commute` namespace) with a dummy key: module helper loaded, `INIT_COMMUTE` → real Google call returned `REQUEST_DENIED` (confirming well-formed request), degraded to error items; direction flip confirmed end-to-end for both flip times; server stayed up with HTTP 200 throughout ✓
- Stopped the test server; port 8080 left free for clean handoff ✓

### Notes / deferred

- **Settings UI (web-based) deferred.** The user asked about a settings area for this module (and, later, general settings such as display names). For 1.4 the settings live in `config/config.js`. A web-based settings surface (forms, persistence, auth) is a larger, cross-cutting feature and is logged as future work (see roadmap "Later candidates") rather than built now — it would require persistence/authentication decisions that are out of scope for 1.4.
- Formal lint/test tooling remains deferred to Phase 2 (noted in `docs/operations/development-workflow.md`).
- Real end-to-end "current commute time" validation still requires the user's real `GOOGLE_MAPS_API_KEY` plus real addresses (see handoff notes).

### Address-privacy follow-up (2026-08-17)

The user requested that household addresses be kept private (not committed to a potentially-public GitHub repo). Changes applied:

- Moved addresses from `config/config.js` into `.env` as `COMMUTE_HOME_ADDRESS`, `COMMUTE_1_WORK_ADDRESS`, `COMMUTE_2_WORK_ADDRESS` (quoted because they contain spaces).
- Addresses are now read **server-side only** in `node_helper.js` (via `process.env`), never placed in the client config — so they never reach the browser either.
- `config/config.js` retains only non-private settings: display names, `flipTime`, `avoidHighways`.
- `.env.example` updated with quoting guidance and a generic example.
- **Real end-to-end validation** with the real Google API key and real addresses (values in `.env` only):
  - Both commutes returned a live ETA ✓
  - Server: no errors, no warnings, HTTP 200 ✓
- Handoff notes updated to reflect that addresses are now in .env, not config.js.

## Layout — 1.5 record (2026-08-17)

### Outcome

The baseline modules are arranged into coherent regions per `docs/ux/information-hierarchy.md`; compliments and newsfeed are disabled as low-value noise. `config/config.js` (repo root, version-controlled) is the canonical layout, `config/custom.css` (repo root) carries the typography/spacing tuning, and `scripts/start-mirror.sh` copies both into the vendored `MagicMirror/` install on every start.

> The durable layout/visual **rules** derivable from this arrangement are recorded in
> `docs/ux/design-rules.md` so future components stay coherent (superseded/expanded by
> Phase 3.1's visual system).

### Position assignments (final)

| Module | Position | Tier | Notes |
|--------|----------|------|-------|
| clock | `top_bar` | 1 | Time (large) + date, centered full-width — the screen's anchor |
| weather (current) | `top_left` | 1 | Headerless; big temperature leads |
| weather (forecast) | `top_left` | 2 | Header "Forecast" |
| calendar | `top_right` | 2 | Header "Calendar"; conditional on `ICS_URL` |
| MMM-Commute | `bottom_bar` | 2 | Horizontal strip; conditional on `GOOGLE_MAPS_API_KEY` |
| updatenotification | `bottom_left` | — | Only renders when an MM update exists |
| alert | overlay | — | No position; renders its own overlay |
| compliments | `lower_third` | — | **disabled: true** (placeholder, kept for later re-enable) |
| newsfeed | `bottom_bar` | — | **disabled: true** (placeholder ticker, kept for later re-enable) |

This matches the feature-doc conceptual layout (TIME top-center; WEATHER left; CALENDAR right; TRAFFIC bottom; flight/alert region deliberately not built — arrangement only, no speculative regions).

### CSS decisions (`config/custom.css`, copied to `MagicMirror/config/custom.css` by the start script)

- `--font-size: 26px` on `:root` — raises the base type ~30% over the 20px MM default; because `html { font-size: var(--font-size) }`, all rem-based module sizes scale with it. Tuned for a wall-mounted screen viewed from ~2–3 m.
- Softer, higher-contrast palette: `--color-text: #d4d4d4`, dimmed `#8a8a8a`, bright `#ffffff`, black background.
- Slightly tighter page gutters (`48/56/40/56px`) and module gap `32px`.
- Clock: `.module.clock .digital { flex-direction: column-reverse }` puts time above date (DOM order is date-then-time); `.module.clock .time { font-size: 4.5rem; line-height: 1; letter-spacing: -1px }` makes the time the dominant element (~117px at 26px base).
- `.region.top.left, .region.top.right { margin-top: 28px }` — breathing room below the top bar.
- Commute strip: `.MMM-Commute .mmm-commute { flex-direction: row; justify-content: center; gap: 3.5rem }` — rows side by side as one glanceable bottom band.
- `.region.bottom.bar:has(.module) { border-top: 1px solid rgba(255,255,255,0.12); padding-top: 18px }` — subtle divider above the bottom band; the `:has()` means it only appears when the band actually has content (commute present), so dev mode without secrets doesn't show a stray rule.

### Robustness for conditional modules

- No secrets set (dev mode): the layout is clock (top_bar) + weather column (top_left) + update notice (bottom_left) — no empty regions, no collapsing layout.
- Secrets set (prod): calendar (top_right) and commute (bottom_bar) appear in their reserved regions. Verified by loading `config/config.js` under both env conditions (module lists differ only by the two conditional modules).

### Validation performed

- `npm run check` → Node 26.1.0 + npm 11.13.0 ✓
- `bash -n scripts/start-mirror.sh` ✓; `node --check config/config.js` ✓
- `npm run config:check` (MagicMirror, after syncing canonical config) → no syntax errors, module structure valid ✓
- Deterministic module-inclusion test (node snippet, both env conditions) → dev: no calendar/commute; prod: calendar + commute present; all other modules stable ✓
- Full server run via `npm start` (prod, real `.env`): weather, calendar, and MMM-Commute node helpers all loaded; "All module helpers loaded"; "Ready to go"; HTTP 200 ✓
- CSS selectors verified against the actual vendored module DOM (`defaultmodules/clock/clock.js` classes, `MMM-Commute.js` `mmm-commute` wrapper/rows, `css/main.css` region classes and `html { font-size: var(--font-size) }` scaling) ✓
- **Visual rendering NOT agent-verified** — per the new rule, the rendered look is human review only. Server stopped for clean handoff; user runs `npm start` (or `npm run dev`) and opens `http://localhost:8080`.

### Process fixes applied this session (durable)

1. **Agents cannot view or process images.** Screenshot-based validation of the rendered dashboard is not a supported capability and previously stalled sessions. Recorded in `AGENTS.md` (execution principle 12), `docs/operations/development-workflow.md` ("Visual/UX validation is human-only"), and the handoff notes below. Front-end changes are reviewed by a human; agents verify only what is checkable without rendering.
2. **`npm start`/`npm run dev` fix:** `scripts/start-mirror.sh` now runs `unset npm_config_prefix` before sourcing nvm. When the parent shell has `npm_config_prefix` set (common on macOS with Homebrew-installed npm), nvm aborts and the start script dies before starting the server. This previously forced a workaround of launching `node ./serveronly` directly (leaving a stale server behind — one such leftover was found running from the prior session and was stopped).
3. Previous session's stale `node ./serveronly` process (started 2026-08-17 ~02:03) was killed; port 8080 left free.

These are intentionally left open until implementation or provider research requires them:

- **Ubuntu server access:** hostname/IP, SSH credentials/key, user account (deferred; needed to resume 0.4–0.7).
- **Raspberry Pi access:** hostname/IP, credentials, OS version, display hardware (deferred; needed to resume 0.6).
- Exact Raspberry Pi OS/browser configuration (deferred).
- Physical display/touchscreen hardware.
- **Settings/config UI:** whether/when to build a web-based settings surface for module options (home/work addresses, route preferences) and household options (display names). Deferred; settings currently live in `config/config.js`.
- Whether/when to introduce Docker.
- Whether/when a database is justified.
- Whether/when a separate home-information service is justified.

## Observations — 1.6 record (2026-08-17)

Human-in-the-loop observation session. The dashboard ran in **prod mode** (`npm start`, real `.env`: calendar + commute present) at `http://localhost:8080`; the user reviewed the rendered screen and answered the roadmap item 1.6 questions. **No implementation was performed** — every observation below is recorded as future work only.

### Answers (user's own words, verbatim)

**Q1 — What information do you ignore?**
> "There's nothing currently that I ignore. All the information is very relevant"

**Q2 — What is too prominent / in the way?**
> "I think the clock and date are too big I think they should be scaled back and moved away from the center. Honestly everything is too big it can be scaled back slightly"

**Q3 — What information is missing that you expected?**
> "The calendar view definitely leaves a lot to be desired. I think this component needs a full review, but that is down the road. The main thing that I would like to see for the component at the moment is segmenting events into date range categories. So we'd have a "Today" section, a "This week" section and a "This month" Section (with no repeated events). For the commutes, it would nice to see how much time is being added due to traffic, and also if there is any major events that are causing traffic (accidents, construction etc). This would help us avoid congestion"

**Q4 — What is distracting?**
> "I am not a big fan of the fade out gradient on the components. If it is going to take that space, it might as well just show all the data"

**Q5 — What interactions do you naturally expect when you touch/tap something?**
> "For weather: a deeper dive on the date that I touched. Temperature breakdown over time, percentage chance of rain over time and some deeper meteorological data like pressure, wind, etc. For calendar: a deeper dive on the event. Show the date, time and if there are any notes or anything along those lines for the event. For commute: it shows the planned route for the commute. We don't need turn by turn directions, but a general "Taking {main_rd} and then taking {next_main_rd}" etc. Also showing a deeper dive into reasons for why there is traffic (congestion, accident, construction etc)."

### Interpretation / phase mapping (for future work planning)

- **Positive signal:** nothing currently ignored — all Tier 1/2 content is relevant. No content removals suggested.
- **Q2 (scale + clock placement)** → Phase 3 (3.1 design tokens / 3.2 layout redesign). Revisions: reduce base type scale slightly ("everything is too big … scaled back slightly"); the clock/date should shrink and move away from center. **Note:** this revises the 1.5 decision that made the clock the centered Tier 1 anchor — a candidate to revisit in 3.2, not an immediate change.
- **Q3 (calendar)** → later candidates. User explicitly said a full calendar review is "down the road"; near-term desire: segment events into "Today" / "This week" / "This month" with no repeated events.
- **Q3 (commute)** → later candidates / Phase 5 detail. Desired: time added due to traffic (delta vs. free-flow) and causes of traffic (accidents, construction) to avoid congestion. Requires a data source beyond the Distance Matrix ETA (incidents/congestion data) — provider research needed before any commitment.
- **Q4 (fade-out gradient)** → Phase 3 (3.1 visual system / 3.6 states). The MagicMirror list fade (calendar, commute) is disliked; if space is allocated, show all data instead of fading.
- **Q5 (interactions)** → Phase 5 (5.2 tap-to-expand / 5.3 detail views). Natural expectations: weather day detail (temperature over time, rain chance over time, pressure, wind); calendar event detail (date, time, notes); commute planned-route summary ("Taking {main_rd} then {next_main_rd}") and traffic-cause detail. No turn-by-turn directions wanted.

All of the above were logged as candidate future-work lines under "Later candidates" in `docs/roadmap/execution-roadmap.md`. **No roadmap numbered items were created** (per 1.6 rules, ideas are backlog only until the user asks).

### Validation performed

- Environment verified: stale `node ./serveronly` on port 8080 (PID 27519) killed first; `npm start` from repo root; HTTP **200** (2956 bytes); server log shows config check clean, **all module helpers loaded** (weather, calendar, MMM-Commute, updatenotification), "Ready to go! Please point your browser to: http://localhost:8080"; no errors/warnings.
- Questions asked: the five roadmap 1.6 questions, walked through tier by tier (time/date/weather vs calendar vs commute).
- Answers recorded **verbatim** above.
- Ideas logged in the roadmap "Later candidates" backlog with phase mappings.
- **No speculative feature expansion performed** — no modules added, no restyling, no layout changes.
- Acceptance criteria met: (1) household observations captured in work log + roadmap backlog; (2) no speculative feature expansion solely because an idea was noticed.
- Server stopped for clean handoff; port 8080 left free.

## Flight provider research — 2.1 record (2026-08-17)

Research/decision session. All provider facts below were verified against **current (2026-08-17) upstream documentation**, not training data. No integration code written (per 2.1 rules).

### Decision (user-confirmed 2026-08-17)

**Provider: FlightAware AeroAPI — Personal tier.** Recorded as **ADR-010** in `docs/decisions/architecture-decisions.md` (rationale, cost/limits, licensing, secret handling, failure implications). User rationale: household flies infrequently, so usage stays well under the $5/month free credit if the dashboard does not refresh too often — the polling cadence in 2.7 must be conservative (conditional/rate-capped) to preserve this. Fallback recorded in ADR-010: AeroDataBox (free 600 units/month) if usage ever outgrows Personal.

**Account/secret requirements understood:** FlightAware account + API key via `flightaware.com/aeroapi/portal`; key goes in `.env` as `AEROAPI_KEY` (server-side only, per ADR-006; placeholder added to `.env.example`). No client-side exposure. User will create the account and add the key to `.env` when 2.3 (provider integration) is reached.

### Verified provider landscape

| Provider | Status data (sched/boarding/delayed/cancelled…) | Live position | Query by flight number | Cost (verified) | Licensing fit | Verdict |
|---|---|---|---|---|---|---|
| **FlightAware AeroAPI** (flightaware.com/commercial/aeroapi) | ✅ Yes — `GET /flights/{ident}`: status, ETA, delay, gate/terminal, origin/dest; 60+ endpoints | ✅ Yes — `/position`, `/track`, `/route`, map | ✅ Yes — by ident (e.g. `ACA123`) | Personal tier: usage-based, **up to $5 free/month** ($10 for ADS-B feeders), no minimum; `/flights/{ident}` $0.005/result set (15 records); `/position` $0.010; `/track` $0.012; limit 10 result sets/min | Personal tier = **personal/academic use only** (derivative works) — fits household use; no SLA on Personal | ✅ Strongest status data + coverage; industry-standard |
| **AeroDataBox** (aerodatabox.com/api) | ✅ Yes — flight status by number/registration/Mode-S/callsign; FIDS; schedules; alerts | ✅ Yes | ✅ Yes | **Free (Basic): 600 API units/month**, 1 req/s; Pro $5/mo = 6,000 units; endpoint tiers (Tier 1 = 1 unit; flight-status tier TBD at 2.3); via RapidAPI/API.Market/direct | SMB/developer/researcher-friendly | ✅ Hard quota (no surprise billing); newer/smaller vendor |
| **AirLabs** (airlabs.co) | ✅ Yes — Flight Info API (`flight_iata`/`flight_icao`) returns status, delay, ETA, gates, position; Delays + Alert APIs | ✅ Yes | ✅ Yes | Free plan exists (subset of fields marked "Available in the Free plan"); exact request caps **not publicly verifiable** (pricing JS-rendered; confirmed at signup) — documented per-minute/hour/month limits | No-resale terms; contact for permission | ⚠️ Good API, but free-tier numbers unverifiable without an account |
| **Aviationstack** | ✅ Yes (real-time flights; historical on paid) | ⚠️ Basic on free tier | ✅ Yes | **Free = 100 requests/month**; Basic $49.99/mo = 10k; Professional $149.99/mo = 50k | Commercial license on paid; personal license free | ❌ Free tier far too small for a polling dashboard; paid tiers overkill for household |
| **OpenSky Network** (openskynetwork.github.io/opensky-api) | ❌ **No** — position/tracks only (state vectors, tracks, flights by icao24/airport); no airline status (delayed/cancelled/boarding/gate) | ✅ Yes | ⚠️ Indirect — needs icao24 or airport-departures matching; no direct flight-number lookup | Free; anonymous 400 credits/day; standard user 4,000/day per endpoint bucket; licensed 14,400/hr | Open data | ⚠️ Excellent free position source, but **cannot satisfy phase-2 status requirements alone** |
| **ADSB Exchange** (adsbexchange.com) | ❌ No — raw ADS-B position only | ✅ Yes | ❌ Position-only | Community API for feeders; otherwise order-form/enterprise terms (verified in Terms of Use) | Contract/order-form oriented | ❌ Not a fit (position-only + feeder/enterprise terms) |
| **FlightRadar24** | ❌ No official self-serve public API (site Cloudflare-gated; enterprise data agreements only; scraping violates ToS) | ✅ (in-app) | ❌ | Enterprise only | N/A | ❌ Not a fit |

### Recommended shortlist (1–3)

1. **FlightAware AeroAPI — Personal tier (primary recommendation).** Best status-data quality/coverage; $5/month free credit ≈ ~1,000 `flights/{ident}` calls — ample for a Tier-3 conditional display polling 1–2 flights every 5–10 min only when travel is imminent/active (≈500–1,000 calls/mo). Personal-use license fits a household. Position/track endpoints keep the future live-map option (5.5) open. Watch-item: usage-based billing means polling must be rate-capped so a misconfiguration can't exceed the free credit.
2. **AeroDataBox — Free Basic (600 units/mo) or Pro $5/mo.** Hard quota (no surprise billing), modern REST API, status by flight number. ~600 free calls/month is workable for one/two flights at sensible cadence; $5 Pro = 6,000 units. Newer vendor, so reliability less battle-tested.
3. **AirLabs — Free tier.** Flight Info API covers status/delay/position in one call and has alert APIs. Free-tier request caps must be confirmed at signup before relying on it.

### Validation performed (2.1)

- Verified current (2026-08-17) upstream docs for all seven candidates: FlightAware AeroAPI (pricing tiers, per-query fees, rate limits, licensing), Aviationstack (pricing page), AirLabs (docs/flight, docs/delays — pricing page is JS-rendered, caps confirmed only at signup), AeroDataBox (portal pricing: free 600 units/mo, Pro $5/mo), OpenSky (REST docs: credit quotas, anonymous limits), ADSB Exchange (terms of use: order-form/enterprise API terms), FlightRadar24 (no self-serve public API; site Cloudflare-gated).
- Confirmed AeroAPI Personal tier details: $5/month free credit, `flights/{ident}` $0.005/result set, 10 result sets/min, personal-use-only license.
- Acceptance criteria met: provider selected with rationale in ADR-010; secrets/account requirements understood (`AEROAPI_KEY`, FlightAware account); no integration code written against any provider.
- No speculative flight features implemented during research; none warranted backlog entries beyond what Phase 2 already plans (live map is already roadmap 5.5; gate/terminal, boarding state, delay reasoning already in phase-2 doc future-compatibility list).

## Flight status module skeleton — 2.2 record (2026-08-17)

### Outcome

`modules/MMM-FlightStatus/` created — the first Phase 2 custom module:
`MMM-FlightStatus.js` (client), `node_helper.js` (server-side skeleton),
`mock-data.js` (deterministic mock set), `MMM-FlightStatus.css`, `README.md`.
Skeleton only, per the item: no provider calls, no API key handling, no live
network fetches, no polling/timers (2.7). The module renders deterministic
**mock data** covering every Phase 2 functional state.

### Files

- **`MMM-FlightStatus.js`** — client module: one compact two-line card per
  flight (identity line + state line); per-state text mapping driven only by
  the normalized `status`; `Intl.DateTimeFormat` HH:mm in the configured
  timezone (24h, matches global `timeFormat`); loading / error /
  last-good-kept states; MM globals `.bright`/`.dimmed` for emphasis.
- **`node_helper.js`** — server-side skeleton with the 2.3 seam: serves mock
  data in every configuration **except** the explicit provider case
  (`mock: false` AND `AEROAPI_KEY` present), which logs a warning and still
  serves mock until 2.3 lands. Mock-by-default guarantees no unexpected
  (paid) AeroAPI usage and keeps the module reviewable without an account.
- **`mock-data.js`** — deterministic mock set, one flight per internal status.
  No MagicMirror dependencies, so tests can require it directly; accepts a
  `now` parameter for full determinism.
- **`MMM-FlightStatus.css`** — strip layout consistent with
  `docs/ux/design-rules.md` (same flex-row/gap rhythm as the commute strip;
  type-scale sizes; palette variables only; no new hex/sizes/gaps).
- **`README.md`** — config options, env vars, internal state shape, mock data
  path, failure behavior, and roadmap notes (2.3–2.7).

### Internal flight state shape (the 2.4 normalization contract)

```js
{
  id, airline, flightNumber, origin, originName, destination,
  destinationName, status,            // scheduled|boarding|departed|enroute|
                                     // delayed|landed|cancelled|unknown
  scheduledDeparture, scheduledArrival, estimatedDeparture, estimatedArrival,
  actualDeparture, actualArrival,    // ISO (UTC) or null
  delayMinutes, gate, terminal, position  // position: {lat,lon} seam for 5.5
}
```

Provider terminology never reaches the UI; 2.4 maps AeroAPI fields onto this
shape mechanically (unmapped statuses → `unknown`).

### Config decisions

- **Inclusion:** the module is added to `config/config.js` only when
  `process.env.AEROAPI_KEY` is set **or** `FLIGHT_STATUS_MOCK === "1"`
  (mirrors the calendar/commute conditional pattern). `mock` is set to
  `!process.env.AEROAPI_KEY`, so it flips off automatically once the key
  exists. `.env.example` gained `FLIGHT_STATUS_MOCK` (skeleton-review opt-in).
- **Position: `bottom_bar`** — Tier 3 conditional content alongside/under the
  commute strip; keeps the top anchor and columns stable; no speculative
  regions created (consistent with the 1.5 layout decision). Provisional —
  Phase 3.2's layout rework (per 1.6 observations) may move it.
- **Note:** the user's real `.env` already contains a **non-empty**
  `AEROAPI_KEY`. The module therefore appears in prod mode now; the node
  helper logs a warning and serves mock until 2.3 implements the provider
  path (no API calls are made by the skeleton).
- Tracked flights in config are placeholders (`AC123`/`WS654`) used by
  provider mode (2.3+); mock mode serves its own state-coverage set.

### Mock data path (how to exercise)

1. Set `FLIGHT_STATUS_MOCK=1` in `.env` (or rely on `AEROAPI_KEY` being set).
2. `npm start` / `npm run dev` → the node helper serves `buildMockFlights()`
   over the same `FLIGHT_DATA` socket notification the provider path will use.
3. Coverage: `scheduled` (AC123 YUL→YYZ, gate B12) · `boarding` (WS654,
   gate C3) · `departed` (AC456) · `enroute` (AC118, ETA + position seam) ·
   `delayed` (UA712, 47 min, new departure) · `landed` (LH447) ·
   `cancelled` (AC888) · `unknown` (QF9 — deliberately sparse, proves missing
   fields don't break layout).
4. Tests can call `buildMockFlights(fixedNow)` for determinism (roadmap 2.9
   reuse).

### Validation performed

- `npm run check` → Node 26.1.0 / npm 11.13.0 ✓
- `bash -n scripts/start-mirror.sh` ✓
- `node --check` on `MMM-FlightStatus.js`, `node_helper.js`, `mock-data.js`, `config/config.js` ✓
- Mock-data shape test (10 assertions): status coverage, unique ids, full
  field shape, ISO timestamps, determinism under fixed `now`, delayed/enroute/
  unknown specifics ✓
- Client render test with DOM stub (18 assertions): loading/error/last-good
  states, per-state text + `.bright` emphasis, HH:mm timezone formatting,
  missing-field degradation, socket notification handlers ✓
- Node helper test with mocked MM globals (7 assertions): lifecycle, mock-by-
  default in all no-key configs, provider-mode warning stub, reconnect re-serve ✓
- `npm run config:check` (MagicMirror, synced config) in **dev** (module
  absent), **mock** (`FLIGHT_STATUS_MOCK=1`, present, mock:true), and
  **provider** (`AEROAPI_KEY=dummy`, present, mock:false) ✓
- Full server run (`FLIGHT_STATUS_MOCK=1`, real `.env`): HTTP 200 ✓;
  `Module helper loaded: MMM-FlightStatus` + `All module helpers loaded` ✓;
  socket.io round-trip `FLIGHT_DATA` with 8 flights / all statuses for both
  `mock:true` and the real config (`mock:false` + key → warning + mock) ✓;
  no errors in the server log ✓; served `/config` contains the module at
  `bottom_bar` with header "Flights" ✓
- **Visual rendering NOT agent-verified** — human review only at
  `http://localhost:8080` (AGENTS.md principle 12). Server stopped after
  validation; port 8080 free.

### Decisions / notes

- **Emphasis policy:** only `boarding`, `enroute`, `delayed`, `cancelled`
  lead with MM's `.bright`; all other states and detail text stay dimmed
  (Tier 3 secondary per design rules). Intentional per-state presentation is
  refined in 2.6/2.8.
- **Time formatting:** client-side `Intl.DateTimeFormat` (no new dependency),
  24-hour in the configured household timezone.
- **Formal lint/test tooling (ESLint/Prettier/Vitest) remains deferred** —
  validation used ad-hoc scripts consistent with the 1.4 precedent. Candidate:
  land the tooling as part of 2.9 (flight integration testing).
- The 1.6 observation backlog was not touched.

## Flight provider integration — 2.3 record (2026-08-17)

### Outcome

`modules/MMM-FlightStatus/node_helper.js` now has a live **AeroAPI provider
path**: when the module config has `mock: false` and `AEROAPI_KEY` is set, the
helper queries `GET /flights/{ident}` server-side for every configured flight
once per `INIT_FLIGHT_STATUS` (no timers — polling is 2.7), maps the responses
onto the stable internal shape, and replies `FLIGHT_DATA`. Fetch-level
failures (invalid key, rate limit, provider 5xx, network error, timeout) send
`FLIGHT_ERROR` and keep the last-good payload; an ident with no provider data
degrades to a sparse `unknown` flight (the QF9-proven shape). The mock branch
is untouched. Client and config are unchanged (client config remains exactly
as the 2.2 record describes).

### Verified AeroAPI response shape (live queries, 2026-08-17)

- `GET /flights/{ident}` accepts **IATA or ICAO idents** (`AC123`, `ACA123` both → HTTP 200). Config idents are used as-is.
- Response: `{ "flights": [...], "num_pages": 1, "links": null }`; up to 15
  records = one result set ($0.005, Personal tier).
- **Ordering: `scheduled_out` descending** — `flights[0]` is the next/current
  occurrence of the flight number. Provider mode uses `flights[0]`.
- Unknown/never-heard-of ident (e.g. `WS654`, `ZZ9999`) → **HTTP 200 with an
  empty `flights: []`** — NOT a 404.
- Invalid key → **HTTP 401** with `{title: "Invalid API key", reason:
  "INVALID_API_KEY", ...}`. 403/429/5xx also throw; message includes a short
  hint (never the key).
- Record fields consumed (mapped onto the internal shape): `fa_flight_id`,
  `ident_iata`/`ident`, `operator_iata`/`operator`, `origin.code_iata` +
  `origin.name`, `destination.*`, `scheduled_out`/`estimated_out`/`actual_out`
  (departure gate times), `scheduled_in`/`estimated_in`/`actual_in` (arrival
  gate times), `departure_delay`/`arrival_delay` (**seconds** → internal
  shape is minutes), `gate_origin`, `terminal_origin`, `status` text,
  `cancelled`/`diverted` booleans. Live status texts observed: `Scheduled`,
  `Arrived / Gate Arrival`, `Arrived / Delayed`; the 2.2/2.4 contract needs
  the full enumeration verified against a live flight in each state during 2.4.
- The FlightAware portal docs are JS-rendered/auth-gated; live responses were
  treated as authoritative per AGENTS.md principle 6.

### Decisions

- **Minimal mechanical mapping now, full normalization in 2.4.** `mapStatus`
  only maps the `cancelled` flag → `cancelled` and the `Scheduled` text →
  `scheduled`; every other provider status degrades to `unknown` until 2.4.
  All mechanical fields (times, codes, names, gate, terminal, delay seconds →
  minutes) map now.
- **Batch-level vs per-ident failure split:** a thrown fetch error (401/403/
  429/5xx/network/timeout) is batch-level → `FLIGHT_ERROR` + last-good kept;
  HTTP 200 with an empty `flights[]` is per-ident → degraded `unknown` flight
  (per-ident success/failure isolation). Rationale: 401 invalid-key is a
  module-wide condition and must surface as `FLIGHT_ERROR` (per acceptance
  criteria), while a never-heard-of ident is ordinary per-flight noise.
- **`flights[0]` is the "next/current occurrence".** Choosing the most
  relevant record (e.g. nearest to now vs. next scheduled) is a 2.4
  normalization concern; the documented first-record rule is enough for basic
  lookup.
- **Fetch safety net:** 20 s `AbortSignal.timeout` per request; `fetching`
  guard prevents overlapping fetches on reconnect; `lastData` re-sent on
  re-`INIT`. All stay far below AeroAPI's 10 result sets/min.
- **Airline name:** minimal mapping uses `operator_iata` (`AC`); display
  names ("Air Canada") are a 2.4 concern (the client doesn't consume
  `airline` yet).
- The module's 2.2 client-render behavior is unchanged; visual review remains
  human-only (AGENTS.md principle 12).

### Validation performed

- `npm run check` → Node 26.1.0 / npm 11.13.0 ✓
- `bash -n scripts/start-mirror.sh` ✓
- `node --check` on `node_helper.js`, `mock-data.js`, `MMM-FlightStatus.js` ✓
- Ad-hoc unit tests with mocked fetch (11 assertions): success mapping
  (fields, delay 1680s → 28 min, header `x-apikey` server-side), empty
  `flights[]` → degraded unknown, HTTP 401 → FLIGHT_ERROR + last-good kept,
  HTTP 500 → FLIGHT_ERROR, network failure → FLIGHT_ERROR (no throw escapes),
  unmapped `EnRoute` → unknown, `cancelled` flag → cancelled, mock branch
  untouched (mock:true and no-key), reconnect re-sends lastData + refetches,
  fetching guard (no double fetch) ✓
- `npm run config:check` (MagicMirror, synced config) in **dev** (module
  absent), **mock** (`FLIGHT_STATUS_MOCK=1`), **provider** (`AEROAPI_KEY=
  dummy`), and **prod** (real `.env`) ✓
- Full server run, real key (Phase A): HTTP 200 ✓; socket.io round-trip
  (`/MMM-FlightStatus` namespace, `INIT_FLIGHT_STATUS` →
  `FLIGHT_DATA`, source `aeroapi`) with 2 flights: **AC123 mapped from live
  data** (YYZ→YVR, status scheduled, scheduled 2026-08-19 22:30Z, fa_flight_id
  retained) and **WS654 degraded to unknown** (ident has no provider data) ✓;
  no server-log errors ✓
- Full server run, bad key (Phase B): HTTP 200 (dashboard alive) ✓;
  round-trip → `FLIGHT_ERROR` "AeroAPI HTTP 401 — invalid or unauthorized
  API key" ✓
- Server stopped after validation; port 8080 free; no stale `serveronly`
  processes ✓
- **Visual rendering NOT agent-verified** — human review only at
  `http://localhost:8080` (AGENTS.md principle 12).

## Flight state normalization — 2.4 record (2026-08-17)

### Outcome

`modules/MMM-FlightStatus/node_helper.js` now performs **full normalization**
(roadmap 2.4). Every AeroAPI status maps deterministically onto the internal
statuses (scheduled / boarding / departed / enroute / delayed / landed /
cancelled / unknown), the `airline` field is a display name, and the delay
rule is settled. The most relevant occurrence of a flight number is chosen
from the provider's record set instead of blindly taking `flights[0]`.
Client (`MMM-FlightStatus.js`) and config are **unchanged** — the client
already consumed the normalized shape; presentation is roadmap 2.5/2.6.

### Verified status enumeration (live AeroAPI probes, 2026-08-17)

`status` is a **free-form string** (the upstream OpenAPI spec at
`static.flightaware.com/rsrc/aeroapi/aeroapi-openapi.yml` declares no enum —
retrieved from the docs portal's own bundle). Live probes
(`/airports/{code}/flights` + `/flights/{ident}`) observed:

- `Scheduled`, `Scheduled / Delayed`, `Delayed`, `Cancelled`
- `Taxiing / Left Gate` (the "left the gate" departed state)
- `En Route`, `En Route / On Time`, `En Route / Delayed`
- `Landed / Taxiing`, `Arrived`, `Arrived / Delayed`, `Arrived / Gate Arrival`

`Boarding` and `Diverted` did **not** appear in any probe (no flight was in
boarding during the probe windows); they are handled by tolerant pattern
matching and verified in unit tests, not live. Any unrecognized text degrades
to `unknown`.

Delay semantics confirmed from the OpenAPI spec: `departure_delay` /
`arrival_delay` are **seconds** ("A negative value indicates the flight is
early"), based on actual-or-estimated gate time (runway time if gate time is
unavailable). In every observed record, `departure_delay` equals the
`estimated_out − scheduled_out` difference. The `cancelled` boolean is
documented as "no longer being tracked by FlightAware … not always" a
cancellation — the status *text* is the reliable cancellation signal.

### Status mapping (normalizeStatus)

Text-first cascade; `cancelled`/`diverted` booleans corroborate:

| Provider status | Internal | Notes |
|---|---|---|
| `Scheduled` | `scheduled` | |
| `Scheduled / Delayed`, `Delayed` | `delayed` | "materially disrupted" (feature doc) |
| `Boarding`, `Boarding / Delayed` | `boarding` | pattern-matched; not observed live |
| `Departed`, `Departed / Delayed` | `departed` | pattern-matched; not observed live |
| `Taxiing / Left Gate` | `departed` | |
| `En Route`, `En Route / On Time`, `En Route / Delayed` | `enroute` | delay magnitude in `delayMinutes` |
| `Landed / Taxiing`, `Arrived`, `Arrived / Delayed`, `Arrived / Gate Arrival` | `landed` | delay magnitude in `delayMinutes` |
| `Cancelled` text, or bare `cancelled` flag with no text | `cancelled` | flag alone is ambiguous (spec); text is authoritative |
| `Diverted` (text or flag), `Position Only`, unknown text | `unknown` | no internal diverted status; degrades safely |

Delayed variants keep their **progress** state (boarding / departed /
enroute / landed) because the client's delayed presentation ("Delayed X min ·
New departure …") is pre-departure-oriented; the delay survives in
`delayMinutes`. `Scheduled / Delayed` and standalone `Delayed` map to the
internal `delayed` status.

### Decisions

- **Most relevant occurrence — changed from `flights[0]`.** Live data proved
  the 2.3 rule wrong for active flights: AC509's `flights[0]` was the
  occurrence **two days out** while today's flight was taxiing at index 2
  (sorted `scheduled_out` descending). New rule (`pickMostRelevant`, priority
  order): (1) in the air / taxiing now (actual_out set, actual_in null) —
  most recently departed; (2) disrupted-but-uncompleted (status other than
  scheduled/unknown, no arrival) — e.g. delayed at the gate, boarding,
  cancelled-today; (3) next upcoming — earliest `scheduled_out` within the
  last 30 min or future (catches a just-departed flight); (4) most recently
  completed. Records without a parseable `scheduled_out` are ignored unless
  none exist (fall back to `flights[0]`). Verified live: AC123 now maps to
  **today's** 2026-08-17 22:30Z flight (gate D22) instead of 2026-08-19.
- **`delayMinutes` rule:** prefer `departure_delay` (seconds → minutes,
  rounded; negative = early, kept signed); fall back to
  `estimated_out − scheduled_out` when absent; `null` when neither exists.
  The two signals agree in every observed live record.
- **`cancelled` flag nuance:** the spec says the flag means "no longer being
  tracked" (not always an airline cancellation), so a status text showing a
  real state (e.g. `En Route`) wins over a bare flag; the bare flag with no
  text still maps to `cancelled` (2.3-compatible). `diverted` flag is
  treated as authoritative → `unknown` (no internal diverted status).
- **Airline display names:** `AIRLINE_NAMES` map (~65 IATA codes, curated
  household-relevant set: Canadian + US majors/regionals + European + Gulf +
  Asian + Oceania carriers; no new dependency). Unknown/missing IATA falls
  back to the code, then the ICAO code. `airline` is now the display name;
  the client doesn't render it yet (that is 2.5).
- **Unchanged:** batch-level fetch failure → `FLIGHT_ERROR` + last-good kept;
  HTTP 200 with empty `flights[]` → per-ident degraded `unknown`; mock branch
  untouched; the 20 s timeout and `fetching` guard unchanged. One shared
  `now` is captured per payload so all relevance picks agree.

### Validation performed

- `npm run check` → Node 26.1.0 / npm 11.13.0 ✓
- `bash -n scripts/start-mirror.sh` ✓
- `node --check` on `node_helper.js`, `mock-data.js`, `MMM-FlightStatus.js`,
  `config/config.js` ✓
- Ad-hoc unit tests (mocked fetch + mocked MM globals, `/tmp/test-2.4.js`,
  **50 assertions**): one test per internal status (incl. `Boarding / Delayed`
  → boarding, `Arrived / Delayed` → landed, `En Route / Delayed` → enroute,
  `Taxiing / Left Gate` → departed, diverted → unknown, cancelled-flag
  nuances); delay rule (1680 s → 28 min, negative → early, estimated−scheduled
  fallback 65 min, null cases); airline mapping (AC → Air Canada, unknown code
  → code, ICAO fallback); end-to-end mapped shape; `pickMostRelevant` (AC509
  live case, delayed-at-gate-today, morning/evening upcoming, all-completed,
  sparse, empty); provider flow (2 idents, empty `flights[]` degrade,
  lastData retention); 401 → FLIGHT_ERROR + lastData kept; network failure →
  FLIGHT_ERROR (no throw escapes); mock branch untouched (8 flights);
  reconnect re-sends lastData; fetching guard (no double fetch) ✓
- `npm run config:check` (MagicMirror, synced config) in **dev** (module
  absent), **mock** (`FLIGHT_STATUS_MOCK=1`), and **provider**
  (`AEROAPI_KEY=dummy`) ✓
- Full server run, real key (Phase A): HTTP 200 ✓; socket.io round-trip
  (`/MMM-FlightStatus`, `INIT_FLIGHT_STATUS` → `FLIGHT_DATA`, source
  `aeroapi`): **AC123 → today's 2026-08-17 22:30Z scheduled flight, airline
  "Air Canada", gate D22, delay 0** (relevance fix demonstrated end-to-end on
  the dashboard) and **WS654 → unknown** (per-ident degrade unchanged) ✓; no
  server-log errors (only the expected WS654 warn) ✓
- Standalone live round-trip through the real helper (mocked MM globals only):
  **AC509 → `departed`** (currently taxiing/en route — a non-scheduled state
  mapped live), airline "Air Canada", actual departure 17:51Z, delay −4 min
  (early) ✓; AC123 → today's scheduled flight ✓
- Full server run, bad key (Phase B, `AEROAPI_KEY=dummy` via direct
  `node ./serveronly` — note: `scripts/start-mirror.sh` re-sources `.env`, so
  a CLI override must bypass it): HTTP 200 (dashboard alive) ✓; round-trip →
  `FLIGHT_ERROR` "AeroAPI HTTP 401 — invalid or unauthorized API key" ✓
- Server stopped after validation; port 8080 free; no stale `serveronly`
  processes ✓
- **Visual rendering NOT agent-verified** — human review only at
  `http://localhost:8080` (AGENTS.md principle 12).

### Notes for 2.5

- The client already renders a per-status line for every internal status
  (from 2.2) but does **not** show the airline display name yet, and the
  presentation is deliberately conservative (skeleton-level). 2.5 is the
  at-a-glance display work: airline, flight number, origin, destination,
  scheduled time, current state — with missing fields never breaking layout
  (the QF9 `unknown` shape proves the pattern).
- The `position` seam (live map, 5.5), `estimatedDeparture` ("New departure"
  line), and `delayMinutes` (negative = early) are all present in the shape
  for 2.5/2.6/2.8 to consume.

## Basic flight display — 2.5 record (2026-08-17)

### Outcome

Client-only display work (roadmap 2.5): the identity line of each flight card
now shows the **airline display name** as a dimmed prefix, then the flight
number and `origin → destination` IATA codes — e.g.
`Air Canada · AC123 · YUL → YYZ`. The per-status state lines from 2.2 are
preserved unchanged (they already cover every internal status and carry the
operative time for that state: scheduled time for upcoming, ETA for
in-flight, new departure for delayed, actual time for departed/landed).
Missing fields degrade **per segment** — a flight without an airline simply
drops the prefix (the line still reads `AC123 · YUL → YYZ`), so layout never
breaks. No node-helper/provider/config changes (2.4's contract and modes are
untouched).

### Files changed

- **`modules/MMM-FlightStatus/MMM-FlightStatus.js`** — `flightLabel()`
  replaced by `identityParts()` (segments `{text, cls}`, same convention as
  `stateParts`): airline prefix first (`dimmed`), then
  `flightNumber|id|"Unknown flight" · origin|"?" → destination|"?"`.
  `getDom()` renders the identity line with spans + the existing separator
  pattern (airline span gets MM's global `.dimmed`, so it resolves to
  `--color-text-dimmed` — no new CSS). Header comment updated.
- **`modules/MMM-FlightStatus/README.md`** — two-line card example, mock
  table ("Renders as" now shows identity + state lines), Phase 2 status line,
  and roadmap notes updated for 2.5.
- **`modules/MMM-FlightStatus/MMM-FlightStatus.css`** — **unchanged** (the
  airline uses the existing `.dimmed` global and the existing separator
  pattern; no new sizes/colors/gaps per design-rules.md).

### Decisions

- **Airline placement:** dimmed prefix in the identity line
  (`Air Canada · AC123 · YUL → YYZ`). Rationale: the flight number + route
  remain the identity anchor (feature-doc examples lead with the number);
  the airline is supporting context, so it renders at the Tier-3 secondary
  level via MM's `.dimmed` class rather than competing with the identity.
  Refinement (e.g. airline-only header lines) belongs to 2.6/2.8.
- **Origin/destination stay as IATA codes.** The codes are the scannable
  at-a-glance form for a 2–3 m viewing distance and match the 2.2–2.4
  established rendering. `originName`/`destinationName` remain in the shape
  for detail views (2.8/5.3), not the strip card.
- **Scheduled time = the scheduled state's operative time** (`Departure
  HH:mm`), per the 2.2 state lines; other states show their own operative
  time (ETA / new departure / actual). This satisfies the roadmap 2.5
  "scheduled time" requirement without cluttering every card; intentional
  per-state presentation is 2.6.
- **Missing-field rule unchanged in spirit:** every segment degrades
  independently (airline → prefix dropped; flightNumber → id → "Unknown
  flight"; origin/destination → "?"; times → shorter state line; QF9 sparse
  `unknown` case unchanged). The client still never throws.

### Validation performed

- `npm run check` → Node 26.1.0 / npm 11.13.0 ✓
- `bash -n scripts/start-mirror.sh` ✓
- `node --check` on `MMM-FlightStatus.js`, `mock-data.js`, `node_helper.js`,
  `config/config.js` ✓
- Ad-hoc client-render test with DOM stub (`/tmp/test-2.5.js`, **64
  assertions**): airline prefix placement + dimmed class; missing-airline
  (no prefix, no leading separator, no stray dimmed class) / whitespace-
  only-airline / missing-number → id → "Unknown flight" / missing
  origin+destination → "?"; all 8 per-status state lines byte-for-byte
  (fixed `now` = 2026-08-17T12:00:00Z, Toronto EDT); `.bright` emphasis
  policy unchanged (boarding/enroute/delayed/cancelled lead bright;
  scheduled/unknown dimmed); missing-time degradation ("Scheduled" /
  "Delayed" / "In flight" / "Landed"); `formatTime` (UTC → Toronto HH:mm
  24h, null/empty/invalid → null, no throw); `getDom` full mock set (8
  cards, state-<status> classes, identity + state line text, sparse QF9
  safe); loading/error/last-good-kept states; 3-flight degradation strip
  (missing airline + missing time + bare flight) renders without breaking;
  socket notification handling (FLIGHT_DATA clears error + updates; 
  FLIGHT_ERROR keeps last-good on screen, updates only when nothing to
  show) ✓
- 2.4 regression: `/tmp/test-2.4.js` (50 assertions, node helper) still
  passes ✓
- `npm run config:check` (MagicMirror, synced config) in **dev** (module
  absent), **mock** (`FLIGHT_STATUS_MOCK=1`), and **provider**
  (`AEROAPI_KEY=dummy`) ✓
- Full server run, mock (`FLIGHT_STATUS_MOCK=1`, no key): HTTP 200 ✓;
  `Module helper loaded: MMM-FlightStatus` + `All module helpers loaded` ✓;
  socket.io round-trip `FLIGHT_DATA` (source `mock`, 8 flights, all
  statuses, `airline` display names present) ✓; no server-log errors ✓
- Full server run, provider (real `.env` key): HTTP 200 ✓; round-trip →
  `FLIGHT_DATA` (source `aeroapi`): **AC123 → today's scheduled flight,
  airline "Air Canada", YYZ → YVR, 2026-08-17 22:30Z, delay 0, gate D22**
  and **WS654 → unknown** (no provider data; `airline: null` — exercises the
  client's missing-airline degradation live) ✓; only expected WS654 warning
  in the log ✓
- Server stopped after each run; port 8080 free; no stale `serveronly`
  processes ✓
- **Visual rendering NOT agent-verified** — human review only at
  `http://localhost:8080` (AGENTS.md principle 12).

### Notes for 2.6

- The identity line and state lines are now the full at-a-glance content for
  2.5; **2.6 (Flight state presentation)** should make each meaningful state
  intentionally presented rather than the conservative default the skeleton
  established. The `estimatedDeparture` ("New departure"), `delayMinutes`
  (negative = early), `gate`/`terminal`, and `position` (5.5) seams are all
  present in the shape to draw on.
- The `.bright` emphasis policy (boarding/enroute/delayed/cancelled lead
  bright; everything else dimmed) is the 2.2 decision that 2.6 may refine —
  record any change in this log and `docs/ux/design-rules.md` if it becomes
  a durable rule.

## Flight state presentation — 2.6 record (2026-08-17)

### Outcome

Client-only presentation work (roadmap 2.6): each internal flight state now has an
**intentional presentation** — a deliberate emphasis treatment within the shared
palette and type scale, replacing the conservative skeleton defaults. The 2.5
identity line and the per-segment degradation are unchanged; no
node-helper/provider/config changes (2.4's contract and modes untouched).
The per-state design follows the feature-doc examples:

| Status | State line (renders as) | Emphasis |
|---|---|---|
| `scheduled` (upcoming) | `Departure 17:15 · Gate A12` | dimmed, sentence case — calm; scheduled time first, gate detail |
| `boarding` | `Boarding · Gate C3` | lead bright — attention; gate dimmed |
| `departed` | `Departed 07:35` | dimmed — transitional, calm |
| `enroute` | `In flight · ETA 09:30` | lead + **ETA bright** — in-air attention; the ETA is the number (feature doc: "IN FLIGHT / ETA …") |
| `delayed` | `Delayed 47 min · New departure 09:47` | magnitude bright — disruption first; new departure dimmed |
| `landed` | `Landed 07:00` | dimmed — calm completion |
| `cancelled` | `Cancelled` | bright — terminal attention |
| `unknown` | `Status unavailable` | dimmed — understandable fallback |

A new **text-level signal** was added (module-scoped CSS, no new
colors/sizes/gaps): state-line `.bright` segments render **bold + uppercase**,
so attention words read at a glance — `IN FLIGHT`, `DELAYED 47 MIN`, `BOARDING`,
`CANCELLED` (matching the feature-doc caps examples). Calm states stay dimmed
sentence case.

### Files changed

- **`modules/MMM-FlightStatus/MMM-FlightStatus.js`** — `stateParts()`: the
  enroute ETA segment now carries `"bright"` (was inheriting the dimmed line).
  Header comment + `stateParts` JSDoc now document the 2.6 per-state
  presentation policy. No other behavior changed.
- **`modules/MMM-FlightStatus/MMM-FlightStatus.css`** — new rule
  `.MMM-FlightStatus .mmm-flightstatus-state .bright { font-weight: 600;
  text-transform: uppercase; }` (weight/case are text signals, not new
  size/color/gap constants; the color stays on `--color-text-bright` via MM's
  global `.bright`). Header comment updated.
- **`modules/MMM-FlightStatus/README.md`** — Phase 2 status line, a new
  "State presentation (2.6)" section, and roadmap notes updated.
- **`docs/ux/design-rules.md`** — the refined emphasis rule recorded as a
  durable rule (see below).

### Decisions

- **Emphasis policy refined (2.2 → 2.6).** The attention states remain
  boarding / enroute / delayed / cancelled (bright lead). Refinements:
  enroute's **ETA joins the bright lead** (the single most useful number for
  an in-air flight — the feature doc's "IN FLIGHT / ETA 8:12 PM" target); the
  delayed **magnitude was already inside the bright lead** (`"Delayed 47 min"`
  is one segment — confirmed and recorded). Calm states (scheduled, departed,
  landed) and the unknown fallback stay dimmed; supporting detail (gate, new
  departure) stays dimmed.
- **Bold + uppercase = the weight/case signal for attention state words.**
  Module-scoped, palette/type-scale-compliant. Calm states remain sentence
  case — caps are deliberately reserved for attention (the feature-doc "LANDED"
  caps example is stylistic; landed is a calm completion in this design).
- **No layout change.** The two-line card (identity + one state line with
  ` · ` separators) is kept — one glanceable line per card per design-rules
  ("prefer one glanceable line over a dense list"). The feature doc's
  multi-line examples are content-prominence hints (ETA, delay magnitude),
  not a layout mandate; the countdown/remaining-time content is 2.8.
- **No new content consumed.** `estimatedDeparture` / `delayMinutes` /
  `gate` / `terminal` / `position` remain untouched for 2.7/2.8/5.5. The delay
  magnitude line already existed from 2.2; no ETA-remaining or countdown (2.8).
- **Error/unavailable state (acceptance criterion):** per-flight unknown
  renders dimmed `Status unavailable`; module-level failure renders dimmed
  `Flight status unavailable` — both are understandable to household users
  ("we track this flight but have no status right now" / "the whole module
  lost its data"), and MagicMirror stays alive.

### Validation performed

- `npm run check` → Node 26.1.0 / npm 11.13.0 ✓
- `bash -n scripts/start-mirror.sh` ✓
- `node --check` on `MMM-FlightStatus.js`, `node_helper.js`, `mock-data.js`,
  `config/config.js` ✓
- Ad-hoc client-render test with DOM stub (`/tmp/test-2.6.js`, **87
  assertions**): segment-level emphasis for all 8 statuses; emphasis policy
  (boarding/enroute/delayed/cancelled bright, scheduled/departed/landed/
  unknown dimmed); CSS carries the `.bright` weight/caps rule with no new hex
  colors and unchanged font-size declarations; 2.5 identityParts regression;
  per-state missing-field degradation (no time / no gate / no ETA / no delay
  minutes / negative delay → safe lines, attention lead class preserved);
  `formatTime`; `getDom` full mock set (enroute both segments bright, delayed
  magnitude bright, boarding lead bright + gate dimmed, scheduled all-dimmed,
  sparse QF9 safe); loading/error/last-good-kept; degraded 3-flight strip;
  socket notification handlers ✓
- 2.5 regression: `/tmp/test-2.5.js` **64 assertions** ✓; 2.4 regression:
  `/tmp/test-2.4.js` **50 assertions** ✓
- `npm run config:check` (MagicMirror, synced config) in **dev** (module
  absent), **mock** (`FLIGHT_STATUS_MOCK=1` → present, `mock:true`), and
  **provider** (`AEROAPI_KEY` → present, `mock:false`) ✓; module
  presence/position/`mock` flag verified per mode ✓
- Full server run, **mock**: HTTP 200 ✓; `Module helper loaded:
  MMM-FlightStatus` + `All module helpers loaded` ✓; socket.io round-trip
  `FLIGHT_DATA` (source `mock`, 8 flights, all statuses) ✓; served `/config/`
  shows the module at `bottom_bar`, header "Flights", `mock:true` ✓; served
  client JS/CSS contain the 2.6 changes ✓; no server-log errors ✓
- Full server run, **provider** (real `.env` key): HTTP 200 ✓; round-trip
  (source `aeroapi`): **AC123 → Air Canada, scheduled, YYZ→YVR, gate D22**
  (2.4/2.5 regression ✓) and **WS654 → unknown** (per-ident degrade ✓);
  served `/config/` `mock:false` ✓; no server-log errors ✓
- **Second live test:** another real flight round-tripped through the
  provider (source `aeroapi`) and mapped to the upcoming presentation ✓
- Server stopped after each run; port 8080 free; no stale `serveronly`
  processes ✓
- **Visual rendering NOT agent-verified** — human review only at
  `http://localhost:8080` (AGENTS.md principle 12). The rendered emphasis
  (brightness, bold/caps state words) needs a human look.

## Refresh and caching behavior — 2.7 record (2026-08-17)

### Outcome

Server-side refresh/caching behavior for `MMM-FlightStatus` (roadmap 2.7).
The node helper now polls AeroAPI on a **state-aware, config-driven timer**
instead of once per client init; failures keep the last good payload, mark it
stale on replay, and back off exponentially; `lastData` is explicitly the
**short-lived in-process cache** (no database, no shared service — roadmap
4.x stays conditional). The client contract (`FLIGHT_DATA` / `FLIGHT_ERROR`)
and the 2.6 presentation are untouched — this item was server-side only
(client, `config/config.js`, and the module CSS are unchanged).

### Decisions

- **State-aware cadence (ADR-010's "conditional" requirement).** Travel mode
  (`activeUpdateInterval`, default **10 min**) whenever any flight is
  boarding / departed / enroute / delayed, or a `scheduled` flight departs
  within `imminentWindow` (default **60 min**); quiescent
  (`updateInterval`, default **120 min**) otherwise (far-future scheduled,
  landed, cancelled, unknown). Config-driven: the helper reads
  `activeUpdateInterval` / `updateInterval` / `imminentWindow` /
  `staleAfterMinutes` / `errorBackoffInitialMinutes` /
  `errorBackoffMaxMinutes` from the module config with the defaults above
  (`??` fallbacks). `config/config.js` was **not** wired this session (hard
  scope rule); the defaults are the operative values and are documented in
  README.md.
- **Budget reconciliation (documented in README and the helper).** $0.005 per
  result set, one refresh of N flights = N sets; $5/month ≈ 1,000 sets.
  Quiescent with the default 2 tracked flights = 24 sets/day ≈ 730 sets/mo
  ≈ $3.65; travel mode = 12 sets/h ≈ $0.72 per 12-h travel day; a typical
  2-travel-day month ≈ 960 sets ≈ **$4.80 — within the free credit**.
  Worst-case demand is 0.2 sets/min vs the 10/min cap.
- **No refresh timer in mock mode.** The deterministic set is rebuilt on
  every serve; re-serving on a timer adds nothing. **No timer when
  `flights[]` is empty** in provider mode — the provider is never polled
  unnecessarily (acceptance criterion).
- **Stale marker is data-level in 2.7.** Every `FLIGHT_DATA` payload gains
  `stale: boolean` (additive — client ignores it). Fresh fetch → `false`;
  replayed `lastData` (reconnect) → `true` when the last successful fetch is
  older than `staleAfterMinutes` (default 15). The replay always keeps the
  true `fetchedAt`. The **visual** stale indicator is client work (2.8/3.6);
  the marker is the server-side seam so the age of last-known data is always
  identifiable on the wire.
- **Error backoff ladder.** Failed refresh → keep `lastData`, send
  `FLIGHT_ERROR` (unchanged), increment a consecutive-failure streak; next
  retry waits 5 min doubling to a 60-min cap (5 → 10 → 20 → 40 → 60 → 60…).
  Success resets the streak and returns to the state-aware cadence. A 429 is
  treated like any provider error (the ladder protects the rate limit).
  INIT (reconnect) resets the streak and clears any pending timer before the
  replay + refetch.
- **`lastData` is the short-lived cache.** Replaced on every successful
  fetch, replayed instantly on reconnect (never a loading flash), per helper
  process, never persisted. Multi-client sharing is explicitly out of scope
  (that is the conditional Phase 4 service).
- **Timer hygiene:** `stop()` clears the pending timer (MM unload); the
  timer is `unref()`'d so it can never keep Node alive by itself; the
  `fetching` guard is unchanged (a timer tick that lands mid-fetch reschedules
  from `lastData`'s cadence instead of overlapping).
- The 1.6 observation backlog and 2.8/2.9 scope were not touched. No new
  dependencies.

### Files changed

- **`modules/MMM-FlightStatus/node_helper.js`** — 2.7 refresh machinery:
  `providerMode()`, `refreshDelayMs()` (state-aware cadence), `nextErrorDelayMs()`
  (backoff ladder), `isStale()` (stale marker), `clearRefreshTimer()` /
  `scheduleNextRefresh()` / `onRefreshTick()` (timer lifecycle, unref'd),
  `stop()`; `serveFlights()` now returns `"ok" | "error" | "skipped"` and
  tracks `lastFetchSuccessAt` / `errorStreak`; INIT replays `lastData` with a
  recomputed `stale` marker then refreshes and schedules the next tick.
- **`modules/MMM-FlightStatus/README.md`** — Phase 2 status line, cadence
  options in the client-config table, new "Refresh and caching behavior
  (2.7)" section (cadence, budget table, stale marker, error backoff),
  updated "Failure behavior", roadmap notes.
- **`docs/roadmap/work-log.md`** — this record, status, Completed list,
  next-agent-session guidance.

### Validation performed

- `npm run check` → Node 26.1.0 / npm 11.13.0 ✓; `bash -n scripts/start-mirror.sh` ✓; `node --check` on `node_helper.js`, `mock-data.js`, `MMM-FlightStatus.js`, `config/config.js` ✓
- New ad-hoc helper test (`/tmp/test-2.7.js`, **79 assertions**, mocked
  fetch, fixed now, stubbed timers): state-aware cadence (all 8 statuses,
  imminent-window boundary incl. just-departed scheduled, config overrides);
  backoff ladder 5→10→20→40→60→60 incl. custom initial/cap; stale marker
  (fresh → false, 14/16-min boundaries, config override, original `lastData`
  never mutated); fresh-fetch payload shape (`stale:false`, streak reset);
  failure keeps `lastData` + streak; fetching guard → `"skipped"`; timer
  scheduling (success → cadence, failure → backoff, skipped → lastData
  cadence; **no timer** in mock mode / empty flights / missing flights key);
  `stop()` clears; INIT replay-stale-first-then-refetch + exactly one
  schedule; fresh replay not stale; mock INIT (replay + fresh mock, no
  timer); `onRefreshTick` success and failure paths ✓
- Regressions: `/tmp/test-2.4.js` **50 assertions** ✓, `/tmp/test-2.5.js`
  **64 assertions** ✓, `/tmp/test-2.6.js` **87 assertions** ✓ (2.6
  presentation untouched — passes unchanged)
- `npm run config:check` (MagicMirror, synced config) in **dev** (module
  absent), **mock** (`FLIGHT_STATUS_MOCK=1` → present, `mock:true`), and
  **provider** (`AEROAPI_KEY` → present, `mock:false`) ✓
- Full server run, **mock** (`FLIGHT_STATUS_MOCK=1`, no key): HTTP 200 ✓;
  `Module helper loaded: MMM-FlightStatus` + `All module helpers loaded` ✓;
  round-trip `FLIGHT_DATA` source `mock`, `stale:false`, 8 flights ✓; **no
  "next provider refresh" log line** (no timer in mock) ✓; no errors ✓
- Full server run, **provider** (real `.env` key): HTTP 200 ✓; cold-start
  round-trip source `aeroapi`, `stale:false`, 2 flights (AC123 + WS654) ✓;
  log line **"next provider refresh in 120 min (state cadence)"** ✓; warm
  reconnect round-trip: **replay first** (same `fetchedAt`, `stale:false` —
  data seconds old) then **refetch** ✓; **live timer-fire test**: INIT with
  `updateInterval:1` → third FLIGHT_DATA arrived **61.4 s** after the refetch
  (timer-triggered refresh against the live provider) ✓; config-driven
  interval honored (120 → 1 min); 0 errors in the log ✓
- Server stopped after each run; port 8080 free; no stale `serveronly`
  processes ✓ (a leftover `npm run dev` tree on 8080 was killed at session
  start)
- **Visual rendering NOT agent-verified** — human review only (AGENTS.md
  principle 12); 2.7 changed no client rendering.

### Notes for 2.8

- **2.8 (Flight UX)** was the next item: refine the at-a-glance presentation
  around household usefulness (ETA, delay duration, departure countdown,
  route summary, travel-imminent prominence). The 2.7 stale marker (`stale`
  on FLIGHT_DATA) was the seam for a visual stale indicator. The client
  previously ignored it.
- The live test confirms the live pipeline for the upcoming state. If the
  user wants a particular flight on the dashboard permanently, that
  is a `config/config.js` `flights[]` change — outside 2.7's scope.
- The module-level error text ("Flight status unavailable") and the loading
  state are unchanged; 3.6 (error/loading/empty states) is a later Phase 3
  concern. The 2.7 cadence options (`updateInterval` etc.) can be wired into
  `config/config.js` at any point — the helper already honors them.

## Flight UX — 2.8 record (2026-08-17)

### Outcome

Client-only presentation work (roadmap 2.8): refine the at-a-glance flight
UX around **household usefulness**, built exclusively from the normalized
shape (no provider calls, no new fields). The 2.6 per-state presentation is
preserved and refined; a scheduled flight departing within the imminent
window now joins the attention states with a bright countdown; enroute adds a
dimmed remaining-time duration; landed adds dimmed late/early detail; and a
replayed/stale payload renders a dimmed `Stale` tag. Acceptance criterion
("a household member can understand flight state quickly without opening a
detail view") is exercised against the mock set's 8 states and the sparse
QF9 case.

### The 2.8 content set per status (decided from normalized fields only)

| Status | 2.8 rendering | Source field(s) |
|---|---|---|
| `scheduled` (far-future) | `Departure 17:15 · Gate A12` (unchanged, calm) | `scheduledDeparture`, `gate` |
| `scheduled` (**imminent** ≤ `imminentWindow` 60 min) | `DEPARTS IN 45M · 17:15 · Gate A12` (countdown **bright** = attention) | `scheduledDeparture` − now ≤ window |
| `boarding` | `Boarding · Gate C3` (unchanged — attention lead already; no countdown to avoid clutter) | — |
| `departed` | `Departed 07:35` (unchanged) | — |
| `enroute` | `IN FLIGHT · ETA 09:30 · 1h 30m remaining` (remaining **dimmed**, added) | `estimatedArrival`\|`scheduledArrival` − now |
| `delayed` | `DELAYED 47 MIN · New departure 09:47` (unchanged) | — |
| `landed` | `Landed 07:00 · 26 min late` / `· 4 min early` (late/early **dimmed**, added) | `delayMinutes` (signed; null/0 = none) |
| `cancelled` | `Cancelled` (unchanged) | — |
| `unknown` | `Status unavailable` (unchanged, dimmed; QF9 safe) | — |
| module-level | dimmed **`Stale`** tag when `FLIGHT_DATA.stale === true` | payload `stale` flag (helper owns age) |

### Decisions

- **Travel-imminent prominence refines the 2.6 emphasis policy (recorded in
  `docs/ux/design-rules.md`).** A `scheduled` flight departing within
  `imminentWindow` (default 60 min — the same client-read option the helper
  uses for its travel-mode cadence) joins the attention states: its countdown
  lead renders bright + bold + uppercase (`DEPARTS IN 45M`), with the wall-clock
  time and gate as dimmed detail. Far-future scheduled, departed, landed, and
  unknown stay dimmed. No 2.6 attention state regressed (boarding/enroute/
  delayed/cancelled lead bright as before). The countdown only renders when
  `0 < (scheduledDeparture − now) ≤ imminentWindow`; a past departure falls
  back to the calm line, and a missing departure degrades to `Scheduled`.
- **Departure countdown on `scheduled`-imminent only — not on `boarding`.**
  Boarding already communicates attention (2.6) and adding a countdown would
  clutter the card; the mock boarding flight (+40 min) is explicitly *not*
  duration-driven. Recorded so it isn't re-litigated in 3.x.
- **Enroute remaining time** (`1h 30m remaining`, compact `Xh Ym`/`Ym`
  format matching the feature-doc "1h 04m remaining") is dimmed detail after
  the bright ETA; hidden when the ETA is past or unknown. `formatDuration`
  clamps at 1 min and never renders `0m`.
- **Landed late/early** (`N min late` / `N min early`) is dimmed completion
  detail from `delayMinutes` (signed; negative = early per the 2.4 rule);
  `null` or `0` renders no segment (on time is the silent default).
- **Route summary reaffirmed as the IATA codes** (`AC123 · YUL → YYZ`) — the
  2.5 decision stands: codes are scannable at 2–3 m for the household's own
  routes; `originName`/`destinationName` remain in the shape for detail views
  (5.3), not the strip card.
- **Stale indicator consumes the 2.7 flag, not `fetchedAt` age.** The client
  stores `this.stale = payload.stale === true` and renders a dimmed `Stale`
  tag in the module body. Age detection is the helper's job
  (`staleAfterMinutes`); the client never measures time from `fetchedAt`.
- **Per-minute tick keeps live durations honest.** `start()`/`resume()`
  install a 60 s interval → `refreshDynamicSegments()` re-renders via
  `updateDom(0)` **only while** `_dynamic` is true (any visible card has a
  live countdown or remaining-time segment, per `flightHasLiveDuration`).
  `suspend()` clears it. This avoids showing a stale countdown for up to the
  10-min travel refresh cadence and avoids constant DOM churn when nothing is
  duration-driven.
- **No behavior change to the 2.6/2.5 state lines in the regression-test
  cases.** The 2.5/2.6 tests build the mock set at a fixed 2026-08-17 12:00Z
  but run `stateParts` against real wall-clock now, so the mock ETA/
  departures are in the past and the new duration segments stay hidden — the
  2.5/2.6 assertions pass **unchanged**. The new 2.8 test pins `m._now` for
  full determinism.
- **Scope honored:** client (`MMM-FlightStatus.js` + CSS) + README/design
  docs only. No node-helper behavior change (2.7 refresh/cache/stale stays),
  no `config/config.js` change, no new dependencies, no database/service,
  no screenshots (AGENTS.md principle 12). The 1.6 backlog and 2.9
  (integration testing) scope were not touched.

### Files changed

- **`modules/MMM-FlightStatus/MMM-FlightStatus.js`** — header comment (2.8);
  `defaults.imminentWindow: 60`; `stale`, `_dynamic`, `_minuteTimer` state;
  `start()`/`suspend()`/`resume()` (minute tick lifecycle);
  `socketNotificationReceived` captures `payload.stale`;
  `nowMs`/`msUntil`/`formatDuration`/`flightHasLiveDuration`/
  `refreshDynamicSegments` helpers; `stateParts` scheduled-imminent + enroute
  remaining + landed late/early; `getDom` sets `_dynamic` and renders the
  `Stale` tag.
- **`modules/MMM-FlightStatus/MMM-FlightStatus.css`** — new
  `.mmm-flightstatus-stale { align-self: center }` rule (size/color reuse the
  state-line + `.dimmed` tokens — no new constants); header comment updated.
- **`modules/MMM-FlightStatus/README.md`** — Phase 2 status line, mock table,
  new "Flight UX (roadmap 2.8)" section, `imminentWindow` config note, 2.7
  stale-data note, roadmap notes.
- **`docs/ux/design-rules.md`** — the 2.6 emphasis rule extended to 2.8
  (imminent-scheduled countdown joins attention; stale tag).
- **`docs/roadmap/work-log.md`** — this record, status, Completed list,
  next-agent-session guidance.

### Validation performed

- `npm run check` → Node 26.1.0 / npm 11.13.0 ✓; `bash -n
  scripts/start-mirror.sh` ✓; `node --check` on `MMM-FlightStatus.js`,
  `node_helper.js`, `mock-data.js`, `config/config.js` ✓
- New ad-hoc client-render test (`/tmp/test-2.8.js`, **124 assertions**,
  DOM stub, pinned `m._now`): scheduled-imminent countdown (bright lead,
  boundary +60/+61 min, past/absent departure, `imminentWindow` config
  override); enroute remaining time (1h 30m/45m styles, past/absent ETA,
  scheduledArrival fallback); landed late/early (26 late / 4 early / 0 /
  no-time); helpers (`formatDuration` incl. zero-pad & 1-min clamp,
  `msUntil`, `nowMs` default + pin); `flightHasLiveDuration` (all states +
  config override + null); `refreshDynamicSegments` (re-renders only when
  dynamic); 2.6 emphasis policy incl. imminent-scheduled now attention; 2.5/2.6
  unchanged-line regressions; 2.5 identity regression; getDom full mock set
  (enroute line + spans, `_dynamic`, QF9 safe); real-now behavior (2.6 lines
  preserved); stale tag (present/absent, dimmed, cards unaffected);
  socketNotificationReceived stale capture + regressions; degraded 3-flight
  strip; CSS conventions (stale rule present, no new hex, font-size count
  still 2, `.bright` rule intact); lifecycle wiring (start/suspend/resume
  reference the tick) ✓
- Regressions **unchanged**: `/tmp/test-2.6.js` **87 assertions** ✓,
  `/tmp/test-2.5.js` **64 assertions** ✓; helper `/tmp/test-2.7.js`
  **79 assertions** ✓ (server-side untouched — passes unchanged),
  `/tmp/test-2.4.js` **50 assertions** ✓
- `npm run config:check` (MagicMirror, `js/check_config.js`, Node 26.1.0) in
  **dev** (module absent), **mock** (`FLIGHT_STATUS_MOCK=1`, no key → present,
  `mock:true`), and **provider** (`AEROAPI_KEY=dummy` → present, `mock:false`)
  ✓
- Full server run, **mock** (`env -u AEROAPI_KEY FLIGHT_STATUS_MOCK=1`
  `node ./serveronly`, Node 26.1.0): HTTP 200 ✓; `Module helper loaded:
  MMM-FlightStatus` ✓; socket round-trip `FLIGHT_DATA` (source `mock`,
  `stale:false`, 8 flights) ✓; served `/modules/MMM-FlightStatus/
  MMM-FlightStatus.js` contains the 2.8 helpers (#28 markers) ✓; served CSS
  has the stale rule ✓; served `/config/` shows `bottom_bar`, header
  "Flights", `mock:true`, 2 flights ✓; no server-log errors ✓
- Full server run, **provider** (real `.env` key, `node ./serveronly`): HTTP
  200 ✓; round-trip source `aeroapi`, `stale:false`, 2 flights (AC123 +
  WS654) ✓; served `/config/` `mock:false` ✓; log
  "next provider refresh in 120 min (state cadence)" (quiescent — AC123 far-
  scheduled, WS654 unknown) ✓; **warm reconnect probe** (expected 2):
  replay first (same `fetchedAt`, `stale:false` — seconds old) then refetch —
  confirming the 2.7 replay/stale wire contract the 2.8 client consumes ✓; no
  server-log errors ✓
- Server stopped after each run; port 8080 free; no stale `serveronly`
  processes ✓
- **Visual rendering NOT agent-verified** — human review only at
  `http://localhost:8080` (AGENTS.md principle 12). The countdown brightness,
  the dimmed remaining/late-early segments, and the `Stale` tag need a human
  look.

## Flight integration testing — 2.9 record (2026-08-17)

### Outcome

The flight feature now has a **committed, repeatable test suite** covering the
roadmap 2.9 scenarios — upcoming, active/in flight, delayed, landed, provider
unavailable, malformed/partial data — so it is stable enough to become a
trusted household information source (Phase 2 exit). **No module or config
behavior changed** (2.4–2.8 stay DONE); this item was test infrastructure +
validation only.

### Decision — formalize the ad-hoc suites (the 2.9 test surface)

**Formalized, zero-dependency:** the five /tmp ad-hoc suites moved into a
committed `test/` directory at the repo root, with `npm test` as the
repeatable command. No test framework/dev dependency was added — the suites
are plain Node `assert` scripts, and a tiny runner (`test/run.js`) executes
each `*.test.js` in its own process (so the suites' global stubs — fetch,
setTimeout, Module._load, DOM — can never interfere) and aggregates exit
codes. Rationale: nothing to install or audit, the suites already existed in
runnable form, and the pinned Node 26 satisfies them. Vitest / ESLint /
Prettier remain deferred (per `docs/operations/development-workflow.md`).

- **Ported unchanged:** the five suites' assertions are byte-for-byte the
  /tmp originals (2.4=50, 2.5=64, 2.6=87, 2.7=79, 2.8=124) — the only edit
  was replacing the hard-coded `REPO` path with `__dirname`-relative paths.
  The 2.7 helper tests (cadence/backoff/stale/timer) pass unchanged.
- **New:** `test/flight-integration-2.9.test.js` (126 assertions) — the
  integration layer: provider-unavailable matrix, malformed/partial data,
  full provider→normalize→render pipeline, module-level failure surfaces.
- **New:** `test/run.js` runner + `package.json` `test` script (`npm test`).
- **Ported:** `test/roundtrip-probe.js` + `test/roundtrip-probe-2.7.js` (the
  live socket probes; socket.io-client resolves from the vendored
  MagicMirror install). They need a running server + real key, so they are
  **not** part of `npm test` — they are the documented live-check tooling.

### What the new 2.9 suite covers

- **A. Provider unavailable (error matrix):** HTTP 401 / 403 / 429 / 500 /
  503 each → `serveFlights()` resolves `"error"` (never throws, never kills
  the dashboard), `FLIGHT_ERROR` carries the status + hint, `lastData` kept,
  error streak incremented; network `TypeError`; `AbortError` timeout;
  recovery after consecutive failures (streak reset, fresh payload).
- **B. Malformed / partial data:** HTTP 200 with empty `flights[]` (per-ident
  degrade — mixed good+empty idents still produce `FLIGHT_DATA` with the
  sparse QF9-proven shape); non-array `flights`; missing `flights` key;
  malformed JSON body (batch `FLIGHT_ERROR`, lastData kept); sparse records
  (stable 17-key mapped shape, no throw); no-status record → `unknown`;
  garbage/extra fields ignored.
- **C. Full state pipeline:** provider record → `mapAeroApiFlight` → client
  `getDom` (pinned now) for all 9 presentation cases — upcoming far-future,
  imminent countdown (45m), boarding, departed, enroute (+remaining), delayed
  (47 min), landed (26 min late), cancelled, unknown — asserting identity
  line, state line, bright-emphasis segments, and card class per state; mock
  set end-to-end: 8 cards, all 8 `state-<status>` classes present.
- **D. Module-level failure surfaces:** `FLIGHT_ERROR` with no data → dimmed
  `Flight status unavailable`; with last-good data → data kept on screen;
  empty payload → `Loading…`; stale payload → dimmed `Stale` tag with cards
  intact; a rejecting fetch resolves `"error"` (helper never rejects).

### Validation performed

- `npm run check` → Node 26.1.0 / npm 11.13.0 ✓; `bash -n
  scripts/start-mirror.sh` ✓; `node --check` on all 9 test files + `run.js` ✓
- `npm test` → **6 suites / 530 assertions all pass** (2.4=50, 2.5=64,
  2.6=87, 2.7=79, 2.8=124, 2.9=126); the five ported suites pass unchanged ✓
- `npm run config:check` (from `MagicMirror/`) in **dev** (module absent),
  **mock** (`FLIGHT_STATUS_MOCK=1` → present, `mock:true`), **provider**
  (`AEROAPI_KEY=dummy` → present, `mock:false`) ✓
- Full server run, **mock** (`env -u AEROAPI_KEY FLIGHT_STATUS_MOCK=1 node
  ./serveronly`): HTTP 200 ✓; round-trip `FLIGHT_DATA` source `mock`, 8
  flights, all statuses ✓; served `/config/` `bottom_bar` "Flights"
  `mock:true` ✓; served JS/CSS contain the 2.8 content ✓; no log errors ✓
- Full server run, **provider** (real `.env` key): HTTP 200 ✓; cold-start
  round-trip source `aeroapi`: **AC123 → scheduled, Air Canada, YYZ→YVR** and
  **WS654 → unknown** (per-ident degrade) ✓; log "next provider refresh in
  120 min (state cadence)" (quiescent) ✓; warm reconnect: **replay first**
  (same `fetchedAt`, `stale:false`) then **refetch** ✓
- **Live active flight:** a flight in the `departed` state flipped the log to
  the 10 min travel cadence; replay + refetch verified ✓
- Full server run, **bad key** (`AEROAPI_KEY=dummy`): HTTP 200 (dashboard
  alive) ✓; round-trip → `FLIGHT_ERROR` "AeroAPI HTTP 401 — invalid or
  unauthorized API key" ✓
- Server stopped after each run; port 8080 free; no stale `serveronly`
  processes ✓
- **Visual rendering NOT agent-verified** — human review only (AGENTS.md
  principle 12); 2.9 changed no rendering, so no new visual review needed.

### Decisions / notes

- **`test/` at the repo root, not `modules/MMM-FlightStatus/test/`** — the
  start script syncs `modules/` into the vendored install, and a nested test
  dir would be copied along; root `test/` keeps the runner and npm script
  simple. `npm test` requires no running server or API key.
- **The live probes are documented tooling, not part of `npm test`** — they
  need a server + real key (or mock env) and are for the validation steps of
  future sessions (`test/roundtrip-probe.js '<config-json>'`,
  `test/roundtrip-probe-2.7.js '<config-json>' <expected-count>`).
- **Phase 2 exit condition met:** the flight feature is stable enough to be a
  trusted household information source — every internal state, every
  provider failure mode, and the malformed/partial data paths are covered by
  the committed suite, and the live pipeline (incl. a real flight
  in an active state) was verified end-to-end this session.
- The 2.7 cadence options (`updateInterval`, `activeUpdateInterval`,
  `imminentWindow`, `staleAfterMinutes`, error backoff) remain **not wired
  into `config/config.js`** — the defaults are operative. Wiring them is a
  config change, not part of 2.9.

### For the next agent session

0. **Agents cannot view or process images.** Never use screenshots/screenshot analysis as a validation step for front-end changes — it fails and stalls the session. Visual validation of the rendered dashboard is **human review only** (see `AGENTS.md` principle 12 and `docs/operations/development-workflow.md` → "Visual/UX validation is human-only").
1. Read `AGENTS.md`, this file, and `docs/roadmap/execution-roadmap.md` item `3.1`.
2. The current work item is **3.1 — `Design tokens` (Phase 3 — Cohesive Dashboard)**, status TODO. **Phase 2 is complete**: 2.1–2.9 are DONE — see the 2.9 record above (formalized `npm test` suite: 6 suites / 530 assertions in `test/`, incl. provider-unavailable / malformed-data / full-state-pipeline coverage) and the 2.2–2.8 records (module skeleton + mock contract, AeroAPI provider integration, full normalization, at-a-glance display, per-state presentation, refresh/caching/stale/backoff, flight UX). `AEROAPI_KEY` is set in the user's `.env`; provider mode is live. **Do not implement the 1.6 observations speculatively** — they are backlog (roadmap "Later candidates") until a numbered item (likely 3.1/3.2) picks them up; the 3.1 work is design tokens only (typography, spacing, sizing, hierarchy, borders/separators, status presentation, animation principles).
3. Development happens on the macOS workstation. MagicMirror 2.37.0 is in `MagicMirror/` (git-ignored). **Start flow:** `npm start` (prod) or `npm run dev` (dev) from the repo root. The start script copies `config/config.js` + `config/custom.css` into the vendored install and syncs custom modules from `modules/` → `MagicMirror/modules/`. See `docs/operations/development-workflow.md`.
4. **Do not attempt Phase 0 items 0.4–0.7** — they are deferred until Ubuntu/Pi infrastructure is set up.
5. Toolchain: `nvm use` → Node 26.1.0 / npm 11.13.0. Run `npm run check`. The start script unsets `npm_config_prefix` before sourcing nvm, so `npm start`/`npm run dev` work even when the parent shell has it set.
6. **Current module positions (1.5 layout — see the 1.5 record above):**
   - `top_bar`: clock (24h, America/Toronto) — time + date, the Tier 1 anchor
   - `top_left`: weather current (Tier 1), weather forecast (Tier 2, Ottawa, openmeteo)
   - `top_right`: calendar (conditional on ICS_URL, max 10 entries)
   - `bottom_bar`: MMM-Commute (conditional on GOOGLE_MAPS_API_KEY) — horizontal strip; MMM-FlightStatus (conditional on AEROAPI_KEY or FLIGHT_STATUS_MOCK=1; live provider mode when `mock:false` + key, mock otherwise) — see the 2.2/2.3/2.4/2.5 records
   - `bottom_left`: updatenotification (only renders when an MM update exists)
   - `lower_third` / `bottom_bar`: compliments and newsfeed are **disabled: true** placeholders
   - `fullscreen_above` / `fullscreen_below`: unused
   - Layout + typography live in `config/custom.css` (copied into `MagicMirror/config/custom.css` on start).
7. **Addresses are in `.env`** (`COMMUTE_HOME_ADDRESS`, `COMMUTE_1_WORK_ADDRESS`, `COMMUTE_2_WORK_ADDRESS`), read server-side only by the node helper, never sent to the browser. `config/config.js` holds only the non-private commute settings (names, flipTime, avoidHighways). See `.env.example` for the full list of required env vars.
8. **Do not implement the 1.6 observations speculatively.** The observation candidates live in the roadmap "Later candidates" backlog and are not the current task (2.9). Do not add modules, resize/reposition the clock, rework the calendar, or add traffic-incident data without a specific new work item from the user.
9. Refer to `docs/ux/information-hierarchy.md` and `docs/features/phase-1-baseline-dashboard.md` for the layout concepts behind the current arrangement.
10. Use `execution-roadmap.md` numbering. Stop the server when done (clean handoff) — a stale `node ./serveronly` was found running after the previous session.
11. **Before adding or restyling a component, read `docs/ux/design-rules.md`.** It captures the current layout/visual rules (type scale, palette, spacing, region conventions, conditional-module stability) and the "checklist before calling a front-end change complete." Keep it in sync when a durable rule changes.

### When completing work

1. Update the relevant status.
2. Record validation performed.
3. Record important decisions.
4. Identify the next logical work item.
5. Note unresolved questions rather than burying them in implementation details.
6. Provide a **handoff prompt for the next work item** in the final response (see `AGENTS.md` principle 13): Task / Pre-reads / Hard rules / Environment / What to do / Acceptance criteria / When done — so the user can paste it into the next session without asking.
## Design tokens — 3.1 record (2026-08-18)

### Outcome

Phase 3 opened with the design-token surface: shared conventions for
typography, spacing, sizing, hierarchy, borders/separators, status
presentation, and animation principles — defined in `docs/ux/design-tokens.md`
(reference) and implemented as a CSS custom-property layer on `:root` in
`config/custom.css` (source of truth for values; copied into the vendored
install on start). **No layout or module rework** — the 1.6 observations
remain backlog (mapping below). The existing 1.5 values were tokenized in
place with **zero visual change**; every pre-existing rule now consumes a
named token.

### What was defined (token surface)

- **Typography:** base `--font-size` / `--font-size-base: 26px`; scale
  `--font-size-xsmall…xlarge` (0.75 / 1 / 1.5 / 3.25 / 3.75rem — MM-native
  names, now set explicitly); component size `--size-clock-time: 4.5rem`
  (grandfathered, re-scaled in 3.2); weights `--font-weight-regular` /
  `--font-weight-semibold` (500/700 reserved); line heights tight / normal /
  loose; letter spacing tight / normal; case convention (uppercase reserved
  for attention segments).
- **Spacing:** 4px rhythm `--space-1…16`; semantic `--gap-body-*`,
  `--gap-modules`, `--gap-region-top`, `--gap-band-inner` (rem-based, scales
  with the base font in 3.2), `--gap-band-top` (18px — off the rhythm,
  normalize in 3.2).
- **Sizing:** base-font anchor + scale steps + component size; radii
  `--radius-sm/md` reserved for 3.2 surfaces.
- **Hierarchy:** tier→token mapping table (Tier 1/2/3 → size + color +
  weight) mirroring `information-hierarchy.md`; emphasis levels calm /
  standard / attention / alert.
- **Borders/separators:** `--border-width-rule`, `--border-color-rule`,
  `--border-rule` (the bottom-band divider); rules: group bands not boxes,
  horizontal-first, render only when the band has content (`:has()`).
- **Status presentation:** `--color-status-calm` (= dimmed),
  `--color-status-attention` (= bright), `--color-status-alert`
  (`#ffb454` — **reserved, not applied**; hue confirmed at 3.3 by human
  review). The flight 2.6/2.8 per-state mapping is the reference consumer.
- **Animation principles:** `--duration-fast/normal/slow`,
  `--ease-standard/emphasized` — **reserved for 3.5**; principles: motion
  serves state-change awareness, opacity/transform only, quick cross-fade
  for content change, slow emphasized for prominence change, respect
  `prefers-reduced-motion`, no animation on steady ticking, refresh must
  not jar.

### 1.6 observations → token mapping (recorded; NOT applied)

- **Q2 scale-back + clock off-center** → 3.2 value changes: `--font-size`
  (26px base scaled back slightly), `--size-clock-time` (4.5rem → smaller),
  and the clock moves off-center (layout work, 3.2). Revises the 1.5
  clock-as-centered-Tier-1-anchor decision.
- **Q3 calendar segmentation (Today / This week / This month)** → component
  work, later candidates; no token change.
- **Q3 commute traffic delta + causes** → data-source work, later
  candidates; no token change.
- **Q4 fade removal** → calendar's `fade: true` / `fadePoint: 0.25`
  (verified in `MagicMirror/defaultmodules/calendar/calendar.js`) is module
  config, not CSS; removal is 3.6.
- **Q5 interactions** → Phase 5 (detail views; the tokens doc reserves Tier 4
  hierarchy for them).

### Decisions

- **New `docs/ux/design-tokens.md`** is the token reference;
  `design-rules.md` keeps the durable *rules* and points at it (per its own
  "migrate/carry over" note). Value authority: `config/custom.css` wins on
  disagreement.
- **Token layer in `config/custom.css`** — MM-native names preserved
  (`--font-size`, `--font-size-*`, `--color-text*`, `--gap-*`) because MM
  `main.css` consumes them; semantic tokens added alongside.
- **Mechanical token substitution in module CSS (zero visual change):**
  `MMM-FlightStatus.css` → `--gap-band-inner`, `--font-size-small/xsmall`,
  `--font-weight-semibold`, `--line-height-normal`; `MMM-Commute.css` →
  `--line-height-loose`. The 2.6/2.8 test contract was updated in place:
  the "weight signal" assertion now checks
  `font-weight: var(--font-weight-semibold)` (value 600 per custom.css)
  instead of the literal `font-weight: 600` — intent preserved; **still 530
  assertions**.
- **No new dependencies** — the token layer is plain CSS custom properties.
- **`--color-status-alert: #ffb454`** introduced but intentionally unused;
  first applied in 3.3/3.6 with human visual review of the hue.
- **Folded in the pending `modules/MMM-FlightStatus/README.md` edit**
  (`flights` `origin`/`destination` are optional fallbacks) — verified
  accurate against `node_helper.js` (`tracked?.origin` fallback on the
  "Status unavailable" card).

### Unresolved / notes

- **Doc discrepancy:** `docs/features/phase-3-cohesive-dashboard.md` lists
  3.1 "Visual system" / 3.2 "Priority states" / 3.3 "Layout behavior" /
  3.4 "Display testing", while `execution-roadmap.md` (the operative
  numbered queue) lists 3.1 Design tokens … 3.6 Error/loading/empty states.
  Followed `execution-roadmap.md` per the work-log rule. Recommend a later
  docs pass to reconcile the feature doc with the roadmap.
- 2.7 cadence options remain unwired in `config/config.js` (defaults
  operative) — unchanged from 2.9.

### Validation performed

- `npm run check` (Node 26.1.0 / npm 11.13.0) ✓
- `npm test` → **6 suites / 530 assertions all pass** (2.6/2.8 CSS contract
  updated for the token layer) ✓
- `node --check` on the edited test files ✓
- `npm run config:check` (from `MagicMirror/` after sync) in **dev** /
  **mock** / **provider** ✓
- Full server run **mock** (`FLIGHT_STATUS_MOCK=1`): HTTP 200 (2956 bytes);
  helpers loaded; round-trip `FLIGHT_DATA` source `mock`, 8 flights, all
  states; served `/config/custom.css` contains the token layer
  (`--gap-band-inner` ×2); served module CSS contains
  `--font-weight-semibold` ✓
- Full server run **provider** (real `.env` key): HTTP 200; helpers loaded;
  round-trip source `aeroapi`: **AC123 scheduled / Air Canada / YYZ→YVR**
  (live provider data) and **WS654 → unknown** (per-ident degrade) ✓
- Server stopped after each run; port 8080 free; no stale `serveronly`
  processes ✓
- **Visual rendering NOT agent-verified** — no visual change was made
  (token substitution only); human review applies to any 3.2+ visual change
  (AGENTS.md principle 12).

### For the next agent session

1. The current work item is **3.2 — `Layout redesign` (Phase 3 — Cohesive
   Dashboard)**, status TODO. Read this record, `docs/ux/design-tokens.md`,
   `docs/ux/design-rules.md`, `docs/ux/information-hierarchy.md`, and
   `docs/roadmap/execution-roadmap.md` item 3.2 before starting.
2. **3.2 may now apply the 1.6 Q2 observation** (scale back the base type
   via `--font-size`, shrink `--size-clock-time`, move the clock off-center)
   — that is the flagged token work; the other 1.6 candidates (calendar
   segmentation, commute deltas, fade removal) stay backlog (3.6/later).
3. Keep every value change token-driven: edit tokens in `config/custom.css`,
   not per-component literals; keep `design-tokens.md` in sync (CSS wins on
   disagreement).
4. `npm test` must stay green (6 suites / 530 assertions); the 2.6/2.8
   suites now assert the token references in `MMM-FlightStatus.css`.
5. Visual changes require human review at `http://localhost:8080` —
   no screenshots (AGENTS.md principle 12).

## Layout redesign — 3.2 record (2026-08-18)

### Outcome

Reworked the screen from the 1.5 arrangement into an information-hierarchy
layout (roadmap 3.2), and applied the 1.6 Q2 household observation as
**token-driven value changes only** — no per-component literals were
introduced. The screen now reads as two Tier 1 anchors on the top row (time
top-left, current temperature top-right) with Tier 2 content under each
(calendar under time, forecast under temperature) and the Tier 2/3 bottom
band unchanged (commute + flight strips). The centered `top_bar` clock
anchor is gone. `docs/ux/design-tokens.md` and `docs/ux/design-rules.md`
were updated to match (CSS wins on disagreement).

### Decisions

- **New region arrangement** (the 3.2 design decision, recorded per the
  roadmap):

  | Region | Holds | Tier |
  |---|---|---|
  | `top_left` | clock (time + date) | Tier 1 anchor, left |
  | `top_left` | calendar (moved from `top_right`) | Tier 2 |
  | `top_right` | weather current + forecast (positions unchanged) | Tier 1 anchor (temp) + Tier 2 |
  | `bottom_bar` | commute + flight status (unchanged) | Tier 2 + Tier 3 |
  | `top_bar` | empty — no module | — |

  Rationale: top-left is the natural reading start for the time; the
  temperature balances the top row top-right (the two always-visible
  anchors); Tier 2 fills the columns below each anchor; conditional modules
  keep the existing stability rules (bottom-band divider only when the band
  has content, via `.region.bottom.bar:has(.module)`).

- **1.6 Q2 applied as token value changes** (`config/custom.css` +
  `config/config.js` positions):
  - `--font-size` **26px → 24px** — "scale back slightly" (~20% above the
    MM default, down from ~30%); every rem size scales.
  - `--size-clock-time` **4.5rem → 3.5rem** (117px → 84px @ new base) —
    the clock is no longer the dominant centered element; it now sits
    between the large (3.25rem) and xlarge (3.75rem) scale steps, keeping
    the time the largest single element while the temperature (large) reads
    as its equal Tier 1 partner.
  - Clock position `top_bar` → `top_left`; calendar `top_right` →
    `top_left` (`config/config.js`).
  - `--gap-band-top` **18px → `var(--space-5)` (20px)** — normalized onto
    the 4px rhythm (the 3.1-flagged normalization), applied because the
    redesign touches the bottom band.
  - Date: no explicit change — the clock module renders it at its own
    `.medium` step (36px @ 24px base, was 39px); the Q2 scale-back reaches
    it through the base font. `design-tokens.md` §4 now records this.
- **Not implemented** (per the 3.2 hard rules — backlog until 3.6/later):
  calendar segmentation, commute traffic deltas/causes, fade removal.

### Validation performed

- `npm run check` (Node 26.1.0 / npm 11.13.0) ✓
- `npm test` → **6 suites / 530 assertions all pass** (no test files
  changed; the 2.6/2.8 CSS-contract assertions still green) ✓
- `node --check config/config.js` ✓
- `npm run config:check` (from `MagicMirror/` after sync) in **dev** /
  **mock** / **provider** ✓
- Module→region map verified programmatically in all three environments:
  dev = clock `top_left`, weather ×2 `top_right`, updatenotification
  `bottom_left` (no calendar/commute/flights; bottom_bar empty → no
  divider); mock = + flights `bottom_bar`; prod = + calendar `top_left`,
  commute + flights `bottom_bar`. **No module in `top_bar`, no stray/empty
  regions** ✓
- Full server run **mock** (`FLIGHT_STATUS_MOCK=1`): HTTP 200 (2956 bytes);
  helpers loaded (weather, updatenotification, MMM-FlightStatus — calendar
  and commute correctly absent); round-trips via `test/roundtrip-probe.js`
  (FLIGHT_DATA source `mock`, 8 flights, all states) and
  `test/roundtrip-probe-2.7.js` (replay, stale:false); served
  `/config/custom.css` contains `--font-size: 24px`,
  `--size-clock-time: 3.5rem`, `--gap-band-top: var(--space-5)`; served
  module CSS contains `--font-weight-semibold` ✓
- Full server run **provider** (real `.env` key): HTTP 200; all helpers
  loaded (weather, calendar, MMM-Commute, MMM-FlightStatus,
  updatenotification); round-trip source `aeroapi`: **AC123 scheduled /
  Air Canada / YYZ→YVR** (live provider data) and **WS654 → unknown**
  (per-ident degrade — the expected WARN only) ✓
- Server stopped after each run; port 8080 free; no stale `serveronly`
  processes ✓
- **Visual rendering NOT agent-verified** — this item changes the rendered
  layout, so per AGENTS.md principle 12 the user must review the new screen
  at `http://localhost:8080` (expect: time top-left, temperature top-right,
  calendar under the time, forecast under the temperature, smaller type
  overall, bottom band divider only when commute/flights present).

### For the next agent session

1. The current work item is **3.3 — `Priority states` (Phase 3 — Cohesive
   Dashboard)**, status TODO. Read this record, the 3.1 record,
   `docs/ux/design-tokens.md`, `docs/ux/design-rules.md`,
   `docs/ux/information-hierarchy.md`, and `docs/roadmap/execution-roadmap.md`
   item 3.3 before starting.
2. 3.3 must stay token-driven: `--color-status-alert` (#ffb454) is reserved
   for exactly this item — confirm the hue with human visual review before
   committing to it as an applied value (design-tokens.md §6).
3. Do not build a household-intelligence system (Phase 6) — 3.3 is a common
   mechanism for prominence (`normal` / `important` / `urgent`), not a
   rules engine.
4. `npm test` must stay green (6 suites / 530 assertions); keep every value
   token-driven; no screenshots (AGENTS.md principle 12).

## Priority states — 3.3 record (2026-08-18)

### Outcome

Established the shared **prominence mechanism** (roadmap 3.3): a common
`normal` / `important` / `urgent` contract any module can opt into, defined
once, token-driven, in `config/custom.css` as the `mm-priority-normal` /
`mm-priority-important` / `mm-priority-urgent` classes. The reserved
`--color-status-alert` (`#ffb454`) is **first applied** as the `urgent`
treatment, on the reference consumer: MMM-FlightStatus `cancelled` state
words now carry `bright mm-priority-urgent` (amber + semibold + uppercase;
`.bright` retained for the module's uppercase rule — custom.css loads after
module styles, so the priority class wins on color). No rules engine, no
context computation (Phase 6), and none of the 1.6 backlog candidates were
touched.

### Decision — shape of the prominence mechanism

- **Class contract, not per-module CSS.** Any module opts in by adding the
  class to the element whose prominence should change (one level per
  element). Treatments:
  - `mm-priority-normal` → `--color-text` (standard) + regular weight —
    explicit baseline/reset for children of a raised container.
  - `mm-priority-important` → `--color-status-attention` (bright) +
    semibold — "worth a glance". First *real* consumer expected at 3.4
    (conditional prominence); the flight module's 2.6 attention states
    (boarding/enroute/delayed/imminent) already render this treatment via
    `.bright` + semibold + uppercase.
  - `mm-priority-urgent` → `--color-status-alert` + semibold — "needs
    action now". First consumer: cancelled flights (state-driven opt-in in
    the module, so **no `config/config.js` change was needed**).
- **Color + weight only.** Uppercase stays a module text convention
  (design-tokens.md §1); the contract does not force case.
- **Cascade guarantee:** a priority class wins on color when combined with
  MM's `.bright`/`.dimmed` because `config/custom.css` loads after all
  module styles (verified in MagicMirror `js/loader.js`).
- **Not built:** rules engine, Phase 6 context/priority computation, and
  the 1.6 candidates (calendar segmentation, commute deltas, fade removal —
  backlog 3.6/later).

### Files changed

- `config/custom.css` — new "Priority states (Phase 3.3)" section with the
  three `mm-priority-*` rules; `--color-status-alert` comment updated
  (applied in 3.3, hue pending human review). No new token *values* — the
  classes consume the existing status/type tokens.
- `modules/MMM-FlightStatus/MMM-FlightStatus.js` — `cancelled` state word
  now `push("Cancelled", "bright mm-priority-urgent")` (opt-in only; no new
  values); header + `stateParts` doc comments updated.
- `modules/MMM-FlightStatus/MMM-FlightStatus.css` — comment-only update
  (the `.bright` rule is unchanged; no new rules introduced).
- `test/flight-client-2.5.test.js`, `test/flight-client-2.6.test.js`,
  `test/flight-client-2.8.test.js` — in-place updates (same assertion
  counts): cancelled segment expected class `"bright"` → `"bright
  mm-priority-urgent"`; the three `hasBright` helpers became class-list
  aware (3.3: "bright" is no longer the segment's only class); emphasis
  policy labels updated ("cancelled is the urgent state").
- `docs/ux/design-tokens.md` — §4: emphasis-level list updated
  (attention = the *important* level; alert = first applied) + new
  "Prominence contract (Phase 3.3)" subsection with the level→class→
  treatment table; Tier-3 hierarchy row now includes the alert step; §6:
  `--color-status-alert` row + notes updated (applied in 3.3; hue pending
  human review; token-driven one-line change if rejected).
- `docs/ux/design-rules.md` — flight-status-emphasis paragraph updated
  (cancelled = urgent state); new durable section "Prominence / priority
  states (Phase 3.3)" (classes, treatments, cascade rule, reference
  consumer, no-rules-engine note); component checklist gains a prominence
  line.
- `docs/roadmap/work-log.md` — this record; Current Work Item → 3.4.

### Validation performed

- `npm run check` (Node 26.1.0 / npm 11.13.0) ✓
- `npm test` → **6 suites / 530 assertions all pass** (2.5/2.6/2.8 updated
  in place for the 3.3 class contract; 2.9 unchanged and green — its
  `findByClass` was already class-list aware) ✓
- `node --check` on `MMM-FlightStatus.js` + the three edited test files ✓
- `npm run config:check` (from `MagicMirror/` after sync) in **dev** /
  **mock** / **provider** ✓
- Module→region map verified programmatically in all three environments
  (dev = clock `top_left`, weather ×2 `top_right`, updatenotification
  `bottom_left`; mock = + flights `bottom_bar`; prod = + calendar
  `top_left`, commute + flights `bottom_bar`). No module in `top_bar`, no
  stray/empty regions ✓
- Full server run **mock** (`FLIGHT_STATUS_MOCK=1`, calendar/commute
  unset): HTTP 200 (2956 bytes); helpers loaded (weather, updatenotification,
  MMM-FlightStatus — calendar and commute correctly absent); round-trips via
  `test/roundtrip-probe.js` (source `mock`, 8 flights, all states incl.
  cancelled) and `test/roundtrip-probe-2.7.js` (replay + refetch,
  `stale: false` both); served `/config/custom.css` contains the
  `mm-priority-*` rules and `--color-status-alert: #ffb454`; served module
  CSS still carries the `.bright` rule + `--font-weight-semibold` ✓
- Full server run **provider** (real `.env` key): HTTP 200; all helpers
  loaded (weather, calendar, MMM-Commute, MMM-FlightStatus,
  updatenotification); round-trip source `aeroapi`: **AC123 scheduled /
  Air Canada / YYZ→YVR** (live provider data) and **WS654 → unknown**
  (per-ident degrade — the expected WARN only) ✓
- A pre-session `node ./serveronly` process (PID 68536, started 13:15,
  serving the pre-3.3 config) was stopped before validation per the
  session's cleanup rule; server stopped after each validation run; port
  8080 free; no stale `serveronly` processes ✓
- **Visual rendering NOT agent-verified** — this item changes the rendered
  state-word color for cancelled flights, so per AGENTS.md principle 12 the
  user must review at `http://localhost:8080`. Mock mode shows it
  immediately: **AC888 renders "CANCELLED" in `--color-status-alert`
  (#ffb454 warm amber)** — confirm the hue is acceptable before treating it
  as final (design-tokens.md §6). If rejected, change the value only in
  `config/custom.css` + the §6 table.

## Conditional prominence — 3.4 record (2026-08-18)

### Outcome

Roadmap 3.4 applied the 3.3 prominence mechanism **conditionally**: the
flight module's attention states — `boarding`, `enroute`, `delayed`, and a
`scheduled` flight departing within `imminentWindow` — now carry the shared
`mm-priority-important` class on their bright state segments, **state-driven**
(the same `scheduled` state stays calm beyond `imminentWindow` and rises to
important as departure nears — the roadmap example: a flight approaching
boarding). This makes MMM-FlightStatus the first **real** consumer of the
*important* level (3.3's contract explicitly reserved it for this). No rules
engine, no Phase 6 context computation, and none of the 1.6 backlog
candidates were touched.

### Decision — which states gain conditional prominence, and at which level

- **Level:** `mm-priority-important` ("worth a glance") — attention states
  are actionable soon but not yet action-now; only `cancelled` stays
  *urgent* (3.3, unchanged). No state was promoted to urgent in 3.4.
- **State mapping (state-driven opt-in in `stateParts()`, like 3.3's
  cancelled → urgent — no `config/config.js` change):**
  - `scheduled` inside `imminentWindow` → the **countdown lead**
    (`Departs in 45m`) carries `mm-priority-important`. This is the
    genuinely *conditional* rise: far-future `scheduled` stays calm.
  - `boarding` → state word carries `mm-priority-important`.
  - `enroute` → `In flight` **and** the ETA carry `mm-priority-important`
    (the ETA is part of the attention emphasis per 2.6).
  - `delayed` → magnitude carries `mm-priority-important`.
  - `cancelled` → `mm-priority-urgent` (unchanged from 3.3).
  - Calm states (`departed`, `landed`, far-future `scheduled`, `unknown`)
    carry no priority class.
- **Supporting detail** (gate, new departure, wall-clock time, remaining
  time, late/early) stays dimmed — no class; "one emphasis level per line"
  rule intact.
- **Visual effect: none by design.** The treated segments already rendered
  `--color-status-attention` + semibold via MM's `.bright` + the module's
  `.bright` rule. 3.4 routes that treatment **through the shared contract**
  (its first real consumer), so future modules (calendar, commute) have a
  demonstrated pattern; `.bright` is retained solely for the uppercase text
  convention. The 2.6/2.8 look is unchanged and remains human-reviewed.

### Files changed

- `modules/MMM-FlightStatus/MMM-FlightStatus.js` — `stateParts()`:
  boarding / enroute ("In flight" + ETA) / delayed / imminent-scheduled
  countdown segments now `"bright mm-priority-important"` (opt-in only; no
  new values); header + `stateParts` doc comments updated for 3.4.
- `test/flight-client-2.6.test.js`, `test/flight-client-2.8.test.js` —
  in-place updates (same assertion counts, 530 total): attention-segment
  expected classes `"bright"` → `"bright mm-priority-important"`; labels +
  header comments note the 3.4 consumer. `flight-client-2.5.test.js` and
  `flight-integration-2.9.test.js` needed no changes (class-list-aware
  helpers only).
- `modules/MMM-FlightStatus/MMM-FlightStatus.css` — comment-only update
  (the `.bright` rule is unchanged; 3.4 note added).
- `config/custom.css` — comment-only update in the "Priority states (Phase
  3.3)" section (important level: first real consumer 3.4). No token value
  changes.
- `docs/ux/design-tokens.md` — §4: emphasis-level bullet + prominence
  contract notes updated (3.3 reference consumer → 3.3/3.4 reference
  consumers; 3.4 = important's first real consumer, state-driven).
- `docs/ux/design-rules.md` — "Flight status emphasis" paragraph + section
  retitled "Prominence / priority states (Phase 3.3 → 3.4)"; reference
  consumer + no-rules-engine bullets updated (3.4 applies the levels
  conditionally from module state; cross-module priority stays Phase 6).
- `docs/roadmap/work-log.md` — this record; Current Work Item → 3.5.

### Validation performed

- `npm run check` (Node 26.1.0 / npm 11.13.0) ✓
- `npm test` → **6 suites / 530 assertions all pass** (2.6/2.8 updated in
  place for the 3.4 class contract; 2.5/2.9 unchanged and green) ✓
- `node --check` on `MMM-FlightStatus.js` + the two edited test files ✓
- `npm run config:check` (from `MagicMirror/` after sync) in **dev** /
  **mock** (`FLIGHT_STATUS_MOCK=1`) / **provider** (`AEROAPI_KEY=dummy`) ✓
- Module→region map verified programmatically in all three environments
  (dev = clock `top_left`, weather ×2 `top_right`, updatenotification
  `bottom_left`; mock = + flights `bottom_bar`; prod = + calendar
  `top_left`, commute + flights `bottom_bar`). No module in `top_bar`, no
  stray/empty regions ✓
- Full server run **mock** (`FLIGHT_STATUS_MOCK=1`, calendar/commute
  unset): HTTP 200 (2956 bytes); round-trips via `test/roundtrip-probe.js`
  (source `mock`, 8 flights, all states incl. cancelled) and
  `test/roundtrip-probe-2.7.js` (replay + refetch, `stale: false` both);
  served `/config/custom.css` carries the three `mm-priority-*` rules +
  `--color-status-alert: #ffb454`; served module CSS still carries the
  `.bright` rule ✓
- Full server run **provider** (real `.env` key): HTTP 200; all helpers
  loaded (weather, calendar, MMM-Commute, MMM-FlightStatus,
  updatenotification); round-trip source `aeroapi`: **AC123 scheduled /
  Air Canada / YYZ→YVR** (live provider data) and **WS654 → unknown**
  (per-ident degrade — the expected WARN only) ✓
- Server stopped after each validation run; port 8080 free; no stale
  `serveronly` processes ✓
- **Visual rendering NOT agent-verified** — 3.4 is a mechanism change with
  **zero intended visual change** (same color/weight as before via the
  shared class); the 2.6/2.8 look was already human-reviewed. Still pending
  human review: the 3.3 `--color-status-alert` hue on the cancelled AC888
  card in mock mode (see the 3.3 record).

### For the next agent session

1. The current work item is **3.5 — `Transitions and state changes` (Phase 3 —
   Cohesive Dashboard)**, status TODO. Read this record, the 3.1–3.4
   records, `docs/ux/design-tokens.md` (§7 animation principles + the
   reserved `--duration-*` / `--ease-*` tokens), `docs/ux/design-rules.md`,
   and `docs/roadmap/execution-roadmap.md` item 3.5 before starting.
2. 3.5 is the first application of the reserved animation tokens — subtle
   motion when information changes in ways that benefit awareness (content
   change = fast cross-fade; prominence change = slow emphasized; respect
   `prefers-reduced-motion`; no idle/looping animation).
3. `--color-status-alert` hue is still pending human review — do not treat
   #ffb454 as final until the user has seen the cancelled card in mock mode.
4. `npm test` must stay green (6 suites / 530 assertions); keep every value
   token-driven; no screenshots (AGENTS.md principle 12); one numbered item
   per session — do not begin 3.6.

## Transitions and state changes — 3.5 record (2026-08-18)

### Outcome

Roadmap 3.5 applied the reserved animation tokens (3.1) for the first time:
subtle, state-change-aware motion on the flight module's updateDom — a fast
standard cross-fade for content changes, a slow emphasized one for
prominence changes, **no** animation on steady ticking, and
`prefers-reduced-motion` always respected. No rules engine, no Phase 6, and
none of the 1.6 backlog candidates were touched. The animation tokens are
consumed **at runtime from the token layer** (`--duration-normal` /
`--duration-slow` read via `getComputedStyle`), so there are no per-module
animation constants and the previous jarring default
(`animationSpeed: 1000` → whole-module 1s hide/show fade) is gone.

### Decision — which state changes get motion, and how (the 3.5 contract)

- **Content change** (new FLIGHT_DATA — including the error-with-no-data
  state) → **fast standard cross-fade** at `--duration-normal` (250 ms;
  MagicMirror's opacity-only updateDom fade, 125 ms per half). This is the
  "quick cross-fade" of design-tokens.md §7 principle 3.
- **Prominence change** (a card rising/falling between the shared
  `mm-priority-*` levels — e.g. a scheduled flight entering the imminent
  departure window, or a cancellation) → **slow emphasized cross-fade** at
  `--duration-slow` (400 ms; principle 4). Detected per flight by comparing
  the previous render's `stateParts()` priority classes with the new
  payload (`_prominenceChanged()`); the first payload is never a prominence
  change (nothing to compare against → standard fast fade).
- **Steady ticking** (clock minute; the module's per-minute countdown /
  remaining-time refresh) → in-place update via `updateDom(0)`, **no
  animation** (principle 6; unchanged from 2.8's `refreshDynamicSegments`).
- **`prefers-reduced-motion` always wins**: `contentChangeSpeed()` returns 0
  (no fade) whenever the media query matches — even if a module config sets
  `animationSpeed` — backed by a `@media (prefers-reduced-motion: reduce)`
  guard in `config/custom.css` that disables module-added transitions/
  animations (principle 5).
- **Ease:** the updateDom fade's timing function is bound to the reserved
  `--ease-standard` token via
  `.module.MMM-FlightStatus { transition-timing-function: var(--ease-standard) !important; }`
  (MagicMirror sets an inline `transition: opacity …` whose timing would
  otherwise default to the browser's `ease`). `--ease-emphasized` and
  `--duration-fast` remain **reserved**: MM's rebuild-based fade cannot
  apply a per-update easing, so the emphasized ease is reserved for future
  in-place class-driven transitions (recorded in design-tokens.md §7 and
  design-rules.md).
- **Not built:** rules engine / Phase 6 context computation, and the 1.6
  backlog candidates (calendar segmentation, commute deltas, fade removal —
  3.6/later).

### Files changed

- `modules/MMF-FlightStatus/MMM-FlightStatus.js` —
  - `defaults.animationSpeed: 1000` → **`null`** (token-driven; a numeric
    value is now a deliberate static opt-in, 0 = never animate);
  - new 3.5 helpers: `contentChangeSpeed(prominenceChanged)` (reduced-motion
    → 0; explicit numeric config → that value; else
    `--duration-slow`/`--duration-normal` from the token layer),
    `_prefersReducedMotion()`, `_tokenDuration()`, `prominenceLevel()`
    (derived from the actual rendered `stateParts()` classes so it cannot
    drift from display), `_captureProminence()`, `_prominenceChanged()`;
  - `socketNotificationReceived` now computes the prominence change against
    the previous render before overwriting `flightData` and calls
    `updateDom(this.contentChangeSpeed(prominenceChanged))` for both
    FLIGHT_DATA and the error-with-no-data path; `_preProminence` instance
    state added; header doc comment updated.
  - No change to `getDom()` output, `stateParts()`, or the per-minute tick
    (`updateDom(0)`) — steady ticking is untouched.
- `config/custom.css` — Animation token block comment updated ("Phase 3.5 —
  first applied"); new "Motion (Phase 3.5)" section: the
  `--ease-standard` timing-function override for `.module.MMM-FlightStatus`
  and the `@media (prefers-reduced-motion: reduce)` guard (`.module, .module
  * { animation/transition: none !important }`). No new token values.
- `docs/ux/design-tokens.md` — §7 rewritten: tokens marked first-applied,
  per-token "Applied in 3.5" column, and each of the 7 principles annotated
  with how 3.5 applies it.
- `docs/ux/design-rules.md` — new durable section "Motion / transitions
  (Phase 3.5)": token-driven-only, the three treatments, reduced-motion
  rule, opacity+transform-only, no idle animation, `animationSpeed` as
  static opt-in, `--ease-emphasized`/`--duration-fast` reservation note.
- `docs/roadmap/work-log.md` — this record; Current Work Item → 3.6.

### Validation performed

- `npm run check` (Node 26.1.0 / npm 11.13.0) ✓
- `npm test` → **6 suites / 530 assertions all pass** (no test files
  changed — the 2.5–2.9 suites are unaffected: getDom/stateParts output and
  the module CSS contract are unchanged) ✓
- A 28-assertion **ad-hoc probe** (not committed) exercised the new 3.5
  logic directly: token fallback (no DOM → 0), explicit numeric opt-in,
  reduced-motion wins over explicit config, `--duration-normal` (250 ms)
  vs `--duration-slow` (400 ms) selection, `_tokenDuration` parsing,
  `prominenceLevel` per state (cancelled→urgent, boarding/enroute/delayed→
  important, far-future scheduled/departed/landed/unknown→none),
  `_prominenceChanged` (first payload false; identical payload false;
  scheduled→imminent true; cancelled→scheduled true; new id true), and the
  `socketNotificationReceived` wiring ✓
- `node --check` on `MMM-FlightStatus.js` ✓
- `npm run config:check` (from `MagicMirror/` after sync) in **dev** /
  **mock** (`FLIGHT_STATUS_MOCK=1`) / **provider** (`AEROAPI_KEY=dummy`) ✓
- Module→region map unchanged from 3.4 (config.js not touched): dev =
  clock `top_left`, weather ×2 `top_right`, updatenotification
  `bottom_left`; mock = + flights `bottom_bar`; prod = + calendar
  `top_left`, commute + flights `bottom_bar`. No module in `top_bar` ✓
  (config:check verified in all three; served config verified on the
  provider run)
- Full server run **mock** (`FLIGHT_STATUS_MOCK=1`, calendar/commute
  unset): HTTP 200 (2956 bytes); helpers loaded; round-trips via
  `test/roundtrip-probe.js` (source `mock`, 8 flights, all states incl.
  cancelled) and `test/roundtrip-probe-2.7.js` (replay + refetch,
  `stale: false` both); served `/config/custom.css` carries the Motion
  (3.5) markers (ease override + reduced-motion media query + duration
  tokens); served module CSS unchanged (2 font-size declarations); served
  module JS carries `contentChangeSpeed` / `_prominenceChanged` /
  `_prefersReducedMotion` / `_tokenDuration` ✓
- Full server run **provider** (real `.env` key): HTTP 200; all helpers
  loaded; round-trip source **aeroapi**: **AC123 scheduled / Air Canada /
  YYZ→YVR** (live provider data) and **WS654 → unknown** (per-ident
  degrade — the expected WARN only); 2.7 probe source `aeroapi`,
  `stale: false`, count 2 ✓
- Server stopped after each validation run; port 8080 free; no stale
  `serveronly` processes ✓
- **Visual rendering NOT agent-verified** — this item introduces motion, so
  per AGENTS.md principle 12 the user must review the rendered dashboard at
  `http://localhost:8080` (mock mode: watch a data refresh — the strip
  cross-fades at ~250 ms; a prominence rise — e.g. mock AC123 crossing into
  its departure window — fades at ~400 ms; reduced-motion users see no
  fade). Still pending human review: the 3.3 `--color-status-alert` hue on
  the cancelled AC888 card in mock mode (see the 3.3 record).

### For the next agent session

1. The current work item is **3.6 — `Error/loading/empty states` (Phase 3 —
   Cohesive Dashboard)**, status TODO. Read this record, the 3.1–3.5
   records, `docs/ux/design-tokens.md` (§6 status presentation — the 3.6
   alert overlay is a noted later use of `--color-status-alert`), and
   `docs/roadmap/execution-roadmap.md` item 3.6 before starting.
2. 3.6 backlog candidates already flagged: the calendar's `fade: true` /
   `fadePoint: 0.25` removal (1.6 Q4 — user-flagged "down the road", likely
   part of the empty/partial-state audit), and the flight module's
   `Loading…` / `Flight status unavailable` fallbacks (2.5/2.9 already
   cover the render paths — 3.6 makes the *states* intentional across
   modules).
3. `--color-status-alert` hue is still pending human review — do not treat
   #ffb454 as final until the user has seen the cancelled card in mock mode.
4. `npm test` must stay green (6 suites / 530 assertions); keep every value
   token-driven; no screenshots (AGENTS.md principle 12); one numbered item
   per session.

## Error/loading/empty states — 3.6 record (2026-08-18)

### Outcome

Roadmap 3.6 made every module's data states — loading, unavailable, empty,
stale, partially populated — **intentional** and token-consistent, and
applied the 1.6 Q4 observation the docs assign to 3.6 (the calendar list
fade removal). The audit below records which states each module has and
whether each was already intentional. Two gaps were fixed: the flight and
commute modules conflated *empty* with *loading* (an empty payload rendered
an eternal "Loading…"), and the calendar faded out the tail of its list
(Q4). All fallbacks render through MM's `.dimmed` (→ `--color-status-calm`,
design-tokens.md §6) — no new colors/sizes/gaps/tokens were introduced.

### State audit (which states each module has, and whether intentional)

| Module | State | Trigger | Rendering | Intentional? |
|---|---|---|---|---|
| MMM-FlightStatus | loading | no FLIGHT_DATA yet (`flightData === null`) | dimmed `Loading…` | ✓ calm; **was conflated with empty — split in 3.6** |
| MMM-FlightStatus | empty | FLIGHT_DATA with `flights: []` | **NEW:** dimmed `No flights to track` | ✓ 3.6 (was eternal `Loading…`) |
| MMM-FlightStatus | unavailable | FLIGHT_ERROR + no data | dimmed `Flight status unavailable` | ✓ (2.2/2.9) |
| MMM-FlightStatus | error w/ last-good | FLIGHT_ERROR + data on screen | keeps last-good cards, never blanks | ✓ (2.7) |
| MMM-FlightStatus | stale | payload `stale: true` (helper-owned age) | dimmed `Stale` tag | ✓ (2.8) |
| MMM-FlightStatus | partial per-flight | provider has no record for an ident | `unknown` flight → "Status unavailable" state line, identity intact | ✓ (2.3/2.4/2.5) |
| MMM-FlightStatus | partial per-field | missing fields | per-segment degrade ("?", no airline prefix, `Scheduled` fallback) | ✓ (2.5) |
| MMM-Commute | loading | no COMMUTE_DATA yet | dimmed `Loading…` | ✓ calm; **was conflated with empty — split in 3.6** |
| MMM-Commute | empty | COMMUTE_DATA with `commutes: []` | **NEW:** dimmed `No commutes configured` | ✓ 3.6 (was eternal `Loading…`) |
| MMM-Commute | unavailable | COMMUTE_ERROR + no data | dimmed `Commute unavailable` | ✓ (1.4) |
| MMM-Commute | per-route error | route-level failure (quota/route/provider) | dimmed `Name · unavailable` row | ✓ (1.4) |
| MMM-Commute | missing duration | no durationSeconds, no error | `Name · — to Work` (em dash) | ~ degenerate/unreachable in practice; recorded, not changed |
| calendar (framework) | loading / empty / error | framework-owned | dimmed `Loading …` / `No upcoming events.` / error text | ✓ framework-owned, already calm/dimmed |
| calendar (framework) | **list fade** | `fade: true` / `fadePoint: 0.25` defaults | tail of the list fades out | ✗ **1.6 Q4 — removed in 3.6** (`fade: false` in `config/config.js`) |
| weather (framework) | loading / error / retry | framework-owned | dimmed `Loading …` template; WEATHER_ERROR logged; HTTPFetcher exponential backoff keeps retrying | ✓ framework-owned (1.2 record) |

### Decision — the 3.6 state contract (durable, in design-rules.md → "Data states")

- **Loading** is strictly the no-payload-yet state (`null`), rendered dimmed
  `Loading…`. **Empty** is a payload that confirms nothing to show — a
  distinct calm dimmed sentence-case message ("No flights to track" / "No
  commutes configured"), never an eternal `Loading…` (which would lie about
  the state).
- **Unavailable** (error with no data) stays the dimmed generic
  `<thing> unavailable`; raw provider error strings stay in the server log,
  never on the kitchen screen. **Error with last-good data** keeps the data
  on screen; never blanks.
- **Stale** stays the dimmed `Stale` tag (calm honesty signal). **Partial**
  stays per-segment/per-flight degrade that never breaks layout.
- All module-level fallbacks are **calm** states (`.dimmed` →
  `--color-status-calm`) — no per-module status colors, no new tokens.
- Framework modules (weather, calendar) own their loading/empty/error UI;
  their fallbacks are already dimmed/calm and are acceptable as-is — no
  framework internals were touched.
- **Fade (1.6 Q4, confirmed in scope for 3.6 by `design-tokens.md`'s
  observation map):** the calendar's fade is disabled via `fade: false` in
  `config/config.js` (a module config change, not a token change — the Q4
  line in design-tokens.md updated accordingly). Commute has no fade
  implementation (flex strip shows all rows) — nothing to remove there.

### Files changed

- `modules/MMM-FlightStatus/MMM-FlightStatus.js` — getDom() loading/empty
  split: `Loading…` only when `flightData` is null; a `length === 0` payload
  renders the dimmed empty state "No flights to track". Header comment gains
  the 3.6 data-states paragraph. No render change for the tested paths
  (loading/error/last-good/partial/stale all unchanged).
- `modules/MMM-Commute/MMM-Commute.js` — same loading/empty split
  (`No commutes configured`); header comment updated. No committed tests
  cover this module (1.4 validated via ad-hoc scripts).
- `config/config.js` — calendar module config gains `fade: false` (1.6 Q4)
  with a comment. Module→region map unchanged (verified below).
- `test/flight-integration-2.9.test.js` — the empty-payload assertion
  updated **in place** (same suite, same assertion count): `Loading…` →
  `No flights to track`.
- `docs/ux/design-tokens.md` — §6 notes gain the 3.6 data-state contract
  (loading/empty/unavailable are calm states); the Q4 observation map line
  updated to "APPLIED in 3.6".
- `docs/ux/design-rules.md` — new durable section "Data states (Phase 3.6)"
  (the contract table above; fade rule).
- `docs/roadmap/work-log.md` — this record; Current Work Item → Phase 3
  exit review.

### Validation performed

- `npm run check` (Node 26.1.0 / npm 11.13.0) ✓
- `npm test` → **6 suites / 530 assertions all pass** (same counts; only
  the one in-place 2.9 assertion text changed) ✓
- `node --check` on `MMM-FlightStatus.js`, `MMM-Commute.js`,
  `config/config.js`, `test/flight-integration-2.9.test.js` ✓
- `npm run config:check` (from `MagicMirror/` after sync) in **dev** /
  **mock** (`FLIGHT_STATUS_MOCK=1`) / **provider** (`AEROAPI_KEY=dummy`) ✓
- Module→region map unchanged from 3.5 (config.js not otherwise touched):
  dev = alert overlay, clock `top_left`, weather ×2 `top_right`,
  updatenotification `bottom_left`; mock = + flights `bottom_bar`; prod =
  + calendar `top_left`, commute + flights `bottom_bar`. Verified via
  direct config load in all three env conditions AND the served `/config`
  on the provider run; the calendar carries `fade: false` in both ✓
- **Stale pre-existing server stopped first:** a `node ./serveronly`
  (PID 97528, started 14:43, pre-3.6 build) was occupying port 8080 — it
  served its cached lastData to the first probe (aeroapi replay). Stopped
  it, then ran clean servers.
- Full server run **mock** (`FLIGHT_STATUS_MOCK=1`, calendar/commute
  unset): HTTP 200 (2956 bytes); helpers loaded (weather,
  updatenotification, MMM-FlightStatus); round-trips via
  `test/roundtrip-probe.js` (source `mock`, 8 flights, all states incl.
  cancelled AC888) and `test/roundtrip-probe-2.7.js` (replay + refetch,
  `stale: false` both); served module JS carries the new empty-state
  strings (`No flights to track` ×2, `No commutes configured` ×1); served
  `/config/custom.css` carries the Motion (3.5) markers ✓
- Full server run **provider** (real `.env` key): HTTP 200; all helpers
  loaded (weather, updatenotification, calendar, MMM-Commute,
  MMM-FlightStatus); round-trip source **aeroapi**: **AC123 scheduled /
  Air Canada / YYZ→YVR** (live provider data) and **WS654 → unknown**
  (per-ident degrade — the expected WARN only); 2.7 probe source `aeroapi`,
  `stale: false`, count 2; served `/config` (redirect-followed) shows the
  prod module map + `calendar fade: false` ✓
- Server stopped after each validation run; **port 8080 free; no stale
  `serveronly` processes** ✓
- **Visual rendering NOT agent-verified** — per AGENTS.md principle 12 the
  user must review at `http://localhost:8080`: the calendar now shows all
  entries at full opacity (no fade), and the empty states only appear in a
  degenerate no-tracked-flights/no-commutes config (not visible in the
  normal mock/prod runs). Still pending human review from 3.3/3.5: the
  `--color-status-alert` hue on the cancelled AC888 card and the motion
  treatment (see the 3.5 record).

### For the next agent session

*This guidance (pointing to the Phase 3 exit review) is superseded — the
exit review has been completed; see the Phase 3 exit review record below.*

---

# Phase 3 exit review record (2026-08-18)

**Work item:** `Phase 3 exit review` (Phase 3 — Cohesive Dashboard) — status
**DONE**.

## Review conducted

This was a **verification/decision session** (no implementation beyond the
one user-directed config change below). The rendered dashboard was walked
against the Phase 3 goal and exit condition — *"visual consistency,
information hierarchy, and state changes are deliberate across modules; the
dashboard feels like a single product rather than unrelated modules"* — by
**human review** (AGENTS.md principle 12; the agent cannot view/process
images) at `http://localhost:8080` with the server run in **mock mode**
(`FLIGHT_STATUS_MOCK=1`, `.env` minus `AEROAPI_KEY`, so yes: mock flights +
live calendar/commute). The agent additionally verified everything checkable
without rendering (config map, served resources, mock payload, module JS/CSS,
tokens — see validation below).

### Review walk (mock mode, mapped to the Phase 3 goal)

- **Visual consistency / tokens (3.1):** shared type scale, spacing rhythm,
  palette, status colors, border rule, animation tokens all served in
  `config/custom.css`; no per-module literals.
- **Information hierarchy / layout (3.2):** Tier 1 anchors — time top-left
  (scaled back to 3.5rem) and current temperature top-right — balance the top
  row; Tier 2 columns fill below each anchor (calendar under time, forecast
  under temperature); bottom band holds commute + flight strips with the
  subtle content-only top divider. No module in `top_bar`.
- **Priority / prominence (3.3 + 3.4):** shared `mm-priority-normal /
  important / urgent` contract; flight attention states (boarding, enroute,
  delayed, imminent-scheduled countdown) carry `important`; **cancelled AC888
  renders the `urgent` word in `--color-status-alert` (#ffb454 warm amber)**.
- **Motion (3.5):** content change cross-fades at `--duration-normal`
  (250 ms); prominence rise/fall at `--duration-slow` (400 ms); steady
  ticking is animation-free; `prefers-reduced-motion` suppresses all fades.
- **Data states (3.6):** loading (null → dimmed `Loading…`) is split from
  empty (dimmed `No flights to track` / `No commutes configured`) in
  MMM-FlightStatus and MMM-Commute; the calendar list fade is gone
  (`fade: false`); unavailable/stale/partial fallbacks are calm and
  token-consistent.

## Human verdicts (collected 2026-08-18)

- **(a) `--color-status-alert` hue (#ffb454 warm amber)** on the cancelled
  AC888 card — **ACCEPTED as final** ("The alert hue is good").
- **(b) 3.5 motion treatment** — 250 ms content cross-fade, 400 ms prominence
  cross-fade, none for reduced-motion: **ACCEPTED** (user initially saw no
  motion because mock mode has no refresh timer by design — 2.7 — and the
  quiescent provider cadence is 120 min; after a page reload the 250 ms
  content cross-fade was confirmed: "the transition looks good").

Both `docs/ux/design-tokens.md` (§4/§6/§7) and `docs/ux/design-rules.md`
(flight-status-emphasis + prominence contract) were updated to record the
hue and motion verdicts as accepted/final.

## Decision — Phase 3 exits cleanly

The exit condition is met: the dashboard reads as one product. **One real
gap** was raised and resolved:

- **Bottom-band flight overlay.** More than one row of flight cards pushes
  the bottom band upward so it can overlay the weather/calendar regions
  (observed in mock mode with the 8-flight coverage set). **User-directed
  mitigation (the only config change this session):** track a **single
  flight** — `config/config.js` `flights[]` reduced from `AC123` + `WS654`
  to `AC123` only (WS654 always degraded to `unknown`/"Status unavailable"
  noise). Swapping the tracked ident is a one-line config change. The layout
  itself is **not** fixed — the user plans to dive deeper into the flight
  (and calendar) components once the committed roadmap steps are done
  (recorded under roadmap "Later candidates" → **Phase 3 exit review
  residual**; new numbered item only when the user approves).

## Validation performed

- `npm run check` (Node 26.1.0 / npm 11.13.0) ✓
- `npm test` → **6 suites / 530 assertions all pass** ✓ (unchanged by this
  session — no test files touched)
- `node --check config/config.js` after the single-flight edit ✓
- `npm run config:check` (from `MagicMirror/` after sync) in **dev** /
  **mock** (`FLIGHT_STATUS_MOCK=1`) / **provider** (`AEROAPI_KEY=dummy`) ✓
- Full server run **mock** (`.env` minus `AEROAPI_KEY`, `FLIGHT_STATUS_MOCK=1`):
  HTTP 200 (2956 bytes); all helpers loaded (weather, updatenotification,
  calendar, MMM-Commute, MMM-FlightStatus); rendered module→region map =
  top_left [clock, calendar], top_right [weather ×2], bottom_left
  [updatenotification], bottom_bar [MMM-Commute, MMM-FlightStatus] — no
  module in `top_bar`; round-trip via `test/roundtrip-probe.js` → `FLIGHT_DATA`
  source `mock`, 8 flights, all states incl. cancelled AC888; `calendar fade:
  false` and `flight mock: true` in the served config; served module JS
  carries the 3.6 empty-state strings; served `config/custom.css` carries
  the priority classes, `--color-status-alert: #ffb454`, and the 3.5 Motion
  markers ✓

## Crumbs / follow-ups

- **Phase 4 was NOT started** — it is conditional (needs demonstrated
  duplicated logic or cross-client requirements; none exist).
- **0.4–0.7 remain DEFERRED** pending Ubuntu/Pi access.
- No `flights` config test is asserted (2.9's integration suite uses its own
  fixtures), so the reduced `flights[]` needs no test change; `npm test`
  stays at 6 suites / 530 assertions.
- The deferred deeper flight-component/calendar review is in the roadmap
  backlog (see "Phase 3 exit review residual").

## For the next agent session

1. **Do not start Phase 4.** It is conditional: it requires real duplicated
   logic or cross-client requirements that are not demonstrated. Do not begin
   it merely because it is next on the roadmap.
2. **Do not start 0.4–0.7** (DEFERRED until Ubuntu/Pi infrastructure is
   available).
3. The project is at a **decision point with no eligible TODO**. The user
   should choose the next direction. Likely candidates to raise with the user:
   (a) resume the deferred Ubuntu server / Raspberry Pi display-client
   infrastructure (0.4–0.7); (b) justify and begin Phase 4 (shared
   home-information service); (c) plan Phase 5 interaction (needs the
   physical display/touch hardware).
4. `npm test` must stay green (6 suites / 530 assertions); keep every value
   token-driven; no screenshots (AGENTS.md principle 12).
5. The dashboard now tracks **one** flight (AC123) in provider mode — the
   bottom-band overlay from multi-row flight cards is mitigated per the user's
   direction, with the deeper flight/component dive deferred.
