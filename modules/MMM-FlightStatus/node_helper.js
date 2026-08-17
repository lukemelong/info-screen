/* MMM-FlightStatus node_helper
 *
 * Server-side half of the flight status module. Per the Phase 2 roadmap:
 *
 *   - 2.2: skeleton only — no provider calls. The helper served deterministic
 *     MOCK data (mock-data.js) so the module could be reviewed without any
 *     account or API key.
 *   - 2.3 (this session): the FlightAware AeroAPI provider integration. The
 *     key is read from the server environment only (process.env.AEROAPI_KEY,
 *     per ADR-006/ADR-010), never sent to the browser. Configured flights are
 *     queried once per INIT_FLIGHT_STATUS (no timers — polling is roadmap
 *     2.7), mapped onto the stable internal shape, and sent as FLIGHT_DATA.
 *     Failures are observable (FLIGHT_ERROR) and non-fatal; the last good
 *     payload is kept for a reconnecting client.
 *   - 2.4: full normalization of provider responses onto the stable internal
 *     shape defined in mock-data.js (statuses: scheduled / boarding /
 *     departed / enroute / delayed / landed / cancelled / unknown). This
 *     session does the minimal mechanical mapping; unmapped statuses
 *     currently degrade to `unknown`.
 *   - 2.7: refresh interval, stale-data handling, and rate-limit behavior
 *     land here. This helper intentionally has no polling/timers.
 */

const NodeHelper = require("node_helper");
const Log = require("logger");
const { buildMockFlights } = require("./mock-data");

// AeroAPI endpoints (verified 2026-08-17 against live responses and the
// current upstream docs): `GET /flights/{ident}` returns up to 15 records
// (one result set, $0.005) ordered by scheduled_out descending, so the first
// record is the next/current occurrence of the flight number.
const AEROAPI_BASE_URL = "https://aeroapi.flightaware.com/aeroapi";
// Timeout for a single provider request. A stalled fetch must never leave the
// module in a permanent loading state (failure is observable and non-fatal).
const AEROAPI_TIMEOUT_MS = 20 * 1000;

