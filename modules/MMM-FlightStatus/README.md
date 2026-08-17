# MMM-FlightStatus

A MagicMirror² module for the Kitchen Dashboard that shows at-a-glance flight
status for the household's tracked flights.

It renders one compact two-line card per flight, e.g.:

```
Flights
AC123 · YUL → YYZ     AC118 · YUL → YVR     UA712 · YOW → EWR
Departure 18:30       In flight · ETA 19:12  Delayed 47 min · New departure 19:17
```

**Phase 2 status (roadmap 2.3):** the module loads and, depending on
configuration, serves either **live FlightAware AeroAPI data** (provider mode)
or the deterministic **mock data** set covering every flight state (mock
mode). Basic lookup is implemented; polling/caching (2.7) and full provider
normalization (2.4) are not yet — see "Roadmap notes".

## Security

- The **AeroAPI key** is read server-side from the `AEROAPI_KEY` environment
  variable by the node helper and is **never** placed in the module config or
  shipped to the browser (see [ADR-006](../../docs/decisions/architecture-decisions.md)
  and [ADR-010](../../docs/decisions/architecture-decisions.md)).
- Mock mode performs **no network requests at all** — no account, no key, and
  no FlightAware signup needed.

## Configuration

### `.env` (git-ignored, private)

```
# FlightAware AeroAPI key (server-side only). When set and the module config
# has mock: false, the module queries the provider for the tracked flights.
# When unset, the module runs in mock mode (or is omitted entirely — below).
AEROAPI_KEY=

# Mock-mode review: set to 1 to include the module with deterministic mock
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
      mock: !process.env.AEROAPI_KEY, // mock until a provider key exists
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
| `mock` | boolean | `true` | `true` → deterministic mock data; `false` (with `AEROAPI_KEY` set) → live provider lookups |
| `flights` | array | `[]` | Tracked flights: `{ id, origin, destination }` — `id` is the flight ident queried on AeroAPI (IATA or ICAO, e.g. `AC123`). Mock mode serves its own state-coverage set |
| `animationSpeed` | number | `1000` | DOM update animation in ms |

### Env vars (in `.env`)

| Variable | Description |
|----------|-------------|
| `AEROAPI_KEY` | FlightAware AeroAPI key (server-side only; enables provider mode) |
| `FLIGHT_STATUS_MOCK` | Set to `1` to include the module in mock mode for review |

## Internal flight state shape

This is the normalization contract for roadmap 2.4 — provider data is mapped
onto this shape, and the UI depends only on it:

```js
{
  id: "ACA123-1786949713-airline-1342p",  // stable identifier (fa_flight_id in provider mode)
  airline: "AC",                          // display name (full names land in 2.4)
  flightNumber: "AC123",
  origin: "YYZ",                          // IATA code
  originName: "Toronto Pearson Int'l",    // optional display name
  destination: "YVR",
  destinationName: "Vancouver Int'l",
  status: "scheduled",                    // one of:
                                          //   scheduled | boarding | departed | enroute
                                          //   | delayed | landed | cancelled | unknown
  scheduledDeparture: "2026-08-19T22:30:00.000Z",  // ISO (UTC); nullable
  scheduledArrival: "2026-08-19T03:35:00.000Z",    // ISO (UTC); nullable
  estimatedDeparture: null,               // ISO; nullable (used when delayed)
  estimatedArrival: null,                 // ISO; nullable
  actualDeparture: null,                  // ISO; nullable
  actualArrival: null,                    // ISO; nullable
  delayMinutes: null,                     // number; nullable
  gate: "D40",                            // string; nullable
  terminal: "1",                          // string; nullable
  position: null                          // { lat, lon }; nullable (live-map seam, 5.5)
}
```

## Provider mode (live data)

Enabled when the module config has `mock: false` **and** `AEROAPI_KEY` is set.
The node helper queries `GET /flights/{ident}` server-side for every entry in
`flights[]`, once per client init (no polling yet — that is roadmap 2.7), and
maps the responses onto the shape above.

Verified behavior (2026-08-17, live queries):

- `id` may be an IATA (`AC123`) or ICAO (`ACA123`) ident; both return HTTP 200.
- The response's `flights[]` holds up to 15 records (one AeroAPI result set,
  $0.005) sorted by `scheduled_out` **descending** — the **first record is the
  next/current occurrence**, which is what provider mode uses.
- An unknown/never-heard-of ident returns HTTP 200 with an **empty**
  `flights[]`; the tracked flight degrades to `unknown` ("Status unavailable").
- An invalid key returns HTTP 401 → `FLIGHT_ERROR`, last-good payload kept.
- Status mapping is minimal for now: the `cancelled` flag → `cancelled`, the
  `Scheduled` text → `scheduled`; all other provider statuses degrade to
  `unknown` until 2.4's full normalization.

## Mock data path

The test/review path is **mock mode**:

1. Set `FLIGHT_STATUS_MOCK=1` in `.env` (or set `AEROAPI_KEY` and keep
   `mock: true` in the module config).
2. Start the dashboard (`npm start` / `npm run dev`) and open
   `http://localhost:8080`.
3. The node helper (`node_helper.js`) serves the deterministic set from
   `mock-data.js` — one flight per internal status — over the same
   `FLIGHT_DATA` socket notification the provider path uses.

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

- Provider outage, invalid key, rate limit, or timeout → `FLIGHT_ERROR` (the
  client shows a dimmed `Flight status unavailable` when it has no data yet);
  MagicMirror stays alive.
- A single unknown ident (HTTP 200, empty `flights[]`) → that flight renders
  as a dimmed `Status unavailable` line; the rest of the strip is unaffected.
- The last good payload is retained by the node helper (`lastData`) and
  re-sent to a reconnecting client (the seam for roadmap 2.7).
- Requests are spaced per client init only (no timers), staying far below
  AeroAPI Personal's 10 result sets/min and the $5/month free credit
  (see ADR-010).

## Roadmap notes

- **2.3 (this session)** — AeroAPI provider integration: server-side key
  handling, one lookup per configured flight per init, `FLIGHT_DATA` /
  `FLIGHT_ERROR`, last-good retention, per-flight degradation.
- **2.4** — full normalization: map every AeroAPI status (boarding, enroute,
  departed, delayed, landed, diverted…) onto the internal statuses, airline
  display names, and delay reasoning.
- **2.5/2.6** — at-a-glance display requirements and intentional per-state
  presentation (the current state lines are the starting point).
- **2.7** — refresh interval, stale-data handling, and rate limits (must stay
  well within the AeroAPI Personal free credit — see ADR-010). The helper
  intentionally has no timers yet.
