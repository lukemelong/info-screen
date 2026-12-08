# Delivery Roadmap

The roadmap is intentionally phased. Each phase should be completed in small, demonstrable increments.

## Phase 0 — Foundation

Goal: establish a reliable development and runtime foundation.

Key outcomes:

- repository structure
- MagicMirror server-only deployment on a home server
- Raspberry Pi/browser display client
- reliable startup/restart
- LAN-only access
- baseline diagnostics

Depends on: none.

## Phase 1 — Baseline Dashboard

Goal: make the screen immediately useful with low-risk existing modules.

Key outcomes:

- clock/date
- weather
- shared calendar
- initial traffic/commute information
- sensible initial layout

Depends on: Phase 0.

## Phase 2 — Flight Status

Goal: build the first meaningful custom domain integration.

Key outcomes:

- flight tracking module
- server-side provider integration
- normalized flight state
- states for upcoming/boarding/enroute/delayed/landed/error
- useful at-a-glance presentation

Depends on: Phase 1.

## Phase 3 — Cohesive Dashboard

Goal: stop treating the UI as a collection of modules and establish a shared visual/priority system.

Key outcomes:

- design tokens/styles
- information hierarchy
- conditional prominence
- transitions and state presentation
- improved overall layout

Depends on: Phase 2.

## Phase 4 — Home Information Service

Goal: extract shared integration/data concerns when justified by actual usage.

Key outcomes:

- normalized domain APIs
- caching
- shared service boundaries
- data reuse across modules/clients

Depends on: real pain points observed through earlier phases.

## Phase 5 — Interaction

Goal: add touch/interaction without replatforming.

Key outcomes:

- touch-friendly components
- module expansion
- detail views
- navigation
- interactive flight map or similar high-value interaction

Depends on: Phase 3; Phase 4 as useful.

## Phase 6 — Household Intelligence

Goal: make the dashboard context-aware.

Key outcomes:

- mode/state model
- event importance scoring/prioritization
- travel/morning/evening/alert modes
- automatic information reshaping

Depends on: Phase 3 and useful domain data from Phases 2–4.

## Later candidates

These are intentionally not committed to a near-term phase order:

- household tasks
- groceries
- Plex/media
- home automation
- utilities
- internet/service health
- additional display clients
- browser/mobile client

## Phase selection rule

Work on the earliest incomplete phase unless the user explicitly redirects. Within a phase, choose the smallest incomplete feature that unlocks or validates the next useful behavior.

## Do not optimize for theoretical completeness

Real household usage should shape later priorities. A feature that is technically interesting but not useful in practice should not outrank a small improvement that makes the dashboard more valuable every day.
