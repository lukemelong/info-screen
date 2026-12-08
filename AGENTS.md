# Kitchen Dashboard — Agent Execution Contract

## Mission

Build a household information system whose first user interface is a MagicMirror² dashboard displayed in the kitchen. The system should remain capable of expanding into a multi-display, interactive, context-aware household information surface without requiring a foundational rewrite.

The guiding framing is:

> We are building a household information system; MagicMirror² is the first presentation layer.

## Current architectural direction

- A home server is the primary application host and system "brain". Any 64-bit Linux host works; do not tie code or docs to one machine (ADR-011).
- MagicMirror² runs on the server in server-only mode.
- Display clients are browsers on other devices. A Raspberry Pi 4 running a fullscreen browser is the intended kitchen display.
- Multiple display clients must remain possible.
- MagicMirror modules are the presentation layer and can use Node helpers for server-side work.
- Start integrations simply; introduce a separate shared home-information service only when there is a concrete need for shared data, caching, normalization, or multi-client consumption.
- Keep external API credentials server-side.
- Keep MagicMirror LAN-only; do not expose it directly to the public Internet.
- Prefer native/simple deployment before introducing Docker or orchestration.

## Product goals

The dashboard should provide at-a-glance household information with low cognitive load. Initial information includes:

- current time and date
- weather
- shared calendar events
- traffic/commute information
- flight status and travel state

Longer-term possibilities include:

- contextual information priority
- touch interaction
- expanded detail views
- interactive flight maps
- household tasks and grocery information
- home automation/status
- media/Plex information
- utilities/energy/internet status
- multiple screens
- additional browser/web clients

Do not narrow the product to a "smart mirror" or to a fixed list of modules.

## Execution principles

1. **Follow the docs tree.** `docs/INDEX.md` is the starting point for project-specific context.
2. **Work in phases.** Use `docs/roadmap/roadmap.md` to identify the current phase and its dependencies.
3. **Work in slices.** Prefer a small feature that can be tested and demonstrated independently.
4. **Preserve seams.** Avoid designs that make future clients, interactivity, or shared services difficult.
5. **Don't overengineer.** Only introduce infrastructure when the current requirement earns it.
6. **Make assumptions visible.** Record durable decisions in `docs/decisions/architecture-decisions.md` and temporary uncertainty in the work log.
7. **Ask when materially ambiguous.** The agent should stop and ask the user if multiple plausible choices would materially change architecture, user experience, security, external service selection, data ownership, or future extensibility.
8. **Create focused feature docs for new substantial work.** Use `docs/feature-template.md`; place the resulting document under `docs/features/` and link it from `docs/INDEX.md` and the roadmap as appropriate. Do not enlarge the root context file to describe a new feature.
9. **Do not ask for confirmation on routine implementation details** when the docs already define the direction.
10. **Verify current external behavior.** MagicMirror², Raspberry Pi OS, Node.js, providers, and external APIs can change. Use current primary documentation before relying on version-specific facts.
11. **Leave the repository better than found.** Update tests, documentation, and work tracking when behavior changes.
12. **Agents cannot view or process images.** Do **not** use screenshots, screenshot capture, or computer-vision of rendered pages as a validation step for front-end changes. It will fail. Rely on config-level checks, served-resource checks, and deterministic module/DOM verification (e.g. module order, region classes, CSS selectors, config output). All **visual** validation of front-end changes is done by **human review** of the rendered dashboard. Front-end changes are not `DONE` purely on agent verification alone.
13. **Provide a handoff prompt with every completed work item.** When a work item is marked `DONE`, the final response must include a ready-to-paste handoff prompt for the **next** work item — the user should be able to start the next session by pasting it, without asking for one. Format: `Task` / `Pre-reads` / `Hard rules this session` / `Environment` / `What to do` / `Acceptance criteria` / `When done`. Base the content on the next roadmap item and the project docs (work log, execution roadmap, feature docs, `AGENTS.md`). Also record the next item in the work log as usual. Do not begin the next item in the same session unless the user asks.

## Definition of done

A feature is not complete merely because code exists. A meaningful work item is complete when:

- documented acceptance criteria are satisfied
- the feature works in the intended deployment mode
- relevant tests/checks have been run
- failure behavior is acceptable for a household dashboard
- secrets and network exposure are handled correctly
- documentation is updated when behavior or architecture changed
- `docs/roadmap/work-log.md` records the completion and any follow-up work

## Escalation triggers

Stop and ask the user before proceeding when:

- an API/provider must be selected and the choice has meaningful cost, reliability, licensing, privacy, or rate-limit implications
- a requested change would expose the system to the public Internet
- a change would make the system single-display-only or Pi-dependent in a way that conflicts with the multi-display goal
- a change would eliminate future touch/interactive capability
- a persistent data store becomes necessary and the data model is unclear
- security/privacy expectations for household data are unclear
- two project documents conflict
- an external integration cannot be implemented safely with the available information

## Documentation hierarchy

When documents conflict, prefer:

1. explicit user direction in the current task
2. this file (`AGENTS.md`)
3. `docs/project-scope.md`
4. `docs/decisions/architecture-decisions.md`
5. phase/feature documents
6. work log/status notes

If a conflict remains consequential, ask the user instead of guessing.
