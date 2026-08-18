"use strict";

/*
 * Integration tests for roadmap 2.9 (flight integration testing).
 *
 * Covers the representative real/mock scenarios the roadmap calls out so the
 * flight feature can become a trusted household information source:
 *
 *   A. Provider-unavailable matrix (helper level, mocked fetch): 401 / 403 /
 *      429 / 5xx / network failure / timeout -> FLIGHT_ERROR, last good
 *      payload kept, serveFlights resolves "error" (never throws, never
 *      kills the dashboard).
 *   B. Malformed / partial provider data: HTTP 200 with empty flights[],
 *      non-array flights, missing flights key, malformed JSON body, sparse
 *      records, garbage fields -> per-ident degrade or batch FLIGHT_ERROR,
 *      always a stable mapped shape.
 *   C. Full state pipeline: provider record -> mapAeroApiFlight (helper) ->
 *      client stateParts/identityParts/getDom (pinned now) for every
 *      internal status (upcoming, imminent, boarding, departed, enroute,
 *      delayed, landed, cancelled, unknown) — the "no tested state breaks
 *      the dashboard" proof at the unit level.
 *   D. Module-level failure surfaces: FLIGHT_ERROR with no data on screen
 *      ("Flight status unavailable"), with last-good data (kept), stale
 *      payload render, and recovery after consecutive failures.
 *
 * The five ad-hoc suites (2.4-2.8) are the assertion-level regression base
 * and run unchanged; this suite is the integration layer on top of them.
 *
 * Run: node test/flight-integration-2.9.test.js  (from the repo root; or `npm test`)
 */

const Module = require("module");
const assert = require("assert");
const path = require("path");

/* ---- Node-helper setup (same seams as flight-helper-2.4/2.7) ---- */
let notifications = [];
const fakeLogger = {
	log: () => {},
	error: () => {},
	warn: () => {}
};
const fakeNodeHelper = {
	create: (definition) => definition
};

const origLoad = Module._load;
Module._load = function (request, parent, isMain) {
	if (request === "node_helper") return fakeNodeHelper;
	if (request === "logger") return fakeLogger;
	return origLoad.apply(this, arguments);
};

const helper = require(path.join(__dirname, "..", "modules", "MMM-FlightStatus", "node_helper.js"));
helper.sendSocketNotification = (name, payload) => notifications.push({ name, payload });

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

function resetHelper (config) {
	notifications = [];
	helper.config = config;
	helper.lastData = null;
	helper.fetching = false;
	helper.errorStreak = 0;
	helper.lastFetchSuccessAt = null;
	helper.clearRefreshTimer();
	process.env.AEROAPI_KEY = "test-key";
}

/* ---- Client setup (same DOM stub as flight-client-2.8) ---- */
let captured = null;
global.Log = { info: () => {}, log: () => {}, warn: () => {}, error: () => {} };
global.Module = {
	register (name, definition) {
		assert.strictEqual(name, "MMM-FlightStatus", "module registers under MMM-FlightStatus");
		captured = definition;
	}
};

function makeEl () {
	return {
		className: "",
		textContent: "",
		children: [],
		appendChild (child) {
			this.children.push(child);
			return child;
		}
	};
}
global.document = { createElement: makeEl };

const { buildMockFlights } = require(path.join(__dirname, "..", "modules", "MMM-FlightStatus", "mock-data.js"));
require(path.join(__dirname, "..", "modules", "MMM-FlightStatus", "MMM-FlightStatus.js"));
assert.ok(captured, "Module.register captured the definition");

function makeModule () {
	const m = Object.assign(Object.create(captured), captured);
	m.config = { timezone: "America/Toronto", animationSpeed: 0 };
	m.data = { header: "Flights" };
	m.flightData = null;
	m.error = null;
	m.stale = false;
	m.updateDom = () => {};
	m.sendSocketNotification = () => {};
	return m;
}

