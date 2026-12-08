# Documentation Index

This directory is deliberately split so an agent can load only the context relevant to its current task.

## Start here

1. `../AGENTS.md` — execution contract and durable rules.
2. `project-scope.md` — what we are building and what must remain possible.
3. `roadmap/roadmap.md` — phase sequence and dependencies.
4. `roadmap/execution-roadmap.md` — ordered implementation queue with task-level acceptance criteria.
5. `roadmap/work-log.md` — persistent implementation state, Current Work Item, and handoff notes.

## Choose context by task

### Architecture

- `architecture/system.md` — deployment topology, runtime boundaries, clients.
- `architecture/data-and-integration.md` — API/data-flow rules, normalization, caching, secrets.
- `decisions/architecture-decisions.md` — accepted decisions and rationale.

### User experience

- `ux/information-hierarchy.md` — what belongs on the screen, priority, states, and future interaction.
- `ux/design-tokens.md` — the Phase 3.1 token reference: typography, spacing, sizing, hierarchy, borders/separators, status presentation, and animation principles.
- `ux/design-rules.md` — durable visual/layout rules: region conventions, conditional-module stability, emphasis conventions, and the checklist for adding a component.

### Delivery

- `roadmap/roadmap.md` — phase order and dependencies.
- `roadmap/execution-roadmap.md` — exact task order and acceptance criteria.
- `roadmap/work-log.md` — progress, Current Work Item, and handoff state.
- `operations/development-workflow.md` — development/deployment conventions.
- `operations/server-setup.md` — install, verify and troubleshoot on any server (start here for deployment).

### Feature implementation

- `features/phase-0-foundation.md`
- `features/phase-1-baseline-dashboard.md`
- `features/phase-2-flight-status.md`
- `features/phase-3-cohesive-dashboard.md`
- `features/phase-4-home-information-service.md`
- `features/phase-5-interaction.md`
- `features/phase-6-household-intelligence.md`

## Loading rule

Do not load every document for every task. Read the minimum relevant set:

- always: `AGENTS.md`, `docs/INDEX.md`, current phase roadmap/work log
- architecture changes: relevant architecture + decision docs
- feature work: feature document + dependencies
- UX work: information hierarchy + affected feature document
- operations work: development workflow + deployment architecture

This structure exists to keep context focused and make handoffs reliable.
