# MMM-FlightStatus

A MagicMirror² module for the Kitchen Dashboard that shows at-a-glance flight
status for the household's tracked flights.

It renders one compact two-line card per flight, e.g.:

```
Flights
Air Canada · AC123 · YUL → YYZ     Air Canada · AC118 · YUL → YVR     United · UA712 · YOW → EWR
Departure 18:30                    In flight · ETA 19:12             Delayed 47 min · New departure 19:17
```

The identity line (roadmap 2.5) shows the **airline display name** as a dimmed
prefix, then the flight number and `origin → destination` IATA codes; the
state line carries the current state and the operative time for that state
(scheduled time for upcoming flights, ETA for in-flight, new departure for
delayed, actual time for departed/landed). Missing fields degrade per
segment — a flight without an airline simply drops the prefix (e.g.
`AC123 · YUL → YYZ`) and never breaks layout.

**Phase 2 status (roadmap 2.6/2.7/2.8):** the module loads and, depending on
configuration, serves either **live FlightAware AeroAPI data** (provider mode)
or the deterministic **mock data** set covering every flight state (mock
mode). Provider responses are fully normalized onto the internal statuses,
with airline display names and delay reasoning (2.4); the client renders the
at-a-glance content (2.5) with an intentional per-state presentation (2.6).
The node helper now **refreshes the provider on a state-aware timer, keeps
last-known data (marked stale) through provider failures, and backs off
exponentially on errors** (2.7) — see "Refresh and caching behavior (2.7)".
The client adds the **household-useful at-a-glance content** (2.8): a bright
departure countdown for flights departing within the imminent window,
enroute remaining time, landed late/early detail, and a dimmed "Stale" tag
when the payload is stale — see "Flight UX (roadmap 2.8)".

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
| `flights` | array | `[]` | Tracked flights: `{ id }` required, `origin`/`destination` **optional fallbacks**. `id` is the flight ident queried on AeroAPI (IATA or ICAO, e.g. `AC123`/`ACA123`). The provider always supplies origin/destination for real flights; the config values are shown only on the "Status unavailable" card when the provider has no data for the ident (they keep that card identifiable instead of `? → ?`). Mock mode serves its own state-coverage set |
| `updateInterval` | number (min) | `120` | Quiescent refresh cadence (2.7): no flight is travel-relevant (far-future scheduled / landed / cancelled / unknown). See "Refresh and caching behavior (2.7)" for the budget reconciliation |
| `activeUpdateInterval` | number (min) | `10` | Travel-mode refresh cadence (2.7): any flight is boarding / departed / enroute / delayed, or scheduled to depart within `imminentWindow` |
| `imminentWindow` | number (min) | `60` | A `scheduled` flight departing within this window counts as travel-relevant → travel-mode cadence (2.7); the **client uses the same window** to render a bright departure countdown on that flight (2.8) |
| `staleAfterMinutes` | number (min) | `15` | Age of the last successful provider fetch after which replayed data is marked `stale: true` (2.7) |
| `errorBackoffInitialMinutes` | number (min) | `5` | First retry delay after a provider failure; doubles per consecutive failure (2.7) |
| `errorBackoffMaxMinutes` | number (min) | `60` | Error-backoff cap — consecutive failures never retry faster than this (2.7) |
| `animationSpeed` | number | `1000` | DOM update animation in ms |

The 2.7 cadence options are **read by the node helper from the module config
with the defaults above**; `config/config.js` was not wired to set them yet
(they take effect as soon as a household adds them to the module's `config`
block).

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
  airline: "Air Canada",                  // display name (operator_iata -> name, 2.4)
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
`flights[]` and maps the responses onto the shape above. Since 2.7 it also
**re-queries on a state-aware refresh timer** (see "Refresh and caching
behavior (2.7)") — immediately on client init/reconnect, then on the cadence
the current flight states call for.

Verified behavior (2026-08-17, live queries):

- `id` may be an IATA (`AC123`) or ICAO (`ACA123`) ident; both return HTTP 200.
- The response's `flights[]` holds up to 15 records (one AeroAPI result set,
  $0.005) sorted by `scheduled_out` **descending**. Provider mode picks the
  **most relevant occurrence** (2.4): the in-air/taxiing record first, then a
  disrupted-but-uncompleted one (boarding / delayed at the gate / cancelled),
  then the next upcoming occurrence, then the most recent completed one. The
  old `flights[0]` rule returned the *furthest-future* record (e.g. for the
  daily AC509 it was two days out while today's flight was taxiing — verified
  live 2026-08-17).
