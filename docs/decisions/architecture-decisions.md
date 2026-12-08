# Architecture Decisions

This is the durable record of decisions that should not be casually reversed by an implementation agent.

## ADR-001 — Ubuntu server is the primary host

**Status:** Host choice superseded by ADR-011

**Decision:** Run MagicMirror² on the existing Ubuntu home server rather than making the Raspberry Pi the primary application host.

**Rationale:** The server has more resources, already runs household services, centralizes configuration, and supports multiple clients/displays.

**Consequence:** The Pi becomes a display appliance/client.

## ADR-002 — Raspberry Pi 4 is a display client

**Status:** Superseded by ADR-011

**Decision:** Use the Raspberry Pi 4 as the initial physical display endpoint.

**Rationale:** It provides a cheap dedicated appliance while preserving the option for additional clients later.

**Consequence:** Client hardware should not own core household integration logic.

## ADR-003 — MagicMirror² is the first presentation layer

**Status:** Accepted

**Decision:** Use MagicMirror² as the dashboard framework rather than building a custom frontend shell from scratch.

**Rationale:** It already provides a mature modular display foundation, server/client deployment concepts, and custom module mechanisms.

**Consequence:** Custom behavior should fit MagicMirror's module model where practical.

## ADR-004 — Treat the product as a household information system

**Status:** Accepted

**Decision:** Design the architecture around a household information system, with MagicMirror² as the first UI.

**Rationale:** This preserves future multi-client, interactive, and data-service possibilities.

**Consequence:** Avoid hard-coding the domain model around a single screen or fixed module set.

## ADR-005 — Delay the shared service extraction

**Status:** Accepted

**Decision:** Do not build a separate home-information service before real duplication/reuse justifies it.

**Rationale:** Avoid premature infrastructure while preserving the seam for future extraction.

**Consequence:** Initial custom modules may use Node helpers directly.

## ADR-006 — Keep secrets server-side

**Status:** Accepted

**Decision:** External API credentials remain on the server and never ship to browser clients.

**Rationale:** Security and clean separation between UI and integrations.

## ADR-007 — LAN-first, no public MagicMirror exposure

**Status:** Accepted

**Decision:** Keep MagicMirror reachable only through the home/private network.

**Rationale:** The dashboard is a household surface and has no inherent need for public exposure.

**Consequence:** Use private remote-access tooling rather than opening public ports for remote administration.

## ADR-008 — Defer Docker/orchestration

**Status:** Accepted

**Decision:** Start with a straightforward native deployment.

**Rationale:** Reduce setup/debugging complexity during a small project's early phases.

**Consequence:** Revisit containerization only if it solves a demonstrated operational problem.

## ADR-009 — Read-only first, interactive-ready architecture

**Status:** Accepted

**Decision:** Version 1 is read-only, but the architecture must preserve future touch interaction.

**Rationale:** Touch is a likely high-value extension and should not be blocked by the foundational architecture.

## ADR-010 — FlightAware AeroAPI is the flight data provider

**Status:** Accepted

**Decision:** Use FlightAware AeroAPI (Personal tier) as the flight data provider for the Phase 2 flight status feature (roadmap 2.2–2.9).

**Rationale:**

- It is the only evaluated provider that offers, in one API, everything the Phase 2 feature document requires: reliable global flight status data (scheduled/boarding/departed/enroute/delayed/landed/cancelled), ETA/delay information, gate/terminal, origin/destination, and live position (`/position`, `/track`) for the future live-map option (roadmap 5.5).
- Personal tier is usage-based with **up to $5/month free credit**; a flight-status query (`GET /flights/{ident}`) costs **$0.005 per result set** (one set = 15 records; a single flight = 1 set), so the free credit covers ~1,000 status calls/month. Household travel patterns — a few flights, polled only when travel is imminent/active — stay far below this. User confirmed a conservative refresh cadence.
- Licensing fits a household: the Personal tier explicitly permits storage/distribution of derivative works for **personal or academic purposes only**; commercial/B2B/B2C use is excluded (fine for this project).
- FlightAware is the industry-standard flight data provider with global coverage (verified in current upstream docs, 2026-08-17).

**Cost/limits (verified 2026-08-17 from flightaware.com/commercial/aeroapi):**

- Personal tier: per-query usage fees, up to **$5 free per month** ($10/month for ADS-B feeders), no monthly minimum.
- `GET /flights/{ident}` $0.005/result set · `GET /flights/{id}/position` $0.010 · `GET /flights/{id}/track` $0.012 · `GET /flights/{id}/route` $0.010.
- Rate limit: **10 result sets/minute** on Personal.
- Personal excludes: historical data, alerts, Foresight. Includes: static maps/imagery.
- No SLA/uptime guarantee on the Personal tier.

**Licensing:** Personal tier = internal/personal use and academic use only; no commercialization. Storage/distribution of derivative works for personal or academic purposes only.

**Secret handling (per ADR-006):** the AeroAPI key lives in `.env` (`AEROAPI_KEY`) and is read server-side only by the module's node helper — never placed in client config or browser code. Requires a FlightAware account + API key (signup: `flightaware.com/aeroapi/signup/personal`).

**Failure implications:**

- Usage-based billing means polling must be **rate-capped and conditional** — only poll configured flights when travel is imminent/active, back off otherwise — so a misconfiguration cannot exceed the free credit. This is a hard requirement for 2.7 (refresh and caching behavior).
- Provider outage/errors degrade to last-known state with a stale indicator (per the Phase 2 feature doc); never crash MagicMirror.
- Exceeding 10 result sets/min is throttled by FlightAware; the module should space requests to stay within the limit.

**Consequence:** Phase 2's `MMM-FlightStatus` module integrates AeroAPI through its server-side node helper; the polling design must respect the free monthly credit and the 10 result sets/min limit. If usage ever outgrows the Personal tier, AeroDataBox (free 600 units/month) is the recorded fallback candidate from the 2.1 research.

## ADR-011 — The Raspberry Pi home server is the host

**Status:** Accepted (user direction, 2026-12-07)

**Decision:** Run MagicMirror² server-only on the household's Raspberry Pi (2 GB, Debian 13, headless) as a native systemd service. View it from a browser on another machine, currently a laptop.

**Rationale:** This Pi is the home server actually available.

**Consequence:** Supersedes the host choice in ADR-001 and the display-client role in ADR-002. No screen is attached to the Pi; any browser on the allowed network is a display client, so multiple displays remain possible. The server stays LAN-only (ADR-007), limited by an IP allow-list.

## ADR-012 — The private calendar link is proxied server-side

**Status:** Accepted

**Decision:** The built-in calendar module is given a local address; `MMM-CalendarFeed` answers it, for requests from the host only, by fetching `ICS_URL`.

**Rationale:** MagicMirror 2.37.0 sends a calendar module's URL to browsers, in the served config and with each batch of events (ADR-006).
