# Execution Roadmap

This document is the agent's ordered implementation queue for the Kitchen Dashboard project.

The project is intentionally decomposed into small, independently verifiable work items. **One numbered work item should normally correspond to one focused agent session.** A work item may contain several implementation edits, but it must have one clear outcome and acceptance boundary.

## How to use this roadmap

1. Read `docs/roadmap/work-log.md` first.
2. Identify the **Current Work Item** and the earliest incomplete item in this roadmap.
3. Read only the feature, architecture, UX, decision, and operations documents relevant to that item.
4. Implement **only that work item** and the minimum supporting changes required for it.
5. Run the relevant validation.
6. Update `docs/roadmap/work-log.md`:
   - mark the completed item `DONE`, `BLOCKED`, or `DEFERRED`;
   - record the validation performed;
   - record important decisions or unresolved questions;
   - set the next incomplete roadmap item as the new `Current Work Item`.
7. Stop. Do not automatically begin the next item.

The roadmap is the ordered plan; `work-log.md` is the persistent execution state. `.goosehints` defines the rules for keeping that state synchronized.

## Status vocabulary

- `TODO` — not started.
- `IN PROGRESS` — currently being worked on.
- `BLOCKED` — cannot proceed without an external decision/dependency.
- `DONE` — acceptance criteria satisfied and validated.
- `DEFERRED` — intentionally postponed; record why and what would unblock it.

## Global completion standard

A work item is `DONE` only when:

- its acceptance criteria are satisfied;
- relevant automated checks/tests have been run;
- relevant manual verification has been performed when needed;
- no known architecture/security issue has been introduced;
- required documentation has been updated;
- `docs/roadmap/work-log.md` has been updated;
- the next incomplete work item is identified.

Do not mark an item `DONE` merely because code was written.

---

# Phase 0 — Foundation

**Goal:** establish a reliable development and runtime foundation.

**Exit condition:** the server runs MagicMirror reliably, the Raspberry Pi can act as a display client, and basic restart/network failure behavior is understood and documented.

## 0.1 — Repository and environment audit

**Goal:** establish a trustworthy baseline before implementation changes.

### Work

- Inspect the repository and documentation.
- Inspect the accessible server environment.
- Determine current Node.js and package-manager state.
- Determine whether MagicMirror² is already installed.
- Determine current Raspberry Pi/display-client status if accessible.
- Identify discrepancies between the desired architecture and current state.
- Identify the minimum safe next implementation step.

### Acceptance criteria

- Current repository state is documented.
- Current accessible runtime/toolchain state is documented.
- Existing work is not duplicated.
- Known blockers/discrepancies are recorded.
- `work-log.md` identifies the next exact work item.

### Expected output

Baseline documentation only, except for minimal non-invasive changes required to accurately establish the baseline.

---

## 0.2 — Establish the Node/MagicMirror development toolchain

**Goal:** create a reproducible development/runtime baseline.

### Work

- Determine supported/current Node.js version for the chosen MagicMirror² version.
- Establish package-manager usage.
- Establish dependency installation and basic development commands.
- Establish formatting/linting/testing conventions where justified.
- Establish environment-variable/secret handling conventions.
- Document the chosen versions and commands.

### Acceptance criteria

- A new developer/agent can reproduce the local toolchain from the repository documentation.
- Versions that materially affect compatibility are explicit.
- No secrets are committed.
- Basic checks can be run consistently.

---

## 0.3 — Install and run MagicMirror locally

**Goal:** get the smallest useful MagicMirror installation running.

### Work

- Install MagicMirror² according to current official guidance.
- Use the smallest viable configuration.
- Confirm the default dashboard renders.
- Document how to start/stop it.

### Acceptance criteria

- MagicMirror starts successfully.
- The dashboard renders in a browser.
- Installation and startup are documented.
- No unnecessary custom infrastructure has been introduced.

---

## 0.4 — Configure MagicMirror server-only mode

**Goal:** move the main application to the intended server-hosted architecture.

### Work

- Configure MagicMirror server-only operation.
- Bind appropriately for LAN access.
- Configure client access/security within the LAN.
- Confirm a separate machine can reach the dashboard.

### Acceptance criteria

