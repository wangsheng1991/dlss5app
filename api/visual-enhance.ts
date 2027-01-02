import crypto from 'node:crypto';

/**
 * Serverless AlphaNet proxy for dlss5.app Visual Enhancer Online.
 *
 * Keeps ALPHANET_API_KEY strictly on the server (never exposed to browser bundles).
 * Actions:
 *   GET  /api/visual-enhance?action=health
 *   POST /api/visual-enhance?action=upload
 *   POST /api/visual-enhance?action=submit
 *   GET  /api/visual-enhance?action=status&taskId=...
 */

const ENHANCE_MIN_EDGE = 256;
const ENHANCE_MAX_EDGE = 1536;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const MAX_IMAGE_PIXELS = 16_777_216;
const DEFAULT_BASE_URL = 'https://dashboard.alphanetplus.com';
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const DAILY_FREE_LIMIT = Math.max(
  1,
  Number(process.env.VISUAL_ENHANCE_DAILY_LIMIT || process.env.VISUAL_ENHANCE_HOURLY_LIMIT || 3),
);
const UPGRADE_PRICING_URL =
  'https://www.dlss5nvidia.com/pricing?utm_source=dlss5app&utm_medium=quota_gate&utm_campaign=visual_enhancer';

const PRESET_PROMPTS: Record<string, (w: number, h: number) => string> = {
  enhance: (w, h) =>
    `Enhance this photo to ${w} × ${h} pixels: restore realistic detail, texture and sharpness while keeping the composition, framing, lighting and colors identical.`,
  cinematic: () =>
    'Redraw as a cinematic DLSS 5-inspired game-frame visual reference. Preserve composition and avoid text.',
  neon: () =>
    'Redraw as a neon-lit game-character visual reference. Preserve composition and avoid text.',
  concept: () =>
    'Redraw as a polished game concept-art visual reference. Preserve composition and avoid text.',
};

// Lightweight per-instance 24h sliding-window quota guard (best effort on serverless).
const rateBuckets = new Map<string, number[]>();

