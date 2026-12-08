/* Kitchen Dashboard — MagicMirror configuration
 *
 * This is the canonical, version-controlled config for the dashboard.
 * It is copied into MagicMirror/config/config.js by `scripts/start-mirror.sh`.
 *
 * Secrets are injected via environment variables:
 *   - `${VAR}` syntax is substituted by MagicMirror 2.37.0 at startup.
 *   - `process.env.VAR` can also be read directly (e.g. for conditionals).
 * Put real values in `.env` (git-ignored); see `.env.example` for the list.
 *
 * Layout (3.2) follows docs/ux/information-hierarchy.md (reworked from the
 * 1.6 Q2 observation — the clock scaled back and moved off-center):
 *   - top_left -> clock (time + date) — Tier 1 anchor, left-aligned. The
 *                 centered top_bar anchor is gone (1.6 Q2: shrink + move
 *                 the clock/date away from the center).
 *   - top_left -> shared calendar (Tier 2), under the time.
 *   - top_right-> current weather (Tier 1 — the big temperature) + short
 *                 forecast (Tier 2). The two Tier 1 anchors (time left /
 *                 temperature right) balance the top row.
 *   - bottom_bar -> commute summary (Tier 2) + flight status (Tier 3).
 *
 * The calendar is included only when `ICS_URL` is set, and the commute module
 * only when `GOOGLE_MAPS_API_KEY` is set. This keeps dev mode (no secrets)
 * from rendering stuck/empty conditional modules, and the layout is designed
 * to remain stable when either is absent.
 */

// Where the server listens. Defaults keep it private to this machine. On the
// home server, .env sets DASHBOARD_ADDRESS=0.0.0.0 and lists who may connect
// in DASHBOARD_ALLOWED_IPS (comma-separated addresses or CIDR ranges).
const address = process.env.DASHBOARD_ADDRESS || "localhost";
const port = Number(process.env.DASHBOARD_PORT || 8080);
const allowedIps = (process.env.DASHBOARD_ALLOWED_IPS || "")
	.split(",")
	.map((ip) => ip.trim())
	.filter(Boolean);

const modules = [
	// Full-screen notification overlay. No position: the alert module renders
	// its own overlay above the regions.
	{
		module: "alert"
	},

	// ---- Tier 1 anchor: time and date (top left) ------------------- //
	// 3.2 (1.6 Q2): the clock is scaled back and moved off-center to the
	// top-left, balancing the top row against the temperature (top right).
	{
		module: "clock",
		position: "top_left",
		config: {
			timezone: "America/Toronto",
			displaySeconds: false
		}
	},

	// ---- Right column: weather ------------------------------------- //
	// Current conditions (Tier 1). Headerless so the big temperature leads;
	// the forecast below carries the column's label. 3.2: the temperature
	// is the right-side Tier 1 anchor (time balances it on the left).
	{
		module: "weather",
		position: "top_right",
		config: {
			weatherProvider: "openmeteo",
			type: "current",
			lat: 45.421532,
			lon: -75.697189,
			appendLocationNameToHeader: false
		}
	},
	// Short forecast (Tier 2).
	{
		module: "weather",
		position: "top_right",
		header: "Forecast",
		config: {
			weatherProvider: "openmeteo",
			type: "forecast",
			lat: 45.421532,
			lon: -75.697189
		}
	},

	// Update notice kept out of the main flow (bottom-left corner); it only
	// renders when MagicMirror itself has an available update.
	{
		module: "updatenotification",
		position: "bottom_left"
	}
];

// Shared household calendar (Tier 2) — included only when a feed URL is
// configured. 3.2: sits under the time in the left column (the top row is
// the two Tier 1 anchors; Tier 2 fills the columns below each anchor).
// The private link itself stays on the server: the calendar module is given a
// local address that MMM-CalendarFeed answers (see its node_helper.js).
if (process.env.ICS_URL) {
	const feedHost = address === "localhost" ? "localhost" : "127.0.0.1";
	modules.push({ module: "MMM-CalendarFeed" });
	modules.push({
		module: "calendar",
		header: "Calendar",
		position: "top_left",
		config: {
			maximumEntries: 10,
			// Roadmap 3.6 (1.6 Q4 observation): no list fade — "If it is
			// going to take that space, it might as well just show all the
			// data." The calendar's default `fade: true` / `fadePoint: 0.25`
			// gradient hid the tail of the list; with the space allocated,
			// all entries render at full opacity (design-tokens.md §6 note;
			// mapped to 3.6 by the Q4 observation).
			fade: false,
			calendars: [
				{
					symbol: "calendar-days",
					url: `http://${feedHost}:${port}/calendar-feed`
				}
			]
		}
	});
}

