# Project Scope

## Product definition

The Kitchen Dashboard is a household information system designed for a shared screen in a common area of the home. Its first UI is MagicMirror², but the product should be treated as a broader information platform rather than a collection of unrelated MagicMirror widgets.

The system should answer a recurring household question:

> What is important for us to know right now?

## Initial experience

Version 1 is display-first and read-only. It should show common information and personalized household information without requiring interaction.

Initial information domains:

- time and date
- weather
- shared calendar
- traffic/commute
- flight/travel status

## Long-term product direction

The dashboard may grow into a context-aware, interactive household control surface with:

- multiple physical displays
- ordinary browser clients
- touch interaction
- detail/expanded views
- interactive maps
- household tasks
- grocery/shopping information
- home automation/status
- media/Plex information
- utilities and service health
- contextual prioritization of information
- automatic modes such as morning, travel, evening, alert, and quiet

The architecture must leave room for these goals but should not implement them prematurely.

## Product principles

### At-a-glance first

The screen is not a desktop monitor. Information density must be intentionally limited and prioritized.

### Context over completeness

The dashboard should eventually emphasize what is important now instead of showing every available fact all the time.

### Household-oriented

The experience should represent the two-person household as a shared information surface rather than becoming a personal productivity dashboard for one person.

### Extensible

New information domains should be addable without restructuring the entire application.

### Multi-client

The system should support more than one display/client from the beginning at the architecture level, even if only one display exists physically at first.

### Interactive-ready

Read-only is an initial product constraint, not a permanent architectural constraint.

## Non-goals for the initial implementation

- building a general-purpose smart-home controller
- exposing the dashboard publicly on the Internet
- creating a mobile app before the household dashboard is useful
- introducing complex distributed infrastructure without a concrete need
- implementing every possible information source before real-world usage reveals which information matters

## First release success criteria

A successful first release should make the kitchen screen useful enough that the household would naturally glance at it throughout the day. It should be reliable after restarts, recover from transient network/API failures, and be easy to extend with another information source.
