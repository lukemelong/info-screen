# Information Hierarchy and UX Direction

## Core UX problem

A kitchen dashboard has limited attention and physical space. It should not behave like a desktop dashboard where every metric is permanently visible.

## Information tiers

### Tier 1 — always visible

- current time
- date
- current weather/temperature

### Tier 2 — normally visible

- next calendar events
- short forecast
- traffic/commute summary

### Tier 3 — conditional/high priority

- active or imminent flights
- significant delays
- severe weather
- imminent appointments
- household alerts

### Tier 4 — interactive/detail view

- full calendar
- flight map and details
- household tasks
- grocery information
- home controls
- media information

## Contextual modes

The eventual dashboard may support modes such as:

- normal
- morning
- travel
- evening
- alert
- quiet

A mode should change presentation priority, not create an entirely separate application.

## Example morning state

```text
GOOD MORNING
7:42 AM

Weather: 17°C

TODAY
08:30  Work
12:00  Lunch
18:30  Dinner

TRAFFIC
32 min to work

TRAVEL
Flight AC123 departs 5:30 PM
```

## Example travel state

The active flight may temporarily dominate the screen:

```text
TRAVEL TODAY

AC123
Montréal -> Toronto

BOARDING
Gate B12
Departure in 42 minutes
```

The system should eventually be able to decide that an active flight is more important than ordinary traffic information without requiring the user to manually rearrange the screen.

## Interaction direction

Initial version is display-first/read-only. Future versions may add touch.

Potential interaction patterns:

- tap a module to expand it
- swipe between dashboard pages
- open a detail overlay
- interact with an embedded map
- dismiss non-critical alerts

Hardware selection should preserve the ability to use a touchscreen later.

## Visual design principle

The dashboard should feel like one cohesive household product rather than a pile of unrelated MagicMirror modules. Shared typography, spacing, severity states, transitions, and layout rules should eventually unify custom modules.
