/* MMM-FlightStatus node_helper
 *
 * Server-side half of the flight status module. Per the Phase 2 roadmap:
 *
 *   - 2.2 (this session): skeleton only — no provider calls, no live network
 *     fetches. The helper serves deterministic MOCK data (mock-data.js) so
 *     the module can be reviewed and tested without any account or API key.
 *   - 2.3: the FlightAware AeroAPI provider integration lands here — the key
 *     is read from the server environment only (process.env.AEROAPI_KEY,
 *     per ADR-006/ADR-010), never sent to the browser.
 *   - 2.4: provider responses are normalized onto the stable internal shape
 *     defined in mock-data.js (statuses: scheduled / boarding / departed /
 *     enroute / delayed / landed / cancelled / unknown).
 *   - 2.7: refresh interval, stale-data handling, and rate-limit behavior
 *     land here. This skeleton intentionally has no polling/timers.
 */

const NodeHelper = require("node_helper");
const Log = require("logger");
const { buildMockFlights } = require("./mock-data");

module.exports = NodeHelper.create({
	// Configuration sent from the client on INIT_FLIGHT_STATUS (no secrets in it).
	config: null,
	// Seam for 2.7: last good payload, re-sent to a reconnecting client so the
	// screen does not flash back to a loading state on temporary failures.
	lastData: null,

	start () {
		Log.log(`Starting node helper for: ${this.name}`);
	},

	socketNotificationReceived (notification, payload) {
		if (notification === "INIT_FLIGHT_STATUS") {
			this.config = payload;
			this.serveFlights();
		}
	},

	/**
	 * Serve flight data to the client.
	 *
	 * 2.2 skeleton: there is no provider integration yet, so mock data is
	 * served in every configuration except the explicit provider case
	 * (mock: false AND an AeroAPI key present), which 2.3 will implement.
	 * Mock-by-default guarantees the module is reviewable without an account
	 * and that no unexpected (paid) AeroAPI usage can occur.
	 */
	serveFlights () {
		const providerMode = this.config?.mock === false && !!process.env.AEROAPI_KEY;
		if (providerMode) {
			Log.warn("[MMM-FlightStatus] AeroAPI provider integration arrives in roadmap 2.3; serving mock data until then.");
		}

		const payload = {
			source: "mock",
			fetchedAt: new Date().toISOString(),
			flights: buildMockFlights()
		};
		this.lastData = payload;
		this.sendSocketNotification("FLIGHT_DATA", payload);
	}
});
