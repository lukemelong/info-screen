# Kitchen Dashboard

A household information system built around MagicMirror², hosted on a home server and viewed from browsers on the home network.

## Agent entry point

Start with `AGENTS.md`, then `docs/INDEX.md`.

The repository uses Goose's project context mechanism via `.goosehints`. Goose documents `.goosehints` as a project context/hints file and supports custom context filenames through `CONTEXT_FILE_NAMES`.

## Architecture at a glance

```text
Home server (any 64-bit Linux host)
  └── MagicMirror² server
          |
          +---- kitchen display (browser)
          +---- laptops and additional displays
```

MagicMirror is the first presentation layer. Future shared services may normalize and cache household data for multiple consumers.

## Install on a server

Follow `docs/operations/server-setup.md`.

## Documentation

See `docs/INDEX.md` for the documentation tree and task-specific reading guide.

## Status

See `docs/roadmap/work-log.md` for the current implementation state and handoff notes.

## Testing

Run the committed flight-module test suite with `npm test` (no server or API
key needed — see `test/` and `modules/MMM-FlightStatus/README.md` →
"Testing (roadmap 2.9)").
