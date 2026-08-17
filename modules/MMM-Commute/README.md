# MMM-Commute

A MagicMirror² module for the Kitchen Dashboard that shows an at-a-glance
commute summary using the Google Maps Distance Matrix API.

It renders one line per household member, e.g.:

```
Commute
Alex · 22 min to Work
Sarah · 25 min to Work
```

The direction flips automatically at a configured time of day: before
`flipTime` it shows home → work, after `flipTime` it shows work → home.

## Security

The Google Maps API key is read **server-side** from the `GOOGLE_MAPS_API_KEY`
environment variable (set in the repo's `.env`). It is never placed in the
module config and therefore never sent to the browser. See ADR-006.

## Configuration

The module is defined in the repo's `config/config.js` and is included only
when `GOOGLE_MAPS_API_KEY` is set in the environment.

```js
{
  module: "MMM-Commute",
  header: "Commute",
  position: "bottom_bar",
  config: {
    timezone: "America/Toronto",
    homeAddress: "123 Main St, Ottawa, ON",   // shared home address
    updateInterval: 10 * 60 * 1000,           // refresh cadence
    commutes: [
      {
        name: process.env.COMMUTE_1_NAME || "Person 1",  // display name
        workAddress: "456 Work St, Ottawa, ON",
        flipTime: process.env.COMMUTE_1_FLIP_TIME || "12:00",                     // 24h; after this, show work → home
        avoidHighways: false
      },
      {
        name: "Sarah",
        workAddress: "789 Office Blvd, Ottawa, ON",
        flipTime: process.env.COMMUTE_2_FLIP_TIME || "12:00",
        avoidHighways: true
      }
    ]
  }
}
```

### Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `timezone` | string | `"America/Toronto"` | IANA timezone used to decide the direction flip |
| `homeAddress` | string | `""` | Shared origin/destination for the home leg |
| `updateInterval` | number | `10 * 60 * 1000` | Refresh interval in ms |
| `commutes[].name` | string | — | Display name |
| `commutes[].workAddress` | string | — | That person's work address |
| `commutes[].flipTime` | string | — | `"HH:MM"` (24h) after which the direction reverses |
| `commutes[].avoidHighways` | boolean | `false` | Request a route that avoids highways |
| `commutes[].destinationLabel` | string | `"Work"` | Label shown for the morning direction |
| `commutes[].homeLabel` | string | `"Home"` | Label shown after the flip |

## Failure behavior

- Missing/invalid API key, provider outage, or a quota/billing limit error
  shows `Name · unavailable` for the affected commute and **never** breaks the
  rest of the dashboard.
- The last good result is retained across temporary failures.
- The default 10-minute refresh is far below Google's free monthly credit
  (two commutes = two Distance Matrix elements per refresh).

## Getting a Google Maps API key

1. Go to <https://console.cloud.google.com/> and sign in.
2. Create (or select) a project.
3. Enable **Billing** on the project (required even for the free tier; Google
   gives a recurring monthly credit).
4. Enable the **Distance Matrix API** (APIs & Services → Library → search
   "Distance Matrix" → Enable).
5. Create an API key (APIs & Services → Credentials → Create credentials →
   API key).
6. Copy the key into the repo's `.env` as `GOOGLE_MAPS_API_KEY=` (never commit
   `.env`).
7. Restrict the key to the Distance Matrix API and, for extra safety, to the
   server's IP range. Do not ship the key to the browser.

## Cost guardrails

The module fetches once per `updateInterval` (default 10 minutes) and requests
one origin→destination element per commute. Google bills Distance Matrix per
element and provides a substantial free monthly credit, so a two-commute
household stays comfortably within the free tier. If a billing/quota limit is
ever hit, the API returns an error status and the module degrades gracefully
rather than retrying aggressively.
