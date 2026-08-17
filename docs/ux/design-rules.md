# Design Rules

Durable visual/layout rules for the dashboard. This is the "how it looks" companion to
`docs/ux/information-hierarchy.md` (which is the "what content" source of truth).

**Scope:** This is a *living* record of the rules established so far. It is intentionally
small. Phase 3 (`docs/features/phase-3-cohesive-dashboard.md`, item 3.1 "Visual system")
will expand this into the full design system (typography scale, surfaces, icon conventions,
severity states, transitions). When that happens, migrate/carry over the durable rules here
rather than deleting them.

**Source of truth for values:** The actual values live in `config/custom.css` (copied into
the vendored `MagicMirror/config/custom.css` by `scripts/start-mirror.sh`). If a value in
this document and the CSS disagree, the CSS is correct — update this document.

## Non-negotiables

- **Fit the information hierarchy.** Content priority is driven by `information-hierarchy.md`
  tiers. Tier 1 (time, date, current weather) is large and always visible. Tier 2 (calendar,
  short forecast, commute) is normally visible and smaller/secondary. Tiers 3–4 are future
  work.
- **Readable from the viewing distance.** The dashboard is a wall-mounted kitchen screen
  viewed from ~2–3 m. Design for glanceability, not laptop density. If it needs magnification
  to read from across the room, it is too small.
- **Glanceable, not dense.** One piece of information per glance. A single person's ETA line,
  not a table of every route.
- **Read-only.** ADR-009. No interaction affordances yet.
- **Stable when conditional modules are absent.** The calendar (requires `ICS_URL`) and the
  commute (requires `GOOGLE_MAPS_API_KEY`) may be missing in dev. The layout must not
  collapse or leave stray empty regions when either is absent. Reserve the region; let it
  render nothing.
- **Config-driven, not code-scattered.** Add or move modules in `config/config.js`
  (canonical, repo root). Do not hand-edit the vendored `MagicMirror/config/config.js`.

## Current primitives (as of 1.5)

### Type

- Base font size: `--font-size: 26px` (set on `:root`; `html` uses it, so all `rem` sizes
  scale off it). MM default is 20px — we run ~30% larger for the viewing distance.
- Scale (rem, relative to the 26px base): `--font-size-xsmall: 0.75rem`, `small: 1rem`,
  `medium: 1.5rem`, `large: 3.25rem`, `xlarge: 3.75rem`.
- The **time is the anchor**: `.module.clock .time` is `4.5rem` (~117px), `line-height: 1`,
  tight letter-spacing. Time renders above the date (`.module.clock .digital` is a column
  and reversed because the DOM appends date before time).

### Color

- `--color-text: #d4d4d4` (base), `--color-text-dimmed: #8a8a8a` (secondary), `--color-text-bright: #ffffff` (primary/emphasis), `--color-background: #000`.
- Use the variables — do not hardcode hex values in components.
- Lower prominence = dimmer color (MM's `.dimmed` class maps to `--color-text-dimmed`).
  This is the severity/emphasis lever for a glance-first display.
- **Flight status emphasis (2.6 → 2.8, durable):** the flight module's
  *attention* states — `boarding`, `enroute`, `delayed`, `cancelled`, and
  (2.8) a `scheduled` flight departing within `imminentWindow` (default
  60 min) — lead their state line with MM's `.bright`, and the module renders
  those attention segments **bright + bold + uppercase** (`IN FLIGHT`,
  `DELAYED 47 MIN`, `BOARDING`, `CANCELLED`, `DEPARTS IN 45M`) via the
  module-scoped rule `.MMM-FlightStatus .mmm-flightstatus-state .bright`
  (weight/case are text signals, not new size/color/gap constants). The
  enroute ETA, the delayed magnitude, and the imminent departure countdown
  are part of the bright emphasis; supporting detail (gate, new departure,
  wall-clock time, remaining-time duration, landed late/early) stays dimmed.
  *Calm* states — far-future `scheduled` (upcoming), `departed`, `landed` —
  and the `unknown`/unavailable fallback stay dimmed sentence case. Uppercase
  is deliberately reserved for attention segments. A replayed payload marked
  `stale: true` (helper-owned age detection) renders a dimmed `Stale` tag in
  the module body (2.8) — a calm honesty signal, not an alarm.

### Spacing / layout

- Page gutters: `--gap-body-top: 48px`, `right: 56px`, `bottom: 40px`, `left: 56px`.
- Gap between stacked modules in a region: `--gap-modules: 32px`.
- `.region.top.left, .region.top.right { margin-top: 28px }` — breathing room below the top bar.
- Region conventions (from the 1.5 layout):
  | Region | Holds |
  |--------|-------|
  | `top_bar` | Tier 1 anchor (clock). Centered, full width. |
  | `top_left` | Weather current + forecast (Tier 1–2). Left. |
  | `top_right` | Calendar (Tier 2). Right. |
  | `bottom_bar` | Commute strip (Tier 2) + MMM-FlightStatus (Tier 3 conditional, Phase 2). Centered, full width, with a subtle top divider. |
  | `bottom_left` | updatenotification (only when an update exists). |
  | overlay | alert. |
- The commute strip lays its rows out horizontally (flex row, `.mmm-commute`), and the bottom
  band shows a `border-top` divider **only when the band has content** (via
  `.region.bottom.bar:has(.module)`).

## Conventions for adding a component

1. Add the module in `config/config.js`, not the vendored copy. Use a header, and give it the
   region that matches its tier:
   - Tier 1 → `top_bar`/`top_left`, largest and brightest.
   - Tier 2 → `top_left`/`top_right`/`bottom_bar`, medium, dimmer.
2. Style it in `config/custom.css` using the variables above (base font, palette, gaps). Never
   introduce a new bespoke font size, new hex color, or new gap constant when an existing
   variable fits.
3. If the module can be absent (no secret / dev mode), make it conditional in `config/config.js`
   exactly like the calendar and commute, and confirm the rest of the layout is stable.
4. Keep it `dimmed`/secondary by default; only Tier 1 leads at full brightness.
5. Prefer one glanceable line over a dense list bel for a wall display.
6. Do **not** hand-edit module internals (`modules/MMM-Commute/` and future custom modules) to
   force layout; arrange via `custom.css` from outside where possible.

## Checklist before calling a front-end change complete

- [ ] Config `npm run config:check` passes.
- [ ] Module present/absent correctly in both dev (no secrets) and prod environments.
- [ ] CSS uses the shared variables (no new arbitrary hex/sizes/gaps).
- [ ] The change is **not** reported DONE on agent verification alone — the rendered look
      requires **human review** at `http://localhost:8080` (agents cannot view/process images;
      see `AGENTS.md` principle 12).
- [ ] If the change alters a durable rule, update this document and the work log.

## Relationship to other docs

- Content priority / states: `docs/ux/information-hierarchy.md`.
- Full visual system (future): `docs/features/phase-3-cohesive-dashboard.md` item 3.1.
- Development/validation workflow: `docs/operations/development-workflow.md`.