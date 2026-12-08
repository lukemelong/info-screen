#!/usr/bin/env bash
#
# Start the Kitchen Dashboard (MagicMirror server-only mode).
#
# Flow:
#   1. Load secrets from .env (git-ignored) into the environment.
#   2. Copy the canonical config (config/config.js) and custom styles
#      (config/custom.css) into the vendored MagicMirror install.
#   3. Sync custom modules (modules/) into MagicMirror/modules/.
#   4. Activate the pinned Node version and start MagicMirror.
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

# In prod mode, require ICS_URL. GOOGLE_MAPS_API_KEY is optional: when it is
# set, the commute module is included; when it is absent, the module is omitted.
# In dev mode, a missing ICS_URL is fine — the calendar module is skipped.
if [[ "${MODE}" != "dev" && -z "${ICS_URL:-}" ]]; then
	echo "ERROR: ICS_URL is not set in ${ENV_FILE}." >&2
	exit 1
fi

# 2. Copy canonical config and custom styles into the vendored install.
CONFIG_SRC="${REPO_ROOT}/config/config.js"
CONFIG_DST="${REPO_ROOT}/MagicMirror/config/config.js"
if [[ ! -f "${CONFIG_SRC}" ]]; then
	echo "ERROR: ${CONFIG_SRC} not found." >&2
	exit 1
fi
cp "${CONFIG_SRC}" "${CONFIG_DST}"

CUSTOM_CSS_SRC="${REPO_ROOT}/config/custom.css"
CUSTOM_CSS_DST="${REPO_ROOT}/MagicMirror/config/custom.css"
if [[ ! -f "${CUSTOM_CSS_SRC}" ]]; then
	echo "ERROR: ${CUSTOM_CSS_SRC} not found." >&2
	exit 1
fi
cp "${CUSTOM_CSS_SRC}" "${CUSTOM_CSS_DST}"

# 3. Sync custom modules from the repo into the vendored MagicMirror install.
#    Only directories under modules/ are copied, so third-party modules placed
#    directly in MagicMirror/modules/ are left untouched.
MODULES_SRC="${REPO_ROOT}/modules"
MODULES_DST="${REPO_ROOT}/MagicMirror/modules"
if [[ -d "${MODULES_SRC}" ]]; then
	for mod in "${MODULES_SRC}/"*; do
		if [[ -d "${mod}" ]]; then
			mod_name="$(basename "${mod}")"
			rm -rf "${MODULES_DST}/${mod_name}"
			cp -R "${mod}" "${MODULES_DST}/${mod_name}"
		fi
	done
fi

# 4. Activate pinned Node version (see .nvmrc) and start the server.
#    nvm aborts if npm_config_prefix is set (common on macOS when the system
#    npm is installed via Homebrew); it is not needed for running the server.
unset npm_config_prefix 2>/dev/null || true
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [[ -s "${NVM_DIR}/nvm.sh" ]]; then
	# shellcheck disable=SC1091
	source "${NVM_DIR}/nvm.sh" --no-use
	# Read .nvmrc from the repo whatever the caller's directory; let a
	# missing Node version print its error instead of exiting silently.
	cd "${REPO_ROOT}"
	nvm use >/dev/null
fi

cd "${REPO_ROOT}/MagicMirror"
exec npm run server
