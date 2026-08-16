#!/usr/bin/env bash
#
# Start the Kitchen Dashboard (MagicMirror server-only mode).
#
# Flow:
#   1. Load secrets from .env (git-ignored) into the environment.
#   2. Copy the canonical config (config/config.js) into the vendored
#      MagicMirror install.
#   3. Activate the pinned Node version and start MagicMirror.
#
# Usage: npm start   (from the repository root)
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

# 1. Load .env if present (fail loudly on missing secrets rather than silently
#    rendering an empty calendar).
ENV_FILE="${REPO_ROOT}/.env"
if [[ ! -f "${ENV_FILE}" ]]; then
	echo "ERROR: ${ENV_FILE} not found. Copy .env.example to .env and fill in your values." >&2
	exit 1
fi
set -a
# shellcheck disable=SC1090
source "${ENV_FILE}"
set +a

# Require ICS_URL (the only secret the dashboard currently needs).
if [[ -z "${ICS_URL:-}" ]]; then
	echo "ERROR: ICS_URL is not set in ${ENV_FILE}." >&2
	exit 1
fi

# 2. Copy canonical config into the vendored MagicMirror install.
CONFIG_SRC="${REPO_ROOT}/config/config.js"
CONFIG_DST="${REPO_ROOT}/MagicMirror/config/config.js"
if [[ ! -f "${CONFIG_SRC}" ]]; then
	echo "ERROR: ${CONFIG_SRC} not found." >&2
	exit 1
fi
cp "${CONFIG_SRC}" "${CONFIG_DST}"

# 3. Activate pinned Node version (see .nvmrc) and start the server.
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [[ -s "${NVM_DIR}/nvm.sh" ]]; then
	# shellcheck disable=SC1091
	source "${NVM_DIR}/nvm.sh"
	nvm use >/dev/null 2>&1
fi

cd "${REPO_ROOT}/MagicMirror"
exec npm run server
