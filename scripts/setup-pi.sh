#!/usr/bin/env bash
#
# Set up the dashboard as a boot service on a 64-bit Raspberry Pi / Debian host.
#
# Before running: clone this repo on the Pi and copy your .env into it.
# Run as your normal user (not with sudo); it asks for sudo where needed.
# Safe to run again, for example after `git pull`.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${REPO_ROOT}/.env"
SERVICE="kitchen-dashboard"
MM_VERSION="v2.37.0"
NVM_VERSION="v0.40.3"

fail() {
	echo "ERROR: $*" >&2
	exit 1
}

[[ ${EUID} -ne 0 ]] || fail "run this as your normal user, not with sudo."
[[ "$(dpkg --print-architecture)" == "arm64" || "$(dpkg --print-architecture)" == "amd64" ]] ||
	fail "this needs a 64-bit OS; Node has no 32-bit ARM build."
[[ -f "${ENV_FILE}" ]] || fail "${ENV_FILE} is missing. Copy it from your computer first."
chmod 600 "${ENV_FILE}"

env_value() { # <name>: value from .env, or empty
	sed -n "s/^$1=//p" "${ENV_FILE}" | tail -n 1 | tr -d '"'
}

PORT="$(env_value DASHBOARD_PORT)"
PORT="${PORT:-8080}"
if ! systemctl is-active --quiet "${SERVICE}" && [[ -n "$(ss -Hltn "sport = :${PORT}")" ]]; then
	fail "port ${PORT} is already in use. Add DASHBOARD_PORT=<free port> to .env and run again."
fi

if ! command -v git >/dev/null || ! command -v curl >/dev/null; then
	sudo apt-get update
	sudo apt-get install -y git curl
fi

# Node, at the version pinned in .nvmrc
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [[ ! -s "${NVM_DIR}/nvm.sh" ]]; then
	curl -fsSL "https://raw.githubusercontent.com/nvm-sh/nvm/${NVM_VERSION}/install.sh" | bash
fi
# shellcheck disable=SC1091
source "${NVM_DIR}/nvm.sh" --no-use
cd "${REPO_ROOT}"
nvm install
nvm use

# MagicMirror, pinned to the version this project was built against
if [[ ! -d "${REPO_ROOT}/MagicMirror" ]]; then
	git clone --depth 1 --branch "${MM_VERSION}" https://github.com/MagicMirrorOrg/MagicMirror.git MagicMirror
fi
(cd MagicMirror && npm run install-mm)

# Let other devices on the home network connect (kept in .env, not in git)
if [[ -z "$(env_value DASHBOARD_ADDRESS)" ]]; then
	iface="$(ip -4 route show default | awk '{print $5; exit}')"
	subnet="$(ip -4 route show dev "${iface}" scope link | awk '$1 ~ /\// {print $1; exit}')"
	[[ -n "${subnet}" ]] || fail "could not detect your network. Set DASHBOARD_ADDRESS and DASHBOARD_ALLOWED_IPS in .env."
	printf '\nDASHBOARD_ADDRESS=0.0.0.0\nDASHBOARD_ALLOWED_IPS=%s\n' "${subnet}" >>"${ENV_FILE}"
	echo "Allowing devices on ${subnet} (change DASHBOARD_ALLOWED_IPS in .env to narrow this)."
fi

# Start on boot, restart on failure
sudo tee "/etc/systemd/system/${SERVICE}.service" >/dev/null <<EOF
[Unit]
Description=Kitchen Dashboard (MagicMirror server)
Wants=network-online.target
After=network-online.target

[Service]
User=$(id -un)
WorkingDirectory=${REPO_ROOT}
ExecStart=/usr/bin/env bash ${REPO_ROOT}/scripts/start-mirror.sh
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable "${SERVICE}"
sudo systemctl restart "${SERVICE}"

for _ in $(seq 1 60); do
	if curl -fs -o /dev/null "http://127.0.0.1:${PORT}/"; then
		echo
		echo "Running. On your laptop open: http://$(hostname).local:${PORT}"
		echo "Or by address:                http://$(hostname -I | awk '{print $1}'):${PORT}"
		exit 0
	fi
	sleep 2
done
fail "the server did not answer. See: journalctl -u ${SERVICE} -n 50"
