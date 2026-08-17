/* MMM-FlightStatus client module
 *
 * Renders one compact card per tracked flight, e.g.:
 *
 *   Air Canada · AC123 · YUL → YYZ
 *   Departure 18:30 · Gate B12
 *
 * Roadmap 2.5: the identity line shows the airline display name (dimmed
 * prefix — supporting context), flight number, and origin → destination
 * (IATA codes; scannable at a glance). The state line carries the current
 * state and the operative time for that state (scheduled time for upcoming
 * flights, ETA for in-flight, new departure for delayed, actual for
 * departed/landed). Missing fields degrade per segment — an airline-less
 * flight simply drops the prefix and the line reads "AC123 · YUL → YYZ".
 *
 * The display depends only on the normalized flight shape produced by the
 * node helper (see mock-data.js): `status` is one of scheduled / boarding /
 * departed / enroute / delayed / landed / cancelled / unknown (roadmap 2.4).
 * Provider-specific terminology never reaches this module.
 *
 * State presentation (roadmap 2.6) — intentional per-state emphasis, within
 * the shared palette and type scale (docs/ux/design-rules.md):
 *
 *   - Attention states (boarding, enroute, delayed, cancelled) lead with
 *     MM's `.bright`; the module CSS renders `.bright` state segments bold
 *     + uppercase so the state word reads at a glance (IN FLIGHT,
 *     DELAYED 47 MIN, BOARDING, CANCELLED — matching the feature-doc
 *     examples). Enroute also renders the ETA bright (the single most
 *     useful number for an in-air flight).
 *   - Calm states (scheduled/upcoming, departed, landed) and the
 *     unavailable fallback stay dimmed and sentence case.
 *   - Supporting detail (gate, new departure) stays dimmed.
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
	 * Build the identity line for a flight as an array of segments
	 * `{ text, cls }` (same convention as stateParts). Roadmap 2.5: the
	 * airline display name leads as a dimmed prefix (supporting context),
	 * then the flight identity `AC123 · YUL → YYZ` at the base color.
	 * Never throws: missing fields degrade per segment — no airline means
	 * no prefix (the line still reads "AC123 · YUL → YYZ"), a missing
	 * flight number falls back to the id, then "Unknown flight", and a
	 * missing origin/destination degrades to "?".
	 */
	identityParts (flight) {
		const parts = [];
		const push = (text, cls = "") => {
			if (text) parts.push({ text, cls });
		};

		const airline = (flight.airline || "").trim();
		if (airline) push(airline, "dimmed");

		const number = flight.flightNumber || flight.id || "Unknown flight";
		const origin = flight.origin || "?";
		const destination = flight.destination || "?";
		push(`${number} · ${origin} → ${destination}`);

		return parts;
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
	 *
	 * Roadmap 2.6 per-state presentation: attention states lead with
	 * `.bright` (boarding, enroute, delayed, cancelled — rendered bold +
	 * uppercase by MMM-FlightStatus.css); enroute also emphasizes the ETA
	 * (the feature-doc target: "IN FLIGHT / ETA …"); delayed emphasizes the
	 * delay magnitude with the new departure as dimmed detail. Calm states
	 * (scheduled, departed, landed) and the unavailable fallback stay
	 * dimmed.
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
				// Roadmap 2.6: the ETA is the single most useful number for
				// an in-air flight — emphasize it alongside the state word.
				if (eta) push(`ETA ${eta}`, "bright");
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
			this.identityParts(flight).forEach((part, index) => {
				if (index > 0) {
					const separator = document.createElement("span");
					separator.className = "mmm-flightstatus-sep";
					separator.textContent = " · ";
					main.appendChild(separator);
				}
				const span = document.createElement("span");
				span.className = part.cls;
				span.textContent = part.text;
				main.appendChild(span);
			});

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
