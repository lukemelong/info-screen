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

## Current layout summary (as of 3.2 — layout redesign; values tokenized in 3.1)

### Type

- Base `--font-size: 24px` (~20% above the MM default; scaled back from 26px
  in 3.2 per the 1.6 Q2 observation) — the full scale is in
  `design-tokens.md` §1. All `rem` sizes scale from the base.
- **The time is the leading Tier 1 element, now top-left** (3.2 — off-center
  and scaled back): `.module.clock .time` uses `--size-clock-time` (3.5rem)
  with `--line-height-tight` and `--letter-spacing-tight`. Time renders above
  the date (`.module.clock .digital` is a column and reversed because the DOM
  appends date before time). The current temperature is the right-side Tier 1
  anchor; the two balance the top row.

### Color / status

- Palette + status semantics: `--color-text`, `--color-text-dimmed`, `--color-text-bright`,
  `--color-background`, plus `--color-status-calm/attention/alert` (`design-tokens.md` §1/§6).
  Lower prominence = dimmer color (MM's `.dimmed` class maps to `--color-text-dimmed`).
  This is the severity/emphasis lever for a glance-first display.
- **Flight status emphasis (2.6 → 2.8, extended by 3.3, 3.4, durable):** the flight
  module's *attention* states — `boarding`, `enroute`, `delayed`, and (2.8) a
  `scheduled` flight departing within `imminentWindow` (default 60 min) — lead
  their state line with MM's `.bright`, and the module renders those attention
  segments **bright + semibold + uppercase** (`IN FLIGHT`, `DELAYED 47 MIN`,
  `BOARDING`, `DEPARTS IN 45M`) via the module-scoped rule
  `.MMM-FlightStatus .mmm-flightstatus-state .bright` (weight/case are text
  signals; the color stays on `--color-status-attention` via `.bright`).
  **`cancelled` is the *urgent* state (3.3):** its state word carries the
  shared `mm-priority-urgent` class (`CANCELLED` renders in
  `--color-status-alert`, semibold, uppercase — `.bright` retained for the
  case rule; the alert hue #ffb454 is **confirmed by human review in the
  Phase 3 exit review (2026-08-18)**, see `design-tokens.md` §6). **3.4 (conditional prominence):** the attention
  state words now also carry the shared `mm-priority-important` class
  (state-driven, so a far-future `scheduled` flight stays calm and rises as
  its departure nears — the first real consumer of the *important* level).
  The enroute ETA, the delayed magnitude, and the imminent departure
  countdown are part of the bright emphasis; supporting
  detail (gate, new departure, wall-clock time, remaining-time duration,
  landed late/early) stays dimmed. *Calm* states — far-future `scheduled`
  (upcoming), `departed`, `landed` — and the `unknown`/unavailable fallback
  stay dimmed sentence case. Uppercase is deliberately reserved for attention
  segments. A replayed payload marked `stale: true` (helper-owned age
  detection) renders a dimmed `Stale` tag in the module body (2.8) — a calm
  honesty signal, not an alarm.

### Spacing / layout

- Page gutters, module gap, region breathing room: `--gap-body-*`, `--gap-modules`,
  `--gap-region-top`; bottom-band item spacing `--gap-band-inner`, internal top
  padding `--gap-band-top` (normalized onto the 4px rhythm in 3.2:
  `var(--space-5)` / 20px) — `design-tokens.md` §2.
- Region conventions (3.2 layout — top row is the two Tier 1 anchors; Tier 2
  fills the columns below each anchor; the centered top_bar anchor is gone):
  | Region | Holds |
  |--------|-------|
  | `top_left` | Time/date (Tier 1 anchor, left) + calendar (Tier 2, under the time; conditional on `ICS_URL`). Left-aligned. |
  | `top_right` | Current weather (Tier 1 anchor, right — the big temperature) + forecast (Tier 2). Right-aligned. |
  | `bottom_bar` | Commute strip (Tier 2) + MMM-FlightStatus (Tier 3 conditional, Phase 2). Centered, full width, with a subtle top divider. |
  | `bottom_left` | updatenotification (only when an update exists). |
  | overlay | alert. |
  | `top_bar` | Empty (no module) — the 1.5 centered clock anchor was removed in 3.2. |
- The commute strip lays its rows out horizontally (flex row, `.mmm-commute`), and the bottom
  band shows a `border-top` divider (`--border-rule`) **only when the band has content** (via
  `.region.bottom.bar:has(.module)`).

## Prominence / priority states (Phase 3.3 → 3.4)

The shared mechanism for information prominence — a common
`normal` / `important` / `urgent` contract any module can opt into. Durable
rules:

- **Classes:** `mm-priority-normal`, `mm-priority-important`,
  `mm-priority-urgent` — defined once, token-driven, in `config/custom.css`
  (values in `design-tokens.md` §4). A module opts in by adding the class to
  the element whose prominence should change; one level per element. This is
  a **common mechanism, not a per-module system** — never invent a
  per-module prominence color/weight; use the shared classes.
- **Treatments:** `normal` = standard text + regular weight (explicit
  baseline/reset); `important` = `--color-status-attention` + semibold
  ("worth a glance"); `urgent` = `--color-status-alert` + semibold ("needs
  action now" — the first application of the reserved alert hue, **confirmed
  by human review in the Phase 3 exit review (2026-08-18)**; `design-tokens.md` §6).
- **Color/weight only.** Uppercase stays a text convention
  (`design-tokens.md` §1) — a module that wants uppercase state words keeps
  its own rule (the flight module's `.bright` rule).
- **Cascade:** a priority class wins on color when the element also carries
  MM's `.bright`/`.dimmed` because `config/custom.css` loads after all
  module styles (MagicMirror loader.js guarantee).
- **Reference consumers:** MMM-FlightStatus is the reference consumer.
  **3.3:** `cancelled` is the *urgent* state (`mm-priority-urgent`).
  **3.4 (conditional prominence):** the *important* level's first real
  consumer — the attention state words (`boarding` / `enroute` / `delayed`
  / imminent-scheduled countdown) carry `mm-priority-important`,
  state-driven: a far-future `scheduled` flight stays calm, then rises as
  its departure nears. The static config (`config/config.js`) needs no
  opt-in: the flight module's prominence is state-driven.
- **No rules engine:** what *triggers* a level is the module's own state
  logic. Context/priority computation is Phase 6 — 3.3 provides the common
  vocabulary, not the intelligence. 3.4 *applies* those levels conditionally
  from module state; a cross-module priority system is still Phase 6.

## Motion / transitions (Phase 3.5)

Durable rules for the dashboard's motion — the first application of the
reserved animation tokens (`design-tokens.md` §7). Motion exists only to
make state changes legible; the dashboard never animates for decoration.

- **Token-driven only.** Every duration/easing consumed by motion is a
  `--duration-*` / `--ease-*` token from `config/custom.css` — never a
  per-module animation constant. MMM-FlightStatus reads the tokens at
  runtime (`contentChangeSpeed()`), so a value change is a token-layer
  change, not a code change.
- **Treatments (the 3.5 decision):**
  - *Content change* (new FLIGHT_DATA, error-with-no-data) → fast standard
    cross-fade at `--duration-normal` (MagicMirror's opacity-only updateDom
    fade; the timing function is bound to `--ease-standard` by the
    `.module.MMM-FlightStatus` rule in `config/custom.css`).
  - *Prominence change* (a card rising/falling between the shared
    `mm-priority-*` levels, e.g. a scheduled flight entering the imminent
    departure window) → slow emphasized cross-fade at `--duration-slow`.
    Detected per flight by comparing the rendered `stateParts()` priority
    classes across renders (`_prominenceChanged()`); the first payload is
    never a prominence change.
  - *Steady ticking* (clock minute, live countdowns) → in-place update with
    `updateDom(0)`, no animation. The flight module's per-minute
    `refreshDynamicSegments()` tick already does this.
- **`prefers-reduced-motion` is always respected.** The module returns 0
  (no fade) whenever the media query matches — even if a module config sets
  `animationSpeed` — and `config/custom.css` adds a
  `@media (prefers-reduced-motion: reduce)` guard disabling module-added
  transitions/animations.
- **Opacity + transform only.** The updateDom fade is opacity-only; never
  animate layout properties (width/height/top/margin) for state changes.
- **No idle/looping animation** and **no jarring refresh**: content fades
  are quick, and MagicMirror skips the animation when nothing changed.
- **`animationSpeed` is now a static opt-in.** The flight module's default
  is `null` (= resolve from the token layer); a numeric `animationSpeed`
  in `config/config.js` is a deliberate override (0 = never animate).
- `--ease-emphasized` and `--duration-fast` remain reserved: the current
  rebuild-based updateDom fade cannot apply a per-update easing, so the
  emphasized ease is reserved for future in-place class-driven transitions.

## Data states (Phase 3.6)

Durable rules for how modules behave when their data is loading, unavailable,
empty, stale, or partially populated. The 3.6 item makes these states
**intentional** — every module renders a deliberate state instead of an
accidental one — and token-consistent: all module-level fallbacks are *calm*
states (dimmed sentence case via MM's `.dimmed` → `--color-status-calm`,
`design-tokens.md` §6). No per-module status colors, sizes, or literals.

- **Loading** = no payload has arrived yet (the module is waiting for its
  first data). Renders dimmed `Loading…`. This is strictly the
  *no-payload-yet* state.
- **Empty** = a payload has arrived and confirms there is nothing to show
  (e.g. an empty tracked-flights / commutes list). Renders a dimmed
  sentence-case message ("No flights to track" / "No commutes configured") —
  never an eternal `Loading…`, which would lie about the state.
- **Unavailable (error with no data)** = the data source failed before any
  payload existed. Renders dimmed `<thing> unavailable` ("Flight status
  unavailable" / "Commute unavailable"). Raw provider error strings stay in
  the server log; the kitchen screen shows the calm generic fallback.
- **Error with last-good data** = a later failure while data is on screen.
  Keep the last-good data visible; never blank the module.
- **Stale** = replayed data older than the server's staleness threshold
  (the helper owns age detection). Renders a dimmed `Stale` tag — a calm
  honesty signal, never an alarm.
- **Partially populated** = some fields/flights are missing or degraded.
  Degrade per segment/per flight ("?" routes, no airline prefix, `unknown`
  flights rendering "Status unavailable") and never break the layout.
- **Framework modules** (weather, calendar) own their loading/empty/error
  UI inside MagicMirror; their fallbacks are already dimmed/calm and are
  acceptable as-is. Do not hand-edit framework internals to restyle states.
- **Fade (1.6 Q4, applied in 3.6):** modules do not fade out the tail of
  their content. The calendar's `fade`/`fadePoint` gradient is disabled in
  `config/config.js` (`fade: false`) — with the space allocated, show all
  the data.

## Conventions for adding a component

1. Add the module in `config/config.js`, not the vendored copy. Use a header, and give it the
   region that matches its tier:
   - Tier 1 → `top_left`/`top_right` (the two top-row anchors), largest and brightest.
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
- [ ] Prominence uses the shared `mm-priority-*` classes, never a per-module prominence color/weight — see "Prominence / priority states" in this document.
- [ ] The change is **not** reported DONE on agent verification alone — the rendered look
      requires **human review** at `http://localhost:8080` (agents cannot view/process images;
      see `AGENTS.md` principle 12).
- [ ] If the change alters a durable rule or a token value, update this document, the token
      reference, and the work log.

## Relationship to other docs

- Content priority / states: `docs/ux/information-hierarchy.md`.
- Token reference / values: `docs/ux/design-tokens.md`.
- Development/validation workflow: `docs/operations/development-workflow.md`.
