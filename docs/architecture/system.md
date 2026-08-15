# System Architecture

## Target topology

```text
                    Internet / external services
                              |
                              v
                    +-----------------------+
                    |     Ubuntu server     |
                    |                       |
                    |  MagicMirror² server  |
                    |  Custom module logic  |
                    |  Future shared API    |
                    +-----------+-----------+
                                |
                        Home LAN / private network
                                |
              +-----------------+------------------+
              |                 |                  |
              v                 v                  v
        Kitchen Pi       Other display       Normal browser
        + fullscreen     + display/client    + browser client
          browser/client
```

## Server role

The Ubuntu server is the primary application host and source of truth for the dashboard runtime.

Responsibilities:

- run MagicMirror² in server-only mode
- perform server-side API work through module helpers or future shared services
- hold API credentials/secrets outside client code
- provide the dashboard to multiple clients
- optionally host future household data services

## Client role

A client is a display endpoint. The initial physical client is a Raspberry Pi 4 connected to a screen.

Responsibilities:

- connect to the server over the home network
- render the dashboard
- launch into a kiosk/fullscreen experience
- recover/reconnect after network or process interruptions

The client should not own the business logic for calendar, flight tracking, weather, or traffic.

## MagicMirror role

MagicMirror² is the first presentation framework. It provides:

- module lifecycle
- layout and module composition
- browser-side rendering
- module-to-module notifications
- Node helpers for server-side module work
- server/client deployment modes

Custom modules should use MagicMirror mechanisms rather than inventing a competing frontend shell.

## Future service boundary

Do not build a separate home-information service until a concrete need appears. Candidates for extraction include:

- shared API normalization
- centralized caching
- rate-limit management
- persistent household state
- data reuse by more than one client/application

The intended future boundary is:

```text
External APIs
     |
     v
Home Information Services
     |
     +---- normalized domain data
     |
     v
MagicMirror modules
     |
     +---- Kitchen display
     +---- Other displays
     +---- Future web/mobile clients
```

## Deployment philosophy

Prefer a simple native Ubuntu deployment first. Docker can be reconsidered later if it solves a real operational problem. Avoid orchestration platforms for this project unless the system's complexity changes dramatically.

## Network/security boundary

MagicMirror should be reachable on the home/private network, not directly exposed to the public Internet. Remote administration should use a private network/VPN solution rather than public port exposure.

## Interaction compatibility

Nothing in this topology requires read-only clients forever. Touch and keyboard/mouse interaction can be introduced at the browser/UI layer while the server continues to own application logic and integrations.

## Architectural constraints

The system should remain:

- multi-display capable
- LAN-first
- server-centric
- secret-safe
- modular
- incrementally extensible
- simple enough for a single household operator to maintain