function textOf (node) {
	return (node.textContent || "") + (node.children || []).map(textOf).join("");
}
function walk (node, fn) {
	fn(node);
	(node.children || []).forEach((c) => walk(c, fn));
}
function findByClass (root, cls) {
	const out = [];
	walk(root, (n) => {
		if ((n.className || "").split(/\s+/).includes(cls)) out.push(n);
	});
	return out;
}

/* Fixed anchor: 2026-08-17T12:00:00Z = 08:00 in America/Toronto (EDT, UTC-4). */
const NOW = new Date("2026-08-17T12:00:00Z");
const NOW_MS = NOW.getTime();
const isoFromNow = (offsetMinutes) => new Date(NOW_MS + offsetMinutes * 60 * 1000).toISOString();

/* ---- Test harness ---- */
let passed = 0;
function ok (label) { passed += 1; console.log(`  ✓ ${label}`); }
function eq (actual, expected, label) {
	assert.strictEqual(actual, expected, `${label} — expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
	ok(label);
}
function okTrue (actual, label) {
	assert.ok(actual, label);
	ok(label);
}
function deep (actual, expected, label) {
	assert.deepStrictEqual(actual, expected, `${label} — expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
	ok(label);
}

/* Provider record builder: defaults mirror the verified AeroAPI shape. */
function record (overrides) {
	return Object.assign({
		fa_flight_id: "AC123-1786949713-airline-1342p",
		ident_iata: "AC123",
		ident: "ACA123",
		operator_iata: "AC",
		operator: "ACA",
		origin: { code_iata: "YUL", name: "Montréal-Trudeau Int'l" },
		destination: { code_iata: "YYZ", name: "Toronto Pearson Int'l" },
		scheduled_out: "2026-08-17T16:45:00Z",
		scheduled_in: "2026-08-17T18:10:00Z",
		estimated_out: null,
		estimated_in: null,
		actual_out: null,
		actual_in: null,
		departure_delay: null,
		arrival_delay: null,
		gate_origin: "B12",
		terminal_origin: null,
		cancelled: false,
		diverted: false,
		status: "Scheduled"
	}, overrides);
}

/* =====================================================================
 * A. Provider unavailable — full error matrix
 * =================================================================== */
async function providerUnavailable () {
	console.log("== A. provider unavailable: HTTP error matrix ==");

	const matrix = [
		{ status: 401, hint: "invalid or unauthorized API key" },
		{ status: 403, hint: "invalid or unauthorized API key" },
		{ status: 429, hint: "rate limit exceeded" },
		{ status: 500, hint: "provider error" },
		{ status: 503, hint: "provider error" }
	];
	for (const { status, hint } of matrix) {
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		helper.lastData = { source: "aeroapi", fetchedAt: "2026-08-17T10:00:00Z", stale: false, flights: [] };
		notifications = [];
		const result = await withFetch(async () => ({ ok: false, status, data: {} }), () => helper.serveFlights());
		eq(result, "error", `HTTP ${status} -> serveFlights resolves "error" (never throws)`);
		const err = notifications.find((n) => n.name === "FLIGHT_ERROR");
		okTrue(err, `HTTP ${status} -> FLIGHT_ERROR sent`);
		okTrue(err.payload.error.includes(`AeroAPI HTTP ${status}`), `HTTP ${status} error message names the status`);
		okTrue(err.payload.error.includes(hint), `HTTP ${status} error message carries the hint`);
		okTrue(helper.lastData !== null, `HTTP ${status} -> lastData kept`);
		eq(helper.errorStreak, 1, `HTTP ${status} -> error streak incremented`);
	}

	console.log("== A. provider unavailable: network failure / timeout ==");
	{
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		helper.lastData = { source: "aeroapi", fetchedAt: "2026-08-17T10:00:00Z", stale: false, flights: [] };
		notifications = [];
		const result = await withFetch(async () => { throw new TypeError("fetch failed"); }, () => helper.serveFlights());
		eq(result, "error", "network failure -> 'error' (no throw escapes)");
		okTrue(notifications.some((n) => n.name === "FLIGHT_ERROR"), "network failure -> FLIGHT_ERROR");
		okTrue(helper.lastData !== null, "network failure -> lastData kept");
	}
	{
		// AbortSignal.timeout() rejects with an AbortError-named DOMException;
		// the helper must treat it as any other provider failure.
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		helper.lastData = { source: "aeroapi", fetchedAt: "2026-08-17T10:00:00Z", stale: false, flights: [] };
		notifications = [];
		const result = await withFetch(async () => {
			const err = new Error("This operation was aborted");
			err.name = "AbortError";
			throw err;
		}, () => helper.serveFlights());
		eq(result, "error", "timeout (AbortError) -> 'error' (no throw escapes)");
		okTrue(notifications.some((n) => n.name === "FLIGHT_ERROR"), "timeout -> FLIGHT_ERROR");
		okTrue(helper.lastData !== null, "timeout -> lastData kept");
	}

	console.log("== A. recovery after failures ==");
	{
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		helper.errorStreak = 3; // backoff ladder is at 20 min
		notifications = [];
		await withFetch(async () => ({ ok: true, data: { flights: [record({ status: "Scheduled" })], num_pages: 1 } }), async () => {
			const result = await helper.serveFlights();
			eq(result, "ok", "successful fetch after failures resolves 'ok'");
			eq(helper.errorStreak, 0, "success resets the error streak");
			const data = notifications.find((n) => n.name === "FLIGHT_DATA");
			okTrue(data, "FLIGHT_DATA sent after recovery");
			eq(data.payload.stale, false, "fresh payload after recovery is not stale");
			deep(helper.lastData, data.payload, "lastData is the fresh payload (cache updated)");
		});
	}
}

/* =====================================================================
 * B. Malformed / partial provider data
 * =================================================================== */
async function malformedData () {
	console.log("== B. HTTP 200 empty flights[] -> per-ident degrade ==");
	{
		resetHelper({
			mock: false,
			flights: [
				{ id: "AC123", origin: "YUL", destination: "YYZ" },
				{ id: "WS654", origin: "YOW", destination: "YYC" }
			]
		});
		notifications = [];
		await withFetch(async (url) => {
			if (url.includes("WS654")) return { ok: true, data: { flights: [], num_pages: 1 } };
			return { ok: true, data: { flights: [record({ status: "En Route / On Time" })], num_pages: 1 } };
		}, async () => {
			const result = await helper.serveFlights();
			eq(result, "ok", "mixed good+empty idents -> serveFlights 'ok' (per-ident failure is not batch-level)");
			const data = notifications.find((n) => n.name === "FLIGHT_DATA");
			okTrue(data, "FLIGHT_DATA sent (not FLIGHT_ERROR)");
			eq(data.payload.flights.length, 2, "both idents produce a flight");
			eq(data.payload.flights[0].status, "enroute", "good ident keeps its state");
			eq(data.payload.flights[1].status, "unknown", "empty flights[] ident degrades to unknown");
			deep(data.payload.flights[1], helper.degradedFlight({ id: "WS654", origin: "YOW", destination: "YYC" }), "degraded flight is the sparse shape (QF9-proven)");
		});
	}

	console.log("== B. malformed payload bodies ==");
	{
		// flights not an array.
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		notifications = [];
		await withFetch(async () => ({ ok: true, data: { flights: "nope", num_pages: 1 } }), async () => {
			const result = await helper.serveFlights();
			eq(result, "ok", "non-array flights -> 'ok' (treated as no provider data)");
			const data = notifications.find((n) => n.name === "FLIGHT_DATA");
			eq(data.payload.flights[0].status, "unknown", "non-array flights -> degraded unknown");
		});
	}
	{
		// flights key missing entirely.
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		notifications = [];
		await withFetch(async () => ({ ok: true, data: { num_pages: 1 } }), async () => {
			const result = await helper.serveFlights();
			eq(result, "ok", "missing flights key -> 'ok' (treated as no provider data)");
			const data = notifications.find((n) => n.name === "FLIGHT_DATA");
			eq(data.payload.flights[0].status, "unknown", "missing flights key -> degraded unknown");
		});
	}
	{
		// Malformed JSON: response.json() rejects -> batch-level FLIGHT_ERROR.
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		helper.lastData = { source: "aeroapi", fetchedAt: "2026-08-17T10:00:00Z", stale: false, flights: [] };
		notifications = [];
		const realFetch = global.fetch;
		global.fetch = async () => ({
			ok: true,
			status: 200,
			json: async () => { throw new SyntaxError("Unexpected token < in JSON"); }
		});
		try {
			const result = await helper.serveFlights();
			eq(result, "error", "malformed JSON -> 'error' (batch-level)");
			okTrue(notifications.some((n) => n.name === "FLIGHT_ERROR"), "malformed JSON -> FLIGHT_ERROR");
			okTrue(helper.lastData !== null, "malformed JSON -> lastData kept");
		} finally {
			global.fetch = realFetch;
		}
	}

	console.log("== B. partial records -> stable mapped shape ==");
	{
		// Sparse: only an identity + status — everything else null, no throw.
		const mapped = helper.mapAeroApiFlight({ fa_flight_id: "f9", status: "Scheduled" });
		eq(mapped.status, "scheduled", "sparse record with status -> scheduled");
		eq(mapped.airline, null, "sparse record -> airline null");
		eq(mapped.origin, null, "sparse record -> origin null");
		eq(mapped.destination, null, "sparse record -> destination null");
		eq(mapped.scheduledDeparture, null, "sparse record -> scheduledDeparture null");
		eq(mapped.gate, null, "sparse record -> gate null");
		eq(mapped.delayMinutes, null, "sparse record -> delayMinutes null");
		eq(mapped.id, "f9", "sparse record -> id kept");
	}
	{
		// Bare identity, no status at all -> unknown.
		const mapped = helper.mapAeroApiFlight({ fa_flight_id: "f9" });
		eq(mapped.status, "unknown", "record without status -> unknown");
		eq(mapped.flightNumber, null, "record without ident fields -> flightNumber null");
	}
	{
		// Garbage / unexpected extra fields are ignored; the shape is stable.
		const mapped = helper.mapAeroApiFlight(Object.assign(record({ status: "Arrived / Gate Arrival" }), {
			trajectory: [{ lat: 45.4 }],
			unexpected: { nested: true },
			foo: "bar"
		}));
		eq(mapped.status, "landed", "record with extra fields still normalizes");
		eq(mapped.position, null, "position seam stays null (live position is a separate endpoint)");
		eq(mapped.origin, "YUL", "origin unaffected by extra fields");
		const keys = Object.keys(mapped).sort().join(",");
		eq(keys, "actualArrival,actualDeparture,airline,delayMinutes,destination,destinationName,estimatedArrival,estimatedDeparture,flightNumber,gate,id,origin,originName,position,scheduledArrival,scheduledDeparture,status,terminal", "mapped shape key set is stable (17 keys)");
	}
}

/* =====================================================================
 * C. Full state pipeline: provider record -> normalize -> client render
 * =================================================================== */
async function statePipeline () {
	console.log("== C. full pipeline: provider record -> normalized -> rendered ==");

	const cases = [
		{
			label: "upcoming (scheduled, far-future)",
			provider: record({ status: "Scheduled", gate_origin: "B12" }),
			status: "scheduled",
			identity: "Air Canada · AC123 · YUL → YYZ",
			stateText: "Departure 12:45 · Gate B12", // 16:45Z -> 12:45 EDT
			stateBright: []
		},
		{
			label: "upcoming (scheduled, imminent — 45 min)",
			provider: record({
				status: "Scheduled",
				scheduled_out: isoFromNow(45),
				gate_origin: "A27"
			}),
			status: "scheduled",
			identity: "Air Canada · AC123 · YUL → YYZ",
			stateText: "Departs in 45m · 08:45 · Gate A27",
			stateBright: ["Departs in 45m"]
		},
		{
			label: "boarding",
			provider: record({ status: "Boarding", scheduled_out: isoFromNow(40), gate_origin: "C3" }),
			status: "boarding",
			identity: "Air Canada · AC123 · YUL → YYZ",
			stateText: "Boarding · Gate C3",
			stateBright: ["Boarding"]
		},
		{
			label: "departed (left the gate)",
			provider: record({ status: "Taxiing / Left Gate", actual_out: "2026-08-17T11:35:00Z" }),
			status: "departed",
			identity: "Air Canada · AC123 · YUL → YYZ",
			stateText: "Departed 07:35",
			stateBright: []
		},
		{
			label: "active (enroute, ETA + remaining)",
			provider: record({
				status: "En Route / On Time",
				actual_out: "2026-08-17T11:40:00Z",
				estimated_in: isoFromNow(90),
				scheduled_in: isoFromNow(90)
			}),
			status: "enroute",
			identity: "Air Canada · AC123 · YUL → YYZ",
			stateText: "In flight · ETA 09:30 · 1h 30m remaining",
			stateBright: ["In flight", "ETA 09:30"]
		},
		{
			label: "delayed (47 min)",
			provider: record({
				status: "Scheduled / Delayed",
				scheduled_out: isoFromNow(0),
				estimated_out: isoFromNow(47),
				departure_delay: 2820 // 47 min
			}),
			status: "delayed",
			identity: "Air Canada · AC123 · YUL → YYZ",
			stateText: "Delayed 47 min · New departure 08:47",
			stateBright: ["Delayed 47 min"]
		},
		{
			label: "landed (26 min late)",
			provider: record({
				status: "Arrived / Gate Arrival",
				actual_in: "2026-08-17T11:26:00Z",
				departure_delay: 1560, // 26 min — the delayMinutes rule prefers departure_delay
				arrival_delay: 1560
			}),
			status: "landed",
			identity: "Air Canada · AC123 · YUL → YYZ",
			stateText: "Landed 07:26 · 26 min late",
			stateBright: []
		},
		{
			label: "cancelled",
			provider: record({ status: "Cancelled", cancelled: true }),
			status: "cancelled",
			identity: "Air Canada · AC123 · YUL → YYZ",
			stateText: "Cancelled",
			stateBright: ["Cancelled"]
		},
		{
			label: "unmapped provider text -> unknown",
			provider: record({ status: "Position Only" }),
			status: "unknown",
			identity: "Air Canada · AC123 · YUL → YYZ",
			stateText: "Status unavailable",
			stateBright: []
		}
	];

	for (const c of cases) {
		const normalized = helper.mapAeroApiFlight(c.provider);
		eq(normalized.status, c.status, `${c.label}: normalized status`);

		const m = makeModule();
		m._now = NOW_MS;
		m.flightData = [normalized];
		const dom = m.getDom();
		const identity = textOf(findByClass(dom, "mmm-flightstatus-main")[0]);
		const state = textOf(findByClass(dom, "mmm-flightstatus-state")[0]);
		eq(identity, c.identity, `${c.label}: identity line`);
		eq(state, c.stateText, `${c.label}: state line`);

		const brightTexts = findByClass(dom, "bright").map((n) => n.textContent);
		deep(brightTexts, c.stateBright, `${c.label}: bright emphasis segments`);

		// Card-level class proves the state is presentable per-status.
		const card = dom.children[0];
		eq(card.className, `mmm-flightstatus-flight state-${c.status}`, `${c.label}: card state class`);
	}

	console.log("== C. full pipeline: mock set end-to-end (8 states via getDom) ==");
	{
		const m = makeModule();
		m._now = NOW_MS;
		m.flightData = buildMockFlights(NOW);
		const dom = m.getDom();
		eq(dom.children.length, 8, "mock set renders 8 cards");
		const classes = dom.children.map((c) => c.className).sort();
		deep(classes, [
			"mmm-flightstatus-flight state-boarding",
			"mmm-flightstatus-flight state-cancelled",
			"mmm-flightstatus-flight state-delayed",
			"mmm-flightstatus-flight state-departed",
			"mmm-flightstatus-flight state-enroute",
			"mmm-flightstatus-flight state-landed",
			"mmm-flightstatus-flight state-scheduled",
			"mmm-flightstatus-flight state-unknown"
		], "every internal status has a card (no state breaks the dashboard)");
		eq(textOf(dom).includes("Status unavailable"), true, "sparse QF9 unknown renders its fallback");
	}
}

/* =====================================================================
 * D. Module-level failure surfaces (client)
 * =================================================================== */
async function moduleSurfaces () {
	console.log("== D. module-level failure surfaces ==");
	{
		// FLIGHT_ERROR with nothing on screen -> dimmed "Flight status unavailable".
		const m = makeModule();
		m.error = "AeroAPI HTTP 401 — invalid or unauthorized API key";
		m.flightData = null;
		const dom = m.getDom();
		eq(textOf(dom), "Flight status unavailable", "error with no data renders the module-level fallback");
		eq(dom.className.includes("dimmed"), true, "module-level fallback is dimmed");
	}
	{
		// FLIGHT_ERROR with last good data on screen -> data kept (no blanking).
		const m = makeModule();
		m._now = NOW_MS;
		m.flightData = [helper.mapAeroApiFlight(record({ status: "En Route / On Time", estimated_in: isoFromNow(90), scheduled_in: isoFromNow(90) }))];
		m.error = "AeroAPI HTTP 500 — provider error";
		const dom = m.getDom();
		eq(textOf(dom).includes("In flight"), true, "last good data stays on screen during a provider failure");
		eq(textOf(dom).includes("Flight status unavailable"), false, "module-level fallback only when no data");
	}
	{
		// Roadmap 3.6: an empty flights array (e.g. no tracked flights
		// configured) is the intentional *empty* state — distinct from
		// loading — rendered calm and dimmed, not an eternal "Loading…".
		const m = makeModule();
		m.flightData = [];
		const dom = m.getDom();
		eq(textOf(dom), "No flights to track", "empty payload renders the intentional 3.6 empty state, not a crash");
	}
	{
		// Stale payload renders the dimmed Stale tag and keeps all cards.
		const m = makeModule();
		m._now = NOW_MS;
		m.flightData = buildMockFlights(NOW);
		m.stale = true;
		const dom = m.getDom();
		const staleTags = findByClass(dom, "mmm-flightstatus-stale");
		eq(staleTags.length, 1, "stale payload renders one Stale tag");
		eq(staleTags[0].textContent, "Stale", "tag text");
		eq(staleTags[0].className.includes("dimmed"), true, "Stale tag is dimmed");
		eq(dom.children.filter((c) => c.className.startsWith("mmm-flightstatus-flight")).length, 8, "cards unaffected by the stale tag");
	}
	{
		// serveFlights never rejects: every degraded path above resolved a
		// string; prove the promise contract once more with a rejecting fetch.
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		notifications = [];
		const result = await withFetch(async () => { throw new Error("boom"); }, () => helper.serveFlights());
		eq(result, "error", "rejecting fetch resolves 'error' (the helper never rejects)");
	}
}

/* ===================================================================== */
async function main () {
	await providerUnavailable();
	await malformedData();
	await statePipeline();
	await moduleSurfaces();
	console.log(`\nAll assertions passed (${passed}).`);
}

main().catch((error) => {
	console.error("TEST FAILURE:", error);
	process.exit(1);
});
