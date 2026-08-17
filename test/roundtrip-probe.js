"use strict";

/**
 * Socket round-trip probe for MMM-FlightStatus (roadmap 2.3 validation).
 *
 * Usage: node roundtrip-probe.js '<config-json>'
 *   - config-json: the module config sent as INIT_FLIGHT_STATUS payload,
 *     e.g. {"timezone":"America/Toronto","mock":false,"flights":[...]}
 *
 * Connects to http://localhost:8080/MMM-FlightStatus, sends INIT_FLIGHT_STATUS,
 * waits for FLIGHT_DATA or FLIGHT_ERROR, prints JSON result, exits 0/1.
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
const TIMEOUT_MS = 30 * 1000;

const socket = io(`${BASE_URL}/MMM-FlightStatus`, { transports: ["websocket"], reconnection: false });

const timeout = setTimeout(() => {
	console.error(JSON.stringify({ outcome: "TIMEOUT", error: "no FLIGHT_DATA/FLIGHT_ERROR within 30s" }));
	process.exit(2);
}, TIMEOUT_MS);

socket.on("connect", () => {
	socket.emit("INIT_FLIGHT_STATUS", config);
});

socket.on("FLIGHT_DATA", (payload) => {
	clearTimeout(timeout);
	console.log(JSON.stringify({ outcome: "FLIGHT_DATA", source: payload.source, fetchedAt: payload.fetchedAt, count: (payload.flights || []).length, flights: payload.flights }));
	socket.close();
	process.exit(0);
});

socket.on("FLIGHT_ERROR", (payload) => {
	clearTimeout(timeout);
	console.log(JSON.stringify({ outcome: "FLIGHT_ERROR", error: payload && payload.error }));
	socket.close();
	process.exit(0);
});

socket.on("connect_error", (error) => {
	clearTimeout(timeout);
	console.error(JSON.stringify({ outcome: "CONNECT_ERROR", error: error.message }));
	process.exit(2);
});