- The server hosts MagicMirror without requiring a local display.
- A LAN client can render the dashboard.
- MagicMirror remains LAN-only.
- Access configuration is documented.

---

## 0.5 — Server service and restart behavior

**Goal:** make the server resilient enough to operate as a household appliance backend.

### Work

- Configure automatic startup.
- Configure restart behavior after failure where appropriate.
- Establish usable logs and diagnostics.
- Document manual recovery steps.

### Acceptance criteria

- Rebooting the server returns MagicMirror to service without interactive setup.
- A MagicMirror process failure has a predictable recovery path.
- Logs/diagnostics are sufficient for troubleshooting.

---

## 0.6 — Raspberry Pi display client

**Goal:** make the Raspberry Pi a dedicated display appliance for the server-hosted dashboard.

### Work

- Configure the Pi OS/browser/client approach selected from current documentation.
- Configure network startup.
- Configure fullscreen/kiosk rendering.
- Point the client at the MagicMirror server.
- Configure automatic browser/client launch.

### Acceptance criteria

- The Pi boots into the dashboard with no routine manual steps.
- The Pi does not become the primary application host.
- The architecture remains compatible with additional display clients.

---

## 0.7 — Failure and recovery verification

**Goal:** verify the appliance can recover from common failures.

### Test scenarios

- Server reboot.
- MagicMirror restart.
- Network interruption.
- Browser/client restart.
- Raspberry Pi reboot.
- Temporary server unavailability during client startup.

### Acceptance criteria

- Recovery behavior is documented.
- No common failure requires rebuilding the system.
- Any remaining manual recovery requirement is explicit.

### Phase 0 exit

Do not begin Phase 1 until the system can reliably boot into a working dashboard on the intended display path.

> **Sequencing note (2026-08-15):** Items **0.4–0.7 are DEFERRED** pending server / display setup. Per user direction, feature development (Phase 1+) proceeds on the macOS workstation while infrastructure is set up later. The Phase 0 exit condition above is superseded by this decision for local feature development — it still applies to the eventual production (server + display) deployment. See `docs/roadmap/work-log.md` → "Sequencing decision" and "Deferred infrastructure work".

---

> **Update (2026-12-07):** 0.4 and 0.5 are resumed and no longer deferred. Follow `docs/operations/server-setup.md`. 0.6 and 0.7 wait on the display hardware.

---

# Phase 1 — Baseline Dashboard

**Goal:** make the screen immediately useful using existing/simple integrations first.

**Exit condition:** the dashboard is useful enough to leave running in the kitchen and has been observed in real household use.

## 1.1 — Clock and date

### Work

- Configure the time display.
- Configure the date display.
- Verify locale/timezone behavior.

### Acceptance criteria

- Time and date are correct.
- Display survives restart.

---

## 1.2 — Weather

### Work

- Select an appropriate current provider based on current availability/cost.
- Show current conditions and temperature.
- Show useful high/low and forecast information.
- Handle provider failure gracefully.

### Acceptance criteria

- Weather is readable at a glance.
- Refresh behavior is reliable.
- Provider errors do not break the dashboard.
- Provider choice is documented if material.

---

## 1.3 — Shared calendar

### Work

- Connect the shared household calendar.
- Show upcoming events.
- Show event time and title.
- Configure a sensible number of visible events.

### Acceptance criteria

- Real shared-calendar data renders correctly.
- Events refresh without manual intervention.
- Invalid/unavailable calendar data does not break the screen.

---

## 1.4 — Initial traffic/commute

### Work

- Identify a useful commute representation.
- Select a suitable provider only when needed.
- Show a simple at-a-glance route/time result.

### Acceptance criteria

- A household member can understand the current commute time in seconds.
- Provider failure is handled gracefully.
- The implementation does not overcommit to map visualization yet.

---

## 1.5 — Initial dashboard layout

### Work

- Arrange the baseline modules into a coherent screen.
- Establish rough layout hierarchy.
- Keep spacing and density appropriate for a wall-mounted display.

### Acceptance criteria

- The screen reads as one useful dashboard rather than an arbitrary pile of modules.
- Primary information remains visible from normal kitchen viewing distance.

---

