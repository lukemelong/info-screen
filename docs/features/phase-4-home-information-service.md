# Phase 4 — Home Information Service

## Objective

Extract shared integration/business logic only after earlier phases reveal real duplication or reuse needs.

## Trigger conditions

Consider this phase when at least one of the following is true:

- more than one module needs the same external data
- API rate limits/cost make centralized caching valuable
- multiple display clients need the same normalized data
- a future non-MagicMirror client needs household data
- persistent household state becomes necessary

## Candidate architecture

```text
External providers
       |
       v
+--------------------+
| Home Information   |
| Service            |
|                    |
| fetch/normalize    |
| cache              |
| policy             |
+---------+----------+
          |
          +---- MagicMirror
          +---- future web client
          +---- future mobile client
```

## Responsibilities

- provider integration
- normalization
- caching
- retry/failure policy
- secret handling
- optional persistent household state

## Non-responsibilities

The service should not own presentation layout or MagicMirror-specific DOM behavior.

## Data contracts

Create stable domain contracts for calendar, flights, weather, traffic, and any future household domains that need to be shared.

## Storage

Do not choose a database solely because the service exists. Start with memory/cache or simple local persistence when requirements allow it. Introduce a database when there is a concrete need for durable state, history, or relational querying.

## Exit criteria

Shared data logic is centralized enough to reduce duplication without turning the household dashboard into an unnecessarily distributed system.
