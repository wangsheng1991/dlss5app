#!/usr/bin/env node
/**
 * Automated Live Production Acceptance Verifier (Gate 1: F1–F6)
 * for BOTH www.dlss5.app and www.dlss5nvidia.com.
 *
 * Read-only HTTP verification. Never writes to databases, never spends AI credits,
 * never prints secrets.
 *
 * Usage:
 *   node scripts/verify-live-acceptance.mjs
 *   HTTPS_PROXY=http://127.0.0.1:1082 NODE_USE_ENV_PROXY=1 node scripts/verify-live-acceptance.mjs
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const outDir = join(root, 'docs/acceptance-receipts');
const today = new Date().toISOString().slice(0, 10);

async function fetchText(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'dlss5-live-acceptance/1.0' },
    redirect: 'follow',
    signal: AbortSignal.timeout(20_000),
  });
  const text = await res.text();
  return { status: res.status, ok: res.ok, url: res.url, text };
}

const checks = [];
function record(id, name, pass, detail) {
  checks.push({ id, name, pass: Boolean(pass), detail });
  console.log(`${pass ? '✓' : '✗'} [${id}] ${name} — ${detail}`);
}

async function main() {
  // F1: dlss5.app health endpoint
  const health = await fetchText('https://www.dlss5.app/api/visual-enhance?action=health');
  let healthJson = {};
  try { healthJson = JSON.parse(health.text); } catch { /* handled below */ }
  const f1Pass = health.status === 200 && healthJson.ok === true && healthJson.configured === true && healthJson.dailyFreeLimit === 3;
  record('F1', 'dlss5.app /api/visual-enhance health', f1Pass, `HTTP ${health.status} body=${health.text.slice(0, 180)}`);

  // F2: dlss5.app key static routes, video-enhancer, 3 new guides, GPU conversion, sitemap, RSS
  const appRoutes = [
    'https://www.dlss5.app/en/visual-enhancer',
    'https://www.dlss5.app/zh-CN/visual-enhancer',
    'https://www.dlss5.app/en/video-enhancer',
    'https://www.dlss5.app/zh-CN/video-enhancer',
    'https://www.dlss5.app/zh-TW/video-enhancer',
    'https://www.dlss5.app/en/open-source',
    'https://www.dlss5.app/examples/desktop/dlss5-enhance-desktop.webp',
    'https://www.dlss5.app/en/gpu/rtx4060ti',
    'https://www.dlss5.app/en/compare',
    'https://www.dlss5.app/en/blog/dlss5-autopilot-dlss-5-guide',
    'https://www.dlss5.app/en/blog/dlss-nr-on-intel-dlss-5-guide',
    'https://www.dlss5.app/en/blog/framegen-manager-next-dlss-5-guide',
  ];
  const appRouteResults = await Promise.all(appRoutes.map((u) => fetchText(u)));
  const badAppRoutes = appRouteResults.filter((r) => r.status !== 200).map((r) => `${r.url}(${r.status})`);
  const videoHtmlOk = appRouteResults[2].text.includes('DLSS 5 Video Enhancer') && appRouteResults[2].text.includes('Veyra-NRVideo');
  const openSourceHtmlOk = appRouteResults[5].text.includes('DLSS5-Autopilot') && appRouteResults[5].text.includes('FrameGen-Manager-Next') && appRouteResults[5].text.includes('DLSS5.Enhance-0.3.0-tauri-win-x64-Setup.exe');
  const gpuHtmlOk = appRouteResults[7].text.includes('windows-runnable-today') && appRouteResults[7].text.includes('/video-enhancer');
  const [sitemap, rssEn, rssZh] = await Promise.all([
    fetchText('https://www.dlss5.app/sitemap.xml'),
    fetchText('https://www.dlss5.app/rss.xml'),
    fetchText('https://www.dlss5.app/rss-zh.xml'),
  ]);
  const sitemapUrls = (sitemap.text.match(/<loc>/g) || []).length;
  const rssEnItems = (rssEn.text.match(/<item>/g) || []).length;
  const rssZhItems = (rssZh.text.match(/<item>/g) || []).length;
  const f2Pass =
    badAppRoutes.length === 0 &&
    videoHtmlOk &&
    openSourceHtmlOk &&
    gpuHtmlOk &&
    sitemap.status === 200 &&
    sitemapUrls >= 184 &&
    rssEnItems >= 15 &&
    rssZhItems >= 15;
  record(
    'F2',
    'dlss5.app routes, Wave 1 prerender HTML, sitemap & RSS',
    f2Pass,
    `routes_ok=${appRoutes.length - badAppRoutes.length}/${appRoutes.length} videoHtml=${videoHtmlOk} osHtml=${openSourceHtmlOk} gpuHtml=${gpuHtmlOk} sitemap=${sitemapUrls} rss_en=${rssEnItems} rss_zh=${rssZhItems}${badAppRoutes.length ? ` bad=${badAppRoutes.join(',')}` : ''}`,
  );

  // F3: dlss5.app production JS signatures
  const veHtml = appRouteResults[0].text;
  const appBundlePath = veHtml.match(/\/assets\/index-[A-Za-z0-9_-]+\.js/)?.[0];
  let appBundleText = '';
  if (appBundlePath) appBundleText = (await fetchText(`https://www.dlss5.app${appBundlePath}`)).text;
  const appTokens = [
    '100p5ijchb7',
    'visual_enhancer_upgrade_click',
    'visual_enhancer_quota_reached',
    'quota_gate',
    'result_upsell',
    'video_enhancer_tool_click',
    'video_enhancer_upgrade_click',
    'open_source_scenario_select',
    'windows-runnable-today',
    'windows-quick-matrix',
    'DLSS5-Autopilot-rs.exe',
    'Magpie-v0.13.1-x64.zip',
    'FrameGenManagerNext-2.8.1-win-Setup.exe',
    'Make Blurry Games & Video Windows Crisp',
    'dlss5-enhance-desktop.webp',
    'DLSS5.Enhance-0.3.0-tauri-win-x64-Setup.exe',
    'companion_cta_click',
    'dlss5_app',
    'gpu_checker_result',
    'visual_enhancer_jump_upload',
    'gpu_detail_action_click',
    'sticky_bar',
    'WEBGL_debug_renderer_info',
  ];
  const missingAppTokens = appTokens.filter((t) => !appBundleText.includes(t));
  record(
    'F3',
    'dlss5.app live JS bundle markers',
    Boolean(appBundlePath) && missingAppTokens.length === 0,
    `bundle=${appBundlePath || 'none'} missing=[${missingAppTokens.join(', ')}]`,
  );

  // F4: dlss5nvidia.com key routes + /admin auth boundary
  const mainRoutes = [
    'https://www.dlss5nvidia.com/zh/download',
    'https://www.dlss5nvidia.com/download',
    'https://www.dlss5nvidia.com/login',
    'https://www.dlss5nvidia.com/register',
    'https://www.dlss5nvidia.com/try',
    'https://www.dlss5nvidia.com/pricing',
    'https://www.dlss5nvidia.com/admin',
  ];
  const [mainRouteResults, adminApiAnon] = await Promise.all([
    Promise.all(mainRoutes.map((u) => fetchText(u))),
    fetchText('https://www.dlss5nvidia.com/api/admin/overview'),
  ]);
  const badMainRoutes = mainRouteResults.filter((r) => r.status !== 200).map((r) => `${r.url}(${r.status})`);
  const adminLocked = adminApiAnon.status === 401 || adminApiAnon.status === 403;
  record(
    'F4',
    'dlss5nvidia.com key routes HTTP 200 & /api/admin/overview auth gate',
    badMainRoutes.length === 0 && adminLocked,
    `routes_ok=${mainRoutes.length - badMainRoutes.length}/${mainRoutes.length} adminApiAnon=${adminApiAnon.status}${badMainRoutes.length ? ` bad=${badMainRoutes.join(',')}` : ''}`,
  );

  // F5: dlss5nvidia.com live JS bundle signatures
  const mainIdxPath = mainRouteResults[0].text.match(/\/assets\/index-[A-Za-z0-9_-]+\.js/)?.[0];
  const mainIdxText = mainIdxPath ? (await fetchText(`https://www.dlss5nvidia.com${mainIdxPath}`)).text : '';
  const dlChunk = mainIdxText.match(/assets\/Download-[A-Za-z0-9_-]+\.js/)?.[0];
  const regChunk = mainIdxText.match(/assets\/Register-[A-Za-z0-9_-]+\.js/)?.[0];
  const loginChunk = mainIdxText.match(/assets\/Login-[A-Za-z0-9_-]+\.js/)?.[0];
  const genChunk = mainIdxText.match(/assets\/useGeneration-[A-Za-z0-9_-]+\.js/)?.[0];
  const pricingChunk = mainIdxText.match(/assets\/Pricing-[A-Za-z0-9_-]+\.js/)?.[0];
  const guestTryChunk = mainIdxText.match(/assets\/GuestTry-[A-Za-z0-9_-]+\.js/)?.[0];
  const adminChunk = mainIdxText.match(/assets\/AdminMetrics-[A-Za-z0-9_-]+\.js/)?.[0];

  const [dlJs, regJs, loginJs, genJs, pricingJs, guestTryJs, adminJs] = await Promise.all([
    dlChunk ? fetchText(`https://www.dlss5nvidia.com/${dlChunk}`) : Promise.resolve({ text: '' }),
    regChunk ? fetchText(`https://www.dlss5nvidia.com/${regChunk}`) : Promise.resolve({ text: '' }),
    loginChunk ? fetchText(`https://www.dlss5nvidia.com/${loginChunk}`) : Promise.resolve({ text: '' }),
    genChunk ? fetchText(`https://www.dlss5nvidia.com/${genChunk}`) : Promise.resolve({ text: '' }),
    pricingChunk ? fetchText(`https://www.dlss5nvidia.com/${pricingChunk}`) : Promise.resolve({ text: '' }),
    guestTryChunk ? fetchText(`https://www.dlss5nvidia.com/${guestTryChunk}`) : Promise.resolve({ text: '' }),
    adminChunk ? fetchText(`https://www.dlss5nvidia.com/${adminChunk}`) : Promise.resolve({ text: '' }),
  ]);

  const dlOk = ['已触发下载', '点击查看大图', '免登录传一张自己的图试用'].every((s) => dlJs.text.includes(s));
  const regOk = ['密码至少需要 6 位字符', '免登录直接体验在线试用', 'register_view'].every((s) => regJs.text.includes(s));
  const loginOk = loginJs.text.includes('sendPasswordResetEmail') && loginJs.text.includes('重置密码邮件已发出');
  const genOk = genJs.text.includes('Uploading optimized image') && genJs.text.includes('network_or_put');
  const pricingOk = pricingJs.text.includes('/register?next=%2Fpricing') && pricingJs.text.includes('透明计费');
  const guestTryOk = guestTryJs.text.includes('guest_try_register_click') && guestTryJs.text.includes('Create Free Account') && guestTryJs.text.includes('Check result status');
  const adminOk = adminJs.text.includes('/api/admin/overview') && adminJs.text.includes('acquisitionFunnel');
  const acqOk = mainIdxText.includes('signup_complete') && mainIdxText.includes('acq_page') && mainIdxText.includes('dlss:analytics:first_touch:v1') && mainIdxText.includes('provider_422');
  record(
    'F5',
    'dlss5nvidia.com live JS chunks, money pages & admin scorecard markers',
    dlOk && regOk && loginOk && genOk && pricingOk && guestTryOk && adminOk && acqOk,
    `dl=${dlOk} reg=${regOk} login=${loginOk} upload=${genOk} pricing=${pricingOk}(${pricingChunk || 'none'}) try=${guestTryOk}(${guestTryChunk || 'none'}) admin=${adminOk}(${adminChunk || 'none'}) acq=${acqOk}(${mainIdxPath || 'none'})`,
  );

  // F6: Secret & proprietary-binary safety sanity check
  const combinedPublic = appBundleText + mainIdxText + dlJs.text + regJs.text;
  const leakedSecret = /ALPHANET_API_KEY|BEGIN PRIVATE KEY|sk_live_|Bearer\s+[A-Za-z0-9._-]{20,}/.test(combinedPublic);
  const hostedDll = /href=["'][^"']*nvngx_dlssnr\.dll/i.test(veHtml + mainRouteResults[0].text);
  record(
    'F6',
    'Public bundles safety check (no leaked secrets / no hosted NVIDIA DLL links)',
    !leakedSecret && !hostedDll,
    `leakedSecret=${leakedSecret} hostedDll=${hostedDll}`,
  );

  const failed = checks.filter((c) => !c.pass);
  const verdict = failed.length === 0 ? 'PASS' : 'FAIL';
  const receipt = {
    checkedAt: new Date().toISOString(),
    verdict,
    passed: checks.length - failed.length,
    total: checks.length,
    checks,
  };

  mkdirSync(outDir, { recursive: true });
  const receiptPath = join(outDir, `${today}.json`);
  writeFileSync(receiptPath, JSON.stringify(receipt, null, 2) + '\n');
  console.log(`\nLIVE-ACCEPTANCE: ${receipt.passed}/${receipt.total} passed -> ${verdict}`);
  console.log(`Receipt saved: ${receiptPath}`);
  process.exit(failed.length === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error('LIVE-ACCEPTANCE ERROR:', err);
  process.exit(1);
});
