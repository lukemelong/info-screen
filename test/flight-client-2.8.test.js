"use strict";

/*
 * Ad-hoc client-render tests for roadmap 2.8 (flight UX).
 *
 * Extends the 2.6 DOM-stub pattern: loads
 * modules/MMM-FlightStatus/MMM-FlightStatus.js with stubbed MM globals and a
 * minimal DOM stub, then drives getDom()/stateParts()/identityParts()/
 * formatTime() plus the new 2.8 helpers (nowMs/msUntil/formatDuration/
 * flightHasLiveDuration/refreshDynamicSegments) against the deterministic
 * mock set and hand-built cases.
 *
 * 2.8 additions over 2.6:
 *   - travel-imminent prominence: scheduled flights departing within
 *     imminentWindow render a bright countdown lead ("Departs in 45m"),
 *     with the wall-clock time and gate as dimmed detail; far-future
 *     scheduled keeps the calm 2.6 line (boundary +60/+61 min, config
 *     override, past/absent departure);
 *   - enroute remaining time: "1h 30m remaining" dimmed after the bright
 *     ETA (hidden when the ETA is past or unknown);
 *   - landed late/early detail: "26 min late" / "4 min early" when
 *     delayMinutes is non-zero (null/0 = no segment);
 *   - the dimmed "Stale" tag when FLIGHT_DATA carries stale: true;
 *   - the per-minute refreshDynamicSegments tick (re-renders only while a
 *     live duration is visible);
 *   - all 2.6 emphasis/2.5 identity regressions preserved.
 *
 * 3.4 updates (in place): the imminent countdown and the enroute lead + ETA
 * now also carry the shared `mm-priority-important` class (state-driven
 * opt-in to the *important* prominence level — the first real consumer).
 *
 * Run: node test/flight-client-2.8.test.js  (from the repo root; or `npm test`)
 */

const assert = require("assert");
const fs = require("fs");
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

/* Fixed anchor so every expected time string is deterministic.
 * 2026-08-17T12:00:00Z = 08:00 in America/Toronto (EDT, UTC-4).
 * 2.8 duration segments are computed against this.nowMs(); tests pin it via
 * m._now for determinism (production uses Date.now()). */
const NOW = new Date("2026-08-17T12:00:00Z");
const NOW_MS = NOW.getTime();
const FLIGHTS = buildMockFlights(NOW);

const isoFromNow = (offsetMinutes) =>
	new Date(NOW_MS + offsetMinutes * 60 * 1000).toISOString();

