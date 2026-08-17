"use strict";

/*
 * Ad-hoc unit tests for roadmap 2.7 (refresh and caching behavior).
 *
 * Extends the 2.3/2.4 mocked-fetch helper pattern with timer-stub coverage:
 *   - state-aware cadence selection (quiescent 120 min vs travel mode 10 min,
 *     imminent-window boundary, config overrides);
 *   - error-backoff ladder (5 -> 10 -> 20 -> 40 -> 60 -> 60 min cap);
 *   - stale marker (fresh fetch -> false; replay after staleAfterMinutes ->
 *     true; config override; original lastData never mutated);
 *   - timer scheduling (success -> cadence, failure -> backoff, skipped ->
 *     lastData cadence, mock mode / empty flights -> no timer, stop() clears);
 *   - INIT replay order (last good data first, stale-marked, then refetch);
 *   - serveFlights result values ("ok" | "error" | "skipped").
 *
 * Run: node test/flight-helper-2.7.test.js  (from the repo root; or `npm test`)
 */

const Module = require("module");
const assert = require("assert");
const path = require("path");

const REPO = path.join(__dirname, "..");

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

const helper = require(REPO + "/modules/MMM-FlightStatus/node_helper.js");
helper.sendSocketNotification = (name, payload) => notifications.push({ name, payload });

/* ---- Timer stub: capture every setTimeout/clearTimeout, never really wait ---- */
let timerCalls = [];
global.setTimeout = (cb, delay) => {
	timerCalls.push({ kind: "set", delay });
	return { unref () {} };
};
global.clearTimeout = (handle) => {
	timerCalls.push({ kind: "clear", handle });
};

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

