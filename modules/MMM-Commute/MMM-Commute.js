/* MMM-Commute client module
 *
 * Renders an at-a-glance commute summary: one line per household member in
 * the form "Name · 22 min to Work". No map, no route detail — the target is
 * a single glanceable ETA line.
 */

Module.register("MMM-Commute", {
	// Default module config. These are merged with the `config` block in
	// config/config.js (user values win).
	defaults: {
		timezone: "America/Toronto",
		homeAddress: "",
		commutes: [],
		updateInterval: 10 * 60 * 1000, // every 10 minutes (well within Google's free credit)
		animationSpeed: 1000
	},

	commuteData: null,
	error: null,

	start () {
		Log.info(`Starting module: ${this.name}`);
		this.sendSocketNotification("INIT_COMMUTE", this.config);
	},

	getStyles () {
		return ["MMM-Commute.css"];
	},

	getHeader () {
		return this.data.header || "Commute";
	},

	socketNotificationReceived (notification, payload) {
		if (notification === "COMMUTE_DATA") {
			this.commuteData = payload.commutes || [];
			this.error = null;
			this.updateDom(this.config.animationSpeed);
		} else if (notification === "COMMUTE_ERROR") {
			// Keep any last-good data on screen; only switch to an error state
			// if we have nothing to show yet.
			this.error = payload.error || "Commute unavailable";
			if (!this.commuteData) {
				this.updateDom(this.config.animationSpeed);
			}
		}
	},

	formatDuration (seconds) {
		if (seconds === null || seconds === undefined || Number.isNaN(seconds)) return null;
		const minutes = Math.round(seconds / 60);
		if (minutes < 60) return `${minutes} min`;
		const hours = Math.floor(minutes / 60);
		const remainder = minutes % 60;
		return remainder === 0 ? `${hours} h` : `${hours} h ${remainder} min`;
	},

	getDom () {
		const wrapper = document.createElement("div");
		wrapper.className = "mmm-commute";

		if (this.error && !this.commuteData) {
			wrapper.innerHTML = "Commute unavailable";
			wrapper.className += " dimmed";
			return wrapper;
		}

		if (!this.commuteData || this.commuteData.length === 0) {
			wrapper.innerHTML = "Loading…";
			wrapper.className += " dimmed";
			return wrapper;
		}

		this.commuteData.forEach((commute) => {
			const row = document.createElement("div");
			row.className = "mmm-commute-row";

			if (commute.error) {
				row.textContent = `${commute.name} · unavailable`;
				row.className += " dimmed";
			} else {
				const duration = this.formatDuration(commute.durationSeconds);
				row.textContent = duration
					? `${commute.name} · ${duration} to ${commute.destinationLabel}`
					: `${commute.name} · — to ${commute.destinationLabel}`;
			}

			wrapper.appendChild(row);
		});

		return wrapper;
	}
});
