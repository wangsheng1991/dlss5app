#!/usr/bin/env node
/**
 * Anti-spam / anti-thin-content quality gate for dlss5.app articles.
 *
 * Enforces:
 *   1. Complete frontmatter (title, title_cn, description >= 50 chars,
 *      description_cn >= 25 chars, valid YYYY-MM-DD date & reviewed).
 *   2. Both ENGLISH and CHINESE sections present and substantive (not thin stubs).
 *   3. At least 1 external https:// primary source link per article.
 *   4. At least 1 internal link to a core hub route (/visual-enhancer, /open-source,
 *      /supported-cards, /games, /compare).
 *   5. No piracy, crack, anti-cheat bypass, or fake "official NVIDIA" claims.
 *   6. No duplicate titles or descriptions across articles.
 *
 * Usage:
 *   npm run check:quality
 */

import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const contentDir = join(root, 'src/content');

const BANNED_CLAIMS = [
  [/\bfree\s+nvngx[_\s]?dlssnr\.dll\s+download\b/i, 'offers proprietary DLL download'],
  [/\bofficial\s+nvidia\s+tool\b/i, 'claims to be an official NVIDIA tool'],
  [/\bbypass\s+anti[-\s]?cheat\b/i, 'anti-cheat bypass claim'],
  [/\bundirected\s+cheat|undetected\s+cheat\b/i, 'cheat promotion'],
  [/\b100%\s+guaranteed\b/i, 'absolute guarantee claim'],
  [/\bcrack(ed)?\s+download\b|\bkeygen\b|\btorrent\b/i, 'piracy wording'],
];

const HUB_LINK_RE = /\/(visual-enhancer|open-source|supported-cards|games|compare)\b/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const k = line.slice(0, idx).trim();
    const v = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
    meta[k] = v;
  }
  return { meta, body: m[2] };
}

const files = readdirSync(contentDir).filter((f) => f.endsWith('.md')).sort();
const seenTitles = new Map();
const seenDescs = new Map();
const failures = [];
const warnings = [];

for (const file of files) {
  const raw = readFileSync(join(contentDir, file), 'utf8');
  const { meta, body } = parseFrontmatter(raw);
  const errs = [];

  for (const field of ['title', 'title_cn', 'description', 'description_cn', 'date', 'reviewed']) {
    if (!meta[field]) errs.push(`missing frontmatter "${field}"`);
  }
  if (meta.description && meta.description.length < 50) errs.push(`description too short (${meta.description.length} < 50)`);
  if (meta.description_cn && meta.description_cn.length < 25) errs.push(`description_cn too short (${meta.description_cn.length} < 25)`);
  if (meta.date && !DATE_RE.test(meta.date)) errs.push(`invalid date "${meta.date}"`);
  if (meta.reviewed && !DATE_RE.test(meta.reviewed)) errs.push(`invalid reviewed "${meta.reviewed}"`);

  if (meta.title) {
    if (seenTitles.has(meta.title)) errs.push(`duplicate title with ${seenTitles.get(meta.title)}`);
    else seenTitles.set(meta.title, file);
  }
  if (meta.description) {
    if (seenDescs.has(meta.description)) errs.push(`duplicate description with ${seenDescs.get(meta.description)}`);
    else seenDescs.set(meta.description, file);
  }

  const split = body.split(/<!--[\s=]*CHINESE VERSION[\s\S]*?-->/i);
  if (split.length < 2) {
    errs.push('missing CHINESE VERSION delimiter');
  } else {
    const enText = split[0].replace(/<!--[\s\S]*?-->/g, '').trim();
    const zhText = split[1].replace(/<!--[\s\S]*?-->/g, '').trim();
    const enWords = enText.split(/\s+/).filter(Boolean).length;
    const zhChars = (zhText.match(/[\u4e00-\u9fff]/g) || []).length;
    if (enWords < 220) errs.push(`EN section too thin (${enWords} words < 220)`);
    if (zhChars < 280) errs.push(`ZH section too thin (${zhChars} CJK chars < 280)`);
  }

  const externalLinks = [...body.matchAll(/https:\/\/[^\s)"'>]+/g)].length;
  if (externalLinks < 1) errs.push('no external https:// source link found');

  if (!HUB_LINK_RE.test(body)) {
    warnings.push(`${file}: no internal link to a hub page (/visual-enhancer, /open-source, /supported-cards, /games, /compare)`);
  }

  for (const [re, label] of BANNED_CLAIMS) {
    if (re.test(raw)) errs.push(`banned claim detected (${label})`);
  }

  if (errs.length) {
    failures.push({ file, errs });
    console.log(`✗ ${file}`);
    for (const e of errs) console.log(`    - ${e}`);
  } else {
    console.log(`✓ ${file} (ext_links=${externalLinks})`);
  }
}

for (const w of warnings) console.log(`! WARN: ${w}`);
console.log(`\nQUALITY-GATE: files=${files.length} failed=${failures.length} warnings=${warnings.length} verdict=${failures.length ? 'FAIL' : 'PASS'}`);
process.exit(failures.length ? 1 : 0);
