"use strict";

/**
 * Socket round-trip probe for MMM-FlightStatus (roadmap 2.7 validation).
 *
 * Usage: node roundtrip-probe-2.7.js '<config-json>' [expected-flight-data-count]
 *
 * Connects to http://localhost:8080/MMM-FlightStatus, sends INIT_FLIGHT_STATUS,
 * prints EVERY FLIGHT_DATA / FLIGHT_ERROR notification it receives (including
 * the 2.7 `stale` marker), and exits once it has seen `expected` FLIGHT_DATA
 * notifications (default 1) — so a single run can observe the replay
 * (first FLIGHT_DATA) + refetch (second) and, with a small configured
 * interval, the timer-triggered refresh (third).
 */

// socket.io-client ships with the vendored MagicMirror install, not the
// repo root — resolve it there so this probe runs without a manual NODE_PATH.
let io;
try {
	io = require("socket.io-client");
} catch (error) {
	io = require(require("path").join(__dirname, "..", "MagicMirror", "node_modules", "socket.io-client"));
}

const BASE_URL = "http://localhost:8080";
const config = JSON.parse(process.argv[2] || "{}");
const expected = Number(process.argv[3] || 1);
const TIMEOUT_MS = 110 * 1000;

let received = 0;

const socket = io(`${BASE_URL}/MMM-FlightStatus`, { transports: ["websocket"], reconnection: false });

const timeout = setTimeout(() => {
	console.error(JSON.stringify({ outcome: "TIMEOUT", received }));
	process.exit(2);
}, TIMEOUT_MS);

socket.on("connect", () => {
	socket.emit("INIT_FLIGHT_STATUS", config);
});

socket.on("FLIGHT_DATA", (payload) => {
	received += 1;
	console.log(JSON.stringify({
		seq: received,
		outcome: "FLIGHT_DATA",
		source: payload.source,
		stale: payload.stale,
		fetchedAt: payload.fetchedAt,
		count: (payload.flights || []).length
	}));
	if (received >= expected) {
		clearTimeout(timeout);
		socket.close();
		process.exit(0);
	}
});

socket.on("FLIGHT_ERROR", (payload) => {
	received += 1;
	console.log(JSON.stringify({ seq: received, outcome: "FLIGHT_ERROR", error: payload && payload.error }));
	if (received >= expected) {
		clearTimeout(timeout);
		socket.close();
		process.exit(0);
	}
});

socket.on("connect_error", (error) => {
	clearTimeout(timeout);
	console.error(JSON.stringify({ outcome: "CONNECT_ERROR", error: error.message }));
	process.exit(2);
});
