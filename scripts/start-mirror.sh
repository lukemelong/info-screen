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
# Modes:
#   npm start     -> prod (default): requires .env with ICS_URL
#   npm run dev   -> dev: tolerates a missing .env/ICS_URL; the calendar
#                    module is omitted (see config/config.js), so the rest of
#                    the dashboard still runs for local development.
#
# Both modes run server-only (no Electron full-screen window).
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MODE="${1:-prod}"

# 1. Load .env if present. In prod mode, fail loudly on a missing file; in dev
#    mode, continue without secrets (the calendar will simply be omitted).
ENV_FILE="${REPO_ROOT}/.env"
if [[ -f "${ENV_FILE}" ]]; then
	set -a
	# shellcheck disable=SC1090
	source "${ENV_FILE}"
	set +a
elif [[ "${MODE}" != "dev" ]]; then
	echo "ERROR: ${ENV_FILE} not found. Copy .env.example to .env and fill in your values." >&2
	exit 1
fi

# In prod mode, require ICS_URL (the only secret the dashboard currently needs).
# In dev mode, a missing ICS_URL is fine — the calendar module is skipped.
if [[ "${MODE}" != "dev" && -z "${ICS_URL:-}" ]]; then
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
