"use strict";

/*
 * Ad-hoc client-render tests for roadmap 2.6 (intentional per-state
 * presentation).
 *
 * Extends the 2.5 DOM-stub pattern: loads
 * modules/MMM-FlightStatus/MMM-FlightStatus.js with stubbed MM globals and a
 * minimal DOM stub, then drives getDom()/stateParts()/identityParts()/
 * formatTime() against the deterministic mock set (fixed `now`) plus
 * hand-built degradation cases.
 *
 * 2.6 additions over 2.5:
 *   - segment-level emphasis assertions (which segments are .bright /
 *     .dimmed / plain) for every internal status;
 *   - the enroute ETA renders bright (feature-doc ETA prominence);
 *   - the delayed magnitude stays in the bright lead with "New departure"
 *     as dimmed detail;
 *   - the CSS carries the 2.6 .bright weight/caps rule (bold + uppercase
 *     state words — a text signal, not a new color/size);
 *   - per-state missing-field degradation still never breaks layout.
 *
 * 3.4 updates (in place): the attention state words (boarding / enroute /
 * delayed) now also carry the shared `mm-priority-important` class — the
 * first real consumer of the *important* prominence level, state-driven.
 *
 * Run: node test/flight-client-2.6.test.js  (from the repo root; or `npm test`)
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

/* ---- 2.6: per-state segment emphasis (stateParts) ---- */
console.log("== stateParts: per-state presentation (2.6) ==");
{
	const m = makeModule();
	const parts = (id) => m.stateParts(FLIGHTS.find((f) => f.id === id));
	const cls = (id) => parts(id).map((p) => p.cls);
	const text = (id) => parts(id).map((p) => p.text).join(" · ");

	// scheduled (upcoming): calm, dimmed, scheduled time + gate detail
	eq(text("mock-ac123"), "Departure 11:00 · Gate B12", "scheduled line");
	eq(JSON.stringify(cls("mock-ac123")), '["",""]', "scheduled segments inherit the dimmed line (no bright)");

	// boarding: attention lead bright + important (3.4), gate dimmed
	eq(text("mock-ws654"), "Boarding · Gate C3", "boarding line");
	eq(JSON.stringify(cls("mock-ws654")), '["bright mm-priority-important",""]', "boarding: lead bright + important (3.4), gate dimmed");

	// departed: transitional, calm, dimmed
	eq(text("mock-ac456"), "Departed 07:35", "departed line");
	eq(JSON.stringify(cls("mock-ac456")), '[""]', "departed stays dimmed (transitional, not attention)");

	// enroute: attention lead bright AND the ETA bright (feature-doc prominence) — both carry the shared important class (3.4)
	eq(text("mock-ac118"), "In flight · ETA 09:30", "enroute line");
	eq(JSON.stringify(cls("mock-ac118")), '["bright mm-priority-important","bright mm-priority-important"]', "enroute: lead + ETA both bright + important (3.4)");

	// delayed: magnitude in the bright lead, new departure as dimmed detail
	eq(text("mock-ua712"), "Delayed 47 min · New departure 09:47", "delayed line");
	eq(JSON.stringify(cls("mock-ua712")), '["bright mm-priority-important",""]', "delayed: magnitude bright + important (3.4), new departure dimmed");

	// landed: calm completion, dimmed
	eq(text("mock-lh447"), "Landed 07:00", "landed line");
	eq(JSON.stringify(cls("mock-lh447")), '[""]', "landed stays dimmed");

	// cancelled: terminal state — bright + the shared urgent class (3.3)
	eq(text("mock-ac888"), "Cancelled", "cancelled line");
	eq(JSON.stringify(cls("mock-ac888")), '["bright mm-priority-urgent"]', "cancelled leads bright + urgent (3.3 shared prominence class)");

	// unknown/unavailable: calm fallback, dimmed, understandable
	eq(text("mock-qf9"), "Status unavailable", "unknown line");
	eq(JSON.stringify(cls("mock-qf9")), '[""]', "unknown stays dimmed");
}

/* ---- 2.6: emphasis policy summary (which states ever go bright) ---- */
console.log("== stateParts: emphasis policy (2.2 refined by 2.6, 3.3, 3.4) ==");
{
	const m = makeModule();
	// Class-list aware (3.3/3.4): attention state words also carry the
	// shared mm-priority-* class, so "bright" is no longer their only class.
	const hasBright = (id) => m.stateParts(FLIGHTS.find((f) => f.id === id)).some((p) => (p.cls || "").split(/\s+/).includes("bright"));
	okTrue(hasBright("mock-ws654"), "boarding is an attention state");
	okTrue(hasBright("mock-ac118"), "enroute is an attention state (lead + ETA)");
	okTrue(hasBright("mock-ua712"), "delayed is an attention state");
	okTrue(hasBright("mock-ac888"), "cancelled is the urgent state (3.3; still carries the bright state word)");
	okTrue(!hasBright("mock-ac123"), "scheduled stays calm (Tier 3 secondary)");
	okTrue(!hasBright("mock-ac456"), "departed stays calm (transitional)");
	okTrue(!hasBright("mock-lh447"), "landed stays calm (completed)");
	okTrue(!hasBright("mock-qf9"), "unknown stays calm");
}

