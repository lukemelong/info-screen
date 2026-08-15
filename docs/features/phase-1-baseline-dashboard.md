# Phase 1 — Baseline Dashboard

## Objective

Use the platform to create the first genuinely useful household dashboard without prematurely writing every integration from scratch.

## Features

### 1.1 Clock/date

Requirements:

- current local time
- day/date
- visually prominent but not dominant
- resilient to timezone/time changes

### 1.2 Weather

Requirements:

- current conditions
- current temperature
- high/low or useful short forecast
- graceful provider failure state

Keep provider choice separate from UI assumptions.

### 1.3 Shared calendar

Requirements:

- shared household calendar
- next relevant events
- readable times
- indication of all-day events when relevant
- configurable number of events

MagicMirror's calendar ecosystem should be evaluated before custom calendar implementation. The project should take advantage of built-in calendar capabilities where they satisfy requirements.

### 1.4 Traffic/commute

Requirements:

- common commute summary
- useful estimated duration
- provider errors do not break the rest of the dashboard
- avoid frequent polling beyond provider limits

### 1.5 Initial layout

Use the information hierarchy document. The first layout should establish regions rather than final branding.

A reasonable conceptual layout is:

```text
+--------------------------------------------------+
|                     TIME                         |
|                                                  |
|  WEATHER                 TODAY                   |
|                                                  |
|                         CALENDAR                 |
|                                                  |
|  TRAFFIC                                       |
|                                                  |
|  FUTURE: FLIGHT / ALERT REGION                 |
+--------------------------------------------------+
```

## Validation

Use the screen for real household observation before over-polishing. Record what gets ignored, what is too dense, and what information is repeatedly desired but absent.

## Exit criteria

Phase 1 is complete when the display is useful on an ordinary day without requiring custom flight functionality.
