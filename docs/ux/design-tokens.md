# Design Tokens

Durable shared visual conventions for the Kitchen Dashboard — the Phase 3
item 3.1 token surface (`docs/roadmap/execution-roadmap.md`). This document
is the **reference for the token set**; the values themselves live in
`config/custom.css` (copied into `MagicMirror/config/custom.css` by
`scripts/start-mirror.sh`). If a value in this document and the CSS disagree,
the CSS is correct — update this document.

Companion documents:

- `docs/ux/information-hierarchy.md` — *what* content appears and its
  priority tiers (the tiers this token set maps to).
- `docs/ux/design-rules.md` — the durable layout/visual *rules* (region
  conventions, conditional-module stability, emphasis conventions, the
  component checklist).
- `docs/features/phase-3-cohesive-dashboard.md` — Phase 3 objectives.

## Token categories

The token surface covers the seven convention areas from roadmap item 3.1:
typography, spacing, sizing, hierarchy, borders/separators, status
presentation, and animation principles.

## Naming conventions

- All tokens are CSS custom properties on `:root` in `config/custom.css`,
  grouped by area: `--font-*`, `--space-*`, `--gap-*`, `--size-*`,
  `--color-*`, `--border-*`, `--radius-*`, `--duration-*`, `--ease-*`.
- MagicMirror-native names are preserved where the framework consumes them
  (`--font-size`, `--font-size-xsmall…xlarge`, `--color-text*`,
  `--gap-body-*`, `--gap-modules`); the token layer sets them explicitly so
  the conventions are visible in one place.
- Semantic tokens (e.g. `--color-status-alert`, `--gap-band-inner`) express
  *intent*; a component consumes the semantic token rather than the raw
  primitive where a semantic exists.
- Modules must not introduce new hex colors, font sizes, or gap constants
  when a token fits (component checklist in `design-rules.md`).

## 1. Typography

### Base and scale

| Token | Value | Size @ 24px base | Role |
|---|---|---|---|
| `--font-size` / `--font-size-base` | `24px` | — | MM root (`html { font-size }`); all `rem` sizes scale from this. ~20% above the MM default for the 2–3 m viewing distance. 3.2 applied the 1.6 Q2 scale-back (was 26px) |
| `--font-size-xsmall` | `0.75rem` | 18px | Secondary detail: flight state lines, dimmed supporting info |
| `--font-size-small` | `1rem` | 24px | Standard body: flight identity, calendar entries, commute rows, forecast rows |
| `--font-size-medium` | `1.5rem` | 36px | Section headers, prominent secondary values |
| `--font-size-large` | `3.25rem` | 78px | Tier 1 values: current temperature |
| `--font-size-xlarge` | `3.75rem` | 90px | Reserved for the largest Tier 1 moments |
| `--size-clock-time` | `3.5rem` | 84px | Component size — the clock time only. Sits between the large and xlarge steps; 3.2 shrank it (was 4.5rem / 117px) per 1.6 Q2 |

### Weights, line heights, letter spacing

| Token | Value | Role |
|---|---|---|
| `--font-weight-regular` | `400` | Default |
| `--font-weight-semibold` | `600` | Attention state words (with `.bright` + uppercase). `500`/`700` are reserved — add with their first consumer |
| `--line-height-tight` | `1` | Clock time / large display text |
| `--line-height-normal` | `1.4` | Compact component text (flight cards). `1.2` is reserved |
| `--line-height-loose` | `1.5` | Body / commute rows |
| `--letter-spacing-tight` | `-1px` | Clock time |
| `--letter-spacing-normal` | `0` | Default |

### Case and weight conventions

- Sentence case is the default for all content.
- **Uppercase is reserved for attention segments** (`IN FLIGHT`,
  `DELAYED 47 MIN`, `BOARDING`, `CANCELLED`) — combined with
  `--color-status-attention` + `--font-weight-semibold`. Do not uppercase
  calm content.
- Fonts: MM defaults (`--font-primary: "Roboto Condensed"`,
  `--font-secondary: "Roboto"`), inherited from the framework. Do not add
  font families without a numbered item.

## 2. Spacing

### Rhythm scale (4px base)

| Token | Value |
|---|---|
| `--space-1` | 4px |
| `--space-2` | 8px |
| `--space-3` | 12px |
| `--space-4` | 16px |
| `--space-5` | 20px |
| `--space-6` | 24px |
| `--space-7` | 28px |
| `--space-8` | 32px |
| `--space-10` | 40px |
| `--space-12` | 48px |
| `--space-14` | 56px |
| `--space-16` | 64px |

