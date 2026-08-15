# Phase 5 — Interaction

## Objective

Add useful interaction to the display while preserving the server-centric architecture.

## Candidate interactions

- tap a module to expand
- tap flight to open details
- interactive flight map
- swipe between dashboard pages
- open a household detail view
- dismiss an alert when appropriate

## Interaction principles

- touch targets must be readable and forgiving
- read-only glance experience remains useful
- interactions must not require deep navigation for common information
- a browser client without touch must still function where practical

## Technical direction

Interaction lives primarily in the presentation layer. Server-side business logic remains server-side.

## Hardware consideration

The physical display should ideally be touchscreen-capable even if the first version does not use touch.

## Exit criteria

The dashboard provides at least one interaction that materially improves usefulness and does not make the display frustrating to use.