function consumeDailyQuota(ip: string): { allowed: boolean; remaining: number; limit: number } {
  const now = Date.now();
  const windowMs = 24 * 60 * 60 * 1000;
  const recent = (rateBuckets.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= DAILY_FREE_LIMIT) {
    rateBuckets.set(ip, recent);
    return { allowed: false, remaining: 0, limit: DAILY_FREE_LIMIT };
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  return { allowed: true, remaining: Math.max(0, DAILY_FREE_LIMIT - recent.length), limit: DAILY_FREE_LIMIT };
}

const roundTo16 = (v: number) => Math.max(16, Math.round(v / 16) * 16);
const clampProviderEdge = (v: number) =>
  Math.min(ENHANCE_MAX_EDGE, Math.max(ENHANCE_MIN_EDGE, roundTo16(v)));

function computeOutput(sourceWidth: number, sourceHeight: number, factor: number) {
  let scale = Math.min(factor, ENHANCE_MAX_EDGE / sourceWidth, ENHANCE_MAX_EDGE / sourceHeight);
  if (sourceWidth * scale < ENHANCE_MIN_EDGE || sourceHeight * scale < ENHANCE_MIN_EDGE) {
    scale = Math.min(
      ENHANCE_MAX_EDGE / Math.max(sourceWidth, sourceHeight),
      Math.max(scale, ENHANCE_MIN_EDGE / Math.min(sourceWidth, sourceHeight)),
    );
  }
  return {
    width: clampProviderEdge(sourceWidth * scale),
    height: clampProviderEdge(sourceHeight * scale),
    effectiveFactor: Math.round(scale * 100) / 100,
    clamped: scale < factor,
  };
}

interface ReqLike {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface ResLike {
  status: (code: number) => ResLike;
  setHeader: (name: string, value: string) => void;
  json: (payload: unknown) => void;
  end: () => void;
}

function getHeader(req: ReqLike, name: string): string {
  const raw = req.headers?.[name] ?? req.headers?.[name.toLowerCase()];
  return Array.isArray(raw) ? raw[0] || '' : raw || '';
}

function parseBody(body: unknown): Record<string, unknown> {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      return JSON.parse(body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  if (typeof body === 'object') return body as Record<string, unknown>;
  return {};
}

async function alphaNetRequest(
  path: string,
  opts: { body?: Record<string, unknown>; idempotencyKey?: string } = {},
) {
  const baseUrl = (process.env.ALPHANET_BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, '');
  const apiKey = process.env.ALPHANET_API_KEY || '';
  const response = await fetch(baseUrl + path, {
    method: opts.body === undefined ? 'GET' : 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      ...(opts.idempotencyKey ? { 'Idempotency-Key': opts.idempotencyKey } : {}),
    },
    ...(opts.body === undefined ? {} : { body: JSON.stringify(opts.body) }),
    signal: AbortSignal.timeout(35_000),
    cache: 'no-store',
  });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const errMsg =
      typeof data.error === 'string'
        ? data.error
        : typeof (data.error as { message?: string } | undefined)?.message === 'string'
          ? (data.error as { message: string }).message
          : `Provider error (${response.status})`;
    const err = new Error(errMsg) as Error & { status?: number };
    err.status = response.status;
    throw err;
  }
  return data;
}

export default async function handler(req: ReqLike, res: ResLike) {
  res.setHeader('Cache-Control', 'no-store');
  const rawAction = req.query?.action;
  const action = Array.isArray(rawAction) ? rawAction[0] : rawAction || 'health';
  const configured = Boolean(process.env.ALPHANET_API_KEY?.trim());

  if (action === 'health') {
    return res.status(200).json({
      ok: true,
      configured,
      provider: 'alphanet',
      maxEdge: ENHANCE_MAX_EDGE,
      maxUploadBytes: MAX_UPLOAD_BYTES,
      maxPixels: MAX_IMAGE_PIXELS,
      dailyFreeLimit: DAILY_FREE_LIMIT,
    });
  }

  if (!configured) {
    return res.status(503).json({
      error: 'Live processing is not configured yet on this host. Set ALPHANET_API_KEY in Vercel environment variables.',
      configured: false,
    });
  }

  try {
    const ip = (getHeader(req, 'x-forwarded-for') || getHeader(req, 'x-real-ip') || 'unknown')
      .split(',')[0]
      .trim();

    if (action === 'upload') {
      if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
      const body = parseBody(req.body);
      const fileName = String(body.fileName || '');
      const contentType = String(body.contentType || '');
      const size = Number(body.size);
      const width = Number(body.width);
      const height = Number(body.height);

      if (!/^[\w .-]{1,180}$/.test(fileName)) {
        return res.status(400).json({ error: 'Invalid file name.' });
      }
      if (!ALLOWED_TYPES.has(contentType)) {
        return res.status(400).json({ error: 'Only JPEG, PNG or WebP images are supported.' });
      }
      if (!Number.isSafeInteger(size) || size < 1 || size > MAX_UPLOAD_BYTES) {
        return res.status(400).json({ error: 'Image must be 10 MiB or smaller.' });
      }
      if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1 || width * height > MAX_IMAGE_PIXELS) {
        return res.status(400).json({ error: 'Image resolution must be 16 MP or smaller.' });
      }

      const ticket = await alphaNetRequest('/v1/flux/uploads', {
        body: { model: 'flux-klein', file_name: fileName, content_type: contentType, size },
      });
      return res.status(200).json(ticket);
    }

    if (action === 'submit') {
      if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
      const quota = consumeDailyQuota(ip);
      if (!quota.allowed) {
        return res.status(429).json({
          code: 'quota_exceeded',
          error: `Daily free limit (${quota.limit} images) reached. Upgrade on DLSS5NVIDIA Pro for monthly credits, batch desktop processing and more tools.`,
          quotaLimit: quota.limit,
          quotaRemaining: 0,
          upgradeUrl: UPGRADE_PRICING_URL,
        });
      }

      const body = parseBody(req.body);
      const uploadId = String(body.uploadId || '').trim();
      const mode = String(body.mode || 'enhance');
      const factor = Number(body.factor) === 4 ? 4 : 2;
      const width = Number(body.width);
      const height = Number(body.height);

      if (!uploadId) return res.status(400).json({ error: 'Missing uploadId.' });
      const promptFn = PRESET_PROMPTS[mode];
      if (!promptFn) return res.status(400).json({ error: 'Unknown enhancement mode.' });
      if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1 || width * height > MAX_IMAGE_PIXELS) {
        return res.status(400).json({ error: 'Invalid source image dimensions.' });
      }

      const out = mode === 'enhance'
        ? computeOutput(width, height, factor)
        : computeOutput(width, height, 1);

      const idempotencyKey = `dlss5app:${crypto.randomUUID()}`;
      const accepted = await alphaNetRequest('/v1/tasks/alphanet-flux', {
        idempotencyKey,
        body: {
          model: 'flux-klein',
          prompt: promptFn(out.width, out.height),
          image_ids: [uploadId],
          width: out.width,
          height: out.height,
          seed: 42,
          num_inference_steps: 4,
          output_format: 'webp',
        },
      });

      const taskId = String(accepted.task_id || '');
      if (!taskId) return res.status(502).json({ error: 'Provider did not return a task ID.' });

      return res.status(202).json({
        taskId,
        status: 'QUEUED',
        outputWidth: out.width,
        outputHeight: out.height,
        effectiveFactor: out.effectiveFactor,
        clamped: out.clamped,
        quotaLimit: quota.limit,
        quotaRemaining: quota.remaining,
      });
    }

    if (action === 'status') {
      if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
      const rawTaskId = req.query?.taskId;
      const taskId = Array.isArray(rawTaskId) ? rawTaskId[0] : rawTaskId || '';
      if (!taskId || !/^[A-Za-z0-9_-]{6,128}$/.test(taskId)) {
        return res.status(400).json({ error: 'Invalid taskId.' });
      }

      const task = await alphaNetRequest(`/v1/tasks/${encodeURIComponent(taskId)}?include_result=true`);
      const providerStatus = String(task.status || '');
      if (providerStatus === 'FAILURE') {
        return res.status(200).json({
          taskId,
          status: 'FAILED',
          error: String(task.fail_reason || task.error || 'Processing failed.'),
        });
      }

      const images = (task.result as { images?: Array<{ url?: string; content_type?: string; width?: number; height?: number }> } | undefined)?.images;
      const image = images?.[0];
      if (providerStatus === 'SUCCESS' && image?.url) {
        return res.status(200).json({
          taskId,
          status: 'SUCCEEDED',
          resultUrl: image.url,
          contentType: image.content_type || 'image/webp',
          width: image.width || null,
          height: image.height || null,
        });
      }

      return res.status(200).json({
        taskId,
        status: 'RUNNING',
      });
    }

    return res.status(400).json({ error: 'Unknown action.' });
  } catch (error) {
    const err = error as Error & { status?: number };
    const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 500;
    return res.status(status).json({ error: err.message || 'Internal error.' });
  }
}