- An unknown/never-heard-of ident returns HTTP 200 with an **empty**
  `flights[]`; the tracked flight degrades to `unknown` ("Status unavailable").
- An invalid key returns HTTP 401 → `FLIGHT_ERROR`, last-good payload kept.

### Status normalization (2.4)

Every provider status is translated onto the internal statuses — the UI never
sees provider terminology. The provider's `status` text is the primary
signal; `cancelled`/`diverted` booleans are corroborating flags. Per the
upstream OpenAPI spec, `cancelled` means "no longer being tracked by
FlightAware" (not always an airline cancellation), so the *text* "Cancelled"
is authoritative and the bare flag is only trusted when no status text exists.
`diverted` has no internal status and degrades to `unknown` (roadmap:
unmapped provider states degrade safely).

| Provider status (verified live unless noted) | Internal status |
|----------------------------------------------|-----------------|
| `Scheduled` | `scheduled` |
| `Scheduled / Delayed`, `Delayed` | `delayed` |
| `Boarding`, `Boarding / Delayed` (pattern; not observed live) | `boarding` |
| `Departed`, `Departed / Delayed` (pattern) | `departed` |
| `Taxiing / Left Gate` | `departed` |
| `En Route`, `En Route / On Time`, `En Route / Delayed` | `enroute` |
| `Landed / Taxiing`, `Arrived`, `Arrived / Delayed`, `Arrived / Gate Arrival` | `landed` |
| `Cancelled` (text), or bare `cancelled` flag with no text | `cancelled` |
| `Diverted` (text or flag), `Position Only`, anything new/unmapped | `unknown` |

Delayed variants keep their *progress* state (`boarding` / `departed` /
`enroute` / `landed`) — the client's delayed presentation ("Delayed X min ·
New departure …") is pre-departure-oriented — and the delay magnitude is
carried in `delayMinutes`. `Scheduled / Delayed` and standalone `Delayed`
map to the internal `delayed` status (the "materially disrupted" state from
the Phase 2 feature doc).

**Delay rule:** `delayMinutes` prefers the provider's `departure_delay`
(seconds → minutes, rounded; negative = early, per the OpenAPI spec), and
falls back to `estimated_out − scheduled_out` when it is absent. It is `null`
when neither signal exists.

**Airline names:** `airline` is the display name looked up from
`operator_iata` against a small curated map (Air Canada, WestJet, …; no new
dependency). Unknown codes fall back to the code itself, then the ICAO code.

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
| `scheduled` (upcoming) | AC123 YUL → YYZ | `Air Canada · AC123 · YUL → YYZ` / `Departure 18:30 · Gate B12` |
| `boarding` | WS654 YOW → YYC | `WestJet · WS654 · YOW → YYC` / `Boarding · Gate C3` |
| `departed` | AC456 YYZ → YOW | `Air Canada · AC456 · YYZ → YOW` / `Departed 18:05` |
| `enroute` | AC118 YUL → YVR | `Air Canada · AC118 · YUL → YVR` / `In flight · ETA 19:12 · 1h 30m remaining` |
| `delayed` | UA712 YOW → EWR | `United · UA712 · YOW → EWR` / `Delayed 47 min · New departure 19:17` |
| `landed` | LH447 FRA → YOW | `Lufthansa · LH447 · FRA → YOW` / `Landed 20:13` |
| `cancelled` | AC888 YYZ → YUL | `Air Canada · AC888 · YYZ → YUL` / `Cancelled` |
| `unknown` | QF9 PER → LHR | `Qantas · QF9 · PER → LHR` / `Status unavailable` |

Times are computed relative to the current time (so values are always
plausible), but the **states are fixed**, making rendering deterministic.
`mock-data.js` has no MagicMirror dependencies, so tests (e.g. roadmap 2.9)
can require it directly and can pass a fixed `now` for full determinism.

## State presentation (roadmap 2.6)

Each internal status has an intentional presentation, readable at a glance
from the kitchen and staying within the shared palette and type scale
(`docs/ux/design-rules.md` — no new colors/sizes/gaps):

