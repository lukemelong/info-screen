# Phase 2 — Flight Status

## Objective

Build the first high-value custom domain module around household travel information.

## User outcome

When the household member is traveling, the dashboard should make it easy to answer:

- What flight is this?
- Where is it going?
- Has it departed?
- Is it delayed?
- What is the estimated arrival time?
- Where is the aircraft when live position is available?

## Functional states

At minimum:

1. upcoming
2. boarding
3. departed / enroute
4. delayed
5. landed
6. cancelled or materially disrupted, when provider data supports it
7. provider unavailable / stale data

## Presentation examples

### Upcoming

```text
AC123
Montréal -> Toronto
Departure 5:30 PM
Gate B12
```

### Enroute

```text
AC123
IN FLIGHT
ETA 8:12 PM
1h 04m remaining
```

### Delayed

```text
AC123
DELAYED 47 MIN
New departure 6:17 PM
```

### Landed

```text
AC123
LANDED
Toronto 8:13 PM
```

## Technical expectations

- provider credentials are server-side
- API response is normalized before presentation when practical
- polling interval respects provider limits
- last-known data may be displayed with a stale indicator
- provider failure does not crash MagicMirror
- UI does not depend on provider-specific field names

## Future compatibility

Leave room for:

- live map
- gate/terminal
- boarding state
- delay reasoning
- connection information
- automatic travel-mode prominence

Do not implement a full airline-travel platform in this phase.

## Exit criteria

A real household flight can be configured and tracked reliably enough to be useful without requiring manual dashboard rearrangement for each state.