module.exports = NodeHelper.create({
	// Configuration sent from the client on INIT_FLIGHT_STATUS (no secrets in it).
	config: null,
	// Last good payload, re-sent to a reconnecting client so the screen does
	// not flash back to a loading state on temporary failures (seam for 2.7).
	lastData: null,
	// Guard against overlapping fetches (e.g. a reconnect while a request is
	// already in flight) — also keeps us well below AeroAPI's 10 result
	// sets/min limit.
	fetching: false,

	start () {
		Log.log(`Starting node helper for: ${this.name}`);
	},

	socketNotificationReceived (notification, payload) {
		if (notification === "INIT_FLIGHT_STATUS") {
			this.config = payload;

			// If the client reconnected, re-send the last good data immediately
			// so the screen does not flash back to a loading state.
			if (this.lastData) {
				this.sendSocketNotification("FLIGHT_DATA", this.lastData);
			}

			this.serveFlights();
		}
	},

	/**
	 * Serve flight data to the client.
	 *
	 * Two paths:
	 *
	 *  - Mock path (unchanged from 2.2): serves the deterministic state-
	 *    coverage set from mock-data.js. Used whenever `mock` is not
	 *    explicitly disabled or no AeroAPI key exists. Mock-by-default
	 *    guarantees the module is reviewable without an account and that no
	 *    unexpected (paid) AeroAPI usage can occur.
	 *  - Provider path (2.3): `mock === false` AND an AeroAPI key exists.
	 *    Queries the configured flights server-side, maps the responses onto
	 *    the stable internal shape (minimal mechanical mapping; full
	 *    normalization is 2.4), and sends FLIGHT_DATA. Any fetch-level
	 *    failure sends FLIGHT_ERROR instead and keeps the last good payload.
	 */
	async serveFlights () {
		const providerMode = this.config?.mock === false && !!process.env.AEROAPI_KEY;
		if (!providerMode) {
			const payload = {
				source: "mock",
				fetchedAt: new Date().toISOString(),
				flights: buildMockFlights()
			};
			this.lastData = payload;
			this.sendSocketNotification("FLIGHT_DATA", payload);
			return;
		}

		if (this.fetching) return;
		this.fetching = true;

		try {
			const flights = await this.fetchProviderFlights();
			const payload = {
				source: "aeroapi",
				fetchedAt: new Date().toISOString(),
				flights
			};
			this.lastData = payload;
			this.sendSocketNotification("FLIGHT_DATA", payload);
		} catch (error) {
			Log.error(`[MMM-FlightStatus] provider fetch failed: ${error.message}`);
			this.sendSocketNotification("FLIGHT_ERROR", { error: error.message });
		} finally {
			this.fetching = false;
		}
	},

	/**
	 * Query AeroAPI for every configured flight and map each response onto the
	 * stable internal shape. Two distinct outcomes:
	 *
	 *  - HTTP 200 with no records for an ident (never heard of it) is not an
	 *    error: the flight degrades to a sparse `unknown` flight (proven safe
	 *    by the mock set's QF9 case) and the rest of the strip is unaffected.
	 *  - A thrown fetch error (invalid key, rate limit, provider outage,
	 *    timeout) is a batch-level failure: it propagates to serveFlights so
	 *    the client gets FLIGHT_ERROR and the last good payload is kept.
	 */
	async fetchProviderFlights () {
		const apiKey = process.env.AEROAPI_KEY;
		const configured = this.config?.flights || [];
		const flights = [];
		for (const tracked of configured) {
			const ident = tracked?.id;
			if (!ident) {
				Log.warn("[MMM-FlightStatus] skipping tracked flight without an id");
				flights.push(this.degradedFlight(tracked));
				continue;
			}
			const record = await this.fetchAeroApiFlight(ident, apiKey);
			if (record) {
				flights.push(this.mapAeroApiFlight(record));
			} else {
				Log.warn(`[MMM-FlightStatus] no AeroAPI data for ${ident}; degrading to unknown`);
				flights.push(this.degradedFlight(tracked));
			}
		}
		return flights;
	},

	/**
	 * Fetch the next/current occurrence of a flight number from AeroAPI.
	 * Throws on HTTP/network errors (invalid key, rate limit, provider
	 * outage, timeout). Returns the first record or null when the provider
	 * has no data for the ident (HTTP 200 with an empty `flights` array).
	 */
	async fetchAeroApiFlight (ident, apiKey) {
		const url = `${AEROAPI_BASE_URL}/flights/${encodeURIComponent(ident)}`;
		const response = await fetch(url, {
			headers: { "x-apikey": apiKey },
			signal: AbortSignal.timeout(AEROAPI_TIMEOUT_MS)
		});
		if (!response.ok) {
			throw new Error(`AeroAPI HTTP ${response.status}${this.describeHttpError(response.status)}`);
		}
		const data = await response.json();
		// flights[] is sorted by scheduled_out descending; [0] is the
		// next/current occurrence (verified against live data, 2026-08-17).
		return Array.isArray(data.flights) && data.flights.length > 0 ? data.flights[0] : null;
	},

	/**
	 * Minimal mechanical mapping of an AeroAPI /flights/{ident} record onto
	 * the stable internal flight shape (the 2.4 normalization contract).
	 * Full normalization — status translation for boarding/enroute/delayed/
	 * landed/departed, airline display names, delay reasoning — is roadmap
	 * 2.4; this session maps what maps mechanically and degrades the rest.
	 */
	mapAeroApiFlight (record) {
		return {
			id: record.fa_flight_id || null,
			airline: record.operator_iata || record.operator || null,
			flightNumber: record.ident_iata || record.ident || null,
			origin: record.origin?.code_iata || null,
			originName: record.origin?.name || null,
			destination: record.destination?.code_iata || null,
			destinationName: record.destination?.name || null,
			status: this.mapStatus(record),
			scheduledDeparture: record.scheduled_out || null,
			scheduledArrival: record.scheduled_in || null,
			estimatedDeparture: record.estimated_out || null,
			estimatedArrival: record.estimated_in || null,
			actualDeparture: record.actual_out || null,
			actualArrival: record.actual_in || null,
			// AeroAPI delays are in seconds; the internal shape is minutes.
			delayMinutes: this.secondsToMinutes(record.departure_delay),
			gate: record.gate_origin || null,
			terminal: record.terminal_origin || null,
			// Live position is a separate endpoint (roadmap 5.5 seam).
			position: null
		};
	},

	/**
	 * Minimal status translation (2.3): the authoritative `cancelled` flag and
	 * the unambiguous `Scheduled` text map directly; every other provider
	 * status (boarding / enroute / departed / delayed / landed / diverted…)
	 * currently degrades to `unknown` until 2.4's full normalization.
	 */
	mapStatus (record) {
		if (record.cancelled) return "cancelled";
		if (record.status === "Scheduled") return "scheduled";
		return "unknown";
	},

	/**
	 * Sparse flight carrying the tracked identity through to the UI when the
	 * provider has no usable record — renders as "Status unavailable" without
	 * breaking layout (same shape as the mock set's QF9 case).
	 */
	degradedFlight (tracked) {
		return {
			id: tracked?.id || null,
			airline: null,
			flightNumber: tracked?.id || null,
			origin: tracked?.origin || null,
			originName: null,
			destination: tracked?.destination || null,
			destinationName: null,
			status: "unknown",
			scheduledDeparture: null,
			scheduledArrival: null,
			estimatedDeparture: null,
			estimatedArrival: null,
			actualDeparture: null,
			actualArrival: null,
			delayMinutes: null,
			gate: null,
			terminal: null,
			position: null
		};
	},

	/** AeroAPI delays are whole seconds; the internal shape is minutes. */
	secondsToMinutes (seconds) {
		if (typeof seconds !== "number" || !Number.isFinite(seconds)) return null;
		return Math.round(seconds / 60);
	},

	/** Short human hint for common HTTP failures (never echoes the key). */
	describeHttpError (status) {
		if (status === 401 || status === 403) return " — invalid or unauthorized API key";
		if (status === 429) return " — rate limit exceeded (max 10 result sets/min on Personal)";
		if (status >= 500) return " — provider error";
		return "";
	}
});