/* ---- 2.8: scheduled — travel-imminent countdown (bright) vs calm ---- */
console.log("== stateParts: scheduled (2.8 travel-imminent prominence) ==");
{
	const m = makeModule();
	m._now = NOW_MS;

	// Far-future scheduled: calm 2.6 line unchanged (mock AC123 is +180 min).
	const ac123 = m.stateParts(FLIGHTS.find((f) => f.id === "mock-ac123"));
	eq(ac123.map((p) => p.text).join(" · "), "Departure 11:00 · Gate B12", "far scheduled keeps the calm 2.6 line");
	eq(JSON.stringify(ac123.map((p) => p.cls)), '["",""]', "far scheduled stays dimmed (no bright)");

	// Imminent (within 60 min): bright countdown lead, time + gate dimmed.
	const imminent = m.stateParts({ status: "scheduled", scheduledDeparture: isoFromNow(45), gate: "A27" });
	eq(imminent.map((p) => p.text).join(" · "), "Departs in 45m · 08:45 · Gate A27", "imminent scheduled: countdown lead + time + gate");
	eq(JSON.stringify(imminent.map((p) => p.cls)), '["bright mm-priority-important","",""]', "imminent scheduled: countdown bright + important (3.4), time/gate dimmed");

	// No gate: countdown + time only.
	const imminentNoGate = m.stateParts({ status: "scheduled", scheduledDeparture: isoFromNow(45) });
	eq(imminentNoGate.map((p) => p.text).join(" · "), "Departs in 45m · 08:45", "imminent scheduled without gate");

	// Boundary: exactly 60 min is imminent; 61 min is calm.
	const atWindow = m.stateParts({ status: "scheduled", scheduledDeparture: isoFromNow(60) });
	eq(atWindow.map((p) => p.text).join(" · "), "Departs in 1h 00m · 09:00", "departure exactly at imminentWindow -> countdown (1h 00m style)");
	const pastWindow = m.stateParts({ status: "scheduled", scheduledDeparture: isoFromNow(61) });
	eq(pastWindow.map((p) => p.text).join(" · "), "Departure 09:01", "departure just past imminentWindow -> calm line");

	// Past departure (still labelled scheduled): calm line, never countdown.
	const past = m.stateParts({ status: "scheduled", scheduledDeparture: isoFromNow(-5) });
	eq(past.map((p) => p.text).join(" · "), "Departure 07:55", "past departure -> calm line (no countdown)");

	// No departure at all: degrades to "Scheduled".
	const noTime = m.stateParts({ status: "scheduled" });
	eq(noTime.map((p) => p.text).join(" · "), "Scheduled", "scheduled without time -> 'Scheduled'");

	// Config override: imminentWindow drives the display threshold.
	const narrow = makeModule();
	narrow._now = NOW_MS;
	narrow.config = { timezone: "America/Toronto", animationSpeed: 0, imminentWindow: 30 };
	const narrowImminent = narrow.stateParts({ status: "scheduled", scheduledDeparture: isoFromNow(45) });
	eq(narrowImminent.map((p) => p.text).join(" · "), "Departure 08:45", "imminentWindow: 30 -> 45-min departure stays calm");
	narrow.config.imminentWindow = 90;
	const wideImminent = narrow.stateParts({ status: "scheduled", scheduledDeparture: isoFromNow(45) });
	eq(wideImminent.map((p) => p.text).join(" · "), "Departs in 45m · 08:45", "imminentWindow: 90 -> 45-min departure is imminent");
}

/* ---- 2.8: enroute — remaining time (dimmed) after the bright ETA ---- */
console.log("== stateParts: enroute (2.8 remaining time) ==");
{
	const m = makeModule();
	m._now = NOW_MS;

	// Mock AC118: ETA +90 min -> "1h 30m remaining" (feature-doc style).
	const ac118 = m.stateParts(FLIGHTS.find((f) => f.id === "mock-ac118"));
	eq(ac118.map((p) => p.text).join(" · "), "In flight · ETA 09:30 · 1h 30m remaining", "enroute: lead + ETA + remaining duration");
	eq(JSON.stringify(ac118.map((p) => p.cls)), '["bright mm-priority-important","bright mm-priority-important",""]', "enroute: lead + ETA bright + important (3.4), remaining dimmed");

	// Under an hour: minutes-only duration.
	const short = m.stateParts({ status: "enroute", estimatedArrival: isoFromNow(45) });
	eq(short.map((p) => p.text).join(" · "), "In flight · ETA 08:45 · 45m remaining", "enroute under an hour -> '45m remaining'");

	// ETA in the past: remaining hidden (2.6 line preserved).
	const pastEta = m.stateParts({ status: "enroute", estimatedArrival: isoFromNow(-10) });
	eq(pastEta.map((p) => p.text).join(" · "), "In flight · ETA 07:50", "past ETA -> no remaining segment");
	eq(JSON.stringify(pastEta.map((p) => p.cls)), '["bright mm-priority-important","bright mm-priority-important"]', "past ETA keeps bright + important lead + ETA");

	// No ETA at all: degrades to "In flight".
	const noEta = m.stateParts({ status: "enroute" });
	eq(noEta.map((p) => p.text).join(" · "), "In flight", "enroute without ETA -> 'In flight'");

	// scheduledArrival fallback feeds both ETA and remaining (2.6 rule).
	const fallback = m.stateParts({ status: "enroute", scheduledArrival: isoFromNow(90) });
	eq(fallback.map((p) => p.text).join(" · "), "In flight · ETA 09:30 · 1h 30m remaining", "scheduledArrival fallback for ETA + remaining");
}

