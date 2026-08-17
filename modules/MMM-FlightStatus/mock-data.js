"use strict";

/**
 * Deterministic mock flight data for the MMM-FlightStatus skeleton (roadmap
 * 2.2).
 *
 * This file has no MagicMirror dependencies so it can be required directly by
 * the node helper and by tests. It defines the stable internal flight shape
 * that roadmap 2.4's normalization will map provider data onto — the UI must
 * never depend on provider-specific field names (see
 * docs/architecture/data-and-integration.md and the Phase 2 feature doc).
 *
 * Mock mode serves one flight per internal status so every Phase 2 functional
 * state can be rendered and reviewed deterministically:
 *
 *   scheduled (upcoming) · boarding · departed · enroute · delayed · landed
 *   cancelled · unknown (provider had no usable status)
 *
 * Times are computed relative to `now` so the display always shows plausible
 * values, but the *states* are fixed, so rendering is predictable.
 */

// The internal flight statuses (roadmap 2.4). This is the normalization
// contract: provider terminology is translated onto exactly these values.
const FLIGHT_STATUSES = [
	"scheduled",
	"boarding",
	"departed",
	"enroute",
	"delayed",
	"landed",
	"cancelled",
	"unknown"
];

/** ISO timestamp `offsetMinutes` from `now` (UTC). */
function iso (offsetMinutes, now) {
	return new Date(now.getTime() + offsetMinutes * 60 * 1000).toISOString();
}

/**
 * Build the deterministic mock flight set. `now` defaults to the current
 * time; tests may pass a fixed date for full determinism.
 *
 * @param {Date} [now] anchor for relative times
 * @returns {Array<object>} normalized flight objects (one per status)
 */
function buildMockFlights (now = new Date()) {
	return [
		{
			id: "mock-ac123",
			airline: "Air Canada",
			flightNumber: "AC123",
			origin: "YUL",
			originName: "Montréal-Trudeau (YUL)",
			destination: "YYZ",
			destinationName: "Toronto Pearson (YYZ)",
			status: "scheduled", // upcoming
			scheduledDeparture: iso(180, now),
			scheduledArrival: iso(300, now),
			estimatedDeparture: null,
			estimatedArrival: null,
			actualDeparture: null,
			actualArrival: null,
			delayMinutes: null,
			gate: "B12",
			terminal: "1",
			position: null
		},
		{
			id: "mock-ws654",
			airline: "WestJet",
			flightNumber: "WS654",
			origin: "YOW",
			originName: "Ottawa (YOW)",
			destination: "YYC",
			destinationName: "Calgary (YYC)",
			status: "boarding",
			scheduledDeparture: iso(40, now),
			scheduledArrival: iso(300, now),
			estimatedDeparture: null,
			estimatedArrival: null,
			actualDeparture: null,
			actualArrival: null,
			delayMinutes: null,
			gate: "C3",
			terminal: null,
			position: null
		},
		{
			id: "mock-ac456",
			airline: "Air Canada",
			flightNumber: "AC456",
			origin: "YYZ",
			originName: "Toronto Pearson (YYZ)",
			destination: "YOW",
			destinationName: "Ottawa (YOW)",
			status: "departed",
			scheduledDeparture: iso(-30, now),
			scheduledArrival: iso(35, now),
			estimatedDeparture: null,
			estimatedArrival: null,
			actualDeparture: iso(-25, now),
			actualArrival: null,
			delayMinutes: null,
			gate: null,
			terminal: "1",
			position: null
		},
		{
			id: "mock-ac118",
			airline: "Air Canada",
			flightNumber: "AC118",
			origin: "YUL",
			originName: "Montréal-Trudeau (YUL)",
			destination: "YVR",
			destinationName: "Vancouver (YVR)",
			status: "enroute",
			scheduledDeparture: iso(-60, now),
			scheduledArrival: iso(95, now),
			estimatedDeparture: null,
			estimatedArrival: iso(90, now),
			actualDeparture: iso(-58, now),
			actualArrival: null,
			delayMinutes: null,
			gate: null,
			terminal: null,
			// Live-position seam (future live map, roadmap 5.5) — unused by
			// the skeleton UI, present to prove the shape.
			position: { lat: 47.1, lon: -74.2 }
		},
		{
			id: "mock-ua712",
			airline: "United",
			flightNumber: "UA712",
			origin: "YOW",
			originName: "Ottawa (YOW)",
			destination: "EWR",
			destinationName: "Newark (EWR)",
			status: "delayed",
			scheduledDeparture: iso(60, now),
			scheduledArrival: iso(210, now),
			estimatedDeparture: iso(107, now), // 47 min later than scheduled
			estimatedArrival: null,
			actualDeparture: null,
			actualArrival: null,
			delayMinutes: 47,
			gate: "A11",
			terminal: null,
			position: null
		},
		{
			id: "mock-lh447",
			airline: "Lufthansa",
			flightNumber: "LH447",
			origin: "FRA",
			originName: "Frankfurt (FRA)",
			destination: "YOW",
			destinationName: "Ottawa (YOW)",
			status: "landed",
			scheduledDeparture: iso(-480, now),
			scheduledArrival: iso(-75, now),
			estimatedDeparture: null,
			estimatedArrival: null,
			actualDeparture: iso(-470, now),
			actualArrival: iso(-60, now),
			delayMinutes: null,
			gate: null,
			terminal: null,
			position: null
		},
		{
			id: "mock-ac888",
			airline: "Air Canada",
			flightNumber: "AC888",
			origin: "YYZ",
			originName: "Toronto Pearson (YYZ)",
			destination: "YUL",
			destinationName: "Montréal-Trudeau (YUL)",
			status: "cancelled",
			scheduledDeparture: iso(120, now),
			scheduledArrival: iso(240, now),
			estimatedDeparture: null,
			estimatedArrival: null,
			actualDeparture: null,
			actualArrival: null,
			delayMinutes: null,
			gate: null,
			terminal: null,
			position: null
		},
		{
			// Provider returned no usable status — degrades to "unknown"
			// (roadmap 2.4: unmapped provider states degrade safely). Kept
			// deliberately sparse to prove missing fields do not break layout.
			id: "mock-qf9",
			airline: "Qantas",
			flightNumber: "QF9",
			origin: "PER",
			originName: null,
			destination: "LHR",
			destinationName: null,
			status: "unknown",
			scheduledDeparture: null,
			scheduledArrival: null,
			estimatedDeparture: null,
			estimatedArrival: null,
			actualDeparture: null,
			actualArrival: null,
			delayMinutes: null,
			gate: null,
			terminal: null,
			position: null
		}
	];
}

module.exports = {
	FLIGHT_STATUSES,
	buildMockFlights
};
