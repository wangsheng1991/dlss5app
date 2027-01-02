#!/usr/bin/env node
/**
 * Gate 1B: Poteto-Style Deterministic Every-Page Excellence, Trust & Attribution Gate (dlss5.app).
 *
 * Enforces clear, machine-verifiable standards across EVERY page (zero prose reminders):
 *   1. Zero dead <button> elements anywhere in src/ (must have onClick or type="submit").
 *   2. Zero hardcoded/untagged `https://www.dlss5nvidia.com` hrefs in any growth page —
 *      all companion links MUST go through `buildCompanionUrl()` so every click & registration
 *      is attributed back to its exact (page, placement).
 *   3. Every growth page MUST expose: <Helmet>, <h1>, companion conversion CTA, and telemetry.
 *   4. Post-build (`--post-build`): audits every core prerendered HTML route in dist/ across
 *      en / zh-CN / zh-TW for non-empty <h1>, JSON-LD schema, trust/source signal, and action links.
 *
 * Usage:
 *   node scripts/check-page-standards.mjs --self-test
 *   node scripts/check-page-standards.mjs --post-build
 */

import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));

function walkTsx(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist') continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walkTsx(full, acc);
    else if (/\.(ts|tsx)$/.test(name)) acc.push(full);
  }
  return acc;
}

/**
 * Balanced-brace JSX opening-tag extractor so `onClick={() => ...}` arrow functions never
 * prematurely terminate the `<button ...>` tag scan.
 */