/* ---- 2.8: landed — late/early completion detail (dimmed) ---- */
console.log("== stateParts: landed (2.8 late/early detail) ==");
{
	const m = makeModule();
	m._now = NOW_MS;

	// Mock LH447 has delayMinutes null -> unchanged 2.6 line.
	const lh447 = m.stateParts(FLIGHTS.find((f) => f.id === "mock-lh447"));
	eq(lh447.map((p) => p.text).join(" · "), "Landed 07:00", "landed without delay info unchanged");

	// Late: positive delayMinutes.
	const late = m.stateParts({ status: "landed", actualArrival: isoFromNow(-60), delayMinutes: 26 });
	eq(late.map((p) => p.text).join(" · "), "Landed 07:00 · 26 min late", "landed late -> '26 min late'");
	eq(JSON.stringify(late.map((p) => p.cls)), '["",""]', "late detail is dimmed (completion, not attention)");

	// Early: negative delayMinutes (signed, per the 2.4 rule).
	const early = m.stateParts({ status: "landed", actualArrival: isoFromNow(-60), delayMinutes: -4 });
	eq(early.map((p) => p.text).join(" · "), "Landed 07:00 · 4 min early", "landed early -> '4 min early'");

	// Zero delay: on time is the default — no segment.
	const onTime = m.stateParts({ status: "landed", actualArrival: isoFromNow(-60), delayMinutes: 0 });
	eq(onTime.map((p) => p.text).join(" · "), "Landed 07:00", "zero delay -> no late/early segment");

	// No arrival time but delay known: still shows the detail safely.
	const lateNoTime = m.stateParts({ status: "landed", delayMinutes: 26 });
	eq(lateNoTime.map((p) => p.text).join(" · "), "Landed · 26 min late", "landed without time + late detail safe");
}

/* ---- 2.8: helpers ---- */
console.log("== helpers: formatDuration / msUntil / nowMs ==");
{
	const m = makeModule();
	eq(m.formatDuration(90 * 60 * 1000), "1h 30m", "90 min -> '1h 30m'");
	eq(m.formatDuration(45 * 60 * 1000), "45m", "45 min -> '45m'");
	eq(m.formatDuration(125 * 60 * 1000), "2h 05m", "125 min -> '2h 05m' (zero-padded minutes)");
	eq(m.formatDuration(30 * 1000), "1m", "30 s clamps to '1m' (never 0m)");
	eq(m.formatDuration(0), null, "0 -> null");
	eq(m.formatDuration(-1000), null, "negative -> null");
	eq(m.formatDuration(null), null, "null -> null");
	eq(m.formatDuration(Number.NaN), null, "NaN -> null");
	eq(m.formatDuration(Number.POSITIVE_INFINITY), null, "Infinity -> null");

	eq(m.msUntil(isoFromNow(30), NOW_MS), 30 * 60 * 1000, "msUntil positive");
	eq(m.msUntil(isoFromNow(-30), NOW_MS), -30 * 60 * 1000, "msUntil negative (past)");
	eq(m.msUntil(null, NOW_MS), null, "msUntil null -> null");
	eq(m.msUntil("not-a-date", NOW_MS), null, "msUntil invalid -> null");

	// nowMs: production default is wall-clock; _now pins it for tests.
	const real = makeModule();
	const realNow = real.nowMs();
	okTrue(typeof realNow === "number" && Number.isFinite(realNow) && realNow > 0, "nowMs defaults to wall-clock (Date.now)");
	const pinned = makeModule();
	pinned._now = NOW_MS;
	eq(pinned.nowMs(), NOW_MS, "nowMs honors the _now pin");
}