| Status | Renders as (state line) | Emphasis |
|--------|--------------------------|----------|
| `scheduled` (upcoming) | `Departure 17:15 · Gate A12` | dimmed, sentence case — calm |
| `boarding` | `Boarding · Gate C3` | lead **bright** — attention |
| `departed` | `Departed 07:35` | dimmed — transitional |
| `enroute` | `In flight · ETA 09:30` | lead + ETA **bright** — attention |
| `delayed` | `Delayed 47 min · New departure 09:47` | magnitude **bright**, new departure dimmed |
| `landed` | `Landed 07:00` | dimmed — calm completion |
| `cancelled` | `Cancelled` | **bright** — terminal attention |
| `unknown` | `Status unavailable` | dimmed — understandable fallback |

Attention state words (`boarding`, `enroute`, `delayed`, `cancelled`) render
**bright + bold + uppercase** (`IN FLIGHT`, `DELAYED 47 MIN`, `BOARDING`,
`CANCELLED`) via the module-scoped rule
`.MMM-FlightStatus .mmm-flightstatus-state .bright`; calm states stay dimmed
sentence case. The enroute ETA is emphasized alongside the state word because
it is the single most useful number for an in-air flight; the delayed
magnitude is part of the bright lead with the new departure as dimmed detail.

The module-level error path (provider down / no data) is handled by the client
too: `FLIGHT_ERROR` with no data on screen renders a dimmed
`Flight status unavailable` — the dashboard never breaks.

## Flight UX (roadmap 2.8)

Household-useful at-a-glance content, built **only from the normalized shape**
(no provider calls, no new fields). The 2.6 state lines above remain, with
these refinements and additions:

| Status | 2.8 change | Renders as |
|--------|-----------|------------|
| `scheduled` — **imminent** (departure within `imminentWindow`, default 60 min) | The departure countdown becomes the bright lead (`DEPARTS IN 45M`); wall-clock time and gate stay dimmed detail | `Departs in 45m · 17:15 · Gate A12` |
| `scheduled` — far-future | unchanged (calm dimmed 2.6 line) | `Departure 17:15 · Gate A12` |
| `boarding` / `departed` / `delayed` / `cancelled` / `unknown` | unchanged (2.6 presentation preserved; boarding keeps its attention lead — a countdown would clutter it) | — |
| `enroute` | adds a dimmed **remaining-time** duration after the bright ETA (the feature-doc "1h 04m remaining" target); hidden when the ETA is past or unknown | `In flight · ETA 09:30 · 1h 30m remaining` |
| `landed` | adds a dimmed **late/early** detail when `delayMinutes` is non-zero (signed; negative = early); null or 0 renders no segment | `Landed 07:00 · 26 min late` / `· 4 min early` |

Other 2.8 decisions:

- **Travel-imminent prominence is an emphasis-policy refinement (2.6 → 2.8):**
  an imminent `scheduled` flight joins the attention states (bright + bold +
  uppercase countdown lead) because "we need to move soon" is exactly when the
  household needs the flight at a glance. Far-future scheduled, departed,
  landed, and unknown stay dimmed — no 2.6 attention state regressed
  (boarding/enroute/delayed/cancelled lead bright as before).
- **Route summary stays the IATA codes** (`AC123 · YUL → YYZ` — the 2.5
  decision, reaffirmed): codes are the scannable form at 2–3 m for the
  household's own routes; `originName`/`destinationName` remain in the shape
  for future detail views (5.3), not the strip card.
- **Stale indicator:** when `FLIGHT_DATA` carries `stale: true` (a replayed
  payload older than the helper's `staleAfterMinutes` — the helper owns age
  detection; the client never measures fetchedAt age itself), the module body
  renders a dimmed **`Stale`** tag after the flight cards. Sizing reuses the
  state-line token (xsmall + dimmed) — no new CSS constants.
- **Live durations stay honest:** a per-minute tick
  (`refreshDynamicSegments`, wired in `start()`/`resume()`, cleared in
  `suspend()`) re-renders the module **only while** a visible card shows a
  minute-granular duration (imminent countdown or enroute remaining time), so
  the numbers track the clock between data refreshes without constant DOM
  churn.

The 2.8 content degrades exactly like everything else: a scheduled flight
without a departure time shows `Scheduled` (never a countdown), an enroute
flight without an ETA shows `In flight`, a landed flight without delay data
shows `Landed HH:mm`, and the sparse QF9 case is untouched.