const MIN = 60 * 1000;
function flight (overrides) {
	return Object.assign({
		id: "f1",
		airline: "Air Canada",
		flightNumber: "AC123",
		origin: "YUL",
		originName: null,
		destination: "YYZ",
		destinationName: null,
		status: "scheduled",
		scheduledDeparture: new Date(Date.now() + 5 * 60 * MIN).toISOString(),
		scheduledArrival: null,
		estimatedDeparture: null,
		estimatedArrival: null,
		actualDeparture: null,
		actualArrival: null,
		delayMinutes: null,
		gate: null,
		terminal: null,
		position: null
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

function resetHelper (config) {
	notifications = [];
	timerCalls = [];
	helper.config = config;
	helper.lastData = null;
	helper.lastFetchSuccessAt = null;
	helper.errorStreak = 0;
	helper.refreshTimer = null;
	helper.fetching = false;
}

async function main () {
	console.log("== refreshDelayMs: state-aware cadence ==");
	{
		helper.config = { mock: false, flights: [{ id: "AC123" }] };
		const now = Date.now();

		// Quiescent: far-future scheduled, landed, cancelled, unknown, empty.
		eq(helper.refreshDelayMs({ flights: [flight({ status: "scheduled", scheduledDeparture: new Date(now + 5 * 60 * MIN).toISOString() })] }), 120 * MIN, "far-future scheduled -> quiescent 120 min");
		eq(helper.refreshDelayMs({ flights: [flight({ status: "landed" })] }), 120 * MIN, "landed -> quiescent");
		eq(helper.refreshDelayMs({ flights: [flight({ status: "cancelled" })] }), 120 * MIN, "cancelled -> quiescent");
		eq(helper.refreshDelayMs({ flights: [flight({ status: "unknown" })] }), 120 * MIN, "unknown -> quiescent");
		eq(helper.refreshDelayMs({ flights: [] }), 120 * MIN, "empty payload -> quiescent");
		eq(helper.refreshDelayMs({}), 120 * MIN, "missing payload -> quiescent");
		eq(helper.refreshDelayMs(null), 120 * MIN, "null payload -> quiescent");

		// Travel mode: active states.
		eq(helper.refreshDelayMs({ flights: [flight({ status: "boarding" })] }), 10 * MIN, "boarding -> travel 10 min");
		eq(helper.refreshDelayMs({ flights: [flight({ status: "departed" })] }), 10 * MIN, "departed -> travel");
		eq(helper.refreshDelayMs({ flights: [flight({ status: "enroute" })] }), 10 * MIN, "enroute -> travel");
		eq(helper.refreshDelayMs({ flights: [flight({ status: "delayed" })] }), 10 * MIN, "delayed -> travel");

		// Imminent-window boundary (default 60 min).
		eq(helper.refreshDelayMs({ flights: [flight({ scheduledDeparture: new Date(now + 30 * MIN).toISOString() })] }), 10 * MIN, "scheduled departing in 30 min -> travel (imminent)");
		eq(helper.refreshDelayMs({ flights: [flight({ scheduledDeparture: new Date(now + 90 * MIN).toISOString() })] }), 120 * MIN, "scheduled departing in 90 min -> quiescent (outside window)");
		eq(helper.refreshDelayMs({ flights: [flight({ scheduledDeparture: new Date(now - 5 * MIN).toISOString() })] }), 10 * MIN, "scheduled just departed (status lag) -> travel");

		// Any travel-relevant flight wins over quiescent ones.
		eq(helper.refreshDelayMs({ flights: [flight({ status: "landed" }), flight({ id: "f2", status: "boarding" })] }), 10 * MIN, "one boarding flight among landed -> travel");
	}

	console.log("== refreshDelayMs: config overrides ==");
	{
		helper.config = { mock: false, flights: [{ id: "AC123" }], updateInterval: 30, activeUpdateInterval: 5, imminentWindow: 30 };
		const now = Date.now();
		eq(helper.refreshDelayMs({ flights: [flight({ status: "landed" })] }), 30 * MIN, "updateInterval override -> 30 min quiescent");
		eq(helper.refreshDelayMs({ flights: [flight({ status: "enroute" })] }), 5 * MIN, "activeUpdateInterval override -> 5 min travel");
		eq(helper.refreshDelayMs({ flights: [flight({ scheduledDeparture: new Date(now + 40 * MIN).toISOString() })] }), 30 * MIN, "imminentWindow 30 min: 40-min departure is quiescent");
		eq(helper.refreshDelayMs({ flights: [flight({ scheduledDeparture: new Date(now + 20 * MIN).toISOString() })] }), 5 * MIN, "imminentWindow 30 min: 20-min departure is travel");
	}

	console.log("== nextErrorDelayMs: exponential backoff with cap ==");
	{
		helper.config = { mock: false, flights: [{ id: "AC123" }] };
		helper.errorStreak = 1;
		eq(helper.nextErrorDelayMs(), 5 * MIN, "streak 1 -> 5 min");
		helper.errorStreak = 2;
		eq(helper.nextErrorDelayMs(), 10 * MIN, "streak 2 -> 10 min");
		helper.errorStreak = 3;
		eq(helper.nextErrorDelayMs(), 20 * MIN, "streak 3 -> 20 min");
		helper.errorStreak = 4;
		eq(helper.nextErrorDelayMs(), 40 * MIN, "streak 4 -> 40 min");
		helper.errorStreak = 5;
		eq(helper.nextErrorDelayMs(), 60 * MIN, "streak 5 -> 60 min (cap)");
		helper.errorStreak = 9;
		eq(helper.nextErrorDelayMs(), 60 * MIN, "streak 9 stays at the 60 min cap");
		helper.errorStreak = 0;
		eq(helper.nextErrorDelayMs(), 5 * MIN, "streak 0 treated as first failure -> 5 min");
		helper.config = { mock: false, flights: [{ id: "AC123" }], errorBackoffInitialMinutes: 2, errorBackoffMaxMinutes: 8 };
		helper.errorStreak = 1;
		eq(helper.nextErrorDelayMs(), 2 * MIN, "custom initial 2 min");
		helper.errorStreak = 4;
		eq(helper.nextErrorDelayMs(), 8 * MIN, "custom cap 8 min");
	}

	console.log("== isStale: age vs staleAfterMinutes ==");
	{
		helper.config = { mock: false, flights: [{ id: "AC123" }] };
		helper.lastFetchSuccessAt = Date.now();
		eq(helper.isStale(), false, "fresh fetch -> not stale");
		helper.lastFetchSuccessAt = Date.now() - 14 * MIN;
		eq(helper.isStale(), false, "14 min old -> not stale (default 15 min)");
		helper.lastFetchSuccessAt = Date.now() - 16 * MIN;
		eq(helper.isStale(), true, "16 min old -> stale (default 15 min)");
		helper.lastFetchSuccessAt = null;
		eq(helper.isStale(), false, "never fetched -> not stale");
		helper.config = { mock: false, flights: [{ id: "AC123" }], staleAfterMinutes: 30 };
		helper.lastFetchSuccessAt = Date.now() - 16 * MIN;
		eq(helper.isStale(), false, "16 min old -> not stale with staleAfterMinutes 30");
		helper.lastFetchSuccessAt = Date.now() - 45 * MIN;
		eq(helper.isStale(), true, "45 min old -> stale with staleAfterMinutes 30");
	}

	console.log("== fresh fetch: payload stale:false, streak reset, lastData kept ==");
	await withFetch(async () => ({ ok: true, data: { flights: [{
		fa_flight_id: "f1", ident_iata: "AC123", operator_iata: "AC",
		scheduled_out: new Date(Date.now() + 5 * 60 * MIN).toISOString(),
		status: "Scheduled"
	}], num_pages: 1 } }), async () => {
		process.env.AEROAPI_KEY = "test-key";
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		const result = await helper.serveFlights();
		eq(result, "ok", "successful fetch returns 'ok'");
		const data = notifications.find((n) => n.name === "FLIGHT_DATA");
		eq(data.payload.source, "aeroapi", "provider source");
		eq(data.payload.stale, false, "fresh payload stale: false");
		eq(data.payload.flights.length, 1, "one flight");
		eq(helper.errorStreak, 0, "streak reset on success");
		okTrue(Number.isFinite(helper.lastFetchSuccessAt), "lastFetchSuccessAt recorded");
		deepEq(helper.lastData, data.payload, "lastData is the payload (cache)");
	});

	console.log("== failure: FLIGHT_ERROR, lastData kept, streak increments, result 'error' ==");
	await withFetch(async () => ({ ok: false, status: 500, data: {} }), async () => {
		helper.errorStreak = 0;
		helper.lastData = { source: "aeroapi", fetchedAt: "2026-08-17T10:00:00Z", stale: false, flights: [flight({ status: "scheduled" })] };
		notifications = [];
		const result = await helper.serveFlights();
		eq(result, "error", "failed fetch returns 'error'");
		okTrue(notifications.some((n) => n.name === "FLIGHT_ERROR"), "FLIGHT_ERROR sent");
		eq(helper.errorStreak, 1, "streak incremented on failure");
		okTrue(helper.lastData !== null, "lastData retained after failure");
	});

	console.log("== fetching guard: 'skipped' with no side effects ==");
	{
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		helper.fetching = true;
		const result = await helper.serveFlights();
		eq(result, "skipped", "overlapping fetch returns 'skipped'");
		eq(notifications.length, 0, "no notifications from a skipped fetch");
		helper.fetching = false;
	}

	console.log("== scheduleNextRefresh: success -> cadence ==");
	await withFetch(async () => ({ ok: true, data: { flights: [{
		fa_flight_id: "f1", ident_iata: "AC123", operator_iata: "AC",
		scheduled_out: new Date(Date.now() + 30 * MIN).toISOString(),
		status: "Scheduled"
	}], num_pages: 1 } }), async () => {
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		const result = await helper.serveFlights();
		helper.scheduleNextRefresh(result);
		const delays = timerCalls.filter((c) => c.kind === "set").map((c) => c.delay);
		eq(delays.length, 1, "one timer scheduled after success");
		eq(delays[0], 10 * MIN, "imminent scheduled flight -> travel cadence 10 min");
		okTrue(helper.refreshTimer !== null, "refreshTimer handle stored");
	});

	console.log("== scheduleNextRefresh: quiescent payload -> 120 min ==");
	await withFetch(async () => ({ ok: true, data: { flights: [{
		fa_flight_id: "f1", ident_iata: "AC123", operator_iata: "AC",
		scheduled_out: new Date(Date.now() + 5 * 60 * MIN).toISOString(),
		status: "Scheduled"
	}], num_pages: 1 } }), async () => {
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		const result = await helper.serveFlights();
		helper.scheduleNextRefresh(result);
		const delays = timerCalls.filter((c) => c.kind === "set").map((c) => c.delay);
		eq(delays[0], 120 * MIN, "far-future scheduled -> quiescent cadence 120 min");
	});

	console.log("== scheduleNextRefresh: failure -> backoff ==");
	await withFetch(async () => { throw new TypeError("network down"); }, async () => {
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		helper.lastData = { source: "aeroapi", fetchedAt: "2026-08-17T10:00:00Z", stale: false, flights: [flight({ status: "scheduled" })] };
		const result = await helper.serveFlights();
		eq(result, "error", "network failure -> 'error'");
		helper.scheduleNextRefresh(result);
		let delays = timerCalls.filter((c) => c.kind === "set").map((c) => c.delay);
		eq(delays[delays.length - 1], 5 * MIN, "first failure -> 5 min backoff");
		// Second consecutive failure -> 10 min.
		const result2 = await helper.serveFlights();
		helper.scheduleNextRefresh(result2);
		delays = timerCalls.filter((c) => c.kind === "set").map((c) => c.delay);
		eq(delays[delays.length - 1], 10 * MIN, "second consecutive failure -> 10 min backoff");
		// Success resets the streak.
	});

	console.log("== scheduleNextRefresh: skipped -> lastData cadence ==");
	{
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		helper.lastData = { source: "aeroapi", fetchedAt: "2026-08-17T10:00:00Z", stale: false, flights: [flight({ status: "enroute" })] };
		helper.scheduleNextRefresh("skipped");
		const delays = timerCalls.filter((c) => c.kind === "set").map((c) => c.delay);
		eq(delays[0], 10 * MIN, "skipped -> cadence from lastData (enroute -> 10 min)");
	}

	console.log("== scheduleNextRefresh: no timer in mock mode or with no flights ==");
	{
		resetHelper({ mock: true, flights: [{ id: "AC123" }] });
		helper.scheduleNextRefresh("ok");
		eq(timerCalls.filter((c) => c.kind === "set").length, 0, "mock mode -> no timer");

		resetHelper({ mock: false, flights: [] });
		helper.scheduleNextRefresh("ok");
		eq(timerCalls.filter((c) => c.kind === "set").length, 0, "provider mode with empty flights -> no timer (never poll unnecessarily)");

		resetHelper({ mock: false, flights: undefined });
		helper.scheduleNextRefresh("ok");
		eq(timerCalls.filter((c) => c.kind === "set").length, 0, "provider mode without flights key -> no timer");
	}

	console.log("== stop(): clears the pending timer ==");
	{
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		helper.refreshTimer = { fake: true };
		timerCalls = [];
		helper.stop();
		eq(timerCalls.filter((c) => c.kind === "clear").length, 1, "stop() clears the timer");
		eq(helper.refreshTimer, null, "refreshTimer handle nulled");
	}

	console.log("== INIT: replay stale-marked lastData first, then refetch, then schedule ==");
	await withFetch(async () => ({ ok: true, data: { flights: [{
		fa_flight_id: "f1", ident_iata: "AC123", operator_iata: "AC",
		scheduled_out: new Date(Date.now() + 5 * 60 * MIN).toISOString(),
		status: "Scheduled"
	}], num_pages: 1 } }), async () => {
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		helper.lastData = { source: "aeroapi", fetchedAt: "2026-08-17T09:00:00Z", stale: false, flights: [flight({ status: "scheduled" })] };
		helper.lastFetchSuccessAt = Date.now() - 3 * 60 * MIN; // 3 hours ago -> stale

		helper.socketNotificationReceived("INIT_FLIGHT_STATUS", helper.config);
		await new Promise((resolve) => setImmediate(resolve));

		const names = notifications.map((n) => n.name);
		eq(names[0], "FLIGHT_DATA", "replay goes out first");
		eq(notifications[0].payload.stale, true, "replay carries stale: true (3h old)");
		eq(notifications[0].payload.fetchedAt, "2026-08-17T09:00:00Z", "replay keeps the true fetchedAt");
		eq(helper.lastData.stale, false, "original lastData is never mutated");
		okTrue(names.filter((n) => n === "FLIGHT_DATA").length >= 2, "refetch follows the replay");
		const delays = timerCalls.filter((c) => c.kind === "set").map((c) => c.delay);
		eq(delays.length, 1, "INIT schedules exactly one next refresh");
		eq(delays[0], 120 * MIN, "refetched far-future scheduled flight -> quiescent 120 min");
		eq(helper.errorStreak, 0, "INIT resets the error streak");
	});

	console.log("== INIT: fresh replay (age < staleAfterMinutes) is not stale ==");
	await withFetch(async () => ({ ok: true, data: { flights: [{ fa_flight_id: "f1", ident_iata: "AC123", operator_iata: "AC", status: "Scheduled" }], num_pages: 1 } }), async () => {
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		helper.lastData = { source: "aeroapi", fetchedAt: new Date().toISOString(), stale: false, flights: [flight({ status: "scheduled" })] };
		helper.lastFetchSuccessAt = Date.now() - 2 * MIN; // 2 minutes ago

		helper.socketNotificationReceived("INIT_FLIGHT_STATUS", helper.config);
		await new Promise((resolve) => setImmediate(resolve));

		eq(notifications[0].payload.stale, false, "replay within staleAfterMinutes -> stale: false");
	});

	console.log("== INIT in mock mode: replay + fresh mock, no timer ==");
	{
		resetHelper({ mock: true, flights: [{ id: "AC123" }] });
		helper.lastData = { source: "mock", fetchedAt: "2026-08-17T09:00:00Z", stale: false, flights: [] };
		helper.socketNotificationReceived("INIT_FLIGHT_STATUS", helper.config);
		await new Promise((resolve) => setImmediate(resolve));
		const names = notifications.map((n) => n.name);
		eq(names[0], "FLIGHT_DATA", "mock replay first");
		eq(names.filter((n) => n === "FLIGHT_DATA").length, 2, "mock refetch follows");
		eq(timerCalls.filter((c) => c.kind === "set").length, 0, "mock mode schedules no refresh timer");
		const fresh = notifications[1].payload;
		eq(fresh.source, "mock", "fresh mock source");
		eq(fresh.stale, false, "fresh mock payload stale: false");
		eq(fresh.flights.length, 8, "fresh mock set has 8 flights");
	}

	console.log("== onRefreshTick: tick path refreshes and reschedules ==");
	await withFetch(async () => ({ ok: true, data: { flights: [{
		fa_flight_id: "f1", ident_iata: "AC123", operator_iata: "AC",
		scheduled_out: new Date(Date.now() + 3 * 60 * MIN).toISOString(),
		status: "Scheduled"
	}], num_pages: 1 } }), async () => {
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		await helper.onRefreshTick();
		okTrue(notifications.some((n) => n.name === "FLIGHT_DATA"), "tick sends FLIGHT_DATA");
		const delays = timerCalls.filter((c) => c.kind === "set").map((c) => c.delay);
		eq(delays[0], 120 * MIN, "tick reschedules at the state cadence (quiescent)");
	});

	console.log("== onRefreshTick: failure tick -> FLIGHT_ERROR + backoff schedule ==");
	await withFetch(async () => { throw new TypeError("fetch failed"); }, async () => {
		resetHelper({ mock: false, flights: [{ id: "AC123" }] });
		helper.lastData = { source: "aeroapi", fetchedAt: "2026-08-17T10:00:00Z", stale: false, flights: [flight({ status: "scheduled" })] };
		await helper.onRefreshTick();
		okTrue(notifications.some((n) => n.name === "FLIGHT_ERROR"), "failure tick sends FLIGHT_ERROR");
		const delays = timerCalls.filter((c) => c.kind === "set").map((c) => c.delay);
		eq(delays[0], 5 * MIN, "failure tick reschedules at the 5 min backoff");
	});

	console.log(`\nAll assertions passed (${passed}).`);
}

function deepEq (actual, expected, label) {
	assert.deepStrictEqual(actual, expected, label);
	ok(label);
}

main().catch((error) => {
	console.error("TEST FAILURE:", error);
	process.exit(1);
});
