/* MMM-Commute node_helper
 *
 * Server-side half of the commute module. It is responsible for:
 *   - reading the Google Maps API key and the household addresses from the
 *     server environment only (never sent to the browser, per ADR-006);
 *   - computing the current direction (home -> work before `flipTime`,
 *     work -> home after) in the household timezone;
 *   - calling the Google Maps Distance Matrix API;
 *   - normalizing the response into a stable, at-a-glance payload;
 *   - degrading gracefully when the provider is unreachable, the key is
 *     invalid, or a quota/billing limit is hit.
 */

const NodeHelper = require("node_helper");
const Log = require("logger");

module.exports = NodeHelper.create({
	// Configuration sent from the client on INIT_COMMUTE (no secrets in it).
	config: null,
	// Last successful payload, re-sent to a reconnecting client.
	lastData: null,
	lastFetchAt: 0,
	fetching: false,
	timer: null,

	start () {
		Log.log(`Starting node helper for: ${this.name}`);
	},

	stop () {
		this.clearTimer();
	},

	socketNotificationReceived (notification, payload) {
		if (notification === "INIT_COMMUTE") {
			this.config = payload;

			// If the client reconnected, re-send the last good data immediately
			// so the screen does not flash back to a loading state.
			if (this.lastData) {
				this.sendSocketNotification("COMMUTE_DATA", this.lastData);
			}

			// Each lookup is billable, so a page reload only fetches when the
			// cached data is older than the refresh interval.
			if (Date.now() - this.lastFetchAt >= (payload.updateInterval || 0)) {
				this.fetchAll();
				this.startTimer();
			}
		} else if (notification === "STOP_COMMUTE") {
			this.clearTimer();
		}
	},

	startTimer () {
		this.clearTimer();
		const interval = this.config?.updateInterval || 10 * 60 * 1000;
		this.timer = setInterval(() => this.fetchAll(), interval);
	},

	clearTimer () {
		if (this.timer) {
			clearInterval(this.timer);
			this.timer = null;
		}
	},

	async fetchAll () {
		if (this.fetching) return;
		this.fetching = true;

		try {
			const apiKey = process.env.GOOGLE_MAPS_API_KEY;
			if (!apiKey) {
				// Missing key: report once, keep whatever we last had, and stay
				// alive. The module is normally omitted from config entirely
				// when the key is absent, so this is a safety net only.
				this.sendSocketNotification("COMMUTE_ERROR", {
					error: "Google Maps API key (GOOGLE_MAPS_API_KEY) is not configured."
				});
				return;
			}

			const commutes = this.config?.commutes || [];
			// Addresses are private household data: read them server-side from
			// the environment (never shipped to the browser or committed).
			const homeAddress = process.env.COMMUTE_HOME_ADDRESS || "";
			const results = [];
			for (let i = 0; i < commutes.length; i++) {
				const workAddress = process.env[`COMMUTE_${i + 1}_WORK_ADDRESS`] || "";
				results.push(await this.fetchCommute(commutes[i], workAddress, homeAddress, apiKey));
			}

			this.lastData = { commutes: results };
			this.lastFetchAt = Date.now();
			this.sendSocketNotification("COMMUTE_DATA", this.lastData);
		} catch (error) {
			Log.error(`[MMM-Commute] fetch failed: ${error.message}`);
			this.sendSocketNotification("COMMUTE_ERROR", { error: error.message });
		} finally {
			this.fetching = false;
		}
	},

	/**
	 * Fetch a single commute and normalize it. Never throws: on failure it
	 * returns an object flagged with `error` so the rest of the dashboard is
	 * unaffected.
	 */
	async fetchCommute (commute, workAddress, homeAddress, apiKey) {
		const result = {
			name: commute.name,
			destinationLabel: "",
			goingToWork: true,
			status: "OK"
		};

		const nowMinutes = this.currentMinutesInTimezone();
		const flipMinutes = this.timeToMinutes(commute.flipTime);
		// Before the flip time we head home -> work; at/after it, work -> home.
		const goingToWork = flipMinutes === null || nowMinutes === null || nowMinutes < flipMinutes;

		let origin;
		let destination;
		if (goingToWork) {
			origin = homeAddress;
			destination = workAddress;
			result.destinationLabel = commute.destinationLabel || "Work";
		} else {
			origin = workAddress;
			destination = homeAddress;
			result.destinationLabel = commute.homeLabel || "Home";
		}
		result.goingToWork = goingToWork;

		const params = new URLSearchParams({
			origins: origin,
			destinations: destination,
			mode: "driving",
			departure_time: "now",
			key: apiKey
		});
		if (commute.avoidHighways) {
			params.append("avoid", "highways");
		}

		const url = `https://maps.googleapis.com/maps/api/distancematrix/json?${params.toString()}`;

		try {
			const response = await fetch(url);
			if (!response.ok) {
				throw new Error(`HTTP ${response.status}`);
			}

			const data = await response.json();

			// Top-level API status: OK, INVALID_REQUEST, OVER_QUERY_LIMIT,
			// REQUEST_DENIED, OVER_DAILY_LIMIT, UNKNOWN_ERROR, etc.
			if (data.status !== "OK") {
				Log.warn(`[MMM-Commute] provider status ${data.status} for "${commute.name}"${data.error_message ? `: ${data.error_message}` : ""}`);
				result.status = data.status;
				result.error = data.error_message || data.status;
				return result;
			}

			const element = data.rows?.[0]?.elements?.[0];
			if (!element || element.status !== "OK") {
				const elementStatus = element?.status || "UNKNOWN";
				Log.warn(`[MMM-Commute] route status ${elementStatus} for "${commute.name}"`);
				result.status = elementStatus;
				result.error = elementStatus || "Unknown route error";
				return result;
			}

			result.durationSeconds = element.duration_in_traffic?.value ?? element.duration?.value ?? null;
			result.distanceText = element.distance?.text ?? null;
			result.status = "OK";
			return result;
		} catch (error) {
			Log.error(`[MMM-Commute] fetch error for "${commute.name}": ${error.message}`);
			result.status = "ERROR";
			result.error = error.message;
			return result;
		}
	},

	/**
	 * Current local time in the configured household timezone, expressed as
	 * minutes since midnight. Uses only built-in Intl (no extra dependency).
	 */
	currentMinutesInTimezone () {
		const timezone = this.config?.timezone || "America/Toronto";
		try {
			const formatter = new Intl.DateTimeFormat("en-US", {
				timeZone: timezone,
				hour: "2-digit",
				minute: "2-digit",
				hourCycle: "h23"
			});
			const parts = formatter.formatToParts(new Date());
			const hour = Number(parts.find((p) => p.type === "hour").value);
			const minute = Number(parts.find((p) => p.type === "minute").value);
			return hour * 60 + minute;
		} catch (error) {
			Log.error(`[MMM-Commute] invalid timezone "${timezone}": ${error.message}`);
			return null;
		}
	},

	/**
	 * Parse "HH:MM" (24-hour) into minutes since midnight, or null if invalid.
	 */
	timeToMinutes (timeStr) {
		const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(timeStr || "");
		if (!match) return null;
		return Number(match[1]) * 60 + Number(match[2]);
	}
});