## Refresh and caching behavior (2.7)

The node helper polls the provider on a **state-aware, config-driven timer**
and treats `lastData` as a **short-lived in-process cache** (replaced on every
successful fetch, replayed instantly to a reconnecting client, never
persisted — no database; multi-client sharing would be the conditional
Phase 4 service, not now).

### Cadence — travel mode vs quiescent

- **Travel mode** (`activeUpdateInterval`, default **10 min**): any tracked
  flight is `boarding` / `departed` / `enroute` / `delayed`, **or** a
  `scheduled` flight departs within `imminentWindow` (default **60 min**).
  The household is flying or about to fly — status matters now.
- **Quiescent** (`updateInterval`, default **120 min**): everything else
  (far-future scheduled, landed, cancelled, unknown). Status rarely changes;
  poll slowly.
- No refresh timer in **mock mode** (the deterministic set is rebuilt on
  every serve and re-serving adds nothing), and none when provider mode has
  an empty `flights[]` — the provider is **never polled unnecessarily**.

### Budget reconciliation (ADR-010)

`GET /flights/{ident}` costs **$0.005 per result set**; one refresh of N
tracked flights = N result sets. The Personal tier gives **$5/month free
credit ≈ 1,000 result sets** with a hard **10 result sets/min** cap.

| Mode | Cadence | Cost |
|------|---------|------|
| Quiescent (default 2 flights) | 120 min | 24 sets/day ≈ 730 sets/mo ≈ **$3.65** |
| Travel mode (default 2 flights) | 10 min | 6 refreshes/h = 12 sets/h; a 12-h travel day ≈ 144 sets ≈ **$0.72** |
| Typical household month (≈2 travel days + 28 quiet days) | — | 2 × 144 + 28 × 24 = 960 sets ≈ **$4.80** — within the free credit |
| Worst-case demand | — | 2 flights per 10-min refresh = **0.2 sets/min** vs the 10/min cap |

Error backoff caps outage retries at 60 min, so even a multi-day provider
outage cannot consume the credit. A single tracked flight halves every
figure.

### Stale data

Every `FLIGHT_DATA` payload carries a **`stale` marker** (new in 2.7;
`fetchedAt` is unchanged):

- Fresh successful fetch → `stale: false`.
- Replayed `lastData` (reconnect) → `stale: true` when the last successful
  fetch is older than `staleAfterMinutes` (default **15 min**); `false`
  otherwise. The replay always keeps the true `fetchedAt`.

The **client consumes the flag since 2.8**: `stale: true` renders the dimmed
`Stale` tag (see "Flight UX (roadmap 2.8)"). The client never measures
`fetchedAt` age itself — the helper owns age detection.

### Provider errors and backoff

- A failed refresh (invalid key, rate limit, provider 5xx, network error,
  timeout) keeps the last good payload on the client, sends `FLIGHT_ERROR`
  (unchanged contract), and increments a consecutive-failure streak.
- The next retry waits `errorBackoffInitialMinutes` (default 5) doubling per
  consecutive failure up to `errorBackoffMaxMinutes` (default 60):
  **5 → 10 → 20 → 40 → 60 → 60… min**. A successful fetch resets the streak
  and returns to the state-aware cadence. A 429 rate limit is treated like
  any provider error — the ladder protects the limit from there on.
- Provider failure never crashes MagicMirror; the module-level error text is
  unchanged (3.6 owns error/loading/empty-state polish).

## Failure behavior

- Provider outage, invalid key, rate limit, or timeout → `FLIGHT_ERROR` (the
  client shows a dimmed `Flight status unavailable` when it has no data yet);
  MagicMirror stays alive. The next retry follows the 2.7 error backoff
  (5 → 60 min cap), and the last known data stays on screen.
- A single unknown ident (HTTP 200, empty `flights[]`) → that flight renders
  as a dimmed `Status unavailable` line; the rest of the strip is unaffected.
- The last good payload is retained by the node helper (`lastData` — the
  short-lived 2.7 cache) and re-sent to a reconnecting client with a
  recomputed `stale` marker, so the screen never flashes back to loading.
