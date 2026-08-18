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
 * State presentation (roadmap 2.6, extended by 3.3) — intentional per-state
 * emphasis, within the shared palette and type scale
 * (docs/ux/design-rules.md):
 *
 *   - Attention states (boarding, enroute, delayed, cancelled) lead with
 *     MM's `.bright`; the module CSS renders `.bright` state segments bold
 *     + uppercase so the state word reads at a glance (IN FLIGHT,
 *     DELAYED 47 MIN, BOARDING, CANCELLED — matching the feature-doc
 *     examples). Enroute also renders the ETA bright (the single most
 *     useful number for an in-air flight).
 *   - Roadmap 3.3: cancelled additionally carries the shared
 *     `mm-priority-urgent` class (the common prominence contract in
 *     config/custom.css) — the state word renders in --color-status-alert
 *     (the reserved alert hue, first applied here; human review pending).
 *     Cancelled is the reference *urgent* consumer.
 *   - Roadmap 3.4 (conditional prominence): the *important* level of the
 *     shared contract is now consumed by the attention states — boarding,
 *     enroute, delayed, and a scheduled flight inside `imminentWindow`
 *     (the roadmap example: a flight approaching boarding) carry the
 *     shared `mm-priority-important` class on their bright state
 *     segments, state-driven: a far-future `scheduled` flight stays calm,
 *     then rises to important as its departure nears. No per-module
 *     prominence CSS — the shared classes win on color/weight, `.bright`
 *     is retained for the module's uppercase state-word rule.
 *   - Calm states (scheduled/upcoming, departed, landed) and the
 *     unavailable fallback stay dimmed and sentence case.
 *   - Supporting detail (gate, new departure) stays dimmed.
 *
 * Flight UX (roadmap 2.8) — household-useful at-a-glance content, built only
 * from the normalized shape (no provider calls, no new fields):
 *
 *   - Travel-imminent prominence: a `scheduled` flight departing within
 *     `imminentWindow` (default 60 min) leads its state line with a bright
 *     countdown (`Departs in 45m · 17:15 · Gate A12`) — the countdown joins
 *     the attention treatment (bold + uppercase), so "we need to move soon"
 *     reads at a glance. Far-future scheduled stays dimmed/calm.
 *   - Enroute remaining time: `In flight · ETA 09:30 · 1h 30m remaining`
 *     (the feature-doc "1h 04m remaining" target) as dimmed detail after the
 *     bright ETA; hidden when the ETA is past or unknown.
 *   - Landed completion detail: `Landed 07:00 · 26 min late` / `4 min early`
 *     when delayMinutes is non-zero (signed; negative = early).
 *   - Stale indicator: when FLIGHT_DATA carries `stale: true` (replayed data
 *     older than the helper's staleAfterMinutes — the helper owns age
 *     detection), the module body gains a dimmed "Stale" tag.
 *   - Live durations stay honest between data refreshes via a per-minute
 *     refreshDynamicSegments tick (start/suspend/resume) that re-renders only
 *     while a visible card shows a countdown or remaining-time segment.
 *
 * Motion (roadmap 3.5 — first application of the reserved animation tokens):
 * content changes (new FLIGHT_DATA, incl. the error-with-no-data state)
 * cross-fade via MagicMirror's updateDom fade at the reserved
 * --duration-normal token; a prominence change (a card rising/falling
 * between the shared mm-priority-* levels — e.g. a scheduled flight
 * approaching its departure) uses --duration-slow for emphasis. Both are
 * read from the token layer in config/custom.css at runtime — there is no
 * per-module animation constant. Steady ticking (the per-minute countdown
 * refresh) keeps updateDom(0): in-place text update, no animation.
 * prefers-reduced-motion always disables motion (contentChangeSpeed
 * returns 0), backed by a CSS media query in config/custom.css.
 *
 * Data states (roadmap 3.6 — intentional, token-consistent): loading (no
 * payload yet) renders dimmed "Loading…"; a payload confirming nothing to
 * show renders the calm dimmed empty state ("No flights to track"); an
 * error with no data renders the dimmed "Flight status unavailable"
 * fallback; an error with last-good data keeps the data on screen (never
 * blanks); stale payloads render the dimmed Stale tag; partially populated
 * flights degrade per segment/per flight and never break the layout. All
 * of these render through MM's .dimmed (-> --color-status-calm,
 * design-tokens.md §6) — no per-module status colors.
 *
 * Route summary (2.5 decision, reaffirmed by 2.8): the identity line keeps
 * the scannable IATA codes (`AC123 · YUL → YYZ`); originName/destinationName
 * stay in the shape for future detail views, not the strip card.
 */

