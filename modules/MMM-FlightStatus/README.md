# MMM-FlightStatus

A MagicMirror² module for the Kitchen Dashboard that shows at-a-glance flight
status for the household's tracked flights.

It renders one compact two-line card per flight, e.g.:

```
Flights
AC123 · YUL → YYZ     AC118 · YUL → YVR     UA712 · YOW → EWR
Departure 18:30       In flight · ETA 19:12  Delayed 47 min · New departure 19:17
```

**Phase 2 status (roadmap 2.2, skeleton):** the module loads, renders
deterministic **mock data** covering every flight state, and has the
server-side seams for the FlightAware AeroAPI integration. The real provider
integration (roadmap 2.3), normalization (2.4), presentation polish (2.6),
and polling/caching (2.7) are not implemented yet — see "Roadmap notes".

## Security

- The **AeroAPI key** (when it exists, from roadmap 2.3) is read server-side
  from the `AEROAPI_KEY` environment variable and is never placed in the
  module config or shipped to the browser (see
  [ADR-006](../../docs/decisions/architecture-decisions.md) and
  [ADR-010](../../docs/decisions/architecture-decisions.md)).
- The skeleton performs **no network requests at all** — mock mode needs no
  account, no key, and no FlightAware signup.

## Configuration

### `.env` (git-ignored, private)

```
# FlightAware AeroAPI key (server-side only). Not needed for the skeleton —
# only for roadmap 2.3 provider integration. When unset, the module runs in
# mock mode (or is omitted entirely — see below).
AEROAPI_KEY=

# Skeleton review: set to 1 to include the module with deterministic mock
# data (no account needed). When unset and AEROAPI_KEY is unset, the module
# is omitted from the dashboard.
FLIGHT_STATUS_MOCK=1
```

### `config/config.js` (version-controlled, non-private)

```js
if (process.env.AEROAPI_KEY || process.env.FLIGHT_STATUS_MOCK === "1") {
  modules.push({
    module: "MMM-FlightStatus",
    header: "Flights",
    position: "bottom_bar",
    config: {
      timezone: "America/Toronto",
      mock: !process.env.AEROAPI_KEY, // mock until the provider key exists
      flights: [
        { id: "AC123", origin: "YUL", destination: "YYZ" },
        { id: "WS654", origin: "YOW", destination: "YYC" }
      ]
    }
  });
}
```

### Client-config options (in `config/config.js`)

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `timezone` | string | `"America/Toronto"` | IANA timezone used to format times |
| `mock` | boolean | `true` | Serve mock data (skeleton). Set to `false` (with `AEROAPI_KEY` set) for provider mode in 2.3+ |
| `flights` | array | `[]` | Tracked flights: `{ id, origin, destination }`. Used by provider mode (2.3+); mock mode serves its own state-coverage set |
| `animationSpeed` | number | `1000` | DOM update animation in ms |

### Env vars (in `.env`)

| Variable | Description |
|----------|-------------|
| `AEROAPI_KEY` | FlightAware AeroAPI key (server-side only; provider mode arrives in 2.3) |
| `FLIGHT_STATUS_MOCK` | Set to `1` to include the module in mock mode for the skeleton review |

## Internal flight state shape

This is the normalization contract for roadmap 2.4 — provider data is mapped
onto this shape, and the UI depends only on it:

```js
{
  id: "mock-ac123",              // stable identifier
  airline: "Air Canada",         // display name
  flightNumber: "AC123",
  origin: "YUL",                 // IATA code
  originName: "Montréal-Trudeau (YUL)",   // optional display name
  destination: "YYZ",
  destinationName: "Toronto Pearson (YYZ)",
  status: "scheduled",           // one of:
                                 //   scheduled | boarding | departed | enroute
                                 //   | delayed | landed | cancelled | unknown
  scheduledDeparture: "2026-08-17T21:00:00.000Z",  // ISO (UTC); nullable
  scheduledArrival: "2026-08-17T23:00:00.000Z",    // ISO (UTC); nullable
  estimatedDeparture: null,      // ISO; nullable (used when delayed)
  estimatedArrival: null,        // ISO; nullable
  actualDeparture: null,         // ISO; nullable
  actualArrival: null,           // ISO; nullable
  delayMinutes: null,            // number; nullable
  gate: "B12",                   // string; nullable
  terminal: "1",                 // string; nullable
  position: null                 // { lat, lon }; nullable (live-map seam, 5.5)
}
```

## Mock data path

The skeleton's test/review path is **mock mode**:

1. Set `FLIGHT_STATUS_MOCK=1` in `.env` (or set `AEROAPI_KEY`), and keep
   `mock: true` in the module config.
2. Start the dashboard (`npm start` / `npm run dev`) and open
   `http://localhost:8080`.
3. The node helper (`node_helper.js`) serves the deterministic set from
   `mock-data.js` — one flight per internal status — over the same
   `FLIGHT_DATA` socket notification the provider path will use.

The mock set covers every Phase 2 functional state:

| Status | Flight | Renders as |
|--------|--------|------------|
| `scheduled` (upcoming) | AC123 YUL → YYZ | `Departure 18:30 · Gate B12` |
| `boarding` | WS654 YOW → YYC | `Boarding · Gate C3` |
| `departed` | AC456 YYZ → YOW | `Departed 18:05` |
| `enroute` | AC118 YUL → YVR | `In flight · ETA 19:12` |
| `delayed` | UA712 YOW → EWR | `Delayed 47 min · New departure 19:17` |
| `landed` | LH447 FRA → YOW | `Landed 20:13` |
| `cancelled` | AC888 YYZ → YUL | `Cancelled` |
| `unknown` | QF9 PER → LHR | `Status unavailable` |

Times are computed relative to the current time (so values are always
plausible), but the **states are fixed**, making rendering deterministic.
`mock-data.js` has no MagicMirror dependencies, so tests (e.g. roadmap 2.9)
can require it directly and can pass a fixed `now` for full determinism.

The module-level error path (provider down / no data) is handled by the client
too: `FLIGHT_ERROR` with no data on screen renders a dimmed
`Flight status unavailable` — the dashboard never breaks.

## Failure behavior

- Missing data / provider errors degrade to a dimmed `Status unavailable`
  line or `Flight status unavailable` module state — never a crash.
- The last good payload is retained by the node helper (`lastData`) as the
  seam for re-sending to a reconnecting client (roadmap 2.7).
- The skeleton makes no network requests, so there is no failure mode from
  provider outages yet.

## Roadmap notes

- **2.3** — connect FlightAware AeroAPI through `node_helper.js`
  (`process.env.AEROAPI_KEY`, server-side only), query the configured
  `flights[]`, and reply with `FLIGHT_DATA`/`FLIGHT_ERROR`.
- **2.4** — map AeroAPI responses onto the shape above; unmapped statuses
  become `unknown`.
- **2.5/2.6** — at-a-glance display requirements and intentional per-state
  presentation (the skeleton's state lines are the starting point).
- **2.7** — refresh interval, stale-data handling, and rate limits (must stay
  well within the AeroAPI Personal free credit — see ADR-010). The skeleton
  intentionally has no timers.
