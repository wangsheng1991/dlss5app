#!/usr/bin/env node
/**
 * DLSS 5 Keyword & Repo Radar (Human-in-the-Loop, Anti-Spam).
 *
 * Scans real public sources + local GSC weekly exports, deduplicates against
 * existing pages on BOTH dlss5.app and dlss5main (if present), enforces theme
 * relevance and anti-spam rules, routes each candidate to the right site, and
 * emits a ranked shortlist under docs/keyword-radar/YYYY-MM-DD.{json,md}.
 *
 * Read-only toward external sites and existing content. Never publishes automatically.
 *
 * Usage:
 *   npm run radar
 *   DLSS5MAIN_PATH=~/code/shou/dlss5main node scripts/keyword-radar.mjs
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const mainRepo = resolve(
  (process.env.DLSS5MAIN_PATH || join(homedir(), 'code/shou/dlss5main')).replace(/^~/, homedir()),
);
const today = new Date().toISOString().slice(0, 10);
const outDir = join(root, 'docs/keyword-radar');

const THEME_PATTERNS = [
  /dlss\s*5/i,
  /dlss[-\s]?nr/i,
  /neural\s*render/i,
  /optiscaler/i,
  /magpie/i,
  /veyra/i,
  /renodx/i,
  /streamline/i,
  /frame\s*gen/i,
  /super\s*res/i,
  /rtx\s*(50|40|30|20)\d{2}/i,
  /upscal/i,
  /joyai/i,
  /edenlive/i,
];

const SPAM_OR_OFFTOPIC_PATTERNS = [
  /\bdls\s*15\b/i,
  /\bdream\s*league\b/i,
  /\bcrack(ed)?\b/i,
  /\bkeygen\b/i,
  /\btorrent\b/i,
  /\bwarez\b/i,
  /\bcheat\s*engine\b/i,
  /\baimbot\b/i,
  /\bbypass\s+anti[-\s]?cheat\b/i,
  /\bfree\s+nvngx[_\s]?dlssnr\.dll\b/i,
  /\bcrypto\b/i,
  /\bairdrop\b/i,
  /\bcasino\b/i,
];

const MAIN_SITE_ROUTING_PATTERNS = [
  /character\s*style/i,
  /style\s*convert/i,
  /redraw/i,
  /face\s*swap/i,
  /outfit/i,
  /try[-\s]?on/i,
  /studio\s*beta/i,
  /pricing/i,
  /换脸|换装|风格转换/,
];

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ').trim();
const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);

function loadExistingCoverage() {
  const appUrls = [];
  const appCorpus = [];

  const contentDir = join(root, 'src/content');
  if (existsSync(contentDir)) {
    for (const f of readdirSync(contentDir).filter((x) => x.endsWith('.md'))) {
      const slug = f.slice(0, -3);
      const raw = readFileSync(join(contentDir, f), 'utf8');
      const title = raw.match(/^title:\s*"?([^"\n]+)"?/m)?.[1] || '';
      const tags = raw.match(/^tags:\s*"?([^"\n]+)"?/m)?.[1] || '';
      appUrls.push({ path: `/en/blog/${slug}`, text: norm(`${slug} ${title} ${tags}`) });
      appCorpus.push(norm(`${slug} ${title} ${tags}`));
    }
  }

  const osFile = join(root, 'src/openSourceData.ts');
  if (existsSync(osFile)) {
    const raw = readFileSync(osFile, 'utf8');
    for (const m of raw.matchAll(/name:\s*'([^']+)'/g)) {
      appUrls.push({ path: '/en/open-source', text: norm(m[1]) });
      appCorpus.push(norm(m[1]));
    }
  }

  const gamesFile = join(root, 'src/gamesData.ts');
  if (existsSync(gamesFile)) {
    const raw = readFileSync(gamesFile, 'utf8');
    for (const m of raw.matchAll(/game:\s*'([^']+)'/g)) {
      appUrls.push({ path: '/en/games', text: norm(m[1]) });
    }
  }

  const mainUrls = [];
  const mainSitemap = join(mainRepo, 'public/sitemap.xml');
  if (existsSync(mainSitemap)) {
    const xml = readFileSync(mainSitemap, 'utf8');
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const loc = m[1];
      const pathname = loc.replace(/^https?:\/\/[^/]+/, '');
      mainUrls.push({ path: pathname, text: norm(pathname.replace(/[-/_]/g, ' ')) });
    }
  }

  return { appUrls, mainUrls };
}

function findOverlap(term, existing) {
  const n = norm(term);
  const tokens = n.split(' ').filter((t) => t.length >= 3 && !['dlss', 'the', 'and', 'for', 'with', 'app', 'online'].includes(t));
  if (!n) return { app: null, main: null };

  const matchOne = (list) => {
    for (const entry of list) {
      if (entry.text.includes(n) && n.length >= 5) return entry.path;
      if (tokens.length >= 1) {
        const hits = tokens.filter((t) => entry.text.includes(t));
        if (hits.length === tokens.length && hits.join('').length >= 5) return entry.path;
      }
    }
    return null;
  };

  return {
    app: matchOne(existing.appUrls),
    main: matchOne(existing.mainUrls),
  };
}

async function fetchJson(url, headers = {}) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'dlss5app-keyword-radar/1.0', Accept: 'application/json', ...headers },
    signal: AbortSignal.timeout(12_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function scanGitHub() {
  const queries = [
    'dlss5 in:name,description,topics',
    '"dlss 5" OR dlssnr in:name,description',
  ];
  const seen = new Map();
  const errors = [];
  for (const q of queries) {
    try {
      const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=updated&order=desc&per_page=15`;
      const data = await fetchJson(url, { Accept: 'application/vnd.github+json' });
      for (const repo of data.items || []) {
        if (seen.has(repo.full_name)) continue;
        seen.set(repo.full_name, {
          source: 'github',
          keyword: repo.name,
          title: `${repo.full_name}${repo.description ? ` — ${repo.description.slice(0, 120)}` : ''}`,
          url: repo.html_url,
          signal: {
            stars: repo.stargazers_count || 0,
            pushedAt: (repo.pushed_at || '').slice(0, 10),
            license: repo.license?.spdx_id || null,
          },
          text: `${repo.full_name} ${repo.description || ''} ${(repo.topics || []).join(' ')}`,
        });
      }
    } catch (err) {
      errors.push(`GitHub(${q}): ${err.message}`);
    }
  }
  return { items: [...seen.values()], status: errors.length && !seen.size ? 'unavailable' : 'ok', errors };
}

async function scanHuggingFace() {
  try {
    const data = await fetchJson('https://huggingface.co/api/models?search=dlss&sort=lastModified&direction=-1&limit=15');
    const items = (Array.isArray(data) ? data : []).map((m) => ({
      source: 'huggingface',
      keyword: m.id?.split('/')?.pop() || m.id || 'unknown',
      title: `HF model: ${m.id}`,
      url: `https://huggingface.co/${m.id}`,
      signal: {
        downloads: m.downloads || 0,
        likes: m.likes || 0,
        lastModified: (m.lastModified || '').slice(0, 10),
        license: m.cardData?.license || null,
      },
      text: `${m.id || ''} ${(m.tags || []).join(' ')}`,
    }));
    return { items, status: 'ok', errors: [] };
  } catch (err) {
    return { items: [], status: 'unavailable', errors: [`HuggingFace: ${err.message}`] };
  }
}

function scanLocalGscWeekly() {
  const weeklyDir = join(mainRepo, 'docs/keyword-weekly');
  if (!existsSync(weeklyDir)) return { items: [], status: 'missing', errors: [`No weekly dir at ${weeklyDir}`], sourceFile: null };
  const rawDirs = readdirSync(weeklyDir)
    .filter((d) => /^raw-\d{8}$/.test(d))
    .sort();
  if (!rawDirs.length) return { items: [], status: 'missing', errors: ['No raw-YYYYMMDD directory found'], sourceFile: null };
  const latest = rawDirs[rawDirs.length - 1];
  const file = join(weeklyDir, latest, 'queries-7d.json');
  const file28 = join(weeklyDir, latest, 'queries-28d.json');
  const targetFile = existsSync(file) ? file : existsSync(file28) ? file28 : null;
  if (!targetFile) return { items: [], status: 'missing', errors: [`No queries JSON in ${latest}`], sourceFile: null };

  const parsed = JSON.parse(readFileSync(targetFile, 'utf8'));
  const rows = parsed.rows || [];
  const items = [];
  for (const row of rows.slice(0, 120)) {
    const query = String(row[0] || '').trim();
    const clicks = Number(String(row[1] || '0').replace(/[^\d.]/g, '')) || 0;
    const impressions = Number(String(row[2] || '0').replace(/[^\d.]/g, '')) || 0;
    const position = Number(String(row[4] || '99').replace(/[^\d.]/g, '')) || 99;
    if (!query || impressions < 15) continue;
    items.push({
      source: 'gsc-weekly',
      keyword: query,
      title: `GSC query: "${query}" (${clicks} clicks / ${impressions} imp / pos ${position})`,
      url: null,
      signal: { clicks, impressions, position, window: parsed.window_key || 'unknown', capturedAt: (parsed.captured_at || '').slice(0, 10) },
      text: query,
    });
  }
  return { items, status: 'ok', errors: [], sourceFile: `${latest}/${targetFile.split('/').pop()}` };
}

function scoreCandidate(item, existing) {
  // 1. Hard spam / off-topic gate
  if (SPAM_OR_OFFTOPIC_PATTERNS.some((re) => re.test(item.text))) {
    return {
      score: 0,
      verdict: 'REJECT_SPAM_OR_OFFTOPIC',
      reason: 'Matched spam, piracy, anti-cheat bypass or unrelated term.',
      recommendedSite: 'none',
      overlap: { app: null, main: null },
      suggestedSlug: null,
    };
  }

  const themeHits = THEME_PATTERNS.filter((re) => re.test(item.text)).length;
  if (themeHits === 0) {
    return {
      score: 0,
      verdict: 'REJECT_SPAM_OR_OFFTOPIC',
      reason: 'Does not match DLSS 5 / neural rendering / RTX / upscaling theme anchor.',
      recommendedSite: 'none',
      overlap: { app: null, main: null },
      suggestedSlug: null,
    };
  }

  const overlap = findOverlap(item.keyword, existing);
  const themeScore = Math.min(30, 16 + themeHits * 7);

  // 2. Source verifiability (max 25)
  let sourceScore = 0;
  if (item.url && item.url.startsWith('https://')) sourceScore += 18;
  else if (item.source === 'gsc-weekly') sourceScore += 12;
  if (item.signal?.license && item.signal.license !== 'NOASSERTION') sourceScore += 7;
  else if (item.source === 'gsc-weekly') sourceScore += 4;

  // 3. Demand / momentum signal (max 25)
  let demandScore = 0;
  if (item.source === 'github') {
    const stars = item.signal.stars || 0;
    demandScore = stars >= 200 ? 25 : stars >= 50 ? 20 : stars >= 15 ? 14 : stars >= 5 ? 9 : 4;
  } else if (item.source === 'huggingface') {
    const dl = item.signal.downloads || 0;
    const likes = item.signal.likes || 0;
    demandScore = dl >= 1000 || likes >= 30 ? 22 : dl >= 200 || likes >= 10 ? 15 : 8;
  } else if (item.source === 'gsc-weekly') {
    const imp = item.signal.impressions || 0;
    demandScore = imp >= 500 ? 25 : imp >= 150 ? 20 : imp >= 50 ? 14 : 9;
  }

  // 4. Uniqueness / non-duplication (max 20)
  let uniquenessScore = 20;
  if (overlap.app && overlap.main) uniquenessScore = 0;
  else if (overlap.app) uniquenessScore = 4;
  else if (overlap.main) uniquenessScore = 8;

  const score = themeScore + sourceScore + demandScore + uniquenessScore;

  // Site routing per positioning split
  const isMainCore = MAIN_SITE_ROUTING_PATTERNS.some((re) => re.test(item.text));
  const recommendedSite = isMainCore ? 'dlss5nvidia.com' : 'dlss5.app';

  let verdict = 'HOLD_VERIFY';
  let reason = 'Needs manual source/license check before drafting.';
  if (overlap.app) {
    verdict = 'UPDATE_EXISTING';
    reason = `Already covered on dlss5.app (${overlap.app}). Refresh that page instead of creating a duplicate.`;
  } else if (overlap.main && isMainCore) {
    verdict = 'UPDATE_EXISTING';
    reason = `Already covered on dlss5nvidia.com (${overlap.main}).`;
  } else if (item.source === 'github' && (item.signal.stars || 0) < 5) {
    verdict = 'HOLD_VERIFY';
    reason = 'Very low community signal (<5 stars); verify substance before covering to avoid thin pages.';
  } else if (item.source === 'github' && (!item.signal.license || item.signal.license === 'NOASSERTION')) {
    verdict = 'HOLD_VERIFY';
    reason = 'Missing explicit license on GitHub repository; verify code rights and binaries before recommending.';
  } else if (item.source === 'huggingface' && !item.signal.license) {
    verdict = 'HOLD_VERIFY';
    reason = 'Missing explicit model license on Hugging Face card; verify rights before recommending.';
  } else if (score >= 70) {
    verdict = 'BUILD_NEW';
    reason = `Strong theme fit + verifiable signal + no existing page overlap. Route to ${recommendedSite}.`;
  }

  return {
    score,
    verdict,
    reason,
    recommendedSite,
    overlap,
    suggestedSlug: slugify(`${item.keyword}-dlss-5-guide`),
  };
}

async function main() {
  const existing = loadExistingCoverage();
  const [gh, hf] = await Promise.all([scanGitHub(), scanHuggingFace()]);
  const gsc = scanLocalGscWeekly();

  const allRaw = [...gh.items, ...hf.items, ...gsc.items];
  const scored = allRaw
    .map((item) => ({ ...item, ...scoreCandidate(item, existing) }))
    .filter((item) => item.verdict !== 'REJECT_SPAM_OR_OFFTOPIC')
    .sort((a, b) => b.score - a.score);

  const buildNew = scored.filter((x) => x.verdict === 'BUILD_NEW').slice(0, 10);
  const updateExisting = scored.filter((x) => x.verdict === 'UPDATE_EXISTING').slice(0, 10);
  const holdVerify = scored.filter((x) => x.verdict === 'HOLD_VERIFY').slice(0, 10);

  const report = {
    generatedAt: new Date().toISOString(),
    date: today,
    existingCoverage: {
      dlss5appIndexedEntries: existing.appUrls.length,
      dlss5mainSitemapEntries: existing.mainUrls.length,
    },
    sources: {
      github: { status: gh.status, count: gh.items.length, errors: gh.errors },
      huggingface: { status: hf.status, count: hf.items.length, errors: hf.errors },
      gscWeekly: { status: gsc.status, count: gsc.items.length, sourceFile: gsc.sourceFile, errors: gsc.errors },
    },
    counts: {
      scanned: allRaw.length,
      keptAfterThemeAndSpamGate: scored.length,
      buildNew: buildNew.length,
      updateExisting: updateExisting.length,
      holdVerify: holdVerify.length,
    },
    topBuildNew: buildNew.slice(0, 5),
    updateExisting: updateExisting.slice(0, 5),
    holdVerify: holdVerify.slice(0, 5),
  };

  mkdirSync(outDir, { recursive: true });
  const jsonPath = join(outDir, `${today}.json`);
  const mdPath = join(outDir, `${today}.md`);
  writeFileSync(jsonPath, JSON.stringify(report, null, 2) + '\n');

  const fmtSignal = (x) => {
    if (x.source === 'github') return `${x.signal.stars}★ · ${x.signal.license || 'no-license'}`;
    if (x.source === 'huggingface') return `${x.signal.downloads}dl · ${x.signal.license || 'no-license'}`;
    return `${x.signal.clicks}c/${x.signal.impressions}i · pos ${x.signal.position}`;
  };
  const fmtRow = (x, i) =>
    `| ${i + 1} | **${x.keyword}** | ${x.source} | ${fmtSignal(x)} | ${x.score} | \`${x.recommendedSite}\` | ${x.url ? `[source](${x.url})` : 'GSC query'} | ${x.reason} |`;

  const md = [
    `# DLSS 5 Keyword & Repo Radar — ${today}`,
    '',
    `- Existing coverage scanned: \`dlss5.app\` (${existing.appUrls.length} entries) · \`dlss5nvidia.com\` (${existing.mainUrls.length} sitemap URLs)`,
    `- Sources: GitHub=${gh.status}(${gh.items.length}) · HuggingFace=${hf.status}(${hf.items.length}) · GSC Weekly=${gsc.status}(${gsc.items.length}${gsc.sourceFile ? `, ${gsc.sourceFile}` : ''})`,
    `- Anti-spam filter: ${allRaw.length} raw → ${scored.length} on-topic & clean`,
    '',
    '> Human approval required before writing or publishing. Reply with item numbers (e.g. "做 1、3") after verifying primary sources and licenses.',
    '',
    '## Top 5 — BUILD_NEW (≥ 70, unique, verifiable)',
    ...(report.topBuildNew.length
      ? ['| # | Candidate | Source | Signal | Score | Target Site | Link | Why |', '| --- | --- | --- | --- | --- | --- | --- | --- |', ...report.topBuildNew.map(fmtRow)]
      : ['_No candidates cleared the BUILD_NEW threshold today — good! Do not publish thin filler._']),
    '',
    '## UPDATE_EXISTING (refresh instead of creating duplicate pages)',
    ...(report.updateExisting.length
      ? ['| # | Candidate | Source | Signal | Score | Target Site | Link | Overlap / Action |', '| --- | --- | --- | --- | --- | --- | --- | --- |', ...report.updateExisting.map(fmtRow)]
      : ['_None._']),
    '',
    '## HOLD_VERIFY (needs license / signal check first)',
    ...(report.holdVerify.length
      ? ['| # | Candidate | Source | Signal | Score | Target Site | Link | Hold Reason |', '| --- | --- | --- | --- | --- | --- | --- | --- |', ...report.holdVerify.map(fmtRow)]
      : ['_None._']),
    '',
  ].join('\n');

  writeFileSync(mdPath, md);
  console.log(`RADAR OK: scanned=${allRaw.length} kept=${scored.length} build_new=${report.topBuildNew.length} update=${report.updateExisting.length} hold=${report.holdVerify.length}`);
  console.log(`Wrote:\n  ${mdPath}\n  ${jsonPath}`);
}

main().catch((err) => {
  console.error('RADAR FAILED:', err);
  process.exit(1);
});
