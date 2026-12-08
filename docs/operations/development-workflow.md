# Development and Operations Workflow

## Toolchain (Phase 0.2)

### Node.js

- Required range (from MagicMirror 2.37.0 `engines`): `>=22.21.1 <23 || >=24`.
- Pinned version for this repository: **26.1.0** (see `.nvmrc`).
- Manage Node with [nvm](https://github.com/nvm-sh/nvm). Run `nvm use` in the repository root to activate the pinned version.
- A compatible alternative is any Node 24 LTS (`>=24`). The default macOS `node` on PATH (v20.16.0 at baseline) is **not** compatible.

### Package manager

- **npm** (bundled with Node) is the package manager. No yarn, no pnpm.
- Node 26.1.0 bundles npm 11.13.0; the project requires `npm >=10`.
- Install dependencies per project with `npm install` once MagicMirror and custom modules are present (Phase 0.3+).

### Version manifest

- `.nvmrc` — pinned Node version (`26.1.0`).
- `package.json` → `engines` — authoritative Node/npm compatibility range; `npm install` warns on mismatch.

### Basic checks

Run the toolchain self-check:

```bash
npm run check
```

or directly:

```bash
node scripts/check-toolchain.js
```

The check verifies Node and npm against the required range and exits non-zero on failure. Run it with the pinned Node active (`nvm use` first).

### Secrets and environment variables

- Secrets are **server-side only** and must never be committed or shipped to display clients.
- Local overrides go in `.env` (git-ignored); the committed `.env.example` documents each required variable by name.
  - `ICS_URL` — Google Calendar private ICS feed (calendar module).
  - `GOOGLE_MAPS_API_KEY` — Google Maps Distance Matrix API key (MMM-Commute module).
- Document required secrets by name, never by value (see `docs/architecture/data-and-integration.md`).
- Never hard-code credentials in browser-side module code. The commute key is read server-side via `process.env.GOOGLE_MAPS_API_KEY` in the module's `node_helper.js` and is never present in the client config.
- This repository is public. Keep household details (addresses, names, schedules, travel, machine/network details) out of code, docs, the work log and commit messages.
- `scripts/check-private-values.sh` blocks changes that contain a value from `.env`. Git does not clone hooks, so on each new development checkout create executable `.git/hooks/pre-commit` (runs it with `commit`) and `.git/hooks/pre-push` (runs it with `range <remote-sha>..<local-sha>`).

### Custom modules

- Custom modules live under `modules/` at the repo root (version-controlled).
- `scripts/start-mirror.sh` copies each directory under `modules/` into the vendored `MagicMirror/modules/` install at startup (leaving third-party modules installed directly in `MagicMirror/modules/` untouched).
- The first custom module is `modules/MMM-Commute` (see its `README.md` for configuration and API-key setup).
- `modules/MMM-FlightStatus` (Phase 2) is the flight status module. As of 2.2 it is a **skeleton running on deterministic mock data** (see its `README.md`): it needs no account or key yet, and is included in the dashboard only when `AEROAPI_KEY` or `FLIGHT_STATUS_MOCK=1` is set. The AeroAPI provider integration (2.3) will use `AEROAPI_KEY` server-side only.

### Formatting / linting / testing

- **`npm test` is the committed test command (since 2.9):** it runs every
  `test/*.test.js` in its own Node process via the zero-dependency runner
  `test/run.js` (plain `assert` suites — no test framework to install).
  Current surface: 6 suites / 530 assertions covering `MMM-FlightStatus`
  (normalization, rendering, refresh/caching, and the 2.9 integration layer:
  provider-unavailable matrix, malformed/partial data, full
  provider→normalize→render pipeline). `npm test` needs no running server or
  API key. The `test/roundtrip-probe*.js` live socket probes are documented
  tooling for server-requiring validation, not part of `npm test`.
- The first custom module (`MMM-Commute`) landed in Phase 1.4. It follows MagicMirror's existing code style and was validated with ad-hoc unit + socket.io integration scripts rather than a committed test suite (unchanged — no suite was formalized for it; consider `npm test`-style coverage for future modules).
- Formal style tooling is still deferred: ESLint (flat config) + Prettier for style. No decision has been made to add them; the plain-`assert` + `npm test` pattern is the current convention.
- Conventions will be added to this document when that tooling is introduced.

## Running MagicMirror locally (Phase 0.3)

MagicMirror 2.37.0 is vendored in `MagicMirror/` (git-ignored) for local development.

### One-time install (for reproducibility)

```bash
nvm use                                  # activate Node 26.1.0
git clone https://github.com/MagicMirrorOrg/MagicMirror.git MagicMirror
cd MagicMirror
npm run install-mm                       # production dependencies only
cp config/config.js.sample config/config.js
cp config/custom.css.sample config/custom.css
npm run config:check                     # validate config
```

### Start / stop

```bash
npm start                                # prod: requires .env with ICS_URL
npm run dev                              # dev: tolerates missing .env/ICS_URL (calendar omitted)
# Ctrl+C to stop
```

Both commands run `scripts/start-mirror.sh` in **server-only mode** (no Electron full-screen window). They source `.env` (git-ignored) for secrets, copy the canonical `config/config.js` into the vendored `MagicMirror/` install, sync custom modules from `modules/` into `MagicMirror/modules/`, activate the pinned Node version via nvm, and serve at `http://localhost:8080`.

- `npm start` (prod) requires `.env` and `ICS_URL`; it fails loudly if they are missing.
- `npm run dev` tolerates a missing `.env`/`ICS_URL`; the calendar module is omitted (see `config/config.js`), so the rest of the dashboard still runs for local development.
- The commute module is included only when `GOOGLE_MAPS_API_KEY` is set (either mode); otherwise it is omitted. When the key is set but the addresses in `config/config.js` are still placeholders, the commute shows an "unavailable" state rather than breaking the dashboard.

To start MagicMirror directly (e.g. after editing `config/config.js` manually):

```bash
cd MagicMirror
nvm use
npm run server
```

MagicMirror's own `npm start` (run inside `MagicMirror/`) launches the Electron desktop shell in full screen and does **not** source the repo-root `.env` — do not use it for this project.

### Verify

- `npm run config:check` — validates `config/config.js`.
- `npm run server`, then open `http://localhost:8080` (or `curl` it): expect HTTP 200 and `<title>MagicMirror²</title>`. Module markup is injected client-side by `js/main.js`.

### Visual/UX validation is human-only

- **Agents cannot view or process images.** Do not attempt screenshot-based verification of the rendered dashboard (headless browser captures, image analysis, etc.) — it is not a supported capability and will stall the session.
- Front-end/layout verification is limited to what is checkable without rendering: config validity, module presence/order per environment, served resources, and CSS/region selectors.
- **The rendered look of the dashboard is reviewed by a human** (the user) at `http://localhost:8080`. A front-end change is not complete on agent verification alone; leave the server in a state the user can look at, and say explicitly what needs human review.

### Notes

- Default config binds `localhost:8080` with IP whitelist `127.0.0.1` / `::1`. LAN/server-only binding is configured in Phase 0.4.
- Server-only mode does not require Electron; `npm run install-mm` (production deps) is sufficient.
- The clone is git-ignored; do not commit MagicMirror itself.

## Home server deployment (Raspberry Pi)

Needs a 64-bit OS. Network settings and secrets live in the Pi's `.env`, never in git.

First install, on the Pi:

```bash
git clone https://github.com/lukemelong/info-screen.git
```

Copy `.env` from the development machine into the new folder:

```bash
scp .env <user>@<pi-host>:info-screen/.env
```

Then, on the Pi:

```bash
bash info-screen/scripts/setup-pi.sh
```

The script installs the pinned Node and MagicMirror versions, allows the local subnet to connect, and installs the `kitchen-dashboard` systemd service. To update, `git pull` and run it again.

| Task | Command (on the Pi) |
|---|---|
| Is it running? | `systemctl status kitchen-dashboard` |
| Recent logs | `journalctl -u kitchen-dashboard -n 50` |
| Restart | `sudo systemctl restart kitchen-dashboard` |

Devices in `DASHBOARD_ALLOWED_IPS` see everything on the dashboard, including calendar events. Narrow the list to single addresses to limit this. Do not forward the port on the router.

## Development loop

1. Read the current feature/architecture documents.
2. Confirm the work item and acceptance criteria.
3. Inspect the existing implementation before editing.
4. Implement a small slice.
5. Run relevant tests/checks.
6. Exercise the behavior in the intended runtime when practical.
7. Update documentation and `docs/roadmap/work-log.md`.
8. Leave the repository in a reproducible state.

## Deployment philosophy

The initial production-like runtime should be simple:

- Ubuntu server hosts MagicMirror²
- process starts on boot
- logs are accessible
- Pi/display client starts automatically
- configuration is versioned where safe
- secrets are external to source control

## Recovery expectations

The operator should be able to answer:

- Is MagicMirror running?
- Is the dashboard reachable on the LAN?
- Is the Pi connected?
- Is a provider failing, or is the whole application failing?
- How do I restart the relevant process?

Document these commands once they are selected during Phase 0.

## External API changes

When an external provider changes its API:

1. isolate provider-specific changes
2. keep normalized domain data stable when possible
3. update tests/mocks
4. document the provider change if it affects behavior/cost

## Backups

At minimum, protect:

- source repository
- configuration
- safe copies of non-secret operational documentation

Secret backups follow the chosen secret-management mechanism and should not be checked into Git.

## Monitoring

Keep monitoring proportional to the project. Start with logs and a basic health check. Introduce richer monitoring only when the dashboard becomes operationally important enough to justify it.
