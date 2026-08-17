"use strict";

/*
 * Zero-dependency test runner for the Kitchen Dashboard.
 *
 * Runs every `*.test.js` in this directory in its own Node process (so the
 * suites' global stubs — fetch, setTimeout, Module._load, DOM — can never
 * interfere with each other), prints each suite's output, and aggregates the
 * result. Exits non-zero if any suite fails.
 *
 * Usage: node test/run.js   (or `npm test` from the repo root)
 */

const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const dir = __dirname;
const repoRoot = path.join(dir, "..");
const suites = fs.readdirSync(dir)
	.filter((file) => file.endsWith(".test.js"))
	.sort();

if (suites.length === 0) {
	console.error("test/run.js: no *.test.js suites found in test/");
	process.exit(1);
}

let failures = 0;
let totalAssertions = 0;

console.log(`Running ${suites.length} test suite(s) with ${process.version}…\n`);

for (const suite of suites) {
	const suitePath = path.join(dir, suite);
	const result = spawnSync(process.execPath, [suitePath], {
		cwd: repoRoot,
		encoding: "utf8",
		timeout: 120 * 1000
	});

	const header = result.status === 0 ? "PASS" : "FAIL";
	console.log(`───── ${header}: ${suite} ─────`);
	if (result.stdout) process.stdout.write(result.stdout);
	if (result.stderr) process.stderr.write(result.stderr);

	// Suites print a trailing "N assertions passed." or "All assertions
	// passed (N)." — grab the number for the summary when available.
	const countMatch = /(?:(\d+)\s+assertions?\s+passed|assertions?\s+passed\s*\((\d+)\))/i.exec(result.stdout || "");
	if (countMatch) totalAssertions += Number(countMatch[1] || countMatch[2]);

	if (result.status !== 0) {
		failures += 1;
		console.error(`✗ ${suite} failed (exit ${result.status}).\n`);
	} else {
		console.log(`✓ ${suite} — ok.\n`);
	}
}

console.log("─".repeat(50));
if (failures === 0) {
	console.log(`All ${suites.length} suite(s) passed — ${totalAssertions} assertions total.`);
	process.exit(0);
} else {
	console.error(`${failures} of ${suites.length} suite(s) FAILED.`);
	process.exit(1);
}
