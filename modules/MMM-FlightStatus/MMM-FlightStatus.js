/* MMM-FlightStatus client module
 *
 * Renders one compact card per tracked flight, e.g.:
 *
 *   AC123 · YUL → YYZ
 *   In flight · ETA 19:12
 *
 * The display depends only on the normalized flight shape produced by the
 * node helper (see mock-data.js): `status` is one of scheduled / boarding /
 * departed / enroute / delayed / landed / cancelled / unknown (roadmap 2.4).
 * Provider-specific terminology never reaches this module.
 *
 * State presentation is intentionally conservative for the skeleton: only
 * the attention-worthy states (boarding, enroute, delayed, cancelled) lead
 * with MM's `.bright`; everything else stays at the secondary/dimmed level
 * per docs/ux/design-rules.md. Presentation refinement is roadmap 2.6/2.8.
 */

Module.register("MMM-FlightStatus", {
	// Default module config. These are merged with the `config` block in
	// config/config.js (user values win).
	defaults: {
		timezone: "America/Toronto",
		flights: [], // tracked flights — used by provider mode (2.3+)
		mock: true, // skeleton: serve mock data until the provider lands
		animationSpeed: 1000
	},

	flightData: null,
	error: null,

	start () {
		Log.info(`Starting module: ${this.name}`);
		this.sendSocketNotification("INIT_FLIGHT_STATUS", this.config);
	},

	getStyles () {
		return ["MMM-FlightStatus.css"];
	},

	getHeader () {
		return this.data.header || "Flights";
	},

	socketNotificationReceived (notification, payload) {
		if (notification === "FLIGHT_DATA") {
			this.flightData = payload.flights || [];
			this.error = null;
			this.updateDom(this.config.animationSpeed);
		} else if (notification === "FLIGHT_ERROR") {
			// Keep any last-good data on screen; only switch to an error state
			// if we have nothing to show yet.
			this.error = payload.error || "Flight status unavailable";
			if (!this.flightData) {
				this.updateDom(this.config.animationSpeed);
			}
		}
	},

	/* ---- Formatting helpers (pure, no DOM) ---- */

	/**
	 * "AC123 · YUL → YYZ" — never throws; missing fields degrade to "?".
	 */
	flightLabel (flight) {
		const number = flight.flightNumber || flight.id || "Unknown flight";
		const origin = flight.origin || "?";
		const destination = flight.destination || "?";
		return `${number} · ${origin} → ${destination}`;
	},

	/**
	 * Format an ISO timestamp as "HH:mm" in the configured household
	 * timezone (24-hour, matching the dashboard's global timeFormat).
	 * Returns null for missing/invalid input.
	 */
	formatTime (isoString) {
		if (!isoString) return null;
		const timezone = this.config.timezone || "America/Toronto";
		try {
			return new Intl.DateTimeFormat("en", {
				timeZone: timezone,
				hour: "2-digit",
				minute: "2-digit",
				hourCycle: "h23"
			}).format(new Date(isoString));
		} catch (error) {
			Log.error(`[MMM-FlightStatus] invalid time "${isoString}": ${error.message}`);
			return null;
		}
	},

	/**
	 * Build the state line for a flight as an array of segments
	 * `{ text, cls }` where `cls` is "" (inherits the dimmed state line),
	 * "bright", or "dimmed" (MM globals). Never throws: unknown/missing
	 * fields degrade to a safe line.
	 */
	stateParts (flight) {
		const status = flight.status || "unknown";
		const parts = [];
		const push = (text, cls = "") => {
			if (text) parts.push({ text, cls });
		};

		switch (status) {
			case "scheduled": {
				const departure = this.formatTime(flight.scheduledDeparture);
				push(departure ? `Departure ${departure}` : "Scheduled");
				if (flight.gate) push(`Gate ${flight.gate}`);
				break;
			}
			case "boarding": {
				push("Boarding", "bright");
				if (flight.gate) push(`Gate ${flight.gate}`);
				break;
			}
			case "departed": {
				const departure = this.formatTime(flight.actualDeparture || flight.scheduledDeparture);
				push(departure ? `Departed ${departure}` : "Departed");
				break;
			}
			case "enroute": {
				push("In flight", "bright");
				const eta = this.formatTime(flight.estimatedArrival || flight.scheduledArrival);
				if (eta) push(`ETA ${eta}`);
				break;
			}
			case "delayed": {
				const minutes = Number.isFinite(flight.delayMinutes) && flight.delayMinutes > 0
					? flight.delayMinutes
					: null;
				push(minutes ? `Delayed ${minutes} min` : "Delayed", "bright");
				const newDeparture = this.formatTime(flight.estimatedDeparture);
				if (newDeparture) push(`New departure ${newDeparture}`);
				break;
			}
			case "landed": {
				const arrival = this.formatTime(flight.actualArrival || flight.scheduledArrival);
				push(arrival ? `Landed ${arrival}` : "Landed");
				break;
			}
			case "cancelled": {
				push("Cancelled", "bright");
				break;
			}
			default: {
				push("Status unavailable");
				break;
			}
		}

		return parts;
	},

	getDom () {
		const wrapper = document.createElement("div");
		wrapper.className = "mmm-flightstatus";

		if (this.error && !this.flightData) {
			wrapper.className += " dimmed";
			wrapper.textContent = "Flight status unavailable";
			return wrapper;
		}

		if (!this.flightData || this.flightData.length === 0) {
			wrapper.className += " dimmed";
			wrapper.textContent = "Loading…";
			return wrapper;
		}

		this.flightData.forEach((flight) => {
			const card = document.createElement("div");
			card.className = `mmm-flightstatus-flight state-${(flight.status || "unknown").toLowerCase()}`;

			const main = document.createElement("div");
			main.className = "mmm-flightstatus-main";
			main.textContent = this.flightLabel(flight);

			const state = document.createElement("div");
			state.className = "mmm-flightstatus-state";
			this.stateParts(flight).forEach((part, index) => {
				if (index > 0) {
					const separator = document.createElement("span");
					separator.className = "mmm-flightstatus-sep";
					separator.textContent = " · ";
					state.appendChild(separator);
				}
				const span = document.createElement("span");
				span.className = part.cls;
				span.textContent = part.text;
				state.appendChild(span);
			});

			card.appendChild(main);
			card.appendChild(state);
			wrapper.appendChild(card);
		});

		return wrapper;
	}
});
