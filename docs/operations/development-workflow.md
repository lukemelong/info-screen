# Development and Operations Workflow

## Development loop

1. Read the current feature/architecture documents.
2. Confirm the work item and acceptance criteria.
3. Inspect the existing implementation before editing.
4. Implement a small slice.
5. Run relevant tests/checks.
6. Exercise the behavior in the intended runtime when practical.
7. Update documentation and `docs/roadmap/work-log.md`.
8. Leave the repository in a reproducible state.

## Deployment philosophy

The initial production-like runtime should be simple:

- Ubuntu server hosts MagicMirror²
- process starts on boot
- logs are accessible
- Pi/display client starts automatically
- configuration is versioned where safe
- secrets are external to source control

## Recovery expectations

The operator should be able to answer:

- Is MagicMirror running?
- Is the dashboard reachable on the LAN?
- Is the Pi connected?
- Is a provider failing, or is the whole application failing?
- How do I restart the relevant process?

Document these commands once they are selected during Phase 0.

## External API changes

When an external provider changes its API:

1. isolate provider-specific changes
2. keep normalized domain data stable when possible
3. update tests/mocks
4. document the provider change if it affects behavior/cost

## Backups

At minimum, protect:

- source repository
- configuration
- safe copies of non-secret operational documentation

Secret backups follow the chosen secret-management mechanism and should not be checked into Git.

## Monitoring

Keep monitoring proportional to the project. Start with logs and a basic health check. Introduce richer monitoring only when the dashboard becomes operationally important enough to justify it.