## 1.6 — Baseline household observation

### Work

Use the system in real life and record:

- information that is ignored;
- information that is too prominent;
- missing information;
- distracting information;
- interactions that users naturally expect.

Do not immediately implement every observation. Record useful ideas as future work.

### Acceptance criteria

- Household observations are captured in the work log or appropriate roadmap/backlog location.
- No speculative feature expansion is performed solely because an idea was noticed.

### Phase 1 exit

The dashboard should be useful enough to remain powered on as a normal household display.

---

# Phase 2 — Flight Status

**Goal:** build the first substantial custom domain feature.

**Exit condition:** a configured flight can be tracked from an at-a-glance household display with meaningful state handling.

## 2.1 — Flight provider research and selection

### Work

Evaluate current provider options for:

- coverage;
- live position support;
- status data;
- cost;
- rate limits;
- reliability;
- licensing/usage restrictions;
- required fields.

### Acceptance criteria

- A provider is selected with rationale recorded in an ADR when the decision is material.
- Secrets and account requirements are understood.
- No integration code is written against an unselected provider.

---

## 2.2 — `MMM-FlightStatus` module skeleton

### Work

Create the first custom module with:

- frontend module;
- Node helper;
- configuration structure;
- styles;
- lifecycle behavior;
- mock/test data path.

### Acceptance criteria

- The module loads within MagicMirror.
- Mock data renders predictably.
- Module structure leaves room for server-side integration.

---

## 2.3 — Flight provider integration

### Work

- Connect to the selected provider through server-side code.
- Keep credentials out of browser code.
- Implement basic lookup behavior.

### Acceptance criteria

- A configured flight can be queried successfully.
- Provider credentials remain server-side.
- Failure is observable and non-fatal.

---

## 2.4 — Normalize flight state

### Work

Define application-level flight states such as:

- `scheduled`;
- `boarding`;
- `departed`;
- `enroute`;
- `delayed`;
- `landed`;
- `cancelled`;
- `unknown`.

The UI should not depend directly on provider-specific terminology.

### Acceptance criteria

- Provider data is translated into a stable internal representation.
- Unknown/unmapped provider states degrade safely.

---

## 2.5 — Basic flight display

### Work

Display at minimum:

- airline;
- flight number;
- origin;
- destination;
- scheduled time;
- current state.

### Acceptance criteria

- Information is readable at a glance.
- Missing fields do not produce broken layout.

---

## 2.6 — Flight state presentation

### Work

Handle the important states:

- upcoming;
- boarding;
- departed;
- enroute;
- delayed;
- landed;
- cancelled;
- unavailable/error.

### Acceptance criteria

- Each meaningful state has intentional presentation.
- Error/unavailable state is understandable to household users.

---

## 2.7 — Refresh and caching behavior

### Work

Determine and implement:

- refresh interval;
- stale-data handling;
- provider error handling;
- rate-limit behavior;
- short-lived caching where useful.

Do not introduce a database or shared service solely for this task.

### Acceptance criteria

- The provider is not polled unnecessarily.
- Temporary provider failures do not destroy the last useful state.
- Refresh behavior is documented.

---

## 2.8 — Flight UX

### Work

Refine the at-a-glance presentation around household usefulness, not provider completeness.

Potential information includes:

- ETA;
- delay duration;
- departure countdown;
- meaningful route summary;
- prominence when travel is imminent.

### Acceptance criteria

- A household member can understand flight state quickly without opening a detail view.

---

## 2.9 — Flight integration testing

### Work

Test representative real/mock scenarios:

- upcoming;
- active/in flight;
- delayed;
- landed;
- provider unavailable;
- malformed/partial data.

### Acceptance criteria

- Relevant tests/checks pass.
- No tested state breaks the dashboard.

### Phase 2 exit

The flight feature is stable enough to become a trusted household information source.

---

# Phase 3 — Cohesive Dashboard

**Goal:** make the dashboard feel like one intentional application.

**Exit condition:** visual consistency, information hierarchy, and state changes are deliberate across modules.

## 3.1 — Design tokens

Define shared conventions for:

- typography;
- spacing;
- sizing;
- hierarchy;
- borders/separators;
- status presentation;
- animation principles.

