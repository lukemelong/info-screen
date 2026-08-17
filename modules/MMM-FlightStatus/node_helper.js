/* MMM-FlightStatus node_helper
 *
 * Server-side half of the flight status module. Per the Phase 2 roadmap:
 *
 *   - 2.2: skeleton only — no provider calls. The helper served deterministic
 *     MOCK data (mock-data.js) so the module could be reviewed without any
 *     account or API key.
 *   - 2.3: the FlightAware AeroAPI provider integration. The key is read from
 *     the server environment only (process.env.AEROAPI_KEY, per
 *     ADR-006/ADR-010), never sent to the browser. Configured flights are
 *     queried once per INIT_FLIGHT_STATUS (no timers — polling is roadmap
 *     2.7), mapped onto the stable internal shape, and sent as FLIGHT_DATA.
 *     Failures are observable (FLIGHT_ERROR) and non-fatal; the last good
 *     payload is kept for a reconnecting client.
 *   - 2.4 (this session): full normalization. Every AeroAPI status is
 *     translated onto the internal statuses (scheduled / boarding / departed
 *     / enroute / delayed / landed / cancelled / unknown), airline display
 *     names are added (operator_iata -> name), and delayMinutes prefers the
 *     provider's departure_delay over the estimated - scheduled difference.
 *     The most relevant occurrence of a flight number is chosen from the
 *     provider's record set (see pickMostRelevant).
 *   - 2.7 (this session): refresh and caching behavior. A config-driven,
 *     state-aware refresh timer polls the provider on two cadences —
 *     quiescent (default 120 min) when nothing travel-relevant is happening,
 *     travel mode (default 10 min) while any flight is boarding / departed /
 *     enroute / delayed or scheduled to depart within the imminent window.
 *     The budget (ADR-010: $0.005/result set, $5/month free credit, 10 result
 *     sets/min) is reconciled in the header comment of refreshDelayMs and in
 *     README.md. Failed refreshes keep the last good payload, mark it stale
 *     (stale: true on the payload), and back off exponentially (5 -> 60 min
 *     cap) so a provider outage can never hammer the API or empty the
 *     screen. lastData is the short-lived in-process cache: served
 *     immediately to a reconnecting client, replaced on every successful
 *     fetch, never persisted (no database — roadmap 4.x stays conditional).
 */

const NodeHelper = require("node_helper");
const Log = require("logger");
const { buildMockFlights } = require("./mock-data");

// AeroAPI endpoints (verified 2026-08-17 against live responses and the
// current upstream OpenAPI spec): `GET /flights/{ident}` returns up to 15
// records (one result set, $0.005) ordered by scheduled_out descending.
const AEROAPI_BASE_URL = "https://aeroapi.flightaware.com/aeroapi";
// Timeout for a single provider request. A stalled fetch must never leave the
// module in a permanent loading state (failure is observable and non-fatal).
const AEROAPI_TIMEOUT_MS = 20 * 1000;

