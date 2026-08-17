"use strict";

/*
 * Ad-hoc unit tests for roadmap 2.4 (flight state normalization).
 * Extends the 2.3 mocked-fetch approach: one test per internal status,
 * delay reasoning, airline-name mapping, most-relevant-occurrence picking,
 * and the unchanged failure paths (batch FLIGHT_ERROR / per-ident degrade).
 *
 * Run: node test/flight-helper-2.4.test.js  (from the repo root; or `npm test`)
 */

const Module = require("module");
const assert = require("assert");
const path = require("path");

let notifications = [];
const fakeLogger = {
	log: () => {},
	error: () => {},
	warn: () => {}
};
const fakeNodeHelper = {
	create: (definition) => definition
};

// Intercept the MagicMirror-only requires so the helper can load outside MM.
const origLoad = Module._load;
Module._load = function (request, parent, isMain) {
	if (request === "node_helper") return fakeNodeHelper;
	if (request === "logger") return fakeLogger;
	return origLoad.apply(this, arguments);
};

const helper = require(path.join(__dirname, "..", "modules", "MMM-FlightStatus", "node_helper.js"));
helper.sendSocketNotification = (name, payload) => notifications.push({ name, payload });

let passed = 0;
function ok (label) { passed += 1; console.log(`  ✓ ${label}`); }
function eq (actual, expected, label) {
	assert.strictEqual(actual, expected, `${label} — expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
	ok(label);
}
function deep (actual, expected, label) {
	assert.deepStrictEqual(actual, expected, `${label} — expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
	ok(label);
}

function record (overrides) {
	return Object.assign({
		fa_flight_id: "AC123-1786949713-airline-1342p",
		ident_iata: "AC123",
		ident: "ACA123",
		operator_iata: "AC",
		operator: "ACA",
		origin: { code_iata: "YYZ", name: "Toronto Pearson Int'l" },
		destination: { code_iata: "YVR", name: "Vancouver Int'l" },
		scheduled_out: "2026-08-17T22:30:00Z",
		scheduled_in: "2026-08-18T03:35:00Z",
		estimated_out: null,
		estimated_in: null,
		actual_out: null,
		actual_in: null,
		departure_delay: null,
		arrival_delay: null,
		gate_origin: "D40",
		terminal_origin: "1",
		cancelled: false,
		diverted: false,
		status: "Scheduled"
	}, overrides);
}

async function withFetch (responder, fn) {
	const realFetch = global.fetch;
	global.fetch = async (url, options) => {
		const body = await responder(url, options);
		return {
			ok: body.ok !== false,
			status: body.status || 200,
			json: async () => body.data || {}
		};
	};
	try {
		return await fn();
	} finally {
		global.fetch = realFetch;
	}
}

async function main () {
	console.log("== normalizeStatus: one test per internal status ==");
	eq(helper.normalizeStatus(record({ status: "Scheduled" })), "scheduled", "Scheduled -> scheduled");
	eq(helper.normalizeStatus(record({ status: "Scheduled / Delayed" })), "delayed", "Scheduled / Delayed -> delayed");
	eq(helper.normalizeStatus(record({ status: "Boarding" })), "boarding", "Boarding -> boarding");
	eq(helper.normalizeStatus(record({ status: "Boarding / Delayed" })), "boarding", "Boarding / Delayed -> boarding (delay via delayMinutes)");
	eq(helper.normalizeStatus(record({ status: "Departed" })), "departed", "Departed -> departed");
	eq(helper.normalizeStatus(record({ status: "Taxiing / Left Gate" })), "departed", "Taxiing / Left Gate -> departed");
	eq(helper.normalizeStatus(record({ status: "En Route" })), "enroute", "En Route -> enroute");
	eq(helper.normalizeStatus(record({ status: "En Route / On Time" })), "enroute", "En Route / On Time -> enroute");
	eq(helper.normalizeStatus(record({ status: "En Route / Delayed" })), "enroute", "En Route / Delayed -> enroute (delay via delayMinutes)");
	eq(helper.normalizeStatus(record({ status: "Landed / Taxiing" })), "landed", "Landed / Taxiing -> landed");
	eq(helper.normalizeStatus(record({ status: "Arrived" })), "landed", "Arrived -> landed");
	eq(helper.normalizeStatus(record({ status: "Arrived / Gate Arrival" })), "landed", "Arrived / Gate Arrival -> landed");
	eq(helper.normalizeStatus(record({ status: "Arrived / Delayed" })), "landed", "Arrived / Delayed -> landed (arrival-delay variant)");
	eq(helper.normalizeStatus(record({ status: "Delayed" })), "delayed", "Delayed -> delayed");
	eq(helper.normalizeStatus(record({ status: "Cancelled", cancelled: true })), "cancelled", "Cancelled text -> cancelled");
	eq(helper.normalizeStatus(record({ status: null, cancelled: true })), "cancelled", "bare cancelled flag + no text -> cancelled");
	eq(helper.normalizeStatus(record({ status: "En Route", cancelled: true })), "enroute", "cancelled flag does not override active text (flag = no-longer-tracked)");
	eq(helper.normalizeStatus(record({ status: "En Route", diverted: true })), "unknown", "diverted flag -> unknown");
	eq(helper.normalizeStatus(record({ status: "Diverted" })), "unknown", "Diverted text -> unknown");
	eq(helper.normalizeStatus(record({ status: null })), "unknown", "null status -> unknown");
	eq(helper.normalizeStatus(record({ status: "Position Only" })), "unknown", "unmapped text -> unknown");
	eq(helper.normalizeStatus(record({ status: "Some Future Status" })), "unknown", "unknown future text degrades safely -> unknown");

	console.log("== delayMinutes ==");
	eq(helper.delayMinutes(record({ departure_delay: 1680 })), 28, "departure_delay 1680s -> 28 min");
	eq(helper.delayMinutes(record({ departure_delay: -60 })), -1, "negative departure_delay (-60s) -> -1 (early)");
	eq(helper.delayMinutes(record({
		departure_delay: null,
		estimated_out: "2026-08-17T18:00:00Z",
		scheduled_out: "2026-08-17T16:55:00Z"
	})), 65, "fallback estimated - scheduled -> 65 min");
	eq(helper.delayMinutes(record({ departure_delay: null, estimated_out: null, scheduled_out: null })), null, "no signals -> null");
	eq(helper.delayMinutes(record({ departure_delay: "nope" })), null, "non-numeric departure_delay -> null");

	console.log("== airlineName ==");
	eq(helper.airlineName(record({ operator_iata: "AC", operator: "ACA" })), "Air Canada", "AC -> Air Canada");
	eq(helper.airlineName(record({ operator_iata: "WS", operator: "WJA" })), "WestJet", "WS -> WestJet");
	eq(helper.airlineName(record({ operator_iata: "XX", operator: "XXX" })), "XX", "unknown IATA falls back to the code");
	eq(helper.airlineName(record({ operator_iata: null, operator: "ACA" })), "ACA", "missing IATA -> ICAO code");
	eq(helper.airlineName(record({ operator_iata: null, operator: null })), null, "no operator -> null");

	console.log("== mapAeroApiFlight end-to-end ==");
	const mapped = helper.mapAeroApiFlight(record({
		status: "En Route / Delayed",
		departure_delay: 1500,
		actual_out: "2026-08-17T22:25:00Z"
	}));
	deep(mapped, {
		id: "AC123-1786949713-airline-1342p",
		airline: "Air Canada",
		flightNumber: "AC123",
		origin: "YYZ",
		originName: "Toronto Pearson Int'l",
		destination: "YVR",
		destinationName: "Vancouver Int'l",
		status: "enroute",
		scheduledDeparture: "2026-08-17T22:30:00Z",
		scheduledArrival: "2026-08-18T03:35:00Z",
		estimatedDeparture: null,
		estimatedArrival: null,
		actualDeparture: "2026-08-17T22:25:00Z",
		actualArrival: null,
		delayMinutes: 25,
		gate: "D40",
		terminal: "1",
		position: null
	}, "mapped shape: enroute + airline name + delayMinutes 25");

	console.log("== pickMostRelevant ==");
	const now = new Date("2026-08-17T18:00:00Z");
	// AC509 live case: flights[0] is 2 days out, today's is taxiing.
	const ac509 = [
		record({ fa_flight_id: "f1", status: "Scheduled", scheduled_out: "2026-08-19T17:55:00Z", actual_out: null }),
		record({ fa_flight_id: "f2", status: "Scheduled", scheduled_out: "2026-08-18T18:00:00Z", actual_out: null }),
		record({ fa_flight_id: "f3", status: "Taxiing / Left Gate", scheduled_out: "2026-08-17T17:55:00Z", actual_out: "2026-08-17T17:51:00Z" })
	];
	eq(helper.pickMostRelevant(ac509, now).fa_flight_id, "f3", "active taxiing flight wins over future occurrences (AC509 case)");
	// Gate-delayed today vs upcoming tomorrow.
	const delayedToday = [
		record({ fa_flight_id: "d1", status: "Scheduled", scheduled_out: "2026-08-18T13:00:00Z" }),
		record({ fa_flight_id: "d2", status: "Delayed", scheduled_out: "2026-08-17T13:00:00Z", departure_delay: 18000 })
	];
	eq(helper.pickMostRelevant(delayedToday, now).fa_flight_id, "d2", "delayed-at-gate today beats tomorrow's scheduled");
	// Plain upcoming: earliest future wins (daily flight, morning check).
	const upcoming = [
		record({ fa_flight_id: "u1", status: "Scheduled", scheduled_out: "2026-08-18T17:55:00Z" }),
		record({ fa_flight_id: "u2", status: "Scheduled", scheduled_out: "2026-08-17T17:55:00Z" })
	];
	eq(helper.pickMostRelevant(upcoming, new Date("2026-08-17T09:00:00Z")).fa_flight_id, "u2", "earliest upcoming today wins (morning check)");
	// Evening: today completed, tomorrow upcoming -> tomorrow.
	eq(helper.pickMostRelevant(upcoming, new Date("2026-08-17T23:00:00Z")).fa_flight_id, "u1", "after today's flight: next upcoming wins");
	// All completed -> most recent.
	const completed = [
		record({ fa_flight_id: "c1", status: "Arrived / Gate Arrival", scheduled_out: "2026-08-14T17:55:00Z", actual_in: "2026-08-14T20:00:00Z" }),
		record({ fa_flight_id: "c2", status: "Arrived / Gate Arrival", scheduled_out: "2026-08-17T17:55:00Z", actual_in: "2026-08-17T20:00:00Z" })
	];
	eq(helper.pickMostRelevant(completed, now).fa_flight_id, "c2", "all completed -> most recent completed");
	// Sparse: no scheduled_out anywhere -> flights[0].
	const sparse = [
		record({ fa_flight_id: "s1", status: "Position Only", scheduled_out: null }),
		record({ fa_flight_id: "s2", status: "Position Only", scheduled_out: null })
	];
	eq(helper.pickMostRelevant(sparse, now).fa_flight_id, "s1", "no scheduled_out -> first record");
	eq(helper.pickMostRelevant([], now), null, "empty records -> null");

	console.log("== provider flow (mocked fetch) ==");
	process.env.AEROAPI_KEY = "test-key"; // provider mode requires the env var
	// Two idents: AC123 full record, WS654 empty flights[] -> degraded unknown.
	await withFetch(async (url) => {
		if (url.includes("WS654")) return { ok: true, data: { flights: [], num_pages: 1 } };
		return { ok: true, data: { flights: [record({ status: "En Route / On Time", departure_delay: -60 })], num_pages: 1 } };
	}, async () => {
		notifications = [];
		helper.config = { mock: false, flights: [{ id: "AC123" }, { id: "WS654" }] };
		await helper.serveFlights();
		const data = notifications.find((n) => n.name === "FLIGHT_DATA");
		assert(data, "FLIGHT_DATA sent");
		eq(data.payload.source, "aeroapi", "provider payload source");
		eq(data.payload.flights.length, 2, "two flights");
		eq(data.payload.flights[0].status, "enroute", "AC123 enroute");
		eq(data.payload.flights[0].airline, "Air Canada", "AC123 airline name");
		eq(data.payload.flights[1].status, "unknown", "WS654 degraded to unknown");
		deep(helper.lastData, data.payload, "lastData retained");
	});

	// 401 -> FLIGHT_ERROR, last good payload kept.
	await withFetch(async () => ({ ok: false, status: 401, data: {} }), async () => {
		notifications = [];
		helper.config = { mock: false, flights: [{ id: "AC123" }] };
		await helper.serveFlights();
		const err = notifications.find((n) => n.name === "FLIGHT_ERROR");
		assert(err, "FLIGHT_ERROR sent on 401");
		assert(err.payload.error.includes("401"), "error mentions 401");
		assert(helper.lastData, "lastData kept after FLIGHT_ERROR");
	});

	// Network failure -> FLIGHT_ERROR, no throw escapes.
	await withFetch(async () => { throw new TypeError("fetch failed"); }, async () => {
		notifications = [];
		helper.config = { mock: false, flights: [{ id: "AC123" }] };
		await helper.serveFlights();
		assert(notifications.some((n) => n.name === "FLIGHT_ERROR"), "FLIGHT_ERROR on network failure");
	});

	// Mock branch untouched.
	notifications = [];
	helper.config = { mock: true, flights: [{ id: "AC123" }] };
	await helper.serveFlights();
	const mockData = notifications.find((n) => n.name === "FLIGHT_DATA");
	eq(mockData.payload.source, "mock", "mock branch serves mock source");
	eq(mockData.payload.flights.length, 8, "mock set has 8 flights (one per status)");
	assert(!notifications.some((n) => n.name === "FLIGHT_ERROR"), "no FLIGHT_ERROR in mock branch");

	// Reconnect: lastData re-sent before refetch.
	await withFetch(async () => ({ ok: true, data: { flights: [record({ status: "Scheduled" })], num_pages: 1 } }), async () => {
		notifications = [];
		helper.config = { mock: false, flights: [{ id: "AC123" }] };
		helper.socketNotificationReceived("INIT_FLIGHT_STATUS", helper.config);
		await new Promise((resolve) => setImmediate(resolve));
		const names = notifications.map((n) => n.name);
		eq(names[0], "FLIGHT_DATA", "reconnect re-sends last good data first");
		assert(names.filter((n) => n === "FLIGHT_DATA").length >= 2, "refetch follows");
	});

	// Fetching guard: no overlapping provider fetches.
	let fetchCount = 0;
	await withFetch(async () => {
		fetchCount += 1;
		await new Promise((resolve) => setTimeout(resolve, 20));
		return { ok: true, data: { flights: [record({ status: "Scheduled" })], num_pages: 1 } };
	}, async () => {
		helper.config = { mock: false, flights: [{ id: "AC123" }] };
		await Promise.all([helper.serveFlights(), helper.serveFlights()]);
		eq(fetchCount, 1, "fetching guard prevents overlapping fetches");
	});

	console.log(`\nAll assertions passed (${passed}).`);
}

main().catch((error) => {
	console.error("TEST FAILURE:", error);
	process.exit(1);
});