Module.register("MMM-FlightStatus", {
	// Default module config. These are merged with the `config` block in
	// config/config.js (user values win).
	defaults: {
		timezone: "America/Toronto",
		flights: [], // tracked flights — used by provider mode (2.3+)
		mock: true, // skeleton: serve mock data until the provider lands
		// Scheduled flights departing within this window render a bright
		// departure countdown (2.8). The node helper reads the same option
		// for its travel-mode refresh cadence (2.7); default 60 min.
		imminentWindow: 60,
		// Roadmap 3.5: the content-change cross-fade duration is
		// token-driven — read from the reserved --duration-* tokens in
		// config/custom.css at runtime (design-tokens.md §7), so there is
		// NO per-module animation constant. `null` = resolve from the token
		// layer; a numeric value is a deliberate static opt-in (config.js);
		// 0 = no animation. prefers-reduced-motion always disables motion
		// regardless of this value (contentChangeSpeed returns 0).
		animationSpeed: null
	},

	flightData: null,
	error: null,
	// Roadmap 2.7/2.8: the payload's `stale` marker (replayed lastData older
	// than the helper's staleAfterMinutes) — consumed here only as a flag;
	// the helper owns age detection. Rendered as a dimmed "Stale" tag.
	stale: false,
	// 2.8 tick bookkeeping: true while a visible card shows a live duration
	// (imminent countdown / enroute remaining time).
	_dynamic: false,
	_minuteTimer: null,
	// 3.5 prominence bookkeeping: the previous render's per-flight prominence
	// levels (id -> mm-priority level from stateParts), used to detect a
	// prominence change (slow emphasized cross-fade) vs a plain content
	// refresh (fast cross-fade). null until the first FLIGHT_DATA arrives.
	_preProminence: null,

	start () {
		Log.info(`Starting module: ${this.name}`);
		this.sendSocketNotification("INIT_FLIGHT_STATUS", this.config);
		// Roadmap 2.8: keep live durations (imminent departure countdown,
		// enroute remaining time) honest between data refreshes. The tick
		// only re-renders while a card actually shows one (see
		// refreshDynamicSegments / flightHasLiveDuration).
		this._minuteTimer = setInterval(() => this.refreshDynamicSegments(), 60 * 1000);
	},

	/** MagicMirror calls suspend() when the module is hidden — stop the tick. */
	suspend () {
		if (this._minuteTimer) {
			clearInterval(this._minuteTimer);
			this._minuteTimer = null;
		}
	},

	/** Restart the tick when the module is shown again. */
	resume () {
		if (!this._minuteTimer) {
			this._minuteTimer = setInterval(() => this.refreshDynamicSegments(), 60 * 1000);
		}
	},

	getStyles () {
		return ["MMM-FlightStatus.css"];
	},

	getHeader () {
		return this.data.header || "Flights";
	},

	socketNotificationReceived (notification, payload) {
		if (notification === "FLIGHT_DATA") {
			// Roadmap 3.5: detect a prominence change against the previous
			// render BEFORE overwriting flightData — a card rising/falling
			// between the shared mm-priority-* levels (e.g. a scheduled
			// flight entering the imminent departure window) gets the slow
			// emphasized cross-fade; a plain content refresh gets the fast
			// standard one (contentChangeSpeed).
			const prominenceChanged = this._prominenceChanged(payload.flights || []);
			this.flightData = payload.flights || [];
			this._preProminence = this._captureProminence(this.flightData);
			// Roadmap 2.7/2.8: consume the payload's `stale` flag only — the
			// helper owns age detection (staleAfterMinutes). Fresh fetches
			// and mock mode always carry stale: false.
			this.stale = payload.stale === true;
			this.error = null;
			this.updateDom(this.contentChangeSpeed(prominenceChanged));
		} else if (notification === "FLIGHT_ERROR") {
			// Keep any last-good data on screen; only switch to an error state
			// if we have nothing to show yet.
			this.error = payload.error || "Flight status unavailable";
			if (!this.flightData) {
				// Content change to the error/unavailable state — fast
				// standard cross-fade (3.5).
				this.updateDom(this.contentChangeSpeed(false));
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

	/** Wall-clock "now" for duration segments; tests may pin it via `_now`. */
	nowMs () {
		return this._now ?? Date.now();
	},

	/** Milliseconds from `nowMs` until an ISO timestamp; null when missing/invalid. */
	msUntil (isoString, nowMs) {
		if (!isoString) return null;
		const time = Date.parse(isoString);
		if (!Number.isFinite(time)) return null;
		return time - nowMs;
	},

	/**
	 * Compact duration "Xh Ym" (or "Ym" under an hour), matching the
	 * feature-doc "1h 04m remaining" style. Returns null for missing,
	 * non-finite, or non-positive input; never renders "0m".
	 */
	formatDuration (ms) {
		if (!Number.isFinite(ms) || ms <= 0) return null;
		const total = Math.max(1, Math.round(ms / 60000));
		const hours = Math.floor(total / 60);
		const minutes = total % 60;
		return hours > 0 ? `${hours}h ${String(minutes).padStart(2, "0")}m` : `${minutes}m`;
	},

	/**
	 * Does this flight currently display a minute-granular duration that goes
	 * stale between data refreshes (imminent departure countdown, enroute
	 * remaining time)? getDom() uses this to decide whether the per-minute
	 * refreshDynamicSegments tick needs to re-render (2.8).
	 */
	flightHasLiveDuration (flight) {
		if (!flight) return false;
		if (flight.status === "scheduled") {
			const ms = this.msUntil(flight.scheduledDeparture, this.nowMs());
			const imminentMs = (this.config.imminentWindow ?? 60) * 60 * 1000;
			return ms !== null && ms > 0 && ms <= imminentMs;
		}
		if (flight.status === "enroute") {
			const ms = this.msUntil(flight.estimatedArrival || flight.scheduledArrival, this.nowMs());
			return ms !== null && ms > 0;
		}
		return false;
	},

	/**
	 * Per-minute tick: re-render only when a visible card shows a live
	 * duration, so countdowns/remaining-time stay honest between data
	 * refreshes (2.8). Wired in start() and restarted by resume().
	 */
	refreshDynamicSegments () {
		if (this._dynamic) this.updateDom(0);
	},

	/* ---- 3.5 motion helpers (token-driven updateDom speed) ---- */

	/**
	 * Content-change cross-fade duration (ms) for updateDom, token-driven.
	 * Roadmap 3.5: a content change (new FLIGHT_DATA, error-with-no-data)
	 * cross-fades at the reserved --duration-normal token; a prominence
	 * change (a card rising/falling between the shared mm-priority-* levels)
	 * uses --duration-slow for emphasis. Both are read from the token layer
	 * in config/custom.css at runtime (design-tokens.md §7) — no per-module
	 * animation constant. prefers-reduced-motion always wins (returns 0: no
	 * motion); an explicit numeric config animationSpeed is a deliberate
	 * static opt-in (config.js) honored when motion is allowed.
	 *
	 * @param {boolean} [prominenceChanged] true when a flight's prominence
	 *   level changed since the previous render (see _prominenceChanged).
	 * @returns {number} animation duration in ms (0 = in-place update, no
	 *   animation — also the steady-ticking path).
	 */
	contentChangeSpeed (prominenceChanged) {
		if (this._prefersReducedMotion()) return 0;
		const explicit = this.config ? this.config.animationSpeed : undefined;
		if (typeof explicit === "number" && Number.isFinite(explicit)) return explicit;
		const token = this._tokenDuration(prominenceChanged ? "--duration-slow" : "--duration-normal");
		return token ?? 0;
	},

	/**
	 * Does the user prefer reduced motion? The JS gate for updateDom — the
	 * CSS media query in config/custom.css is the defense-in-depth layer.
	 * Never throws (returns false when the API is unavailable).
	 */
	_prefersReducedMotion () {
		try {
			return typeof window !== "undefined" && typeof window.matchMedia === "function" &&
				!!window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		} catch (error) {
			return false;
		}
	},

	/**
	 * Resolve a --duration-* token from the rendered token layer
	 * (config/custom.css) to milliseconds. Returns null when the token is
	 * unavailable (no DOM / not resolved) — callers fall back to 0.
	 */
	_tokenDuration (name) {
		try {
			if (typeof getComputedStyle !== "function") return null;
			const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
			const ms = parseFloat(value);
			return Number.isFinite(ms) ? ms : null;
		} catch (error) {
			return null;
		}
	},

	/**
	 * The prominence level of a flight's rendered state line — derived from
	 * the actual stateParts() classes so it can never drift from what is
	 * displayed: "urgent" (cancelled, mm-priority-urgent), "important"
	 * (boarding / enroute / delayed / imminent-scheduled countdown,
	 * mm-priority-important), or "none" (calm states carry no class).
	 */
	prominenceLevel (flight) {
		let level = "none";
		for (const part of this.stateParts(flight)) {
			const match = (part.cls || "").match(/mm-priority-(urgent|important)/);
			if (match) {
				if (match[1] === "urgent") return "urgent";
				level = "important";
			}
		}
		return level;
	},

	/** Map flight id -> prominenceLevel for a flight list (3.5). */
	_captureProminence (flights) {
		const map = new Map();
		(flights || []).forEach((flight) => {
			if (flight && flight.id) map.set(String(flight.id), this.prominenceLevel(flight));
		});
		return map;
	},

	/**
	 * Did any tracked flight's prominence level change since the previous
	 * FLIGHT_DATA render (3.5)? The first payload is never a "prominence
	 * change" (nothing to compare against — it gets the standard fast
	 * cross-fade). Level changes are detected per flight id.
	 */
	_prominenceChanged (payloadFlights) {
		const next = this._captureProminence(payloadFlights);
		if (!this._preProminence) return false;
		if (next.size !== this._preProminence.size) return true;
		for (const [id, level] of this._preProminence) {
			if (next.get(id) !== level) return true;
		}
		return false;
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
	 * delay magnitude with the new departure as dimmed detail. Roadmap 3.3:
	 * cancelled additionally carries the shared `mm-priority-urgent` class
	 * (config/custom.css) — the first application of the reserved alert
	 * hue (--color-status-alert); `.bright` is retained so the uppercase
	 * state-word rule still applies. Roadmap 3.4: the *important* level of
	 * the shared contract is applied conditionally, state-driven — boarding /
	 * enroute / delayed / imminent-scheduled state words carry the shared
	 * `mm-priority-important` class (the first real consumer of that level),
	 * so the rise in prominence runs through the common mechanism, never
	 * per-module prominence CSS. Calm states (scheduled, departed, landed)
	 * and the unavailable fallback stay dimmed.
	 *
	 * Roadmap 2.8 additions (all built from the normalized shape):
	 * scheduled flights departing within `imminentWindow` lead with a bright
	 * countdown (`Departs in 45m`); enroute appends a dimmed remaining-time
	 * duration (`1h 30m remaining`); landed appends a dimmed `N min
	 * late|early` when delayMinutes is non-zero. Every segment still
	 * degrades independently when its field is missing.
	 */
	stateParts (flight) {
		const status = flight.status || "unknown";
		const parts = [];
		const push = (text, cls = "") => {
			if (text) parts.push({ text, cls });
		};

		switch (status) {
			case "scheduled": {
				// Roadmap 2.8 travel-imminent prominence: a departure within
				// `imminentWindow` (default 60 min) leads with a bright
				// countdown — the number the household needs ("when do we
				// need to move?") — with the wall-clock time and gate as
				// dimmed detail. Far-future flights keep the calm 2.6 line.
				const departureMs = this.msUntil(flight.scheduledDeparture, this.nowMs());
				const imminentMs = (this.config.imminentWindow ?? 60) * 60 * 1000;
				const countdown = departureMs !== null && departureMs > 0 && departureMs <= imminentMs
					? this.formatDuration(departureMs)
					: null;
				if (countdown) {
					// Roadmap 3.4: the imminent countdown is the *conditional*
					// rise of the shared contract — the same `scheduled` state
					// stays calm beyond imminentWindow and opts into
					// mm-priority-important the moment departure nears (the
					// roadmap example: a flight approaching boarding).
					push(`Departs in ${countdown}`, "bright mm-priority-important");
					const departure = this.formatTime(flight.scheduledDeparture);
					if (departure) push(departure);
				} else {
					const departure = this.formatTime(flight.scheduledDeparture);
					push(departure ? `Departure ${departure}` : "Scheduled");
				}
				if (flight.gate) push(`Gate ${flight.gate}`);
				break;
			}
			case "boarding": {
				push("Boarding", "bright mm-priority-important");
				if (flight.gate) push(`Gate ${flight.gate}`);
				break;
			}
			case "departed": {
				const departure = this.formatTime(flight.actualDeparture || flight.scheduledDeparture);
				push(departure ? `Departed ${departure}` : "Departed");
				break;
			}
			case "enroute": {
				push("In flight", "bright mm-priority-important");
				const etaSource = flight.estimatedArrival || flight.scheduledArrival;
				const eta = this.formatTime(etaSource);
				// Roadmap 2.6: the ETA is the single most useful number for
				// an in-air flight — emphasize it alongside the state word.
				if (eta) push(`ETA ${eta}`, "bright mm-priority-important");
				// Roadmap 2.8: dimmed "1h 04m remaining" duration (the
				// feature-doc target) — hidden when the ETA is past/unknown.
				const remainingMs = this.msUntil(etaSource, this.nowMs());
				const remaining = remainingMs !== null && remainingMs > 0
					? this.formatDuration(remainingMs)
					: null;
				if (remaining) push(`${remaining} remaining`);
				break;
			}
			case "delayed": {
				const minutes = Number.isFinite(flight.delayMinutes) && flight.delayMinutes > 0
					? flight.delayMinutes
					: null;
				push(minutes ? `Delayed ${minutes} min` : "Delayed", "bright mm-priority-important");
				const newDeparture = this.formatTime(flight.estimatedDeparture);
				if (newDeparture) push(`New departure ${newDeparture}`);
				break;
			}
			case "landed": {
				const arrival = this.formatTime(flight.actualArrival || flight.scheduledArrival);
				push(arrival ? `Landed ${arrival}` : "Landed");
				// Roadmap 2.8: dimmed completion detail — how late/early the
				// flight actually arrived (delayMinutes is signed; null or 0
				// renders no segment). "Landed 07:00 · 26 min late" answers
				// "did they get in on time?" at a glance.
				if (Number.isFinite(flight.delayMinutes) && flight.delayMinutes !== 0) {
					push(flight.delayMinutes > 0
						? `${flight.delayMinutes} min late`
						: `${-flight.delayMinutes} min early`);
				}
				break;
			}
			case "cancelled": {
				// Roadmap 3.3: cancelled is the reference *urgent* consumer of
				// the shared prominence contract (mm-priority-urgent in
				// config/custom.css) — the state word renders in
				// --color-status-alert (the reserved alert hue, first applied
				// here; exact hue pending human review). `.bright` is retained
				// so the module's uppercase state-word rule still applies;
				// custom.css loads after module styles, so the priority class
				// wins on color.
				push("Cancelled", "bright mm-priority-urgent");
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

		// Roadmap 3.6 — intentional loading vs empty split: "Loading…" is
		// strictly the no-payload-yet state (no FLIGHT_DATA has arrived).
		// Once a payload confirms there is nothing to show (e.g. an empty
		// tracked-flights list), render the calm empty state instead — an
		// eternal "Loading…" would lie about the module's state. Both use
		// MM's .dimmed (-> --color-status-calm, design-tokens.md §6), the
		// same calm treatment as the unavailable fallback.
		if (!this.flightData) {
			wrapper.className += " dimmed";
			wrapper.textContent = "Loading…";
			return wrapper;
		}

		if (this.flightData.length === 0) {
			wrapper.className += " dimmed";
			wrapper.textContent = "No flights to track";
			return wrapper;
		}

		// Roadmap 2.8: re-render per minute while any card shows a live
		// duration (imminent countdown / enroute remaining time) — see
		// refreshDynamicSegments.
		this._dynamic = this.flightData.some((flight) => this.flightHasLiveDuration(flight));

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

		// Roadmap 2.8 stale indicator: a replayed payload older than the
		// helper's staleAfterMinutes arrives with stale: true — render a
		// dimmed tag so the household knows the numbers may be old. Sizing
		// reuses the state-line token (xsmall + dimmed) — no new constants.
		if (this.stale) {
			const stale = document.createElement("span");
			stale.className = "mmm-flightstatus-state mmm-flightstatus-stale dimmed";
			stale.textContent = "Stale";
			wrapper.appendChild(stale);
		}

		return wrapper;
	}
});
