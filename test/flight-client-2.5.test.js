"use strict";

/*
 * Ad-hoc client-render tests for roadmap 2.5 (basic flight display).
 *
 * Loads modules/MMM-FlightStatus/MMM-FlightStatus.js with stubbed MM
 * globals (Module.register / Log) and a minimal DOM stub, then drives
 * getDom()/identityParts()/stateParts()/formatTime() against the mock set
 * (fixed `now` for determinism) plus hand-built degradation cases.
 *
 * Run: node test/flight-client-2.5.test.js  (from the repo root; or `npm test`)
 */

const assert = require("assert");
const path = require("path");

const REPO = path.join(__dirname, "..");

let captured = null;
global.Log = { info: () => {}, log: () => {}, warn: () => {}, error: () => {} };
global.Module = {
	register (name, definition) {
		assert.strictEqual(name, "MMM-FlightStatus", "module registers under MMM-FlightStatus");
		captured = definition;
	}
};

/* ---- Minimal DOM stub: element = { className, textContent, children } ---- */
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

const { buildMockFlights } = require(path.join(REPO, "modules/MMM-FlightStatus/mock-data.js"));
require(path.join(REPO, "modules/MMM-FlightStatus/MMM-FlightStatus.js"));
assert.ok(captured, "Module.register captured the definition");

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

