# Design Rules

Durable visual/layout rules for the dashboard. This is the "how it looks" companion to
`docs/ux/information-hierarchy.md` (which is the "what content" source of truth) and
`docs/ux/design-tokens.md` (which is the token reference, delivered by Phase 3 item 3.1).

**Scope:** This is a *living* record of the durable *rules* — the things that do not
reduce to a single value: region conventions, conditional-module stability, emphasis
conventions, and the component checklist. Token **values** live in
`docs/ux/design-tokens.md` + `config/custom.css`. When a value changes, update the token
reference, not just this file.

**Source of truth for values:** `config/custom.css` (copied into the vendored
`MagicMirror/config/custom.css` by `scripts/start-mirror.sh`). If a value in any
documentation and the CSS disagree, the CSS is correct — update the documentation.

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

## Token reference (Phase 3.1)

The shared conventions for typography, spacing, sizing, hierarchy, borders/separators,
status presentation, and animation are defined in `docs/ux/design-tokens.md` and
implemented as CSS custom properties on `:root` in `config/custom.css` (type scale,
spacing rhythm, status colors, border rule, reserved radius/animation tokens). **Use the
tokens — never introduce a new hex color, font size, or gap constant when a token fits.**

## Current layout summary (as of 1.5; values tokenized in 3.1)

### Type

- Base `--font-size: 26px` (~30% above the MM default) — the full scale is in
  `design-tokens.md` §1. All `rem` sizes scale from the base.
- **The time is the anchor**: `.module.clock .time` uses `--size-clock-time` (4.5rem)
  with `--line-height-tight` and `--letter-spacing-tight`. Time renders above the date
  (`.module.clock .digital` is a column and reversed because the DOM appends date before
  time).

### Color / status

- Palette + status semantics: `--color-text`, `--color-text-dimmed`, `--color-text-bright`,
  `--color-background`, plus `--color-status-calm/attention/alert` (`design-tokens.md` §1/§6).
  Lower prominence = dimmer color (MM's `.dimmed` class maps to `--color-text-dimmed`).
  This is the severity/emphasis lever for a glance-first display.
- **Flight status emphasis (2.6 → 2.8, durable):** the flight module's
  *attention* states — `boarding`, `enroute`, `delayed`, `cancelled`, and
  (2.8) a `scheduled` flight departing within `imminentWindow` (default
  60 min) — lead their state line with MM's `.bright`, and the module renders
  those attention segments **bright + semibold + uppercase** (`IN FLIGHT`,
  `DELAYED 47 MIN`, `BOARDING`, `CANCELLED`, `DEPARTS IN 45M`) via the
  module-scoped rule `.MMM-FlightStatus .mmm-flightstatus-state .bright`
  (weight/case are text signals; the color stays on `--color-status-attention`
  via `.bright`). The enroute ETA, the delayed magnitude, and the imminent
  departure countdown are part of the bright emphasis; supporting detail
  (gate, new departure, wall-clock time, remaining-time duration, landed
  late/early) stays dimmed. *Calm* states — far-future `scheduled` (upcoming),
  `departed`, `landed` — and the `unknown`/unavailable fallback stay dimmed
  sentence case. Uppercase is deliberately reserved for attention segments.
  A replayed payload marked `stale: true` (helper-owned age detection) renders
  a dimmed `Stale` tag in the module body (2.8) — a calm honesty signal, not
  an alarm.

### Spacing / layout

- Page gutters, module gap, region breathing room: `--gap-body-*`, `--gap-modules`,
  `--gap-region-top`; bottom-band item spacing `--gap-band-inner` (`design-tokens.md` §2).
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
  band shows a `border-top` divider (`--border-rule`) **only when the band has content** (via
  `.region.bottom.bar:has(.module)`).

## Conventions for adding a component

1. Add the module in `config/config.js`, not the vendored copy. Use a header, and give it the
   region that matches its tier:
   - Tier 1 → `top_bar`/`top_left`, largest and brightest.
   - Tier 2 → `top_left`/`top_right`/`bottom_bar`, medium, dimmer.
2. Style it in `config/custom.css` using the tokens (base font, palette, spacing rhythm,
   status semantics). Never introduce a new bespoke font size, new hex color, or new gap
   constant when a token fits — see `docs/ux/design-tokens.md`.
3. If the module can be absent (no secret / dev mode), make it conditional in `config/config.js`
   exactly like the calendar and commute, and confirm the rest of the layout is stable.
4. Keep it `dimmed`/secondary by default; only Tier 1 leads at full brightness.
5. Prefer one glanceable line over a dense list for a wall display.
6. Do **not** hand-edit module internals (`modules/MMM-Commute/` and future custom modules) to
   force layout; arrange via `custom.css` from outside where possible.

## Checklist before calling a front-end change complete

- [ ] Config `npm run config:check` passes.
- [ ] Module present/absent correctly in both dev (no secrets) and prod environments.
- [ ] CSS uses the shared tokens (no new arbitrary hex/sizes/gaps) — see `design-tokens.md`.
- [ ] The change is **not** reported DONE on agent verification alone — the rendered look
      requires **human review** at `http://localhost:8080` (agents cannot view/process images;
      see `AGENTS.md` principle 12).
- [ ] If the change alters a durable rule or a token value, update this document, the token
      reference, and the work log.

## Relationship to other docs

- Content priority / states: `docs/ux/information-hierarchy.md`.
- Token reference / values: `docs/ux/design-tokens.md`.
- Development/validation workflow: `docs/operations/development-workflow.md`.