// ---- 2.7 refresh/caching defaults ---------------------------------------
// Config-driven: each value is read from the module config first
// (this.config.<option> ?? default), so a household can tune the cadence
// without touching the helper. config/config.js is not wired this session
// (hard scope rule); the defaults below are the operative values and are
// documented in README.md.
//
// Budget reconciliation (ADR-010, verified 2026-08-17):
//   - `GET /flights/{ident}` costs $0.005 per result set; one refresh of N
//     tracked flights = N result sets. The Personal tier free credit is
//     $5/month ≈ 1,000 result sets, with a hard 10 result sets/min cap.
//   - Quiescent cadence (default 120 min) with the default 2 tracked flights
//     = 24 sets/day ≈ 730 sets/month ≈ $3.65.
//   - Travel-mode cadence (default 10 min) = 6 refreshes/h → 12 sets/h; a
//     12-hour travel day ≈ 144 sets ≈ $0.72.
//   - A typical household month (≈2 travel days + 28 quiet days): 2 × 144 +
//     28 × 24 = 960 sets ≈ $4.80 — within the free credit.
//   - Worst-case demand is 2 flights per 10-min refresh = 0.2 sets/min, far
//     below the 10 sets/min cap; error backoff caps outage retries at 60 min.
const DEFAULT_UPDATE_INTERVAL_MINUTES = 120; // quiescent cadence (no travel-relevant flight)
const DEFAULT_ACTIVE_UPDATE_INTERVAL_MINUTES = 10; // travel-mode cadence (imminent/active flight)
const DEFAULT_IMMINENT_WINDOW_MINUTES = 60; // scheduled departure within this → travel mode
const DEFAULT_STALE_AFTER_MINUTES = 15; // lastFetchSuccessAt older than this → stale: true
const DEFAULT_ERROR_BACKOFF_INITIAL_MINUTES = 5; // first retry after a failure
const DEFAULT_ERROR_BACKOFF_MAX_MINUTES = 60; // backoff cap (doubles 5→10→20→40→60→60)

// The provider's `status` field is a free-form human-readable string (the
// upstream OpenAPI spec declares no enum), so normalization matches on
// verified text patterns rather than an exact-value table. Statuses verified
// against live responses 2026-08-17: Scheduled, Scheduled / Delayed, Delayed,
// Cancelled, Taxiing / Left Gate, En Route, En Route / On Time, En Route /
// Delayed, Landed / Taxiing, Arrived, Arrived / Delayed, Arrived / Gate
// Arrival. Boarding and Diverted are handled defensively by pattern (they did
// not appear in any live probe) and degrade safely if the text is new.
//
// IATA operator code -> display name. Small curated household set (no new
// dependency); unknown codes fall back to the code itself so the shape is
// always populated.
const AIRLINE_NAMES = {
	// Canada
	AC: "Air Canada",
	QK: "Air Canada Express",
	WS: "WestJet",
	PD: "Porter Airlines",
	F8: "Flair Airlines",
	TS: "Air Transat",
	WG: "Sunwing",
	RV: "Air Canada Rouge",
	// United States
	AA: "American Airlines",
	DL: "Delta Air Lines",
	UA: "United Airlines",
	AS: "Alaska Airlines",
	B6: "JetBlue",
	NK: "Spirit Airlines",
	F9: "Frontier Airlines",
	WN: "Southwest Airlines",
	// US regionals (observed on live AeroAPI departures)
	"9E": "Endeavor Air",
	MQ: "Envoy Air",
	OH: "PSA Airlines",
	YX: "Republic Airways",
	OO: "SkyWest Airlines",
	QX: "Horizon Air",
	// Europe
	LH: "Lufthansa",
	BA: "British Airways",
	AF: "Air France",
	KL: "KLM",
	LX: "Swiss",
	IB: "Iberia",
	AZ: "ITA Airways",
	TP: "TAP Air Portugal",
	AY: "Finnair",
	OS: "Austrian Airlines",
	SN: "Brussels Airlines",
	SK: "SAS",
	LO: "LOT Polish Airlines",
	TK: "Turkish Airlines",
	FR: "Ryanair",
	U2: "easyJet",
	VY: "Vueling",
	DY: "Norwegian",
	FI: "Icelandair",
	EI: "Aer Lingus",
	// Middle East / Asia / Oceania / Africa / Latin America
	EK: "Emirates",
	EY: "Etihad Airways",
	QR: "Qatar Airways",
	SQ: "Singapore Airlines",
	CX: "Cathay Pacific",
	JL: "Japan Airlines",
	NH: "All Nippon Airways",
	KE: "Korean Air",
	OZ: "Asiana Airlines",
	MU: "China Eastern",
	CZ: "China Southern",
	CA: "Air China",
	HU: "Hainan Airlines",
	TG: "Thai Airways",
	GA: "Garuda Indonesia",
	QF: "Qantas",
	NZ: "Air New Zealand",
	VA: "Virgin Australia",
	SA: "South African Airways",
	ET: "Ethiopian Airlines",
	AM: "Aeroméxico",
	AV: "Avianca",
	CM: "Copa Airlines",
	LA: "LATAM Airlines",
	AR: "Aerolíneas Argentinas"
};