---

## 3.2 — Layout redesign

Rework the overall screen based on information hierarchy rather than the default module arrangement.

---

## 3.3 — Priority states

Establish a common mechanism for information prominence, such as:

- `normal`;
- `important`;
- `urgent`.

Do not prematurely build a complete household intelligence system.

---

## 3.4 — Conditional prominence

Allow high-value events to become more prominent when their relevance increases, for example a flight approaching boarding.

---

## 3.5 — Transitions and state changes

Use subtle motion when information changes in ways that benefit user awareness.

---

## 3.6 — Error/loading/empty states

Ensure modules have intentional behavior when data is:

- loading;
- unavailable;
- empty;
- stale;
- partially populated.

### Phase 3 exit

The dashboard should feel like a single product rather than unrelated modules.

---

# Phase 4 — Home Information Service

**Important:** this phase is conditional. Do not start it solely because it is on the roadmap. Start it when real duplicated logic or cross-client requirements justify a shared service.

**Goal:** extract reusable integration/data concerns from MagicMirror when there is demonstrated value.

## 4.1 — Identify extraction pain points

Document the concrete duplication or shared-data requirement that justifies a service.

---

## 4.2 — Define domain contracts

Establish stable application-level representations for reusable data such as:

- `Flight`;
- `CalendarEvent`;
- `Weather`;
- `Traffic`.

---

## 4.3 — Create shared-service skeleton

Create only the smallest service boundary justified by the identified need.

---

## 4.4 — Extract flight service

Move provider-specific flight integration logic out of the presentation-specific module when justified.

---

## 4.5 — Extract additional shared integrations

Only extract integrations whose reuse or shared concerns are demonstrated.

---

## 4.6 — Centralize caching/failure policy

Centralize cross-client data freshness and integration failure behavior when beneficial.

### Phase 4 exit

Shared household information can be reused by MagicMirror and future clients without creating unnecessary infrastructure.

---

# Phase 5 — Interaction

**Goal:** introduce touch and detail interaction without replatforming.

**Exit condition:** the display supports useful interaction while remaining understandable as a glance-first household dashboard.

## 5.1 — Touch interaction foundation

Establish touch targets, interaction state, focus/hover equivalents where relevant, and safe fallbacks.

---

## 5.2 — Tap-to-expand modules

Allow high-value modules such as weather or flights to reveal more detail.

---

## 5.3 — Flight detail view

Provide an expanded travel view with useful additional information.

---

## 5.4 — Screen navigation

Introduce navigation only where multiple dashboard views have demonstrated value.

Potential views include:

- overview;
- travel;
- household;
- media.

Do not add pages simply to fill space.

---

## 5.5 — Interactive flight map

Add an interactive map or equivalent live-position visualization only if the selected flight provider and hardware support it well.

### Phase 5 exit

Interaction adds value without turning the screen into a conventional desktop application.

---

# Phase 6 — Household Intelligence

**Goal:** make the dashboard context-aware and capable of deciding what deserves attention.

**Exit condition:** the dashboard can change its information emphasis based on household context without sacrificing predictability.

## 6.1 — Dashboard state model

Establish a lightweight state model such as:

- `normal`;
- `morning`;
- `travel`;
- `evening`;
- `alert`.

Do not build an unnecessarily complex rules engine.

---

## 6.2 — Event importance model

Define how domain events contribute to current information priority.

Examples:

- imminent calendar event;
- delayed flight;
- severe weather;
- commute departure recommendation.

---

## 6.3 — Context-aware presentation

Adjust layout/prominence based on context.

Examples:

- morning → calendar/weather/traffic;
- travel day → flight/traffic/weather;
- evening → dinner/media/weather.

---

## 6.4 — Automatic mode changes

Transition between states without requiring manual interaction where confidence is high enough.

---

## 6.5 — Household intelligence refinements

Only after the state model is proven should the project consider additional domains such as:

- household tasks;
- groceries;
- home automation;
- media/Plex;
- utilities;
- internet/service health.

### Phase 6 exit

The dashboard behaves like a context-aware household information surface rather than a static widget grid.

---

# Later candidates

These ideas are intentionally outside the committed execution order until household usage demonstrates value:

