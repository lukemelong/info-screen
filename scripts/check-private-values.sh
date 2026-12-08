#!/usr/bin/env bash
#
# Block commits and pushes that contain a private value from .env.
#
# Usage:
#   check-private-values.sh commit            # scan staged additions
#   check-private-values.sh range <rev-args>  # scan commits (diffs + messages)
#
# Wired up by the local git hooks .git/hooks/pre-commit and pre-push.
# Only variable NAMES are printed, never their values.
set -euo pipefail

ENV_FILE="${PRIVATE_ENV_FILE:-$(git rev-parse --show-toplevel)/.env}"
if [[ ! -f "${ENV_FILE}" ]]; then
	echo "check-private-values: no .env found, nothing to compare against." >&2
	exit 0
fi

case "${1:-}" in
	commit)
		text="$(git diff --cached --no-color -U0 | grep -E '^\+' || true)"
		;;
	range)
		shift
		# Added lines and commit messages; removed lines are skipped.
		text="$(git log -p --no-color --format='%B' "$@" | grep -vE '^-' || true)"
		;;
	*)
		echo "usage: $0 commit | range <rev-args>" >&2
		exit 2
		;;
esac

found=0
check() { # <variable name> <value> [extra grep flag]
	[[ ${#2} -ge 4 ]] || return 0
	if grep -qiF ${3:-} -- "$2" <<<"${text}"; then
		echo "BLOCKED: the value of $1 appears in this change." >&2
		found=1
	fi
}

while IFS='=' read -r key value || [[ -n "${key}" ]]; do
	[[ "${key}" =~ ^[A-Z][A-Z0-9_]*$ ]] || continue
	value="${value%\"}"
	value="${value#\"}"
	case "${key}" in
		# Not sensitive on their own, or too common to match reliably.
		# COMMUTE_1_NAME is the repo owner's name, which git already records.
		COMMUTE_1_NAME | *_FLIP_TIME | FLIGHT_STATUS_MOCK | DASHBOARD_ADDRESS | DASHBOARD_PORT) ;;
		*_NAME) check "${key}" "${value}" -w ;;
		*_ADDRESS)
			check "${key}" "${value}"
			check "${key}" "${value%%,*}" # street part on its own
			;;
		*) check "${key}" "${value}" ;;
	esac
done <"${ENV_FILE}"

exit "${found}"
