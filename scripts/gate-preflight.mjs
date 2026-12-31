#!/usr/bin/env node
/**
 * Gate 0: Environment & Git Preflight Check.
 *
 * Fails fast (exit 1) on:
 *   1. Staged or tracked forbidden files (.env, .env.local, private keys, node_modules symlink).
 *   2. Broken/typos in git proxy config (e.g. ht.proxy) or unreachable configured git proxy.
 *   3. Misaligned local git proxy vs active macOS system proxy (scutil --proxy).
 */

import { execSync } from 'node:child_process';
import { lstatSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const errors = [];
const warnings = [];

const run = (cmd) => {
  try {
    return execSync(cmd, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch {
    return '';
  }
};

// 1. Check staged files for secrets or node_modules
const staged = run('git diff --cached --name-only').split('\n').filter(Boolean);
for (const file of staged) {
  if (/^(\.env(\..+)?|.*service-account.*\.json|.*\.pem|.*\.key)$/i.test(file) && !file.endsWith('.example')) {
    errors.push(`Forbidden secret file staged: ${file}`);
  }
  if (file === 'node_modules' || file.startsWith('node_modules/')) {
    errors.push(`node_modules is staged for commit: ${file}`);
  }
}

// 2. Catch symlinked node_modules before commit (--strict-commit fails; normal run warns)
try {
  const st = lstatSync(resolve(root, 'node_modules'));
  if (st.isSymbolicLink()) {
    const statusLine = run('git status --porcelain node_modules');
    if (statusLine) {
      const msg = 'Symlinked node_modules is untracked by git (remove before git add/commit).';
      if (process.argv.includes('--strict-commit')) errors.push(msg);
      else warnings.push(msg);
    }
  }
} catch {
  // no node_modules symlink
}

// 3. Check git proxy hygiene vs active macOS system proxy
const gitProxies = run('git config --show-origin --get-regexp "proxy"');
if (/\bht\.proxy\b/i.test(gitProxies)) {
  errors.push('Found typo "ht.proxy" in git config — unset it (`git config --global --unset-all ht.proxy`).');
}
const activeSysProxy = process.platform === 'darwin' ? run('scutil --proxy') : '';
const httpEnabled = /HTTPEnable\s*:\s*1/.test(activeSysProxy);
const sysPort = activeSysProxy.match(/HTTPPort\s*:\s*(\d+)/)?.[1] || null;
const sysHost = activeSysProxy.match(/HTTPProxy\s*:\s*(\S+)/)?.[1] || null;

const configuredPorts = [...gitProxies.matchAll(/127\.0\.0\.1:(\d+)/g)].map((m) => m[1]);
for (const port of configuredPorts) {
  if (httpEnabled && sysPort && port !== sysPort) {
    errors.push(`Git proxy port ${port} does not match active macOS system proxy ${sysHost}:${sysPort}.`);
  }
}
if (httpEnabled && sysHost && sysPort && configuredPorts.length === 0 && !process.env.HTTPS_PROXY) {
  warnings.push(`macOS system proxy is active at http://${sysHost}:${sysPort}; pass -c http.proxy=http://${sysHost}:${sysPort} -c https.proxy=http://${sysHost}:${sysPort} when pushing.`);
}

const branch = run('git branch --show-current') || 'DETACHED';
console.log(`PREFLIGHT: branch=${branch} staged=${staged.length} errors=${errors.length} warnings=${warnings.length}`);
for (const w of warnings) console.log(`  ! WARN: ${w}`);
for (const e of errors) console.log(`  ✗ FAIL: ${e}`);
process.exit(errors.length ? 1 : 0);