- Requests respect AeroAPI Personal's limits by design: state-aware cadence
  (120 min quiescent / 10 min travel), a `fetching` guard against overlaps,
  and capped error backoff — far below the 10 result sets/min cap and the
  $5/month free credit (see ADR-010 and "Budget reconciliation" above).

## Testing (roadmap 2.9)

The flight feature has a committed, repeatable test suite. Run it from the
repo root (no running server, no API key needed):

```sh
npm test        # all suites, aggregated exit code
node test/flight-integration-2.9.test.js   # just the 2.9 integration suite
```

`npm test` runs every `test/*.test.js` in its own Node process via the
zero-dependency runner `test/run.js`:

| Suite | Asserts | Covers |
|-------|---------|--------|
| `flight-helper-2.4.test.js` | 50 | status normalization, delay rule, airline names, most-relevant-occurrence, provider flow |
| `flight-client-2.5.test.js` | 64 | identity line, per-status state lines, missing-field degradation |
| `flight-client-2.6.test.js` | 87 | per-state emphasis, CSS conventions, 2.5 regressions |
| `flight-helper-2.7.test.js` | 79 | state-aware cadence, stale marker, error backoff, timer lifecycle |
| `flight-client-2.8.test.js` | 124 | imminent countdown, enroute remaining, landed late/early, Stale tag, minute tick |
| `flight-integration-2.9.test.js` | 126 | provider-unavailable matrix (401/403/429/5xx/network/timeout), malformed/partial data (empty/non-array/missing `flights`, bad JSON, sparse records), full provider→normalize→render pipeline for every state, module-level failure surfaces |

**Live probes** (need a running server + real key; **not** part of `npm
test`): `node test/roundtrip-probe.js '<config-json>'` for a single
`FLIGHT_DATA`/`FLIGHT_ERROR`, and `node test/roundtrip-probe-2.7.js
'<config-json>' <expected-notifications>` to observe the replay-then-refetch
and timer-triggered refreshes. socket.io-client resolves from the vendored
MagicMirror install automatically.

## Roadmap notes

- **2.3** — AeroAPI provider integration: server-side key handling, one lookup
  per configured flight per init, `FLIGHT_DATA` / `FLIGHT_ERROR`, last-good
  retention, per-flight degradation.
- **2.4 (this session)** — full normalization: every provider status maps onto
  the internal statuses (table above), airline display names, the
  `departure_delay`-preferred delay rule, and the most-relevant-occurrence
  pick (in-air → disrupted-uncompleted → next upcoming → most recent
  completed).
- **2.5 (this session)** — at-a-glance display: the airline display name
  (dimmed prefix), flight number, origin → destination, scheduled time, and
  current state per flight, with missing fields degrading per segment (no
  broken layout — the QF9 sparse case proves the pattern).
- **2.6 (this session)** — intentional per-state presentation: attention
  states (boarding/enroute/delayed/cancelled) lead bright + bold + uppercase
  (the enroute ETA and the delayed magnitude are part of the emphasis); calm
  states (scheduled/departed/landed) and the unavailable fallback stay dimmed
  (see "State presentation (roadmap 2.6)" above).
- **2.7 (this session)** — refresh and caching behavior: state-aware refresh
  timer (120 min quiescent / 10 min travel, config-driven with documented
  defaults), `stale` marker on replayed lastData, exponential error backoff
  (5 → 60 min cap) that keeps the last good payload, and `lastData` as the
  short-lived in-process cache. No client/config changes — the helper reads
  cadence options from the module config with the defaults above, and
  `config/config.js` was not wired yet.
- **2.8 (this session)** — flight UX: household-useful at-a-glance content —
  a bright departure countdown when a scheduled flight is within the imminent
  window (travel-imminent prominence), dimmed enroute remaining time
  (`1h 30m remaining`), dimmed landed late/early detail, and a dimmed `Stale`
  tag fed by the 2.7 payload flag (see "Flight UX (roadmap 2.8)" above). A
  per-minute tick keeps live durations honest. Client + CSS only; no
  node-helper/provider/config changes.
- **2.9 (this session)** — flight integration testing: the ad-hoc /tmp
  suites were formalized into the committed `test/` suite + `npm test` (see
  "Testing (roadmap 2.9)" above), adding the provider-unavailable matrix,
  malformed/partial-data paths, and a full provider→normalize→render
  pipeline for every state. No module/config behavior changed.
