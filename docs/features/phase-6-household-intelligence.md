# Phase 6 — Household Intelligence

## Objective

Move from a static dashboard to a context-aware household information surface.

## Concept

The system should eventually answer:

> Which available information deserves attention right now?

## State model

Potential states:

- normal
- morning
- travel
- evening
- alert
- quiet

Do not hard-code the UI around these exact names if a more general model is proven better. The essential idea is contextual information priority.

## Inputs

Examples:

- current time
- calendar proximity
- active flight state
- traffic conditions
- severe weather
- household presence
- user interaction

## Output behavior

The system may:

- reorder information
- enlarge/highlight a domain
- temporarily suppress low-value information
- show a focused alert/detail state
- transition back to normal automatically

## Example

An active flight three hours before departure may be one of several normal cards. During boarding or delay, it may become the dominant screen state.

## Guardrails

- avoid attention-grabbing behavior for low-severity events
- avoid constant UI churn
- prefer predictable transitions
- ensure the user can understand why a module became prominent

## Exit criteria

The dashboard can demonstrate at least one contextual scenario where prioritization makes the system meaningfully more useful than a fixed layout.