/* ---- 2.6: CSS carries the weight/caps rule for bright state segments ---- */
console.log("== CSS: .bright state-word rule ==");
{
	const css = fs.readFileSync(path.join(REPO, "modules/MMM-FlightStatus/MMM-FlightStatus.css"), "utf8");
	okTrue(css.includes(".MMM-FlightStatus .mmm-flightstatus-state .bright"), "state-line .bright selector present");
	okTrue(css.includes("font-weight: var(--font-weight-semibold)"), "weight signal references the shared semibold token (3.1 token layer; value 600 per config/custom.css)");
	okTrue(css.includes("text-transform: uppercase"), "uppercase signal present (feature-doc caps state words)");
	okTrue(!/\#[0-9a-fA-F]{3,6}/.test(css), "no new hex colors introduced");
	// 2.6 adds no font-size declarations at all (the two existing ones —
	// state xsmall + main small — reference the shared type-scale tokens
	// since 3.1); the weight/caps rule is a text signal, not a new size.
	eq((css.match(/font-size\s*:/g) || []).length, 2, "font-size declarations unchanged (state xsmall + main small)");
}

/* ---- 2.5 regression: identityParts unchanged ---- */
console.log("== identityParts: airline placement (2.5 regression) ==");
{
	const m = makeModule();
	const ac123 = FLIGHTS.find((f) => f.id === "mock-ac123");
	const parts = m.identityParts(ac123);
	eq(parts.length, 2, "two segments: airline prefix + identity");
	eq(parts[0].text, "Air Canada", "airline display name leads");
	eq(parts[0].cls, "dimmed", "airline prefix is dimmed");
	eq(parts[1].text, "AC123 · YUL → YYZ", "identity: flight number · origin → destination");
	eq(parts[1].cls, "", "identity segment uses the base line color");

	const noAirline = m.identityParts({ flightNumber: "AC123", origin: "YUL", destination: "YYZ", status: "scheduled" });
	eq(noAirline.length, 1, "no airline -> single segment");
	eq(noAirline[0].text, "AC123 · YUL → YYZ", "no airline -> line still reads 'AC123 · YUL → YYZ'");
	eq(noAirline[0].cls, "", "no airline -> no stray dimmed class");

	const totallySparse = m.identityParts({ status: "unknown" });
	eq(totallySparse[0].text, "Unknown flight · ? → ?", "fully sparse flight never throws");
}

/* ---- 2.6: per-state missing-field degradation ---- */
console.log("== stateParts: per-state degradation (missing fields never break layout) ==");
{
	const m = makeModule();

	const scheduledNoTime = m.stateParts({ status: "scheduled" });
	eq(scheduledNoTime.map((p) => p.text).join(" · "), "Scheduled", "scheduled without time -> 'Scheduled'");

	const boardingNoGate = m.stateParts({ status: "boarding" });
	eq(boardingNoGate.map((p) => p.text).join(" · "), "Boarding", "boarding without gate -> 'Boarding' only");
	eq(boardingNoGate[0].cls, "bright mm-priority-important", "boarding lead stays bright + important (3.4) without gate");

	const departedNoTime = m.stateParts({ status: "departed" });
	eq(departedNoTime.map((p) => p.text).join(" · "), "Departed", "departed without time -> 'Departed'");

	const enrouteNoEta = m.stateParts({ status: "enroute" });
	eq(enrouteNoEta.map((p) => p.text).join(" · "), "In flight", "enroute without ETA -> 'In flight' only");
	eq(enrouteNoEta[0].cls, "bright mm-priority-important", "enroute lead stays bright + important (3.4) without ETA");

	const delayedNoInfo = m.stateParts({ status: "delayed", delayMinutes: null });
	eq(delayedNoInfo.map((p) => p.text).join(" · "), "Delayed", "delayed without minutes/new departure -> 'Delayed'");
	eq(delayedNoInfo[0].cls, "bright mm-priority-important", "delayed lead stays bright + important (3.4) without magnitude");

	const delayedEarly = m.stateParts({ status: "delayed", delayMinutes: -4, estimatedDeparture: "2026-08-17T11:40:00.000Z" });
	eq(delayedEarly.map((p) => p.text).join(" · "), "Delayed · New departure 07:40", "negative delayMinutes treated as no magnitude (early), new departure still shown");

	const landedNoTime = m.stateParts({ status: "landed" });
	eq(landedNoTime.map((p) => p.text).join(" · "), "Landed", "landed without time -> 'Landed'");

	const cancelledBare = m.stateParts({ status: "cancelled" });
	eq(cancelledBare.map((p) => p.text).join(" · "), "Cancelled", "bare cancelled -> 'Cancelled'");
	eq(cancelledBare[0].cls, "bright mm-priority-urgent", "cancelled stays bright + urgent (3.3 shared class)");

	const unknownBare = m.stateParts({ status: "unknown" });
	eq(unknownBare.map((p) => p.text).join(" · "), "Status unavailable", "bare unknown -> 'Status unavailable'");
	const unknownNull = m.stateParts({});
	eq(unknownNull.map((p) => p.text).join(" · "), "Status unavailable", "no status field at all -> unavailable fallback");
}

/* ---- formatTime (regression) ---- */
console.log("== formatTime ==");
{
	const m = makeModule();
	eq(m.formatTime("2026-08-17T12:00:00.000Z"), "08:00", "UTC -> America/Toronto (EDT, UTC-4) HH:mm 24h");
	eq(m.formatTime(null), null, "null -> null");
	eq(m.formatTime(""), null, "empty -> null");
	eq(m.formatTime("not-a-date"), null, "invalid -> null (no throw)");
}

/* ---- getDom: full mock set renders with per-segment classes ---- */
console.log("== getDom: full mock set ==");
{
	const m = makeModule();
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
	eq(stateText(ac118Card), "In flight · ETA 09:30", "enroute state line text");
	eq(JSON.stringify(stateSpans(ac118Card)), JSON.stringify([
		{ text: "In flight", cls: "bright mm-priority-important" },
		{ text: "ETA 09:30", cls: "bright mm-priority-important" }
	]), "enroute: both segments render bright + important (3.4 shared class; ETA prominence)");

	const ua712Card = cards.find((c) => c.className.includes("state-delayed"));
	eq(stateText(ua712Card), "Delayed 47 min · New departure 09:47", "delayed state line text");
	eq(JSON.stringify(stateSpans(ua712Card)), JSON.stringify([
		{ text: "Delayed 47 min", cls: "bright mm-priority-important" },
		{ text: "New departure 09:47", cls: "" }
	]), "delayed: magnitude bright + important, new departure dimmed");

	const ws654Card = cards.find((c) => c.className.includes("state-boarding"));
	eq(JSON.stringify(stateSpans(ws654Card)), JSON.stringify([
		{ text: "Boarding", cls: "bright mm-priority-important" },
		{ text: "Gate C3", cls: "" }
	]), "boarding: lead bright + important, gate dimmed");

	const ac123Card = cards.find((c) => c.className.includes("state-scheduled"));
	eq(stateText(ac123Card), "Departure 11:00 · Gate B12", "scheduled state line text");
	eq(stateSpans(ac123Card).every((s) => s.cls === ""), true, "scheduled: every segment inherits the dimmed line");

	const qf9Card = cards.find((c) => c.className.includes("state-unknown"));
	eq(textOf(findByClass(qf9Card, "mmm-flightstatus-main")[0]), "Qantas · QF9 · PER → LHR", "sparse QF9 identity intact");
	eq(stateText(qf9Card), "Status unavailable", "sparse QF9 state line safe");

	const mainLine = findByClass(ac123Card, "mmm-flightstatus-main")[0];
	eq(textOf(mainLine), "Air Canada · AC123 · YUL → YYZ", "identity line text with airline prefix (2.5 unchanged)");
	const airlineSpans = findByClass(mainLine, "dimmed");
	eq(airlineSpans.length, 1, "airline prefix renders as a dimmed span");
}

/* ---- getDom: loading / error / last-good-kept (regression) ---- */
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
	eq(cards.length, 1, "last-good data still renders when error is set");
	eq(textOf(findByClass(cards[0], "mmm-flightstatus-main")[0]), "Air Canada · AC123 · YUL → YYZ", "last-good card content intact");
}

/* ---- getDom: degraded strip never breaks layout (regression) ---- */
console.log("== getDom: degraded flights render ==");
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
	eq(textOf(findByClass(noair, "mmm-flightstatus-main")[0]), "AC999 · YUL → YYZ", "missing airline -> no prefix");
	eq(findByClass(noair, "mmm-flightstatus-main")[0].children.filter((s) => s.className === "dimmed").length, 0, "missing airline -> no dimmed span");
	eq(textOf(findByClass(noair, "mmm-flightstatus-state")[0]), "Departure 11:00", "scheduled time still renders (15:00Z -> 11:00 Toronto)");

	const notime = cards[1];
	eq(textOf(findByClass(notime, "mmm-flightstatus-state")[0]), "Scheduled", "missing time -> 'Scheduled' state line");

	const bare = cards[2];
	eq(textOf(findByClass(bare, "mmm-flightstatus-main")[0]), "bare · ? → ?", "bare flight identity safe (id fallback)");
	eq(textOf(findByClass(bare, "mmm-flightstatus-state")[0]), "Status unavailable", "bare flight state safe");
}

/* ---- socketNotificationReceived (regression) ---- */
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