- additional display clients;
- browser/mobile client;
- web-based settings/config UI (module options such as commute addresses/route preferences, plus household settings such as display names) — raised during 1.4; deferred until a concrete need justifies the persistence/authentication surface;
- household tasks;
- groceries;
- Plex/media;
- home automation;
- utilities/energy;
- internet/service health;
- other home/server integrations.

### 1.6 household observation candidates (2026-08-17)

Captured from real household use of the baseline dashboard (see `docs/roadmap/work-log.md` → "Observations — 1.6 record" for verbatim answers). Backlog only — **do not implement without a new work item.** Phase mappings are indicative.

- **Scale back overall type and move the clock off-center** — "everything is too big it can be scaled back slightly"; clock/date too big and should move away from the center. Revises the 1.5 clock-as-centered-Tier-1-anchor decision. → Phase 3 (3.1 design tokens / 3.2 layout redesign).
- **Replace the calendar's flat list with date-range segmentation** — "Today" / "This week" / "This month" sections, no repeated events. User flagged the calendar needs a full review eventually ("down the road"). → later candidates / Phase 3 presentation.
- **Commute: show time added by traffic** — delta vs. free-flow time per commute. → later candidates (needs a data source beyond the Distance Matrix ETA).
- **Commute: surface traffic causes** — accidents, construction, congestion, so the household can avoid congestion. → later candidates (provider research required before commitment; related to Phase 5 detail views).
- **Remove/dislike the list fade-out gradient** — calendar/commute fade; "If it is going to take that space, it might as well just show all the data". → Phase 3 (3.1 / 3.6).
- **Tap-to-expand detail views (natural expectations)** — weather: temperature over time, rain chance over time, pressure, wind for the touched day; calendar: event date, time, notes; commute: planned-route summary ("Taking {main_rd} then {next_main_rd}", no turn-by-turn) and traffic-cause detail. → Phase 5 (5.2 tap-to-expand / 5.3 detail views).

### Phase 3 exit review residual (2026-08-18)

Raised during the Phase 3 exit review (see `docs/roadmap/work-log.md` → "Phase 3 exit review record"). Backlog only — **do not implement without a new work item.**

- **Bottom-band flight layout / overlay** — more than one row of flight cards pushes the bottom band upward so it can overlay the weather/calendar regions (observed in mock mode with the 8-flight coverage set). **User-approved mitigation (applied):** track a single flight (`config/config.js` `flights[]` → one ident, AC123; WS654 removed) so provider mode shows one card. The layout itself is **not** fixed — the user plans a deeper dive into these components once the committed roadmap steps are done. Deferred options to evaluate then: cap/wrap the flight strip so the band never overlays other regions, or a multi-flight presentation that fits the band (e.g. horizontal scroll/compact rows). → later candidates / new numbered item after the user's deeper component review.
- **Deeper component dive (user-stated plan)** — the user will review the flight (and calendar) components in depth "once we get through the steps that we already have planned" (i.e. after the committed roadmap items). Calendar full review was already flagged in 1.6 (segmentation backlog line above); the flight component dive is new. → later candidates.

When a later candidate becomes a real requirement, create a focused feature document and add a numbered work item rather than inserting ad-hoc implementation into an existing task.

---

# Escalation and stopping rules

An agent should stop and ask the user instead of silently choosing a direction when a decision would materially affect:

- security or public exposure;
- external provider choice with meaningful cost/privacy/licensing implications;
- data ownership or retention;
- persistent storage architecture;
- multi-display capability;
- future touch/interactive capability;
- core MagicMirror/server/client topology;
- major dependency strategy;
- a conflict between project documents.

Routine implementation choices should follow the existing documentation without asking for unnecessary confirmation.

# Recommended model allocation

Model selection should be based on reasoning burden, not phase number alone.

- **DeepSeek V4 Flash:** default implementation model for routine coding, tests, styles, wiring, and incremental fixes.
- **DeepSeek V4 Pro:** preferred for initial architecture, cross-cutting refactors, complex debugging, provider selection, major data-contract work, and tasks where the agent has failed repeatedly.

Do not use a more expensive model merely because a task belongs to a later phase.
