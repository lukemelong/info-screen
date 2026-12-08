# Server Setup

How to install the dashboard on a server and confirm it works. Written so that a person or an agent can follow it.

The server runs MagicMirror² without a screen. Any browser on the allowed network is a display.

## What the owner must provide

An agent stops and asks for these instead of working around them.

| Need | Notes |
|---|---|
| The target server, and how to reach it | SSH login, or a shell already on the server. Do not assume which machine. |
| The `.env` file | Not in git. Copied by the owner, or with their approval. Never invent, print or commit its values. |
| `sudo` | If `sudo` asks for a password, the owner runs that step. |
| Network changes | Opening a firewall port or widening who can connect needs the owner's approval. |

To see which settings are filled in without revealing them:

```bash
sed -nE 's/^([A-Z0-9_]+)=.+/\1/p' .env
```

`ICS_URL` is required. `GOOGLE_MAPS_API_KEY` (with the `COMMUTE_*` settings) and `AEROAPI_KEY` add the commute and flight sections; a section is left out when its key is blank. `.env.example` describes each setting.

## Requirements

- 64-bit Linux with systemd (x86-64 or ARM)
- `git`, `curl`, `ip`, `ss`, `sudo`
- Internet access, and a private home network

On Debian or Ubuntu:

```bash
sudo apt-get install -y git curl iproute2
```

On Fedora or similar:

```bash
sudo dnf install -y git curl iproute
```

## Install

1. On the server, clone the repository:

```bash
git clone https://github.com/lukemelong/info-screen.git
```

2. From the machine that holds `.env`, copy it across:

```bash
scp .env <user>@<server>:info-screen/.env
```

3. On the server, run the setup script as your normal user:

```bash
bash info-screen/scripts/setup-server.sh
```

The script installs the pinned Node and MagicMirror versions, allows the server's private subnet to connect, installs the `kitchen-dashboard` systemd service and prints the address to open. It is safe to run again.

## Verify

Run on the server. Replace `8080` if `DASHBOARD_PORT` is set.

| Check | Command | Expected |
|---|---|---|
| Service | `systemctl is-active kitchen-dashboard` | `active` |
| Page | `curl -s -o /dev/null -w '%{http_code}\n' http://localhost:8080/` | `200` |
| Calendar | `curl -s -o /dev/null -w '%{http_code}\n' http://localhost:8080/calendar-feed` | `200` |

Then open the printed address from another device. Commute and flight lookups only start once a browser has connected.

| Section | Working | Not working |
|---|---|---|
| Calendar | Events, or "No upcoming events." | Stays on "Loading", or an error |
| Commute | `Name · N min to Work` (or `Home`) | `unavailable` |
| Flights | A flight card | `Flight status unavailable` |

Check page text or ask the owner to look; do not rely on screenshots (`AGENTS.md`, principle 12). Finally, reboot the server and repeat the service check.

The install is done when all of the above pass. Record the result in `docs/roadmap/work-log.md`, without addresses, hostnames or other household details.

## Troubleshooting

Start with the logs:

```bash
journalctl -u kitchen-dashboard -n 100
```

| Symptom | Fix |
|---|---|
| Setup says the port is in use | Add `DASHBOARD_PORT=<free port>` to `.env`, run the script again. |
| Setup says no private network was detected | Set `DASHBOARD_ADDRESS=0.0.0.0` and `DASHBOARD_ALLOWED_IPS=<your home range>` in `.env`. Never allow a public range. |
| Another device sees "This device is not allowed" | Add its address or range to `DASHBOARD_ALLOWED_IPS` (comma-separated), restart. |
| Loads on the server but not elsewhere | A firewall is likely blocking the port. With `ufw`: `sudo ufw allow from <home range> to any port 8080 proto tcp`. |
| A section is missing | Its setting is blank in `.env`. |
| Calendar check is not `200` | Check `ICS_URL`; look for `MMM-CalendarFeed` in the logs. |
| Commute shows `unavailable` | Look for `MMM-Commute` in the logs. A key restricted to another machine's IP address must be updated in Google Cloud. |

## Operate

| Task | Command |
|---|---|
| Status | `systemctl status kitchen-dashboard` |
| Restart (after editing `.env`) | `sudo systemctl restart kitchen-dashboard` |
| Update | `git -C info-screen pull`, then run the setup script again |
| Remove the service | `sudo systemctl disable --now kitchen-dashboard` |

Keep one live copy running: each copy uses the paid APIs' monthly allowances (see `modules/MMM-Commute/README.md`).

## Security

- Allowed devices see everything on the dashboard, including calendar events. List single addresses to limit this.
- Do not forward the port on the router or expose it to the Internet (ADR-007).
- `DASHBOARD_ADDRESS` must be `localhost` or `0.0.0.0`; the calendar feed relies on it.
- Running behind a reverse proxy has not been reviewed or tested.

## Without systemd, or another operating system

The script does not apply, but the server itself only needs bash and Node:

1. Install the Node version in `.nvmrc`.
2. In the repository, clone MagicMirror `v2.37.0` into `MagicMirror/` and run `npm run install-mm` inside it.
3. For access from other devices, set `DASHBOARD_ADDRESS` and `DASHBOARD_ALLOWED_IPS` in `.env`.
4. Run `bash scripts/start-mirror.sh` under whatever keeps processes running on that system.

No container image is provided (ADR-008).