/* ---- 2.8: flightHasLiveDuration (drives the minute tick) ---- */
console.log("== flightHasLiveDuration ==");
{
	const m = makeModule();
	m._now = NOW_MS;

	okTrue(m.flightHasLiveDuration({ status: "scheduled", scheduledDeparture: isoFromNow(45) }), "imminent scheduled -> live duration");
	okTrue(!m.flightHasLiveDuration({ status: "scheduled", scheduledDeparture: isoFromNow(61) }), "far scheduled -> no live duration");
	okTrue(!m.flightHasLiveDuration({ status: "scheduled", scheduledDeparture: isoFromNow(-5) }), "past scheduled -> no live duration");
	okTrue(!m.flightHasLiveDuration({ status: "scheduled", scheduledDeparture: null }), "scheduled without departure -> no live duration");
	okTrue(m.flightHasLiveDuration({ status: "enroute", estimatedArrival: isoFromNow(90) }), "enroute with future ETA -> live duration");
	okTrue(!m.flightHasLiveDuration({ status: "enroute", estimatedArrival: isoFromNow(-10) }), "enroute with past ETA -> no live duration");
	okTrue(!m.flightHasLiveDuration({ status: "enroute" }), "enroute without ETA -> no live duration");
	okTrue(!m.flightHasLiveDuration({ status: "boarding", scheduledDeparture: isoFromNow(40) }), "boarding is not duration-driven (2.8 keeps 2.6 line)");
	okTrue(!m.flightHasLiveDuration({ status: "landed", delayMinutes: 26 }), "landed late/early is static data, not a live duration");
	okTrue(!m.flightHasLiveDuration(null), "null flight -> false");
	okTrue(!m.flightHasLiveDuration({ status: "unknown" }), "unknown -> false");

	// Config override respected.
	m.config.imminentWindow = 30;
	okTrue(!m.flightHasLiveDuration({ status: "scheduled", scheduledDeparture: isoFromNow(45) }), "imminentWindow 30 -> 45-min departure not live");
	m.config.imminentWindow = 90;
	okTrue(m.flightHasLiveDuration({ status: "scheduled", scheduledDeparture: isoFromNow(45) }), "imminentWindow 90 -> 45-min departure live");
}

/* ---- 2.8: refreshDynamicSegments tick ---- */
console.log("== refreshDynamicSegments ==");
{
	const m = makeModule();
	let calls = 0;
	m.updateDom = () => { calls += 1; };

	m._dynamic = true;
	m.refreshDynamicSegments();
	eq(calls, 1, "tick re-renders while a live duration is visible");

	m._dynamic = false;
	m.refreshDynamicSegments();
	eq(calls, 1, "tick does nothing without a live duration (no wasted re-render)");
}

/* ---- 2.6 regression: per-state emphasis policy (with pinned now) ---- */
console.log("== stateParts: emphasis policy (2.6 regression) ==");
{
	const m = makeModule();
	m._now = NOW_MS;
	// Class-list aware (3.3): cancelled's state word also carries the shared
	// mm-priority-urgent class, so "bright" is no longer its only class.
	const hasBright = (flight) => m.stateParts(flight).some((p) => (p.cls || "").split(/\s+/).includes("bright"));
	okTrue(hasBright(FLIGHTS.find((f) => f.id === "mock-ws654")), "boarding is an attention state");
	okTrue(hasBright(FLIGHTS.find((f) => f.id === "mock-ac118")), "enroute is an attention state (lead + ETA)");
	okTrue(hasBright(FLIGHTS.find((f) => f.id === "mock-ua712")), "delayed is an attention state");
	okTrue(hasBright(FLIGHTS.find((f) => f.id === "mock-ac888")), "cancelled is the urgent state (3.3; still carries the bright state word)");
	okTrue(!hasBright(FLIGHTS.find((f) => f.id === "mock-ac123")), "far scheduled stays calm");
	okTrue(!hasBright(FLIGHTS.find((f) => f.id === "mock-ac456")), "departed stays calm (transitional)");
	okTrue(!hasBright(FLIGHTS.find((f) => f.id === "mock-lh447")), "landed stays calm (completed)");
	okTrue(!hasBright(FLIGHTS.find((f) => f.id === "mock-qf9")), "unknown stays calm");
	okTrue(hasBright({ status: "scheduled", scheduledDeparture: isoFromNow(45) }), "imminent scheduled JOINS the attention states (2.8)");
}

