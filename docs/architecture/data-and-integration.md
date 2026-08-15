# Data and Integration Architecture

## General rule

UI modules should depend on stable domain data rather than coupling the dashboard to the quirks of each external API.

Initially, a module may call an external API through its MagicMirror Node helper. When multiple consumers need the same domain, extract shared integration logic into a service.

## Domain boundaries

Candidate domains:

- calendar
- flights
- weather
- traffic
- household tasks
- home status
- media

Each domain should have a normalized internal representation.

## Example flight domain model

```json
{
  "flight": {
    "number": "AC123",
    "airline": "Air Canada",
    "origin": "YUL",
    "destination": "YYZ",
    "status": "enroute",
    "departure": "2026-08-15T17:30:00-04:00",
    "arrival": "2026-08-15T19:02:00-04:00",
    "delayMinutes": 12,
    "position": {
      "lat": 43.812,
      "lon": -79.421
    }
  }
}
```

The exact provider and exact fields are implementation details. UI code should not be written around provider-specific response shapes.

## Polling and caching

Do not allow every module to independently poll the same service on its own schedule if the domain is shared.

Prefer:

```text
provider -> fetch -> normalize -> cache -> consumers
```

over:

```text
module A -> provider
module B -> provider
module C -> provider
```

Centralization becomes more important when provider rate limits or cost matter.

## Failure behavior

The dashboard should degrade gracefully.

Examples:

- weather unavailable: show last known value or a simple unavailable state
- flight provider unavailable: preserve known flight information and show stale/unavailable status
- calendar unavailable: retain cached data when safe
- client loses server connection: display a recognizable disconnected state and reconnect automatically

Never make a temporary third-party outage crash the whole dashboard.

## Secrets

Secrets remain server-side. They must not be embedded in browser JavaScript, committed to Git, or sent to display clients unnecessarily.

Use environment/configuration mechanisms appropriate to the runtime and deployment. Document required secrets by name, never by value.

## External provider selection

Provider choice is not permanently fixed by the architecture. Evaluate providers based on:

- API reliability
- freshness
- rate limits
- cost
- terms of service
- privacy
- geographic coverage
- required fields
- ease of replacement

When a provider choice has material consequences, record the decision and rationale.

## Event-driven future

MagicMirror module notifications are appropriate for lightweight UI coordination. A future shared household service may publish domain events such as `FLIGHT_CHANGED` or `HOUSEHOLD_ALERT` when there is a concrete benefit.

Do not introduce a message broker merely to have event-driven architecture.
