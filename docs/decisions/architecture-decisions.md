# Architecture Decisions

This is the durable record of decisions that should not be casually reversed by an implementation agent.

## ADR-001 — Ubuntu server is the primary host

**Status:** Accepted

**Decision:** Run MagicMirror² on the existing Ubuntu home server rather than making the Raspberry Pi the primary application host.

**Rationale:** The server has more resources, already runs household services, centralizes configuration, and supports multiple clients/displays.

**Consequence:** The Pi becomes a display appliance/client.

## ADR-002 — Raspberry Pi 4 is a display client

**Status:** Accepted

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
