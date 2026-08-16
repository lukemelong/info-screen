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
