# MMM-Commute

A MagicMirror² module for the Kitchen Dashboard that shows an at-a-glance
commute summary using the Google Maps Distance Matrix API.

It renders one line per household member, e.g.:

```
Commute
Alex · 22 min to Work
Sam · 22 min to Work
```

The direction flips automatically at a configured time of day: before
`flipTime` it shows home → work, after `flipTime` it shows work → home.

## Security

- The **Google Maps API key** is read server-side from the `GOOGLE_MAPS_API_KEY`
  environment variable and is never placed in the module config (→ never sent
  to the browser). See [ADR-006](../../docs/decisions/architecture-decisions.md).
- **Commute addresses** (home and work) are also read server-side from
  environment variables (`COMMUTE_HOME_ADDRESS`, `COMMUTE_1_WORK_ADDRESS`,
  `COMMUTE_2_WORK_ADDRESS`) — they are never shipped to the client or committed
  to git.

## Configuration

### `.env` (git-ignored, private)

```
# Required: Google Maps Distance Matrix API key.
GOOGLE_MAPS_API_KEY=...

# Required: household addresses (quote them — they contain spaces).
COMMUTE_HOME_ADDRESS="123 Example St, Ottawa, ON"
COMMUTE_1_WORK_ADDRESS="456 First Work St, Ottawa, ON"
COMMUTE_2_WORK_ADDRESS="789 Second Work St, Ottawa, ON"

# Optional: display names and direction flip times (24h HH:MM).
COMMUTE_1_NAME=Alex
COMMUTE_2_NAME=Sam
COMMUTE_1_FLIP_TIME=12:00
COMMUTE_2_FLIP_TIME=12:00
```

### `config/config.js` (version-controlled, non-private)

```js
if (process.env.GOOGLE_MAPS_API_KEY) {
  modules.push({
    module: "MMM-Commute",
    header: "Commute",
    position: "bottom_bar",
    config: {
      timezone: "America/Toronto",
      updateInterval: 20 * 60 * 1000,           // refresh cadence
      commutes: [
        {
          name: process.env.COMMUTE_1_NAME || "Person 1",  // display name
          flipTime: process.env.COMMUTE_1_FLIP_TIME || "12:00",                     // 24h; after this, show work → home
          avoidHighways: false
        },
        {
          name: process.env.COMMUTE_2_NAME || "Person 2",
          flipTime: process.env.COMMUTE_2_FLIP_TIME || "12:00",
          avoidHighways: true
        }
      ]
    }
  });
}
```

### Client-config options (in `config/config.js`)

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `timezone` | string | `"America/Toronto"` | IANA timezone used to decide the direction flip |
| `updateInterval` | number | `10 * 60 * 1000` | Refresh interval in ms |
| `commutes[].name` | string | — | Display name |
| `commutes[].flipTime` | string | — | `"HH:MM"` (24h) after which the direction reverses |
| `commutes[].avoidHighways` | boolean | `false` | Request a route that avoids highways |
| `commutes[].destinationLabel` | string | `"Work"` | Label shown for the morning direction |
| `commutes[].homeLabel` | string | `"Home"` | Label shown after the flip |

### Private env vars (in `.env`)

| Variable | Description |
|----------|-------------|
| `GOOGLE_MAPS_API_KEY` | Google Cloud API key (Distance Matrix API) |
| `COMMUTE_HOME_ADDRESS` | Shared home address |
| `COMMUTE_1_WORK_ADDRESS` | Work address for the first commute in `commutes[]` |
| `COMMUTE_2_WORK_ADDRESS` | Work address for the second commute in `commutes[]` |

Add more `COMMUTE_N_WORK_ADDRESS` vars for additional commutes.

## Failure behavior

- Missing/invalid API key, provider outage, or a quota/billing limit error
  shows `Name · unavailable` for the affected commute and **never** breaks the
  rest of the dashboard.
- The last good result is retained across temporary failures.
- Refresh frequency affects cost: see "Cost guardrails" below.

## Getting a Google Maps API key

1. Go to <https://console.cloud.google.com/> and sign in.
2. Create (or select) a project.
3. Enable **Billing** on the project (required even to use the free monthly
   allowance).
4. Enable the **Distance Matrix API** (APIs & Services → Library → search
   "Distance Matrix" → Enable).
5. Create an API key (APIs & Services → Credentials → Create credentials →
   API key).
6. Copy the key into the repo's `.env` as `GOOGLE_MAPS_API_KEY=` (never commit
   `.env`).
7. Restrict the key to the Distance Matrix API and, for extra safety, to the
   server's IP range. Do not ship the key to the browser.

## Cost guardrails

Each refresh requests one element per commute. Because the module asks for
traffic-aware times, these bill as **Distance Matrix Advanced**: 5,000 free
elements a month, then US$10 per 1,000 (Google Maps Platform pricing, checked
December 2026).

| Refresh interval (2 commutes, running all month) | Elements / month |
|---|---|
| 10 minutes | about 8,900 (over the free allowance) |
| 20 minutes (`config/config.js`) | about 4,500 |

Page reloads reuse cached data younger than the interval. Restarts, and a
second running copy (for example on a dev machine), add to the total. The
Distance Matrix API is a legacy product that new Google Cloud projects can no
longer enable.
