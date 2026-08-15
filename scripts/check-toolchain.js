#!/usr/bin/env node
/**
 * Kitchen Dashboard — toolchain self-check.
 *
 * Verifies that the local Node.js and npm versions satisfy the
 * MagicMirror 2.37.0 requirement. Exits 0 on success, 1 on failure.
 *
 * Usage: node scripts/check-toolchain.js  (or `npm run check`)
 */

'use strict';

const { execSync } = require('node:child_process');

const NODE_RANGE = '>=22.21.1 <23 || >=24';
const NPM_MIN = 10;

/** Parse a semver string like "v26.1.0" into { major, minor, patch }. */
function parse(version) {
  const [major, minor, patch] = String(version)
    .replace(/^v/, '')
    .split('.')
    .map((n) => Number.parseInt(n, 10));
  return { major, minor: minor || 0, patch: patch || 0 };
}

/** Mirror of MagicMirror 2.37.0 engines.node: >=22.21.1 <23 || >=24. */
function nodeSatisfies(v) {
  if (v.major >= 24) return true;
  if (v.major === 22) {
    return v.minor > 21 || (v.minor === 21 && v.patch >= 1);
  }
  return false;
}

function main() {
  const node = process.versions.node;
  const nodeParsed = parse(node);

  let npm = null;
  let npmParsed = { major: 0 };
  try {
    npm = execSync('npm --version', { encoding: 'utf8' }).trim();
    npmParsed = parse(npm);
  } catch {
    npm = null;
  }

  const nodeOk = nodeSatisfies(nodeParsed);
  const npmOk = npm !== null && npmParsed.major >= NPM_MIN;

  console.log('Kitchen Dashboard toolchain check');
  console.log('---------------------------------');
  console.log(
    `Node.js: ${node} (required ${NODE_RANGE}) ${nodeOk ? '\u2713' : '\u2717'}`
  );
  console.log(
    `npm:     ${npm || 'not found'} (required >=${NPM_MIN}) ${npmOk ? '\u2713' : '\u2717'}`
  );

  if (!nodeOk) {
    console.log('');
    console.log('Node.js is incompatible with MagicMirror 2.37.0.');
    console.log('Run `nvm use` in the repository root to activate the pinned version (see .nvmrc).');
  }

  console.log('');
  if (nodeOk && npmOk) {
    console.log('Toolchain OK.');
    process.exit(0);
  } else {
    console.log('Toolchain check failed. Resolve the issues above and re-run.');
    process.exit(1);
  }
}

main();