module.exports = NodeHelper.create({
	// Configuration sent from the client on INIT_FLIGHT_STATUS (no secrets in it).
	config: null,
	// Last good payload, re-sent to a reconnecting client so the screen does
	// not flash back to a loading state on temporary failures. This is the
	// short-lived in-process cache (2.7): replaced on every successful fetch,
	// never persisted, per helper process. Multi-client sharing would need
	// the conditional Phase 4 service — not now.
	lastData: null,
	// Guard against overlapping fetches (e.g. a reconnect while a request is
	// already in flight) — also keeps us well below AeroAPI's 10 result
	// sets/min limit.
	fetching: false,
	// 2.7 refresh bookkeeping.
	lastFetchSuccessAt: null, // ms epoch of the last successful provider fetch (stale marker input)
	errorStreak: 0, // consecutive failed refreshes (error-backoff ladder input)
	refreshTimer: null, // handle of the pending refresh timer (unref'd — never keeps Node alive)

	start () {
		Log.log(`Starting node helper for: ${this.name}`);
	},

	/** MagicMirror calls stop() when the helper is unloaded — release timers. */
	stop () {
		this.clearRefreshTimer();
	},

	socketNotificationReceived (notification, payload) {
		if (notification === "INIT_FLIGHT_STATUS") {
			this.config = payload;
			// A (re)connecting client is a fresh start: drop any error-backoff
			// debt and any pending timer; the refresh below re-establishes the
			// schedule from the current flight states.
			this.errorStreak = 0;
			this.clearRefreshTimer();

			// If the client reconnected, re-send the last good data immediately
			// so the screen does not flash back to a loading state. The stale
			// marker is recomputed for the replay: the cached payload records
			// the moment it was fetched, and the replay tells the truth about
			// how old that is (the visual stale indicator is client work,
			// later — 2.8/3.6; the data-level marker lands here in 2.7).
			if (this.lastData) {
				this.sendSocketNotification("FLIGHT_DATA", Object.assign({}, this.lastData, { stale: this.isStale() }));
			}

			this.serveFlights().then((result) => {
				// Provider mode gets the refresh timer; mock data is
				// deterministic and re-serving it adds nothing (2.7 decision).
				if (this.providerMode()) {
					this.scheduleNextRefresh(result);
				}
			}).catch((error) => {
				Log.error(`[MMM-FlightStatus] INIT refresh failed unexpectedly: ${error.message}`);
			});
		}
	},

	/** Provider mode: mock explicitly disabled AND an AeroAPI key exists. */
	providerMode () {
		return this.config?.mock === false && !!process.env.AEROAPI_KEY;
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
	 *  - Provider path (2.3+): `mock === false` AND an AeroAPI key exists.
	 *    Queries the configured flights server-side, normalizes the responses
	 *    onto the stable internal shape (2.4), and sends FLIGHT_DATA. Any
	 *    fetch-level failure sends FLIGHT_ERROR instead and keeps the last
	 *    good payload.
	 *
	 * Returns "ok" | "error" | "skipped" so the caller (INIT or the refresh
	 * timer) can schedule the next refresh: cadence on success, exponential
	 * backoff on failure, cadence-from-lastData when a fetch was already in
	 * flight. serveFlights itself never schedules timers — that keeps the
	 * fetch/send primitive unit-testable without timer side effects.
	 */
	async serveFlights () {
		if (!this.providerMode()) {
			const payload = {
				source: "mock",
				fetchedAt: new Date().toISOString(),
				stale: false, // mock is rebuilt on every serve — always fresh
				flights: buildMockFlights()
			};
			this.lastData = payload;
			this.sendSocketNotification("FLIGHT_DATA", payload);
			return "ok";
		}

		if (this.fetching) return "skipped";
		this.fetching = true;

		try {
			const flights = await this.fetchProviderFlights();
			this.lastFetchSuccessAt = Date.now();
			this.errorStreak = 0;
			const payload = {
				source: "aeroapi",
				fetchedAt: new Date().toISOString(),
				stale: false, // fresh fetch — the marker is only set on replays
				flights
			};
			this.lastData = payload;
			this.sendSocketNotification("FLIGHT_DATA", payload);
			return "ok";
		} catch (error) {
			Log.error(`[MMM-FlightStatus] provider fetch failed: ${error.message}`);
			this.errorStreak += 1;
			// Failure keeps the last good payload on the client (it already
			// has it) and the FLIGHT_ERROR contract is unchanged; the stale
			// marker appears on the next replay (reconnect) so the age of the
			// last-known data is always identifiable.
			this.sendSocketNotification("FLIGHT_ERROR", { error: error.message });
			return "error";
		} finally {
			this.fetching = false;
		}
	},

	/* ---- 2.7 refresh/caching machinery ---- */

	/**
	 * Refresh delay in ms after a successful fetch, from the resulting
	 * payload. State-aware cadence (ADR-010's "conditional" requirement):
	 *
	 *  - Travel mode (`activeUpdateInterval`, default 10 min): any flight is
	 *    boarding / departed / enroute / delayed, or scheduled to depart
	 *    within the imminent window (`imminentWindow`, default 60 min). The
	 *    household is flying or about to fly — status matters now.
	 *  - Quiescent (`updateInterval`, default 120 min): everything else
	 *    (far-future scheduled, landed, cancelled, unknown). Status rarely
	 *    changes; poll slowly to stay inside the $5/month free credit.
	 *
	 * Budget note: with the default 2 tracked flights this is 24 result
	 * sets/day quiescent (≈$3.65/mo) plus 12 sets/h in travel mode (≈$0.72
	 * per 12-h travel day) — a 2-travel-day month ≈ 960 sets ≈ $4.80, within
	 * the free credit; worst-case demand is 0.2 result sets/min vs the 10/min
	 * cap (see the constants block and README.md).
	 */
	refreshDelayMs (payload) {
		const config = this.config || {};
		const activeMinutes = config.activeUpdateInterval ?? DEFAULT_ACTIVE_UPDATE_INTERVAL_MINUTES;
		const quiescentMinutes = config.updateInterval ?? DEFAULT_UPDATE_INTERVAL_MINUTES;
		const imminentMs = (config.imminentWindow ?? DEFAULT_IMMINENT_WINDOW_MINUTES) * 60 * 1000;
		const now = Date.now();
		const flights = payload?.flights || [];
		const travelRelevant = flights.some((flight) => {
			const status = flight?.status;
			if (status === "boarding" || status === "departed" || status === "enroute" || status === "delayed") {
				return true;
			}
			if (status === "scheduled") {
				const departure = Date.parse(flight?.scheduledDeparture || "");
				return Number.isFinite(departure) && departure - now <= imminentMs;
			}
			return false;
		});
		return (travelRelevant ? activeMinutes : quiescentMinutes) * 60 * 1000;
	},

	/**
	 * Delay in ms before the next attempt after a failure: exponential backoff
	 * from `errorBackoffInitialMinutes` (default 5) doubling per consecutive
	 * failure up to `errorBackoffMaxMinutes` (default 60). A provider outage
	 * therefore ramps from 5 → 10 → 20 → 40 → 60 → 60… min, which keeps the
	 * last-known data on screen and can never hammer AeroAPI (a 429 rate
	 * limit is treated like any provider error — the ladder protects the
	 * limit from here on out). A successful fetch resets the streak.
	 */
	nextErrorDelayMs () {
		const config = this.config || {};
		const initialMs = (config.errorBackoffInitialMinutes ?? DEFAULT_ERROR_BACKOFF_INITIAL_MINUTES) * 60 * 1000;
		const maxMs = (config.errorBackoffMaxMinutes ?? DEFAULT_ERROR_BACKOFF_MAX_MINUTES) * 60 * 1000;
		const streak = Math.max(1, this.errorStreak);
		return Math.min(initialMs * 2 ** (streak - 1), maxMs);
	},

	/**
	 * Stale marker for replayed payloads: true when the last successful
	 * provider fetch is older than `staleAfterMinutes` (default 15). Fresh
	 * payloads always carry stale: false; replayed lastData (reconnect) is
	 * the only stale path in 2.7. The client renders it as ordinary data
	 * today (no client change in 2.7); the visual stale indicator is future
	 * client work (2.8/3.6), and the data-level marker is the server-side
	 * seam.
	 */
	isStale () {
		if (!this.lastFetchSuccessAt) return false;
		const config = this.config || {};
		const staleAfterMs = (config.staleAfterMinutes ?? DEFAULT_STALE_AFTER_MINUTES) * 60 * 1000;
		return Date.now() - this.lastFetchSuccessAt > staleAfterMs;
	},

	clearRefreshTimer () {
		if (this.refreshTimer) {
			clearTimeout(this.refreshTimer);
			this.refreshTimer = null;
		}
	},

	/**
	 * Schedule the next refresh after a serveFlights() result. Cadence on
	 * success/skip, error backoff on failure. No timer when provider mode
	 * has nothing to poll (empty flights[]) — never poll unnecessarily.
	 * The timer is unref'd so a dangling refresh can never keep Node (or a
	 * test) alive by itself.
	 */
	scheduleNextRefresh (result) {
		if (!this.providerMode()) return;
		if (!(this.config?.flights || []).length) return;

		let delayMs;
		if (result === "error") {
			delayMs = this.nextErrorDelayMs();
		} else {
			delayMs = this.refreshDelayMs(this.lastData);
		}

		this.clearRefreshTimer();
		this.refreshTimer = setTimeout(() => {
			this.refreshTimer = null;
			this.onRefreshTick();
		}, delayMs);
		if (typeof this.refreshTimer.unref === "function") this.refreshTimer.unref();

		Log.log(`next provider refresh in ${Math.round(delayMs / 60000)} min (${result === "error" ? "error backoff" : result === "skipped" ? "cached cadence" : "state cadence"})`);
	},

	/** Timer tick: refresh once, then schedule the next refresh from the outcome. */
	async onRefreshTick () {
		try {
			const result = await this.serveFlights();
			this.scheduleNextRefresh(result);
		} catch (error) {
			// serveFlights catches provider failures internally, so a throw
			// here is a genuine bug — never let it kill the refresh loop.
			Log.error(`[MMM-FlightStatus] refresh tick failed unexpectedly: ${error.message}`);
			this.errorStreak += 1;
			this.scheduleNextRefresh("error");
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
		// One consistent "now" for every ident so all relevance picks in a
		// payload agree with each other.
		const now = new Date();
		const flights = [];
		for (const tracked of configured) {
			const ident = tracked?.id;
			if (!ident) {
				Log.warn("[MMM-FlightStatus] skipping tracked flight without an id");
				flights.push(this.degradedFlight(tracked));
				continue;
			}
			const record = await this.fetchAeroApiFlight(ident, apiKey, now);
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
	 * Fetch the most relevant occurrence of a flight number from AeroAPI.
	 * Throws on HTTP/network errors (invalid key, rate limit, provider
	 * outage, timeout). Returns a record or null when the provider has no
	 * data for the ident (HTTP 200 with an empty `flights` array).
	 */
	async fetchAeroApiFlight (ident, apiKey, now) {
		const url = `${AEROAPI_BASE_URL}/flights/${encodeURIComponent(ident)}`;
		const response = await fetch(url, {
			headers: { "x-apikey": apiKey },
			signal: AbortSignal.timeout(AEROAPI_TIMEOUT_MS)
		});
		if (!response.ok) {
			throw new Error(`AeroAPI HTTP ${response.status}${this.describeHttpError(response.status)}`);
		}
		const data = await response.json();
		if (!Array.isArray(data.flights) || data.flights.length === 0) return null;
		return this.pickMostRelevant(data.flights, now);
	},

	/**
	 * Choose the "most relevant" occurrence of a flight number from the
	 * provider's record set (sorted by scheduled_out descending, up to 15
	 * records = one result set).
	 *
	 * The 2.3 rule (`flights[0]`) was the *furthest future* record, which is
	 * wrong for active flights: for the daily AC509, flights[0] was the
	 * occurrence two days out while today's flight was taxiing (verified live
	 * 2026-08-17). Relevance is decided in priority order:
	 *
	 *   1. In the air / taxiing now (actual_out set, actual_in not set) —
	 *      the most recently departed such record.
	 *   2. Disrupted-but-uncompleted (status other than scheduled/unknown and
	 *      no arrival yet) — e.g. a flight still at the gate, delayed, or
	 *      boarding. Most recent scheduled_out wins.
	 *   3. Next upcoming occurrence — the earliest scheduled_out within the
	 *      last 30 minutes or in the future (a just-departed flight's
	 *      scheduled_out may have just passed).
	 *   4. Most recently completed occurrence (largest scheduled_out).
	 *
	 * Records without a parseable scheduled_out are ignored unless no record
	 * has one, in which case flights[0] is returned (data too sparse to
	 * reason about).
	 */
	pickMostRelevant (records, now) {
		const parse = (value) => {
			if (!value) return null;
			const time = Date.parse(value);
			return Number.isFinite(time) ? time : null;
		};
		const withTimes = records
			.map((record) => ({ record, time: parse(record.scheduled_out) }))
			.filter((entry) => entry.time !== null);
		if (withTimes.length === 0) return records[0] || null;

		const nowMs = now.getTime();
		const statusOf = (record) => this.normalizeStatus(record);

		// 1. In the air / taxiing now.
		const active = withTimes.filter((entry) => entry.record.actual_out && !entry.record.actual_in);
		if (active.length > 0) {
			active.sort((a, b) => Date.parse(b.record.actual_out) - Date.parse(a.record.actual_out));
			return active[0].record;
		}

		// 2. Disrupted but uncompleted (boarding / delayed at the gate /
		//    cancelled with no arrival). "Unknown" records (e.g. diverted)
		//    are not treated as disrupted — they degrade to the generic path.
		const disrupted = withTimes.filter((entry) => {
			const status = statusOf(entry.record);
			return status !== "scheduled" && status !== "unknown" && !entry.record.actual_in;
		});
		if (disrupted.length > 0) {
			disrupted.sort((a, b) => b.time - a.time);
			return disrupted[0].record;
		}

		// 3. Next upcoming (or just-departed).
		const soon = withTimes.filter((entry) => entry.time >= nowMs - 30 * 60 * 1000);
		if (soon.length > 0) {
			soon.sort((a, b) => a.time - b.time);
			return soon[0].record;
		}

		// 4. Most recently completed.
		withTimes.sort((a, b) => b.time - a.time);
		return withTimes[0].record;
	},

	/**
	 * Map an AeroAPI /flights/{ident} record onto the stable internal flight
	 * shape (the normalization contract in mock-data.js). Normalization
	 * (roadmap 2.4) covers status translation, airline display names, and
	 * delay reasoning; everything else maps mechanically.
	 */
	mapAeroApiFlight (record) {
		return {
			id: record.fa_flight_id || null,
			airline: this.airlineName(record),
			flightNumber: record.ident_iata || record.ident || null,
			origin: record.origin?.code_iata || null,
			originName: record.origin?.name || null,
			destination: record.destination?.code_iata || null,
			destinationName: record.destination?.name || null,
			status: this.normalizeStatus(record),
			scheduledDeparture: record.scheduled_out || null,
			scheduledArrival: record.scheduled_in || null,
			estimatedDeparture: record.estimated_out || null,
			estimatedArrival: record.estimated_in || null,
			actualDeparture: record.actual_out || null,
			actualArrival: record.actual_in || null,
			delayMinutes: this.delayMinutes(record),
			gate: record.gate_origin || null,
			terminal: record.terminal_origin || null,
			// Live position is a separate endpoint (roadmap 5.5 seam).
			position: null
		};
	},

	/**
	 * Full status normalization (2.4): translate every AeroAPI status onto
	 * the internal statuses from mock-data.js (scheduled / boarding /
	 * departed / enroute / delayed / landed / cancelled / unknown).
	 *
	 * The provider's `status` text is the primary signal; the `cancelled` /
	 * `diverted` booleans are corroborating flags. Per the upstream OpenAPI
	 * spec, `cancelled` actually means "no longer being tracked by
	 * FlightAware" (cancellation by the airline, but not always), so the
	 * text "Cancelled" is authoritative and the bare flag is only trusted
	 * when no status text exists. `diverted` has no internal status — it
	 * degrades to `unknown` per the roadmap ("unmapped provider states
	 * degrade safely").
	 *
	 * Delayed variants keep the *progress* state (boarding / departed /
	 * enroute / landed) because the client's delayed presentation
	 * ("Delayed X min · New departure …") is pre-departure-oriented; the
	 * delay magnitude is carried in `delayMinutes`. "Scheduled / Delayed"
	 * and standalone "Delayed" map to the internal `delayed` status
	 * ("materially disrupted" per the Phase 2 feature doc).
	 */
	normalizeStatus (record) {
		const text = (record.status || "").toLowerCase();

		if (/cancel/.test(text)) return "cancelled";
		if (/divert/.test(text) || record.diverted === true) return "unknown";
		// Bare `cancelled` flag with no status text: treat as cancelled
		// (2.3-compatible fallback for the "no longer tracked" case).
		if (record.cancelled === true && !text) return "cancelled";

		if (/boarding/.test(text)) return "boarding";
		if (/taxiing \/ left gate/.test(text)) return "departed";
		if (/departed/.test(text)) return "departed";
		if (/en route/.test(text)) return "enroute";
		if (/arrived/.test(text)) return "landed";
		if (/landed/.test(text)) return "landed";
		if (/delayed/.test(text)) return "delayed";
		if (/scheduled/.test(text)) return "scheduled";

		return "unknown";
	},

	/**
	 * Display name for the operating airline (2.4). Prefers the IATA code
	 * (operator_iata) against the curated AIRLINE_NAMES map; unknown codes
	 * and missing codes fall back to the code itself, then the ICAO code.
	 */
	airlineName (record) {
		const iata = record.operator_iata;
		if (iata) return AIRLINE_NAMES[iata] || iata;
		return record.operator || null;
	},

	/**
	 * Delay in minutes for a flight (2.4 rule, documented):
	 *
	 *  - Prefer the provider's `departure_delay` (seconds; negative = early,
	 *    per the upstream OpenAPI spec) — it is the most consistently
	 *    populated signal and is based on actual-or-estimated gate departure
	 *    (runway time if gate time is unavailable).
	 *  - Fall back to the estimated − scheduled departure difference when
	 *    `departure_delay` is absent (the two agree in every observed live
	 *    record).
	 *  - Returns null when neither signal exists.
	 */
	delayMinutes (record) {
		if (typeof record.departure_delay === "number" && Number.isFinite(record.departure_delay)) {
			return this.secondsToMinutes(record.departure_delay);
		}
		const estimated = record.estimated_out ? Date.parse(record.estimated_out) : null;
		const scheduled = record.scheduled_out ? Date.parse(record.scheduled_out) : null;
		if (Number.isFinite(estimated) && Number.isFinite(scheduled)) {
			return Math.round((estimated - scheduled) / 60000);
		}
		return null;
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