### Semantic gaps

| Token | Value | Where used |
|---|---|---|
| `--gap-body-top` | `var(--space-12)` (48px) | Page gutter |
| `--gap-body-right` | `var(--space-14)` (56px) | Page gutter |
| `--gap-body-bottom` | `var(--space-10)` (40px) | Page gutter |
| `--gap-body-left` | `var(--space-14)` (56px) | Page gutter |
| `--gap-modules` | `var(--space-8)` (32px) | Stacked modules within a region |
| `--gap-region-top` | `var(--space-7)` (28px) | Breathing room below the top bar |
| `--gap-band-inner` | `3.5rem` | Between items in the bottom band (commute + flight strips). Rem-based so it scales with the base font in 3.2 |
| `--gap-band-top` | `var(--space-5)` (20px) | Bottom-band internal top padding. Normalized onto the 4px rhythm in 3.2 (was the off-rhythm 18px) |

## 3. Sizing

- The base font is the sizing anchor: `--font-size: 24px` (see §1).
- Size steps = the typography scale (`--font-size-xsmall…xlarge`) plus the
  component size `--size-clock-time` (now between the large and xlarge steps).
- Radii are reserved for 3.2 surfaces (nothing currently uses them):

| Token | Value |
|---|---|
| `--radius-sm` | 4px |
| `--radius-md` | 8px |

- Rule: prefer a token step over an arbitrary value. The remaining
  non-scale, non-rhythm values are named tokens with comments —
  `--gap-band-inner` (rem-based, scales with the base font) — and
  `--size-clock-time` / `--gap-band-top` were normalized onto the scale /
  rhythm in 3.2 (see §1/§2).

## 4. Hierarchy

Hierarchy is a combination of size + color + weight, mapped to the tiers in
`docs/ux/information-hierarchy.md`:

| Tier | Content | Size token | Color token | Weight |
|---|---|---|---|---|
| 1 — always visible | time, current temperature | `--size-clock-time` / `--font-size-large` | `--color-text-bright` | 400 |
| 2 — normally visible | date, calendar, forecast, commute | `--font-size-medium` / `--font-size-small` | `--color-text` (headers `--color-text-dimmed`) | 400 |
| 3 — conditional/high priority | flights, alerts | `--font-size-xsmall` / `--font-size-small` | calm `--color-text-dimmed` → attention `--color-status-attention` → alert `--color-status-alert` (3.3 urgent) | 400 → 600 |
| 4 — interactive/detail (future) | detail views | Phase 5 work | — | — |

Notes:

- The **date** is Tier 1 *content* but renders via the clock module's own
  `.medium` class (its DOM classes are `date normal medium` → the
  `--font-size-medium` step). It is not set explicitly in `config/custom.css`;
  3.2's scale-back reaches it through the base font.
- 3.2 moved the clock off-center (top-left) and made the top row the two
  Tier 1 anchors — time left, current temperature right
  (`docs/ux/design-rules.md` → region conventions).

Emphasis levels (the status semantics, §6):

- `calm` — dimmed, sentence case, regular weight. Default for secondary content.
- `standard` — `--color-text`, regular weight.
- `attention` — `--color-status-attention` + `--font-weight-semibold` +
  uppercase. For state words that must catch a glance (boarding, enroute,
  delayed, imminent departure). This is the *important* prominence level
  (3.3); first *real* consumer of the shared class is 3.4 (below).
- `alert` — `--color-status-alert`; **first applied in 3.3** as the *urgent*
  prominence level (`mm-priority-urgent`); hue `#ffb454` **accepted by human
  review in the Phase 3 exit review (2026-08-18)** — treated as final
  (3.6 alert overlay remains a later use).

Rule: one emphasis level per line of text; a card leads with its attention
segment on the state line only.

### Prominence contract (Phase 3.3)

The shared mechanism for information prominence — a common
`normal` / `important` / `urgent` contract any module can opt into by adding
the class to the element whose prominence should change (one level per
element). The classes are defined once in `config/custom.css`, token-driven:

| Level | Class | Treatment |
|---|---|---|
| normal | `mm-priority-normal` | `--color-text` (standard) + `--font-weight-regular` — explicit baseline / reset for children of a raised container |
| important | `mm-priority-important` | `--color-status-attention` + `--font-weight-semibold` — "worth a glance" |
| urgent | `mm-priority-urgent` | `--color-status-alert` + `--font-weight-semibold` — "needs action now"; first application of the reserved alert hue |

Notes:

- The contract governs **color + weight only**; uppercase remains a text
  convention (§1), so modules that want uppercase state words keep their own
  rule (the flight module's `.bright` rule).
- A priority class wins on color when the element also carries MM's
  `.bright`/`.dimmed` because `config/custom.css` loads after all module
  styles (MagicMirror loader.js).
- Reference consumers:
  - **3.3** — MMM-FlightStatus `cancelled` → `mm-priority-urgent`.
  - **3.4 (conditional prominence)** — the *important* level's first real
    consumer: MMM-FlightStatus attention states (`boarding` / `enroute` /
    `delayed` / a `scheduled` flight inside `imminentWindow`) carry
    `mm-priority-important` on their bright state segments, applied
    **state-driven**: a far-future `scheduled` flight stays calm, then
    rises to important as its departure nears (the roadmap example: a
    flight approaching boarding). `.bright` is retained for the uppercase
    text convention; the shared class supplies color + weight.
- This is a mechanism, not a rules engine — what *triggers* a level stays
  the module's own state logic (the context/priority computation is Phase 6).

## 5. Borders / separators

| Token | Value | Role |
|---|---|---|
| `--border-width-rule` | `1px` | Standard separator thickness |
| `--border-color-rule` | `rgba(255, 255, 255, 0.12)` | Subtle light rule on the black background |
| `--border-rule` | `1px solid rgba(255, 255, 255, 0.12)` | Shorthand for components |

Rules:

- Use separators to group **bands/regions**, not to box every module. No
  per-module borders or cards on the baseline layout.
- Horizontal rules fit the landscape wall screen better than vertical ones.
- A separator renders only when its band has content (the
  `.region.bottom.bar:has(.module)` pattern); dev mode without conditional
  modules must not show stray rules.
- Surface radii are reserved (§3) — surfaces appear with 3.2.

## 6. Status presentation

Status = how a module communicates the current state of its data (flight
state, freshness, availability).

| Token | Value | Convention |
|---|---|---|
| `--color-status-calm` | `var(--color-text-dimmed)` | Stable/satisfactory states: scheduled (far future), departed, landed, unknown, unavailable, stale tag. Sentence case, regular weight |
| `--color-status-attention` | `var(--color-text-bright)` | States worth a glance: boarding, enroute, delayed, imminent departure. `.bright` + semibold + uppercase on the state word (the *important* prominence level, 3.3) |
| `--color-status-alert` | `#ffb454` (warm amber) | **Applied + accepted** — first used in 3.3 as the `urgent` prominence level (`mm-priority-urgent`; reference consumer: cancelled flights). The warm-amber hue was **confirmed by human review in the Phase 3 exit review (2026-08-18)** and is final. Also reserved for the 3.6 alert overlay |

Notes:

- The flight module's per-state mapping (2.6/2.8, extended by 3.3) is the
  reference consumer: attention states lead their state line bright +
  semibold + uppercase; **cancelled** is the *urgent* state (carries the
  shared `mm-priority-urgent` class — alert hue + semibold + uppercase, the
  `.bright` retained for the case rule); calm states stay dimmed sentence
  case; the `Stale` tag is a calm honesty signal (dimmed), never an alarm.
- **Data states (Phase 3.6):** the module-level fallbacks — loading,
  empty, and unavailable — are *calm* states and render dimmed sentence
  case through MM's `.dimmed` (→ `--color-status-calm`), never with a
  status color of their own. Loading is strictly the no-payload-yet state
  ("Loading…"); an empty payload ("No flights to track" / "No commutes
  configured") is distinct from loading; an error with no data ("…unavailable")
  and an error with last-good data (data kept on screen, never blanked) are
  distinct too. Stale data renders a dimmed `Stale` tag. The durable rules
  are in `design-rules.md` → "Data states".
- Do not invent new status colors per module. Three levels (calm / attention /
  alert) is the convention; expand only with a numbered item.
- Positive/ok states (e.g. landed on time) use `calm`, not green — a constant
  green would imply urgency.

## 7. Animation principles

Tokens are **first applied in 3.5** ("Transitions and state changes") — the
reserved `--duration-*` / `--ease-*` tokens are consumed by
MMM-FlightStatus's updateDom transitions (and the token-layer CSS), with
**no new values**. The 3.5 motion treatment (250 ms content cross-fade /
400 ms prominence cross-fade / none for reduced-motion) was **confirmed by
human review in the Phase 3 exit review (2026-08-18)**.

| Token | Value | Applied in 3.5 |
|---|---|---|
| `--duration-fast` | `150ms` | reserved (quickest cross-fade; not yet wired) |
| `--duration-normal` | `250ms` | **content change** (new FLIGHT_DATA, error-with-no-data) — the flight module's `updateDom` fade |
| `--duration-slow` | `400ms` | **prominence change** — a card rising/falling between the shared `mm-priority-*` levels (3.3/3.4) uses the slow emphasized cross-fade |
| `--ease-standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | **the updateDom fade's timing function** — via the `.module.MMM-FlightStatus { transition-timing-function: … !important }` rule in `config/custom.css` (MagicMirror sets an inline `transition: opacity …` whose timing would otherwise default to the browser's `ease`) |
| `--ease-emphasized` | `cubic-bezier(0.2, 0, 0, 1)` | reserved — for future **in-place** class-driven transitions; MagicMirror's rebuild-based fade cannot apply it |

How 3.5 applies the principles:

1. **Motion serves state-change awareness, not decoration.** No idle/looping
   animation on a glance-first display.
2. **Animate opacity and transform only** — GPU-friendly, no layout reflow.
   Never animate width/height/top/margin for state changes. (The updateDom
   fade is opacity-only.)
3. **Content change** (new data): quick cross-fade, ≤
   `--duration-fast`/`--duration-normal`. Applied: MMM-FlightStatus reads
   `--duration-normal` at runtime (`contentChangeSpeed()` in
   `MMM-FlightStatus.js`) — no per-module animation constant.
4. **Prominence change** (3.3 priority states): slow, emphasized, ≤
   `--duration-slow`. Applied: the flight module detects a card rising/
   falling between `mm-priority-*` levels (derived from the rendered
   `stateParts()` classes) and uses `--duration-slow` for that update.
5. **Respect `prefers-reduced-motion`** — `contentChangeSpeed()` returns 0
   (no fade) whenever the media query matches, and `config/custom.css` has
   a `@media (prefers-reduced-motion: reduce)` guard that disables
   module-added transitions/animations.
6. **Steady ticking** (clock minute, live countdowns) updates in place
   without animation. Applied: the flight module's per-minute
   `refreshDynamicSegments()` keeps `updateDom(0)`.
7. **Refresh must not jar** — the 3.5 cross-fades are quick (250/400 ms)
   opacity fades, and identical content is skipped by MagicMirror's
   `moduleNeedsUpdate`, so a no-op refresh animates nothing.

## How the 1.6 observations map to this token set

Recorded in full in `docs/roadmap/work-log.md` → "Design tokens — 3.1 record".
In brief:

- **Q2 scale-back + clock off-center — APPLIED in 3.2** (layout redesign):
  `--font-size` base 26px → **24px**; `--size-clock-time` 4.5rem → **3.5rem**;
  the clock moved off-center (top-left) via `config/config.js` positions;
  `--gap-band-top` normalized 18px → **`var(--space-5)` (20px)**. See the
  3.2 record in the work log.
- **Q3 calendar segmentation** → new component work (later candidates), not a
  token change.
- **Q3 commute traffic delta/causes** → data-source work (later candidates),
  not a token change.
- **Q4 fade removal — APPLIED in 3.6** (error/loading/empty states): the
  calendar's list fade (`fade: true` / `fadePoint: 0.25` module config) is
  removed via `config/config.js` (`fade: false`) — a module config change,
  not a token change. The 3.6 empty/loading/unavailable state contract is
  recorded in `design-rules.md` → "Data states".
- **Q5 interactions** → Phase 5 (detail views use Tier 4 hierarchy).

**Q2 is applied (3.2); Q3–Q5 remain backlog** (roadmap rule: no speculative
implementation).

## Relationship to other docs

- Values/authority: `config/custom.css` (this doc is the reference; CSS wins
  on disagreement).
- Rules/checklist: `docs/ux/design-rules.md`.
- Content priority: `docs/ux/information-hierarchy.md`.
- Phase objectives: `docs/features/phase-3-cohesive-dashboard.md`.