function extractOpeningTags(source, tagName) {
  const results = [];
  const needle = `<${tagName}`;
  let i = 0;
  while (i < source.length) {
    const start = source.indexOf(needle, i);
    if (start === -1) break;
    const nextChar = source[start + needle.length];
    if (nextChar && !/[\s/>]/.test(nextChar)) {
      i = start + needle.length;
      continue;
    }
    let pos = start + needle.length;
    let braceDepth = 0;
    let quote = null;
    while (pos < source.length) {
      const ch = source[pos];
      if (quote) {
        if (ch === '\\') pos += 1;
        else if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'" || ch === '`') {
        quote = ch;
      } else if (ch === '{') {
        braceDepth += 1;
      } else if (ch === '}') {
        braceDepth = Math.max(0, braceDepth - 1);
      } else if (ch === '>' && braceDepth === 0) {
        const line = source.slice(0, start).split('\n').length;
        results.push({ tag: source.slice(start, pos + 1), line });
        pos += 1;
        break;
      }
      pos += 1;
    }
    i = pos;
  }
  return results;
}

function findDeadButtons(source, filePath) {
  const issues = [];
  for (const { tag, line } of extractOpeningTags(source, 'button')) {
    const hasHandler = /\bonClick\s*=/.test(tag);
    const isSubmit = /\btype\s*=\s*["']submit["']/.test(tag) || /\btype\s*=\s*\{\s*["']submit["']\s*\}/.test(tag);
    const spreadsProps = /\{\.\.\./.test(tag);
    if (!hasHandler && !isSubmit && !spreadsProps) {
      issues.push(`${filePath}:${line}: dead <button> without onClick or type="submit"`);
    }
  }
  return issues;
}

const RAW_COMPANION_HREF_RE = /href\s*=\s*(?:["'`]https:\/\/www\.dlss5nvidia\.com|\{\s*`https:\/\/www\.dlss5nvidia\.com|\{\s*["']https:\/\/www\.dlss5nvidia\.com)/i;
const RAW_COMPANION_CONST_RE = /(?:const|let|var|return|\?|:)\s*(?:\w+\s*=\s*)?['"`]https:\/\/www\.dlss5nvidia\.com\/(pricing|register|download|visual-enhancer|comparisons|game-character-style|before-after|models|blog)/i;

function findUntaggedCompanionUrls(source, filePath) {
  const issues = [];
  if (RAW_COMPANION_HREF_RE.test(source)) {
    issues.push(`${filePath}: hardcoded raw dlss5nvidia.com href detected — must use buildCompanionUrl() for attribution`);
  }
  if (RAW_COMPANION_CONST_RE.test(source)) {
    issues.push(`${filePath}: hardcoded raw dlss5nvidia.com URL constant — must use buildCompanionUrl() for attribution`);
  }
  return issues;
}

function runSelfTest() {
  assert.equal(
    findDeadButtons('<button className="x">Share</button>', 'Fake.tsx').length,
    1,
    'must catch dead button with no onClick',
  );
  assert.equal(
    findDeadButtons('<button type="button" onDragOver={e => e.preventDefault()} onClick={() => go()}>Drop</button>', 'Fake.tsx').length,
    0,
    'must handle arrow function inside JSX attributes without false positive',
  );
  assert.equal(
    findDeadButtons('<button type="submit">Go</button>', 'Fake.tsx').length,
    0,
    'must allow submit buttons',
  );
  assert.equal(
    findUntaggedCompanionUrls('<a href="https://www.dlss5nvidia.com/pricing">Pro</a>', 'Fake.tsx').length,
    1,
    'must catch untagged companion href',
  );
  assert.equal(
    findUntaggedCompanionUrls('<a href={buildCompanionUrl("/pricing", { page: "home", placement: "pricing_cta" })}>Pro</a>', 'Fake.tsx').length,
    0,
    'must allow buildCompanionUrl()',
  );
}

if (process.argv.includes('--self-test')) {
  runSelfTest();
  console.log('✓ [self-test] Every-page standards negative & positive assertions passed');
}

const failures = [];

// 1. Scan EVERY .tsx file in src/ for dead <button> elements
for (const file of walkTsx(join(root, 'src'))) {
  if (!file.endsWith('.tsx')) continue;
  const content = readFileSync(file, 'utf8');
  failures.push(...findDeadButtons(content, relative(root, file)));
}

// 2. Every growth page contract (ALL 12 non-legal pages in src/pages/)
const GROWTH_PAGES = [
  'BlogList.tsx',
  'BlogPost.tsx',
  'CompareGpus.tsx',
  'Games.tsx',
  'GpuDetail.tsx',
  'Home.tsx',
  'OpenSource.tsx',
  'Studio.tsx',
  'SupportedCards.tsx',
  'Updates.tsx',
  'VideoEnhancer.tsx',
  'VisualEnhancer.tsx',
];

for (const pageFile of GROWTH_PAGES) {
  const rel = `src/pages/${pageFile}`;
  const full = join(root, rel);
  if (!existsSync(full)) {
    failures.push(`${rel}: expected page file missing`);
    continue;
  }
  const src = readFileSync(full, 'utf8');
  failures.push(...findUntaggedCompanionUrls(src, rel));

  if (!src.includes('<Helmet')) failures.push(`${rel}: missing <Helmet> SEO metadata`);
  if (!src.includes('<h1')) failures.push(`${rel}: missing primary <h1> heading`);

  const hasCompanionBridge = src.includes('buildCompanionUrl') || src.includes('ConversionBridgeCard');
  if (!hasCompanionBridge) {
    failures.push(`${rel}: missing conversion bridge (must use buildCompanionUrl or ConversionBridgeCard)`);
  }

  const hasTelemetry =
    src.includes('trackCompanionClick') || src.includes('trackEvent') || src.includes('ConversionBridgeCard');
  if (!hasTelemetry) {
    failures.push(`${rel}: missing conversion telemetry (trackCompanionClick / trackEvent / ConversionBridgeCard)`);
  }
}

// Also check data files for raw untagged companion URLs that get rendered directly
const videoDataSrc = readFileSync(join(root, 'src/videoEnhancerData.ts'), 'utf8');
if (videoDataSrc.includes('https://www.dlss5nvidia.com/download') && !videoDataSrc.includes('utm_source=dlss5_app')) {
  failures.push('src/videoEnhancerData.ts: raw dlss5nvidia.com/download link must include utm_source=dlss5_app attribution');
}

// 2B. Concentrated flagship conversion invariants (App header, Home checker, VisualEnhancer hero, GpuDetail)
const appSrc = readFileSync(join(root, 'src/App.tsx'), 'utf8');
failures.push(...findUntaggedCompanionUrls(appSrc, 'src/App.tsx'));
for (const token of ['routeToCompanionPage', "placement: 'sticky_bar'", 'trackCompanionClick']) {
  if (!appSrc.includes(token)) failures.push(`src/App.tsx: missing sticky-header attribution marker "${token}"`);
}

const homeSrc = readFileSync(join(root, 'src/pages/Home.tsx'), 'utf8');
for (const token of ['detectLocalGpu', 'gpu_checker_result', "placement: 'hero_cta'", '/gpu/${result.id}']) {
  if (!homeSrc.includes(token)) failures.push(`src/pages/Home.tsx: missing hero checker conversion marker "${token}"`);
}

const veSrc = readFileSync(join(root, 'src/pages/VisualEnhancer.tsx'), 'utf8');
for (const token of ['visual_enhancer_jump_upload', "registerUrl('hero_cta')"]) {
  if (!veSrc.includes(token)) failures.push(`src/pages/VisualEnhancer.tsx: missing above-the-fold action marker "${token}"`);
}

const gpuDetailSrc = readFileSync(join(root, 'src/pages/GpuDetail.tsx'), 'utf8');
for (const token of ['CardVisualPreview', 'gpu_detail_action_click', "placement: 'hero_cta'"]) {
  if (!gpuDetailSrc.includes(token)) failures.push(`src/pages/GpuDetail.tsx: missing GPU detail conversion/visual marker "${token}"`);
}

// 3. Optional post-build static HTML excellence check across all core prerendered routes
if (process.argv.includes('--post-build')) {
  const coreRoutes = [
    'en/index.html',
    'zh-CN/index.html',
    'zh-TW/index.html',
    'en/gpu/rtx4060ti/index.html',
    'zh-CN/gpu/rtx4060ti/index.html',
    'en/supported-cards/index.html',
    'en/games/index.html',
    'en/compare/index.html',
    'en/visual-enhancer/index.html',
    'zh-CN/visual-enhancer/index.html',
    'en/video-enhancer/index.html',
    'zh-CN/video-enhancer/index.html',
    'en/open-source/index.html',
    'zh-CN/open-source/index.html',
    'en/studio/index.html',
    'en/blog/index.html',
    'en/updates/index.html',
  ];
  for (const route of coreRoutes) {
    const file = join(root, 'dist', route);
    if (!existsSync(file)) {
      failures.push(`dist/${route}: prerendered route missing`);
      continue;
    }
    const html = readFileSync(file, 'utf8');
    if (!/<h1\b[^>]*>[\s\S]+?<\/h1>/i.test(html)) {
      failures.push(`dist/${route}: missing non-empty <h1> in prerendered HTML`);
    }
    if (!/application\/ld\+json/i.test(html)) {
      failures.push(`dist/${route}: missing JSON-LD structured data`);
    }
    if (!/(visual-enhancer|open-source|video-enhancer|dlss5nvidia\.com)/i.test(html)) {
      failures.push(`dist/${route}: dead-end prerendered page with no conversion/action link`);
    }
    if (/href=["'][^"']*nvngx_dlssnr\.dll/i.test(html)) {
      failures.push(`dist/${route}: proprietary NVIDIA DLL link found in prerendered HTML`);
    }
  }
}

if (failures.length) {
  for (const f of failures) console.log(`✗ ${f}`);
  console.log(`\nPAGE-STANDARDS: FAIL (${failures.length} issue(s))`);
  process.exit(1);
}

console.log(
  `PAGE-STANDARDS: PASS (pages=${GROWTH_PAGES.length}/${GROWTH_PAGES.length}, dead-buttons=0, untagged-companion-links=0${process.argv.includes('--post-build') ? ', post-build-html=17/17' : ''})`,
);
