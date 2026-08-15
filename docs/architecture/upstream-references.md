# Upstream References

Use these primary sources when implementation depends on current upstream behavior.

## Goose

- `.goosehints` documentation: https://goose-docs.ai/docs/guides/context-engineering/using-goosehints/
- context filename configuration: https://github.com/block/goose/blob/main/documentation/docs/guides/environment-variables.md
- Goose repository currently contains both `.goosehints` and `AGENTS.md`, but `.goosehints` is the documented project context file and the default context filename. Do not assume `AGENTS.md` is automatically loaded by Goose unless the user's environment is configured to do so.

## MagicMirror²

- Installation/setup: https://docs.magicmirror.builders/getting-started/installation.html
- Node helpers: https://docs.magicmirror.builders/module-development/node-helper.html
- Notifications: https://docs.magicmirror.builders/module-development/notifications.html
- Calendar module: https://docs.magicmirror.builders/modules/calendar.html

When implementing against these systems, check the current upstream documentation rather than relying solely on this project documentation.