/* ---- 2.6/2.5 regression: remaining state lines with pinned now ---- */
console.log("== stateParts: unchanged lines (2.5/2.6 regression) ==");
{
	const m = makeModule();
	m._now = NOW_MS;
	const cases = [
		["mock-ws654", "Boarding · Gate C3"],
		["mock-ac456", "Departed 07:35"],
		["mock-ua712", "Delayed 47 min · New departure 09:47"],
		["mock-lh447", "Landed 07:00"],
		["mock-ac888", "Cancelled"],
		["mock-qf9", "Status unavailable"]
	];
	for (const [id, expected] of cases) {
		const flight = FLIGHTS.find((f) => f.id === id);
		const text = m.stateParts(flight).map((p) => p.text).join(" · ");
		eq(text, expected, `${id} state line unchanged`);
	}
}

/* ---- 2.5 regression: identityParts ---- */
console.log("== identityParts (2.5 regression) ==");
{
	const m = makeModule();
	const ac123 = FLIGHTS.find((f) => f.id === "mock-ac123");
	const parts = m.identityParts(ac123);
	eq(parts.length, 2, "two segments: airline prefix + identity");
	eq(parts[0].text, "Air Canada", "airline display name leads");
	eq(parts[0].cls, "dimmed", "airline prefix is dimmed");
	eq(parts[1].text, "AC123 · YUL → YYZ", "identity: flight number · origin → destination (IATA codes — 2.8 reaffirms the route summary)");

	const noAirline = m.identityParts({ flightNumber: "AC123", origin: "YUL", destination: "YYZ", status: "scheduled" });
	eq(noAirline[0].text, "AC123 · YUL → YYZ", "no airline -> line still reads 'AC123 · YUL → YYZ'");

	const totallySparse = m.identityParts({ status: "unknown" });
	eq(totallySparse[0].text, "Unknown flight · ? → ?", "fully sparse flight never throws");
}

/* ---- getDom: full mock set with pinned now (2.8 content rendered) ---- */
console.log("== getDom: full mock set (pinned now) ==");
{
	const m = makeModule();
	m._now = NOW_MS;
	m.flightData = FLIGHTS;
	const dom = m.getDom();
	eq(dom.className, "mmm-flightstatus", "wrapper class");
	const cards = findByClass(dom, "mmm-flightstatus-flight");
	eq(cards.length, 8, "one card per mock flight");

	const stateText = (card) => textOf(findByClass(card, "mmm-flightstatus-state")[0]);
	const stateSpans = (card) => {
		const line = findByClass(card, "mmm-flightstatus-state")[0];
		return line.children
			.filter((s) => !s.className.includes("mmm-flightstatus-sep"))
			.map((s) => ({ text: s.textContent, cls: s.className }));
	};

	const ac118Card = cards.find((c) => c.className.includes("state-enroute"));
	eq(stateText(ac118Card), "In flight · ETA 09:30 · 1h 30m remaining", "enroute: lead + ETA + remaining");
	eq(JSON.stringify(stateSpans(ac118Card)), JSON.stringify([
		{ text: "In flight", cls: "bright mm-priority-important" },
		{ text: "ETA 09:30", cls: "bright mm-priority-important" },
		{ text: "1h 30m remaining", cls: "" }
	]), "enroute: lead + ETA bright + important, remaining dimmed");

	const ac123Card = cards.find((c) => c.className.includes("state-scheduled"));
	eq(stateText(ac123Card), "Departure 11:00 · Gate B12", "far scheduled unchanged (mock is +180 min)");

	const ua712Card = cards.find((c) => c.className.includes("state-delayed"));
	eq(stateText(ua712Card), "Delayed 47 min · New departure 09:47", "delayed unchanged");

	const lh447Card = cards.find((c) => c.className.includes("state-landed"));
	eq(stateText(lh447Card), "Landed 07:00", "landed unchanged (mock delayMinutes null)");

	const qf9Card = cards.find((c) => c.className.includes("state-unknown"));
	eq(textOf(findByClass(qf9Card, "mmm-flightstatus-main")[0]), "Qantas · QF9 · PER → LHR", "sparse QF9 identity intact");
	eq(stateText(qf9Card), "Status unavailable", "sparse QF9 state line safe");

	// The enroute card keeps the minute tick alive.
	eq(m._dynamic, true, "getDom marks the module dynamic (enroute remaining time)");
}

