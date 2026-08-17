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
 * Layout (1.5) follows docs/ux/information-hierarchy.md:
 *   - top_bar  -> clock (time + date) — the Tier 1 anchor.
 *   - top_left -> current weather (Tier 1) + short forecast (Tier 2).
 *   - top_right-> shared calendar (Tier 2).
 *   - bottom_bar -> commute summary (Tier 2, secondary but glanceable).
 *
 * The calendar is included only when `ICS_URL` is set, and the commute module
 * only when `GOOGLE_MAPS_API_KEY` is set. This keeps dev mode (no secrets)
 * from rendering stuck/empty conditional modules, and the layout is designed
 * to remain stable when either is absent.
 */
const modules = [
	// Full-screen notification overlay. No position: the alert module renders
	// its own overlay above the regions.
	{
		module: "alert"
	},

	// ---- Top anchor: time and date -------------------------------- //
	{
		module: "clock",
		position: "top_bar",
		config: {
			timezone: "America/Toronto",
			displaySeconds: false
		}
	},

	// ---- Left column: weather -------------------------------------- //
	// Current conditions (Tier 1). Headerless so the big temperature leads;
	// the forecast below carries the column's label.
	{
		module: "weather",
		position: "top_left",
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
		position: "top_left",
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
// configured.
if (process.env.ICS_URL) {
	modules.push({
		module: "calendar",
		header: "Calendar",
		position: "top_right",
		config: {
			maximumEntries: 10,
			calendars: [
				{
					symbol: "calendar-days",
					url: "${ICS_URL}"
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
			updateInterval: 10 * 60 * 1000, // 10 minutes (comfortably within free tier)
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
				{ id: "AC123", origin: "YUL", destination: "YYZ" },
				{ id: "WS654", origin: "YOW", destination: "YYC" }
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
	address: "localhost", // Listen on loopback (LAN access is deferred until Ubuntu deployment)
	port: 8080,
	basePath: "/",
	ipWhitelist: ["127.0.0.1", "::ffff:127.0.0.1", "::1"],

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
