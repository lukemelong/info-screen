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
 * The calendar module is included only when `ICS_URL` is set. This prevents a
 * stuck "Loading…" state when running without a household calendar (dev mode).
 */
const modules = [
	{
		module: "alert"
	},
	{
		module: "updatenotification",
		position: "top_bar"
	},
	{
		module: "clock",
		position: "top_left",
		config: {
			timezone: "America/Toronto",
			displaySeconds: false
		}
	}
];

// Shared household calendar — included only when a feed URL is configured.
if (process.env.ICS_URL) {
	modules.push({
		module: "calendar",
		header: "Calendar",
		position: "top_left",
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

// Traffic / commute — first custom module. Included only when a Google Maps
// API key is configured. The key is read server-side from the environment
// (process.env.GOOGLE_MAPS_API_KEY) and is never sent to the browser.
//
// EDIT THE COMMUTE SETTINGS BELOW:
//   - homeAddress: your shared home address
//   - Each object in commutes[] has name, workAddress, flipTime (24h HH:MM),
//     avoidHighways (boolean), and optional destinationLabel / homeLabel.
//   - When GOOGLE_MAPS_API_KEY is absent, the module is simply omitted.
if (process.env.GOOGLE_MAPS_API_KEY) {
	modules.push({
		module: "MMM-Commute",
		header: "Commute",
		position: "bottom_bar",
		config: {
			timezone: "America/Toronto",
			// Shared home address — used as the origin in the morning and the
			// destination after the flip.
			homeAddress: "", // TODO: e.g. "123 Main St, Ottawa, ON"
			updateInterval: 10 * 60 * 1000, // 10 minutes (comfortably within free tier)
			commutes: [
				{
					name: process.env.COMMUTE_1_NAME || "Person 1",
					workAddress: "", // TODO: e.g. "456 Work St, Ottawa, ON"
					flipTime: process.env.COMMUTE_1_FLIP_TIME || "12:00", // 24h; after this, show work → home
					avoidHighways: false
				},
				{
					name: process.env.COMMUTE_2_NAME || "Person 2",
					workAddress: "",
					flipTime: process.env.COMMUTE_2_FLIP_TIME || "12:00",
					avoidHighways: false
				}
			]
		}
	});
}

modules.push(
	{
		module: "compliments",
		position: "lower_third"
	},
	{
		module: "weather",
		position: "top_right",
		config: {
			weatherProvider: "openmeteo",
			type: "current",
			lat: 45.421532,
			lon: -75.697189
		}
	},
	{
		module: "weather",
		position: "top_right",
		header: "Weather Forecast",
		config: {
			weatherProvider: "openmeteo",
			type: "forecast",
			lat: 45.421532,
			lon: -75.697189
		}
	},
	{
		module: "newsfeed",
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
