import assert from 'node:assert/strict';
import { matchRendererToGpu } from '../src/lib/gpuDetect';
import { buildCompanionUrl, routeToCompanionPage } from '../src/lib/companion';
import { ENHANCE_MAX_EDGE, ENHANCE_MIN_EDGE, enhanceOutput } from '../src/visualEnhancerData';

// 1. WebGL GPU renderer matching — longest/suffix-specific models MUST beat base models
{
  const r4060ti = matchRendererToGpu('ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 Ti Direct3D11 vs_5_0 ps_5_0, D3D11)');
  assert.equal(r4060ti.status, 'matched');
  assert.equal(r4060ti.matchedGpu?.id, 'rtx4060ti', 'RTX 4060 Ti must not collapse to rtx4060');
  assert.equal(r4060ti.isLaptop, false);

  const r4070tisuper = matchRendererToGpu('ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Ti SUPER (0x00002705) Direct3D11)');
  assert.equal(r4070tisuper.status, 'matched');
  assert.equal(r4070tisuper.matchedGpu?.id, 'rtx4070tisuper', 'RTX 4070 Ti SUPER must beat Ti/Super/base');

  const r5070ti = matchRendererToGpu('NVIDIA GeForce RTX 5070 Ti/PCIe/SSE2');
  assert.equal(r5070ti.status, 'matched');
  assert.equal(r5070ti.matchedGpu?.id, 'rtx5070ti', 'RTX 5070 Ti must beat RTX 5070');

  const r3080Laptop = matchRendererToGpu('ANGLE (NVIDIA, NVIDIA GeForce RTX 3080 Laptop GPU Direct3D11 vs_5_0)');
  assert.equal(r3080Laptop.status, 'matched');
  assert.equal(r3080Laptop.matchedGpu?.id, 'rtx3080');
  assert.equal(r3080Laptop.isLaptop, true, 'must flag Laptop GPUs honestly');

  const amd = matchRendererToGpu('ANGLE (AMD, AMD Radeon RX 7900 XTX Direct3D11 vs_5_0 ps_5_0)');
  assert.equal(amd.status, 'non_rtx');
  assert.equal(amd.matchedGpu, null);

  const appleMasked = matchRendererToGpu('Apple GPU');
  assert.equal(appleMasked.status, 'masked');
  assert.equal(appleMasked.matchedGpu, null);

  const empty = matchRendererToGpu('   ');
  assert.equal(empty.status, 'masked');
}

// 2. Route-to-CompanionPage attribution mapping across locales
{
  const cases: Array<[string, string]> = [
    ['/en', 'home'],
    ['/zh-CN/', 'home'],
    ['/en/gpu/rtx4060ti', 'gpu_detail'],
    ['/zh-TW/gpu/rtx5090', 'gpu_detail'],
    ['/en/supported-cards', 'supported_cards'],
    ['/zh-CN/visual-enhancer', 'visual_enhancer'],
    ['/en/video-enhancer', 'video_enhancer'],
    ['/zh-CN/open-source', 'open_source'],
    ['/en/games', 'games'],
    ['/en/compare', 'compare'],
    ['/en/studio', 'studio'],
    ['/en/blog', 'blog_list'],
    ['/zh-CN/blog/dlss5-autopilot-dlss-5-guide', 'blog_post'],
    ['/en/updates', 'updates'],
    ['/en/privacy', 'site_info'],
  ];
  for (const [pathname, expected] of cases) {
    assert.equal(routeToCompanionPage(pathname), expected, `routeToCompanionPage(${pathname})`);
  }
}

// 3. Companion UTM builder invariants
{
  const url = new URL(buildCompanionUrl('/register', { page: 'gpu_detail', placement: 'sticky_bar' }));
  assert.equal(url.origin, 'https://www.dlss5nvidia.com');
  assert.equal(url.pathname, '/register');
  assert.equal(url.searchParams.get('utm_source'), 'dlss5_app');
  assert.equal(url.searchParams.get('utm_medium'), 'referral');
  assert.equal(url.searchParams.get('utm_campaign'), 'gpu_detail');
  assert.equal(url.searchParams.get('utm_content'), 'sticky_bar');
}

// 4. Visual Enhancer provider 256..1536 min/max edge contract
{
  for (const [w, h] of [[64, 64], [128, 128], [160, 90], [5000, 200], [1024, 768]]) {
    const out = enhanceOutput(w, h, 2);
    assert.ok(out.width >= ENHANCE_MIN_EDGE && out.height >= ENHANCE_MIN_EDGE, `${w}x${h} fell below ${ENHANCE_MIN_EDGE}`);
    assert.ok(out.width <= ENHANCE_MAX_EDGE && out.height <= ENHANCE_MAX_EDGE, `${w}x${h} exceeded ${ENHANCE_MAX_EDGE}`);
    assert.equal(out.width % 16, 0);
    assert.equal(out.height % 16, 0);
  }
}

console.log('✓ [unit] growth helpers passed (gpuDetect=7, routeAttribution=15, companionUrl=ok, enhanceMinEdge=5)');
