# Phase 3 — Cohesive Dashboard

## Objective

Turn the collection of working modules into a coherent household product.

## Work items

### 3.1 Visual system

Define shared:

- typography scale
- spacing
- borders/surfaces where needed
- icon conventions
- severity states
- transitions

### 3.2 Priority states

Introduce a lightweight priority model so modules can increase/decrease prominence based on current state.

Examples:

- active flight -> high priority
- severe weather -> high priority
- next event in 15 minutes -> elevated priority
- normal weather -> baseline

### 3.3 Layout behavior

The layout should support changes in prominence without becoming a collection of unrelated popups.

### 3.4 Display testing

Test the dashboard at the real physical viewing distance and intended resolution.

## Constraints

Do not introduce a separate application shell unless MagicMirror's module model can no longer satisfy a demonstrated requirement.

## Exit criteria

The screen looks and behaves like one application, not a set of widgets installed next to each other.
