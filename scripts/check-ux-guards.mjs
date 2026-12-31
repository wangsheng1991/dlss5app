#!/usr/bin/env node
/**
 * Gate 1: Static UX, Telemetry & Security Guards for dlss5.app.
 * Welds every past production lesson into a deterministic failing check (exit 1).
 *
 * Usage:
 *   node scripts/check-ux-guards.mjs
 *   node scripts/check-ux-guards.mjs --self-test
 */

import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));

function walkTsx(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist') continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walkTsx(full, acc);
    else if (/\.(ts|tsx)$/.test(name)) acc.push(full);
  }
  return acc;
}

const DEAD_LINK_RE = /href\s*=\s*["'](?:#|javascript:[^"']*)["']/i;
const EMPTY_CLICK_RE = /onClick\s*=\s*\{\s*\(\s*\)\s*=>\s*\{\s*\}\s*\}/;
const SECRET_OR_ENV_RE = /\b(ALPHANET_API_KEY|FIREBASE_SERVICE_ACCOUNT_JSON|STRIPE_SECRET_KEY)\b|BEGIN PRIVATE KEY|sk_live_/;
const HOSTED_DLL_RE = /href\s*=\s*["'][^"']*nvngx_dlssnr\.dll/i;

function scanSource(content, filePath) {
  const issues = [];
  if (DEAD_LINK_RE.test(content)) issues.push(`${filePath}: dead placeholder link (href="#" or javascript:)`);
  if (EMPTY_CLICK_RE.test(content)) issues.push(`${filePath}: empty onClick handler`);
  if (SECRET_OR_ENV_RE.test(content)) issues.push(`${filePath}: internal server secret/env name exposed in client src`);
  if (HOSTED_DLL_RE.test(content)) issues.push(`${filePath}: proprietary NVIDIA DLL download link detected`);
  return issues;
}

function runSelfTest() {
  assert.ok(scanSource('<a href="#">Forgot</a>', 'synthetic.tsx').length === 1, 'must catch href="#"');
  assert.ok(scanSource('<button onClick={() => {}} />', 'synthetic.tsx').length === 1, 'must catch empty onClick');
  assert.ok(scanSource('const msg = "Set ALPHANET_API_KEY";', 'synthetic.tsx').length === 1, 'must catch server env name');
  assert.ok(scanSource('<a href="/nvngx_dlssnr.dll">dl</a>', 'synthetic.tsx').length === 1, 'must catch NVIDIA DLL link');
  assert.equal(scanSource('<a href="/en/visual-enhancer">ok</a>', 'synthetic.tsx').length, 0, 'clean markup must pass');
}

if (process.argv.includes('--self-test')) {
  runSelfTest();
  console.log('✓ [self-test] UX guard negative & positive assertions passed');
}

const failures = [];
for (const file of walkTsx(join(root, 'src'))) {
  const content = readFileSync(file, 'utf8');
  failures.push(...scanSource(content, relative(root, file)));
}

// Telemetry invariants: Clarity + GA4 must stay mounted
const mainTsx = readFileSync(join(root, 'src/main.tsx'), 'utf8');
const clarityTs = readFileSync(join(root, 'src/lib/clarity.ts'), 'utf8');
const indexHtml = readFileSync(join(root, 'index.html'), 'utf8');
if (!mainTsx.includes('initClarity()')) failures.push('src/main.tsx: missing initClarity() call');
if (!clarityTs.includes('100p5ijchb7')) failures.push('src/lib/clarity.ts: missing DLSS5 APP Clarity project ID 100p5ijchb7');
if (!indexHtml.includes('G-2H65VD73K0')) failures.push('index.html: missing GA4 G-2H65VD73K0 config');

// Monetization + resilience invariants on VisualEnhancer.tsx
const ve = readFileSync(join(root, 'src/pages/VisualEnhancer.tsx'), 'utf8');
for (const token of ['visual_enhancer_upgrade_click', 'visual_enhancer_quota_reached', 'quota_gate', 'result_upsell']) {
  if (!ve.includes(token)) failures.push(`src/pages/VisualEnhancer.tsx: missing required monetization/event marker "${token}"`);
}

if (failures.length) {
  for (const f of failures) console.log(`✗ ${f}`);
  console.log(`\nUX-GUARDS: FAIL (${failures.length} issue(s))`);
  process.exit(1);
}
console.log('UX-GUARDS: PASS (dead-links=0, empty-clicks=0, secret-leaks=0, telemetry=ok, upsell-hooks=ok)');
