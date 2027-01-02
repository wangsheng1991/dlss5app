import { gpuData } from '../data';

export type GpuEntry = (typeof gpuData.gpus)[number];

export type LocalGpuDetectStatus = 'matched' | 'non_rtx' | 'masked' | 'unsupported';

export interface LocalGpuDetectResult {
  status: LocalGpuDetectStatus;
  rawRenderer: string;
  matchedGpu: GpuEntry | null;
  isLaptop: boolean;
}

const MASKED_RENDERER_PATTERNS = [
  /^apple\s+gpu$/i,
  /^webkit\s+webgl$/i,
  /^mozilla$/i,
  /swiftshader/i,
  /microsoft\s+basic\s+render/i,
  /^mesa\s+llvmpipe/i,
  /^webgl$/i,
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Match a WebGL UNMASKED_RENDERER_WEBGL string against our 31-GPU database.
 * Longer/more specific variants (e.g. "RTX 4070 Ti Super", "RTX 4060 Ti") are
 * tested before base variants ("RTX 4070", "RTX 4060") so suffixes are never truncated.
 */
export function matchRendererToGpu(
  rawRenderer: string,
  gpus: readonly GpuEntry[] = gpuData.gpus,
): LocalGpuDetectResult {
  const cleaned = (rawRenderer || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return { status: 'masked', rawRenderer: '', matchedGpu: null, isLaptop: false };
  }

  const isLaptop = /\b(laptop|mobile|max-q)\b/i.test(cleaned);

  const sortedGpus = [...gpus].sort((a, b) => b.name.length - a.name.length);
  for (const gpu of sortedGpus) {
    const tokens = gpu.name
      .trim()
      .split(/\s+/)
      .map(escapeRegex)
      .join('[\\s\\-_]*');
    const pattern = new RegExp(`(?<![a-z0-9])${tokens}(?![a-z0-9])`, 'i');
    if (pattern.test(cleaned)) {
      return {
        status: 'matched',
        rawRenderer: cleaned,
        matchedGpu: gpu,
        isLaptop,
      };
    }
  }

  if (MASKED_RENDERER_PATTERNS.some(re => re.test(cleaned))) {
    return { status: 'masked', rawRenderer: cleaned, matchedGpu: null, isLaptop };
  }

  return { status: 'non_rtx', rawRenderer: cleaned, matchedGpu: null, isLaptop };
}

/**
 * 100% client-side WebGL GPU detection. Zero network requests, zero server logging.
 * Always releases the temporary WebGL context immediately to avoid GPU context leaks.
 */
export function detectLocalGpu(): LocalGpuDetectResult {
  if (typeof document === 'undefined') {
    return { status: 'unsupported', rawRenderer: '', matchedGpu: null, isLaptop: false };
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl') as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    if (!gl) {
      return { status: 'unsupported', rawRenderer: '', matchedGpu: null, isLaptop: false };
    }

    let rawRenderer = '';
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugExt) {
      const unmasked = gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL);
      if (typeof unmasked === 'string') rawRenderer = unmasked;
    }
    if (!rawRenderer) {
      const fallback = gl.getParameter(gl.RENDERER);
      if (typeof fallback === 'string') rawRenderer = fallback;
    }

    const loseCtx = gl.getExtension('WEBGL_lose_context');
    if (loseCtx) loseCtx.loseContext();

    return matchRendererToGpu(rawRenderer);
  } catch {
    return { status: 'unsupported', rawRenderer: '', matchedGpu: null, isLaptop: false };
  }
}
