/* Kitchen Dashboard — MagicMirror configuration
 *
 * This is the canonical, version-controlled config for the dashboard.
 * It is copied into MagicMirror/config/config.js by `scripts/start-mirror.sh`.
 *
 * Secrets are injected via environment variables using the `${VAR}` syntax.
 * MagicMirror 2.37.0 replaces `${VAR}` with process.env.VAR at startup.
 * Put real values in `.env` (git-ignored); see `.env.example` for the list.
 */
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

	modules: [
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
		},
		{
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
		},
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
	]
};

/*************** DO NOT EDIT THE LINE BELOW ***************/
if (typeof module !== "undefined") { module.exports = config; }