/* ---- getDom: real-now behavior (2.6 line preservation when durations hidden) ---- */
console.log("== getDom: real now (mock ETA/departures in the past) ==");
{
	const m = makeModule(); // no _now pin -> Date.now()
	m.flightData = FLIGHTS;
	const dom = m.getDom();
	const cards = findByClass(dom, "mmm-flightstatus-flight");
	eq(cards.length, 8, "one card per mock flight");
	const ac118Card = cards.find((c) => c.className.includes("state-enroute"));
	// Mock times are fixed at 2026-08-17T12:00Z; real now is later, so the
	// ETA is in the past and the remaining segment is hidden -> the 2.6
	// line renders (this is what the 2.5/2.6 regression tests observe).
	eq(textOf(findByClass(ac118Card, "mmm-flightstatus-state")[0]), "In flight · ETA 09:30", "past-ETA enroute renders the 2.6 line");
	eq(m._dynamic, false, "no live duration against real now -> tick stays off");
}

/* ---- 2.8: stale indicator ---- */
console.log("== stale indicator (2.8) ==");
{
	const m = makeModule();
	m.flightData = FLIGHTS;
	m.stale = true;
	const dom = m.getDom();
	const tags = findByClass(dom, "mmm-flightstatus-stale");
	eq(tags.length, 1, "stale payload renders exactly one Stale tag");
	const tag = tags[0];
	eq(tag.textContent, "Stale", "tag text is 'Stale'");
	okTrue(tag.className.split(/\s+/).includes("dimmed"), "tag is dimmed");
	okTrue(tag.className.split(/\s+/).includes("mmm-flightstatus-state"), "tag reuses the state-line token for sizing (xsmall)");

	// No cards removed by the tag; it sits after them in the strip.
	const cards = findByClass(dom, "mmm-flightstatus-flight");
	eq(cards.length, 8, "cards unaffected by the tag");

	const fresh = makeModule();
	fresh.flightData = FLIGHTS;
	fresh.stale = false;
	eq(findByClass(fresh.getDom(), "mmm-flightstatus-stale").length, 0, "fresh payload -> no Stale tag");
}

/* ---- socketNotificationReceived: stale flag + regressions ---- */
console.log("== socketNotificationReceived ==");
{
	const m = makeModule();
	let updates = 0;
	m.updateDom = () => { updates += 1; };

	m.socketNotificationReceived("FLIGHT_DATA", { flights: FLIGHTS, stale: true });
	eq(m.flightData.length, 8, "FLIGHT_DATA stores flights");
	eq(m.stale, true, "FLIGHT_DATA captures stale: true");
	eq(m.error, null, "FLIGHT_DATA clears error");
	eq(updates, 1, "FLIGHT_DATA triggers updateDom");

	m.socketNotificationReceived("FLIGHT_DATA", { flights: FLIGHTS, stale: false });
	eq(m.stale, false, "fresh fetch clears the stale flag");
	eq(updates, 2, "second FLIGHT_DATA triggers updateDom");

	m.socketNotificationReceived("FLIGHT_ERROR", { error: "AeroAPI HTTP 401" });
	eq(m.error, "AeroAPI HTTP 401", "FLIGHT_ERROR records the message");
	eq(m.stale, false, "FLIGHT_ERROR does not touch the stale flag (last-good data stays)");
	eq(updates, 2, "FLIGHT_ERROR does not updateDom while last-good data is on screen");

	m.flightData = null;
	m.socketNotificationReceived("FLIGHT_ERROR", { error: "down" });
	eq(updates, 3, "FLIGHT_ERROR updatesDom when there is no data to keep");
}