function makeModule () {
	const m = Object.assign(Object.create(captured), captured);
	m.config = { timezone: "America/Toronto", animationSpeed: 0 };
	m.data = { header: "Flights" };
	m.flightData = null;
	m.error = null;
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

/* Fixed anchor so every expected time string is deterministic.
 * 2026-08-17T12:00:00Z = 08:00 in America/Toronto (EDT, UTC-4). */
const NOW = new Date("2026-08-17T12:00:00Z");
const FLIGHTS = buildMockFlights(NOW);

/* ---- identityParts: airline prefix + identity ---- */
console.log("== identityParts: airline placement ==");
{
	const m = makeModule();
	const ac123 = FLIGHTS.find((f) => f.id === "mock-ac123");
	const parts = m.identityParts(ac123);
	eq(parts.length, 2, "two segments: airline prefix + identity");
	eq(parts[0].text, "Air Canada", "airline display name leads");
	eq(parts[0].cls, "dimmed", "airline prefix is dimmed (supporting context)");
	eq(parts[1].text, "AC123 · YUL → YYZ", "identity: flight number · origin → destination");
	eq(parts[1].cls, "", "identity segment uses the base line color");
}

console.log("== identityParts: missing-field degradation ==");
{
	const m = makeModule();
	const noAirline = m.identityParts({ flightNumber: "AC123", origin: "YUL", destination: "YYZ", status: "scheduled" });
	eq(noAirline.length, 1, "no airline -> single segment (prefix dropped, layout intact)");
	eq(noAirline[0].text, "AC123 · YUL → YYZ", "no airline -> line still reads 'AC123 · YUL → YYZ'");
	eq(noAirline[0].cls, "", "no airline -> no stray dimmed class");

	const emptyAirline = m.identityParts({ airline: "   ", flightNumber: "AC123", origin: "YUL", destination: "YYZ" });
	eq(emptyAirline.length, 1, "whitespace-only airline treated as missing");

	const noNumber = m.identityParts({ airline: "Air Canada", origin: "YUL", destination: "YYZ" });
	eq(noNumber[1] && noNumber[1].text, "Unknown flight · YUL → YYZ", "no flightNumber/id -> 'Unknown flight' fallback");
	const idOnly = m.identityParts({ airline: "Air Canada", id: "ACA123", origin: "YUL", destination: "YYZ" });
	eq(idOnly[1] && idOnly[1].text, "ACA123 · YUL → YYZ", "no flightNumber but id present -> id fallback");

	const noRoute = m.identityParts({ airline: "Air Canada", flightNumber: "AC123" });
	eq(noRoute[1] && noRoute[1].text, "AC123 · ? → ?", "no origin/destination -> '?' placeholders");

	const totallySparse = m.identityParts({ status: "unknown" });
	eq(totallySparse[0].text, "Unknown flight · ? → ?", "fully sparse flight never throws");
}

/* ---- stateParts: every internal status (2.2 lines preserved) ---- */
console.log("== stateParts: per-status lines (2.2 preserved) ==");
{
	const m = makeModule();
	const cases = [
		["mock-ac123", "Departure 11:00 · Gate B12"],
		["mock-ws654", "Boarding · Gate C3"],
		["mock-ac456", "Departed 07:35"],
		["mock-ac118", "In flight · ETA 09:30"],
		["mock-ua712", "Delayed 47 min · New departure 09:47"],
		["mock-lh447", "Landed 07:00"],
		["mock-ac888", "Cancelled"],
		["mock-qf9", "Status unavailable"]
	];
	for (const [id, expected] of cases) {
		const flight = FLIGHTS.find((f) => f.id === id);
		const parts = m.stateParts(flight);
		const text = parts.map((p) => p.text).join(" · ");
		eq(text, expected, `${id} state line`);
	}
}

console.log("== stateParts: emphasis (bright) policy from 2.2 ==");
{
	const m = makeModule();
	// Class-list aware (3.3): cancelled's state word also carries the shared
	// mm-priority-urgent class, so "bright" is no longer the only class.
	const bright = (id) => m.stateParts(FLIGHTS.find((f) => f.id === id)).some((p) => (p.cls || "").split(/\s+/).includes("bright"));
	okTrue(bright("mock-ws654"), "boarding leads bright");
	okTrue(bright("mock-ac118"), "enroute leads bright");
	okTrue(bright("mock-ua712"), "delayed leads bright");
	okTrue(bright("mock-ac888"), "cancelled leads bright");
	okTrue(!bright("mock-ac123"), "scheduled stays dimmed (Tier 3 secondary)");
	okTrue(!bright("mock-qf9"), "unknown stays dimmed");
}

console.log("== stateParts: missing-time degradation ==");
{
	const m = makeModule();
	const scheduledNoTime = m.stateParts({ status: "scheduled" });
	eq(scheduledNoTime.map((p) => p.text).join(" · "), "Scheduled", "scheduled without time -> 'Scheduled'");
	const delayedNoTime = m.stateParts({ status: "delayed", delayMinutes: null });
	eq(delayedNoTime.map((p) => p.text).join(" · "), "Delayed", "delayed without minutes/time -> 'Delayed'");
	const enrouteNoTime = m.stateParts({ status: "enroute" });
	eq(enrouteNoTime.map((p) => p.text).join(" · "), "In flight", "enroute without ETA -> 'In flight'");
	const landedNoTime = m.stateParts({ status: "landed" });
	eq(landedNoTime.map((p) => p.text).join(" · "), "Landed", "landed without time -> 'Landed'");
}

/* ---- formatTime ---- */
console.log("== formatTime ==");
{
	const m = makeModule();
	eq(m.formatTime("2026-08-17T12:00:00.000Z"), "08:00", "UTC -> America/Toronto (EDT, UTC-4) HH:mm 24h");
	eq(m.formatTime(null), null, "null -> null");
	eq(m.formatTime(""), null, "empty -> null");
	eq(m.formatTime("not-a-date"), null, "invalid -> null (no throw)");
	eq(m.formatTime("2026-08-17T12:00:00.000Z"), "08:00", "unchanged when timezone is the default");
}

/* ---- getDom: full mock set renders one card per flight ---- */
console.log("== getDom: full mock set ==");
{
	const m = makeModule();
	m.flightData = FLIGHTS;
	const dom = m.getDom();
	eq(dom.className, "mmm-flightstatus", "wrapper class");
	const cards = findByClass(dom, "mmm-flightstatus-flight");
	eq(cards.length, 8, "one card per mock flight");

	const [ac123Card] = cards.filter((c) => c.className.includes("state-scheduled"));
	okTrue(ac123Card.className.includes("state-scheduled"), "card carries state-<status> class");
	const mainLine = findByClass(ac123Card, "mmm-flightstatus-main")[0];
	eq(textOf(mainLine), "Air Canada · AC123 · YUL → YYZ", "identity line text with airline prefix");
	const airlineSpans = findByClass(mainLine, "dimmed");
	eq(airlineSpans.length, 1, "airline prefix renders as a dimmed span");
	eq(airlineSpans[0].textContent, "Air Canada", "dimmed span is the airline name");
	const stateLine = findByClass(ac123Card, "mmm-flightstatus-state")[0];
	eq(textOf(stateLine), "Departure 11:00 · Gate B12", "state line text");

	const qf9Card = cards.find((c) => c.className.includes("state-unknown"));
	eq(textOf(findByClass(qf9Card, "mmm-flightstatus-main")[0]), "Qantas · QF9 · PER → LHR", "sparse QF9 identity intact");
	eq(textOf(findByClass(qf9Card, "mmm-flightstatus-state")[0]), "Status unavailable", "sparse QF9 state line safe");
}

console.log("== getDom: loading / error / last-good-kept ==");
{
	const m = makeModule();
	const loading = m.getDom();
	eq(textOf(loading), "Loading…", "no data -> Loading…");
	okTrue(loading.className.includes("dimmed"), "loading is dimmed");

	m.error = "boom";
	const errorOnly = m.getDom();
	eq(textOf(errorOnly), "Flight status unavailable", "error + no data -> Flight status unavailable");

	m.flightData = [FLIGHTS[0]];
	const errorWithData = m.getDom();
	const cards = findByClass(errorWithData, "mmm-flightstatus-flight");
	eq(cards.length, 1, "last-good data still renders when error is set (error does not blank the strip)");
	eq(textOf(findByClass(cards[0], "mmm-flightstatus-main")[0]), "Air Canada · AC123 · YUL → YYZ", "last-good card content intact");
}

console.log("== getDom: missing-airline / missing-time never break layout ==");
{
	const m = makeModule();
	m.flightData = [
		{ id: "noair", flightNumber: "AC999", origin: "YUL", destination: "YYZ", status: "scheduled", scheduledDeparture: "2026-08-17T15:00:00.000Z" },
		{ id: "notime", airline: "Air Canada", flightNumber: "AC998", origin: "YUL", destination: "YYZ", status: "scheduled", scheduledDeparture: null },
		{ id: "bare", status: "unknown" }
	];
	const dom = m.getDom();
	const cards = findByClass(dom, "mmm-flightstatus-flight");
	eq(cards.length, 3, "all three degraded flights render");

	const [noair] = cards;
	const noairMain = findByClass(noair, "mmm-flightstatus-main")[0];
	eq(textOf(noairMain), "AC999 · YUL → YYZ", "missing airline -> no prefix, no leading separator");
	eq(findByClass(noairMain, "dimmed").length, 0, "missing airline -> no dimmed span");
	eq(textOf(findByClass(noair, "mmm-flightstatus-state")[0]), "Departure 11:00", "scheduled time still renders (15:00Z -> 11:00 Toronto)");

	const notime = cards[1];
	eq(textOf(findByClass(notime, "mmm-flightstatus-main")[0]), "Air Canada · AC998 · YUL → YYZ", "missing time does not affect identity line");
	eq(textOf(findByClass(notime, "mmm-flightstatus-state")[0]), "Scheduled", "missing time -> 'Scheduled' state line");

	const bare = cards[2];
	eq(textOf(findByClass(bare, "mmm-flightstatus-main")[0]), "bare · ? → ?", "bare flight identity safe (id fallback)");
	eq(textOf(findByClass(bare, "mmm-flightstatus-state")[0]), "Status unavailable", "bare flight state safe");
}

console.log("== socketNotificationReceived ==");
{
	const m = makeModule();
	let updates = 0;
	m.updateDom = () => { updates += 1; };

	m.socketNotificationReceived("FLIGHT_DATA", { flights: FLIGHTS });
	eq(m.flightData.length, 8, "FLIGHT_DATA stores flights");
	eq(m.error, null, "FLIGHT_DATA clears error");
	eq(updates, 1, "FLIGHT_DATA triggers updateDom");

	m.socketNotificationReceived("FLIGHT_ERROR", { error: "AeroAPI HTTP 401" });
	eq(m.error, "AeroAPI HTTP 401", "FLIGHT_ERROR records the message");
	eq(updates, 1, "FLIGHT_ERROR does not updateDom while last-good data is on screen");

	m.flightData = null;
	m.socketNotificationReceived("FLIGHT_ERROR", { error: "down" });
	eq(updates, 2, "FLIGHT_ERROR updatesDom when there is no data to keep");
}

console.log(`\n${passed} assertions passed.`);
