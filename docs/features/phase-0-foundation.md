# Phase 0 — Foundation

## Objective

Establish a stable development and deployment foundation for a server-hosted MagicMirror² dashboard with a Raspberry Pi display client.

## Desired end state

```text
Home server
  └── MagicMirror² server-only
          |
          +---- Kitchen Raspberry Pi 4 -> fullscreen display
          +---- optional browser client
```

## Work items

### 0.1 Repository bootstrap

- [ ] create application repository structure
- [ ] document prerequisites
- [ ] define local development commands
- [ ] add basic health/check command if practical

Acceptance criteria:

- a new developer can understand how to run the project from repository documentation
- secrets are not committed

### 0.2 MagicMirror server deployment

- [ ] install/verify supported Node.js and MagicMirror² versions
- [ ] configure MagicMirror server-only mode
- [ ] bind to the intended LAN interface/address
- [ ] configure allowed client addresses/hostnames safely
- [ ] create a persistent service/startup mechanism

Acceptance criteria:

- MagicMirror starts automatically after reboot
- the dashboard is reachable from a LAN browser
- no public Internet exposure is required
- a server restart does not require manual intervention beyond normal boot

### 0.3 Raspberry Pi display client

- [ ] install OS and browser/client runtime
- [ ] configure fullscreen/kiosk behavior
- [ ] point client at the server's dashboard
- [ ] configure browser/process restart behavior
- [ ] verify reconnect after server restart/network interruption

Acceptance criteria:

- Pi boots into the dashboard without user intervention
- dashboard remains readable at intended display resolution
- client reconnects after transient server/network interruption

### 0.4 Operations baseline

- [ ] establish logs for server startup/runtime failures
- [ ] establish a way to verify dashboard health
- [ ] document recovery steps
- [ ] document how to deploy a change safely

## Constraints

Do not:

- build the separate home-information service yet
- expose MagicMirror to the public Internet
- introduce Docker/orchestration without a concrete need
- optimize the visual design beyond a basic baseline

## Exit criteria

Phase 0 is complete when the display behaves like a reliable appliance and development/deployment is repeatable.
