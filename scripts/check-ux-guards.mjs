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

// Monetization + resilience + CLS invariants on VisualEnhancer.tsx
const ve = readFileSync(join(root, 'src/pages/VisualEnhancer.tsx'), 'utf8');
for (const token of ['visual_enhancer_upgrade_click', 'visual_enhancer_quota_reached', 'quota_gate', 'result_upsell', 'lockAspectRatio']) {
  if (!ve.includes(token)) failures.push(`src/pages/VisualEnhancer.tsx: missing required marker "${token}"`);
}

// CLS & dead-click guards welded from 2027-01-01 Clarity audit
const slider = readFileSync(join(root, 'src/components/ImageSlider.tsx'), 'utf8');
if (!slider.includes('lockAspectRatio')) failures.push('src/components/ImageSlider.tsx: missing lockAspectRatio CLS guard');

const homeComp = readFileSync(join(root, 'src/components/HomeComparisons.tsx'), 'utf8');
if (!homeComp.includes('width={item.width}') || !homeComp.includes('height={item.height}')) {
  failures.push('src/components/HomeComparisons.tsx: comparison images must declare explicit width and height to prevent CLS');
}

const appTsx = readFileSync(join(root, 'src/App.tsx'), 'utf8');
if (/cursor-pointer[^>]*\/>\s*$/m.test(appTsx)) {
  failures.push('src/App.tsx: bare cursor-pointer icon without click handler or link detected');
}
if (!appTsx.includes('path="video-enhancer"')) {
  failures.push('src/App.tsx: missing video-enhancer route');
}

// Wave 1 hub & conversion guards
const videoPage = readFileSync(join(root, 'src/pages/VideoEnhancer.tsx'), 'utf8');
for (const token of ['video_enhancer_tool_click', 'video_enhancer_upgrade_click', 'lockAspectRatio']) {
  if (!videoPage.includes(token)) failures.push(`src/pages/VideoEnhancer.tsx: missing required marker "${token}"`);
}

const cardPreview = readFileSync(join(root, 'src/components/CardVisualPreview.tsx'), 'utf8');
if (!cardPreview.includes('aspect-video') || !cardPreview.includes('width={visual.width}') || !cardPreview.includes('height={visual.height}')) {
  failures.push('src/components/CardVisualPreview.tsx: visual previews must lock aspect-video and explicit width/height to prevent CLS');
}

const openSourcePage = readFileSync(join(root, 'src/pages/OpenSource.tsx'), 'utf8');
for (const token of ['FLAGSHIP_WINDOWS_APPS', 'DEVELOPER_RESEARCH_PROJECTS', 'CardVisualPreview', 'open_source_scenario_select', 'windows-safe-install', 'windows-quick-matrix', 'app.headline', 'app.painPoint', 'app.outcome']) {
  if (!openSourcePage.includes(token)) failures.push(`src/pages/OpenSource.tsx: missing required marker "${token}"`);
}

const openSourceData = readFileSync(join(root, 'src/openSourceData.ts'), 'utf8');
if (openSourceData.includes('nodix-tech/DLSS-5-MANAGER')) {
  failures.push('src/openSourceData.ts: NOASSERTION unlicensed repo nodix-tech/DLSS-5-MANAGER must not be listed');
}

const gpuDetail = readFileSync(join(root, 'src/pages/GpuDetail.tsx'), 'utf8');
for (const token of ['windows-runnable-today', '/video-enhancer', '/visual-enhancer', '/open-source']) {
  if (!gpuDetail.includes(token)) failures.push(`src/pages/GpuDetail.tsx: missing required Windows conversion link "${token}"`);
}

if (failures.length) {
  for (const f of failures) console.log(`✗ ${f}`);
  console.log(`\nUX-GUARDS: FAIL (${failures.length} issue(s))`);
  process.exit(1);
}
console.log('UX-GUARDS: PASS (dead-links=0, empty-clicks=0, secret-leaks=0, cls-guards=ok, telemetry=ok, wave1-hubs=ok)');
