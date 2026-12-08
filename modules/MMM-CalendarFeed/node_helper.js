/* MMM-CalendarFeed node helper
 *
 * Keeps the private calendar link (ICS_URL) on the server.
 *
 * The built-in `calendar` module sends its calendar URL to every browser, both
 * in the served config and with each batch of events. So it is given a local
 * address instead, and this helper answers that address by fetching ICS_URL.
 * The route only answers requests made by this machine itself.
 */
const NodeHelper = require("node_helper");
const Log = require("logger");

const LOOPBACK = ["127.0.0.1", "::1", "::ffff:127.0.0.1"];

module.exports = NodeHelper.create({
	start () {
		this.expressApp.get("/calendar-feed", (req, res) => this.serveFeed(req, res));
	},

	async serveFeed (req, res) {
		// Use the socket address, which a client cannot forge. A forwarded
		// header means a local reverse proxy is relaying someone else.
		if (!LOOPBACK.includes(req.socket.remoteAddress) || req.headers["x-forwarded-for"]) {
			return res.status(403).send("Forbidden");
		}

		try {
			const url = (process.env.ICS_URL || "").replace(/^webcal:/, "https:");
			const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
			if (!response.ok) {
				Log.warn(`[MMM-CalendarFeed] calendar provider returned HTTP ${response.status}`);
				return res.status(response.status).send("Calendar unavailable");
			}
			res.type("text/calendar").send(await response.text());
		} catch (error) {
			// Only the error type is logged: messages can contain the URL.
			Log.warn(`[MMM-CalendarFeed] could not fetch the calendar (${error.name})`);
			res.status(502).send("Calendar unavailable");
		}
	}
});