// Traffic / commute — first custom module (Tier 2). Included only when a
// Google Maps API key is configured. The key and addresses are read
// server-side from the environment and are never sent to the browser.
//
// Display names, flip time, and route preferences are configured below.
// Private household addresses live in .env (see .env.example):
//   COMMUTE_HOME_ADDRESS, COMMUTE_1_WORK_ADDRESS, COMMUTE_2_WORK_ADDRESS
if (process.env.GOOGLE_MAPS_API_KEY) {
	modules.push({
		module: "MMM-Commute",
		header: "Commute",
		position: "bottom_bar",
		config: {
			timezone: "America/Toronto",
			// 20 minutes: 2 lookups each, about 4,500 a month, under Google's
			// 5,000 free traffic-aware lookups (see MMM-Commute/README.md).
			updateInterval: 20 * 60 * 1000,
			commutes: [
				{
					name: process.env.COMMUTE_1_NAME || "Person 1",
					flipTime: process.env.COMMUTE_1_FLIP_TIME || "12:00", // 24h; after this, show work → home
					avoidHighways: false
				},
				{
					name: process.env.COMMUTE_2_NAME || "Person 2",
					flipTime: process.env.COMMUTE_2_FLIP_TIME || "12:00",
					avoidHighways: true
				}
			]
		}
	});
}

// Flight status — Tier 3 conditional (Phase 2), skeleton (2.2).
// Included only when configured:
//   - AEROAPI_KEY is set (real provider, server-side only — the AeroAPI
//     integration itself lands in 2.3), or
//   - FLIGHT_STATUS_MOCK=1 (skeleton review: the node helper serves
//     deterministic mock flights covering every Phase 2 state, so the
//     rendering can be reviewed without a FlightAware account/key).
// Until 2.3 lands, the node helper serves mock data in every configuration;
// `mock` flips to false automatically once AEROAPI_KEY exists (provider mode).
if (process.env.AEROAPI_KEY || process.env.FLIGHT_STATUS_MOCK === "1") {
	modules.push({
		module: "MMM-FlightStatus",
		header: "Flights",
		position: "bottom_bar",
		config: {
			timezone: "America/Toronto",
			mock: !process.env.AEROAPI_KEY, // mock until the provider key exists
			flights: [
				// Tracked flights — used by provider mode (2.3+). Mock mode
				// serves its deterministic state-coverage set instead.
				// Phase 3 exit review (2026-08-18): single flight only — more
				// than one row of flight cards pushes the bottom band up so it
				// can overlay other regions. User-approved mitigation until the
				// deeper flight-component/layout dive (see roadmap backlog).
				// Swap the ident here to track a different flight.
				{ id: "AC123", origin: "YUL", destination: "YYZ" }
			]
		}
	});
}

// ---- Placeholder modules, disabled for the 1.5 layout --------------- //
// The compliments module is low-value noise for a glance-first display, and
// the newsfeed ticker is a placeholder. Both are left in place (disabled) so
// they can be re-enabled later without re-deriving their config.
modules.push(
	{
		module: "compliments",
		disabled: true,
		position: "lower_third"
	},
	{
		module: "newsfeed",
		disabled: true,
		position: "bottom_bar",
		config: {
			feeds: [
				{
					title: "New York Times",
					url: "https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml"
				}
			],
			showSourceTitle: true,
			showPublishDate: true,
			broadcastNewsFeeds: true,
			broadcastNewsUpdates: true
		}
	}
);

let config = {
	address,
	port,
	basePath: "/",
	ipWhitelist: ["127.0.0.1", "::ffff:127.0.0.1", "::1", ...allowedIps],
	cors: "disabled", // no open web proxy for devices on the network

	useHttps: false,
	httpsPrivateKey: "",
	httpsCertificate: "",

	language: "en",
	locale: "en-US",
	logLevel: ["INFO", "LOG", "WARN", "ERROR"],
	timeFormat: 24,
	units: "metric",

	modules
};

/*************** DO NOT EDIT THE LINE BELOW ***************/
if (typeof module !== "undefined") { module.exports = config; }