/* ---- getDom: degraded strip (2.5/2.6 regression) ---- */
console.log("== getDom: degraded flights render ==");
{
	const m = makeModule();
	m._now = NOW_MS;
	m.flightData = [
		{ id: "noair", flightNumber: "AC999", origin: "YUL", destination: "YYZ", status: "scheduled", scheduledDeparture: "2026-08-17T15:00:00.000Z" },
		{ id: "notime", airline: "Air Canada", flightNumber: "AC998", origin: "YUL", destination: "YYZ", status: "scheduled", scheduledDeparture: null },
		{ id: "bare", status: "unknown" }
	];
	const dom = m.getDom();
	const cards = findByClass(dom, "mmm-flightstatus-flight");
	eq(cards.length, 3, "all three degraded flights render");

	const [noair] = cards;
	eq(textOf(findByClass(noair, "mmm-flightstatus-main")[0]), "AC999 · YUL → YYZ", "missing airline -> no prefix");
	eq(findByClass(noair, "mmm-flightstatus-main")[0].children.filter((s) => s.className === "dimmed").length, 0, "missing airline -> no dimmed span");
	eq(textOf(findByClass(noair, "mmm-flightstatus-state")[0]), "Departure 11:00", "far scheduled time still renders (15:00Z -> 11:00 Toronto)");

	const notime = cards[1];
	eq(textOf(findByClass(notime, "mmm-flightstatus-state")[0]), "Scheduled", "missing time -> 'Scheduled' state line");

	const bare = cards[2];
	eq(textOf(findByClass(bare, "mmm-flightstatus-main")[0]), "bare · ? → ?", "bare flight identity safe (id fallback)");
	eq(textOf(findByClass(bare, "mmm-flightstatus-state")[0]), "Status unavailable", "bare flight state safe");
}

/* ---- CSS: 2.8 stale rule within design-rules conventions ---- */
console.log("== CSS ==");
{
	const css = fs.readFileSync(path.join(REPO, "modules/MMM-FlightStatus/MMM-FlightStatus.css"), "utf8");
	okTrue(css.includes(".MMM-FlightStatus .mmm-flightstatus-stale"), "stale tag selector present");
	okTrue(css.includes("align-self: center"), "stale tag vertical alignment rule present");
	okTrue(css.includes(".MMM-FlightStatus .mmm-flightstatus-state .bright"), "2.6 .bright state-word selector still present");
	okTrue(css.includes("font-weight: var(--font-weight-semibold)"), "weight signal references the shared semibold token (3.1 token layer; value 600 per config/custom.css)");
	okTrue(css.includes("text-transform: uppercase"), "uppercase signal present");
	okTrue(!/\#[0-9a-fA-F]{3,6}/.test(css), "no new hex colors introduced");
	eq((css.match(/font-size\s*:/g) || []).length, 2, "font-size declarations unchanged (state xsmall + main small) — the tag reuses the state-line token");
}

/* ---- lifecycle wiring: start/suspend/resume exist and reference the tick ---- */
console.log("== lifecycle wiring ==");
{
	okTrue(typeof captured.start === "function", "start() present");
	okTrue(typeof captured.suspend === "function", "suspend() present");
	okTrue(typeof captured.resume === "function", "resume() present");
	okTrue(captured.start.toString().includes("refreshDynamicSegments"), "start() wires the minute tick");
	okTrue(captured.suspend.toString().includes("clearInterval"), "suspend() clears the tick");
	okTrue(captured.resume.toString().includes("setInterval"), "resume() restarts the tick");
}

console.log(`\n${passed} assertions passed.`);
