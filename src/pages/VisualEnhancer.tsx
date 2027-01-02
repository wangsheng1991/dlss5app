import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  RefreshCw,
  Sparkles,
  Upload,
} from 'lucide-react';
import ImageSlider from '../components/ImageSlider';
import { trackEvent } from '../lib/analytics';
import { buildCompanionUrl, trackCompanionClick } from '../lib/companion';
import {
  ENHANCE_FACTORS,
  ENHANCE_MAX_EDGE,
  ENHANCER_PRESETS,
  ENHANCER_SAMPLES,
  MAX_IMAGE_PIXELS,
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_MIB,
  enhanceOutput,
  getVisualEnhancerFaq,
  type EnhanceFactor,
  type EnhancerMode,
} from '../visualEnhancerData';

const canonicalHost = 'https://www.dlss5.app';
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const DEFAULT_DAILY_FREE_LIMIT = 3;

const todayQuotaKey = () => `dlss5app:ve:daily:${new Date().toISOString().slice(0, 10)}`;

function readLocalDailyUsed(): number {
  try {
    const raw = window.localStorage.getItem(todayQuotaKey());
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

function writeLocalDailyUsed(count: number) {
  try {
    window.localStorage.setItem(todayQuotaKey(), String(Math.max(0, Math.floor(count))));
  } catch {
    // ignore private-mode storage errors
  }
}

const pricingUrl = (placement: 'quota_gate' | 'result_upsell' | 'quota_pill') =>
  buildCompanionUrl('/pricing', { page: 'visual_enhancer', placement });
const registerUrl = (placement: 'quota_gate' | 'result_upsell' | 'quota_pill' | 'hero_cta') =>
  buildCompanionUrl('/register', { page: 'visual_enhancer', placement });

type JobPhase = 'idle' | 'uploading' | 'queued' | 'running' | 'succeeded' | 'failed';

export default function VisualEnhancer() {
  const { lang = 'en' } = useParams<{ lang: string }>();
  const locale: 'en' | 'zh-CN' | 'zh-TW' =
    lang === 'zh-TW' || lang === 'zh-HK' ? 'zh-TW' : lang.startsWith('zh') ? 'zh-CN' : 'en';
  const isEn = locale === 'en';
  const isTw = locale === 'zh-TW';

  // Instant built-in examples state
  const [activeSampleId, setActiveSampleId] = useState(ENHANCER_SAMPLES[0].id);
  const activeSample = useMemo(
    () => ENHANCER_SAMPLES.find(item => item.id === activeSampleId) || ENHANCER_SAMPLES[0],
    [activeSampleId],
  );

  // Live API health state
  const [apiStatus, setApiStatus] = useState<'checking' | 'ready' | 'unconfigured' | 'offline'>('checking');
  const [dailyLimit, setDailyLimit] = useState(DEFAULT_DAILY_FREE_LIMIT);
  const [dailyUsed, setDailyUsed] = useState(() => (typeof window !== 'undefined' ? readLocalDailyUsed() : 0));
  const [quotaReached, setQuotaReached] = useState(false);

  // Own-image upload & processing state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);
  const [mode, setMode] = useState<EnhancerMode>('cinematic');
  const [factor, setFactor] = useState<EnhanceFactor>(2);
  const [phase, setPhase] = useState<JobPhase>('idle');
  const [taskId, setTaskId] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [autoResizedNote, setAutoResizedNote] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/visual-enhance?action=health', { cache: 'no-store' })
      .then(async res => {
        if (!res.ok) return null;
        return (await res.json()) as { configured?: boolean; dailyFreeLimit?: number };
      })
      .then(data => {
        if (cancelled) return;
        if (!data) setApiStatus('offline');
        else {
          setApiStatus(data.configured ? 'ready' : 'unconfigured');
          if (typeof data.dailyFreeLimit === 'number' && data.dailyFreeLimit >= 1) {
            setDailyLimit(data.dailyFreeLimit);
          }
        }
      })
      .catch(() => {
        if (!cancelled) setApiStatus('offline');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!file) {
      setPreviewUrl('');
      setDims(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    const img = new Image();
    img.onload = () => {
      setDims({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const targetOutput = useMemo(() => {
    if (!dims) return null;
    return enhanceOutput(dims.width, dims.height, mode === 'enhance' ? factor : (1 as EnhanceFactor));
  }, [dims, mode, factor]);

  const handleFilePicked = (candidate: File | undefined | null) => {
    if (!candidate) return;
    setErrorMsg('');
    setAutoResizedNote('');
    setResultUrl('');
    setTaskId('');
    setPhase('idle');

    if (!ALLOWED_TYPES.includes(candidate.type)) {
      setErrorMsg(
        isEn
          ? 'Please choose a JPEG, PNG or WebP image.'
          : isTw
            ? '請選擇 JPEG、PNG 或 WebP 格式圖片。'
            : '请选择 JPEG、PNG 或 WebP 格式图片。',
      );
      return;
    }

    const probeUrl = URL.createObjectURL(candidate);
    const img = new Image();
    img.onload = async () => {
      URL.revokeObjectURL(probeUrl);
      const origW = img.naturalWidth;
      const origH = img.naturalHeight;
      const overPixels = origW * origH > MAX_IMAGE_PIXELS;
      const overBytes = candidate.size > MAX_UPLOAD_BYTES;

      if (!overPixels && !overBytes) {
        setFile(candidate);
        trackEvent('visual_enhancer_image_selected', { locale, resized: false });
        return;
      }

      // Auto-downscale oversized photos (> 16 MP or > 10 MiB) locally so users never hit upload rejections.
      let scale = 1;
      if (overPixels) scale = Math.sqrt((MAX_IMAGE_PIXELS * 0.94) / (origW * origH));
      if (overBytes && scale > 0.85) scale = Math.min(scale, Math.sqrt((MAX_UPLOAD_BYTES * 0.72) / candidate.size));
      const targetW = Math.max(1, Math.floor(origW * scale));
      const targetH = Math.max(1, Math.floor(origH * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setErrorMsg(isEn ? `Image exceeds ${MAX_UPLOAD_MIB} MiB / 16 MP.` : isTw ? `圖片超過 ${MAX_UPLOAD_MIB} MiB / 16 MP 上限。` : `图片超过 ${MAX_UPLOAD_MIB} MiB / 16 MP 上限。`);
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      for (const quality of [0.9, 0.82, 0.72]) {
        const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
        if (blob && blob.size > 0 && blob.size <= MAX_UPLOAD_BYTES) {
          const base = candidate.name.replace(/\.[^.]+$/, '') || 'dlss5app-input';
          setFile(new File([blob], `${base}.jpg`, { type: 'image/jpeg' }));
          setAutoResizedNote(
            isEn
              ? `Auto-optimized from ${origW}×${origH} to ${targetW}×${targetH} for reliable upload.`
              : isTw
                ? `已自動從 ${origW}×${origH} 最佳化為 ${targetW}×${targetH} 以提升上傳成功率。`
                : `已自动从 ${origW}×${origH} 优化为 ${targetW}×${targetH} 以避免上传失败。`,
          );
          trackEvent('visual_enhancer_image_selected', { locale, resized: true });
          return;
        }
      }
      setErrorMsg(
        isEn
          ? `Image exceeds the ${MAX_UPLOAD_MIB} MiB / 16 MP limit even after compression.`
          : isTw
            ? `壓縮後仍超過 ${MAX_UPLOAD_MIB} MiB / 16 MP 上限，請換一張較小圖片。`
            : `压缩后仍超过 ${MAX_UPLOAD_MIB} MiB / 16 MP 上限，请换一张较小图片。`,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(probeUrl);
      setErrorMsg(isEn ? 'Could not read image dimensions.' : isTw ? '無法讀取圖片尺寸。' : '无法读取图片尺寸。');
    };
    img.src = probeUrl;
  };

  useEffect(() => {
    if (!taskId || (phase !== 'queued' && phase !== 'running')) return;
    let cancelled = false;
    let timer: number | undefined;
    const startedAt = Date.now();

    const poll = async () => {
      if (cancelled) return;
      if (Date.now() - startedAt > 120_000) {
        setPhase('failed');
        setErrorMsg(
          isEn
            ? 'Processing is taking longer than expected. Click retry to check again.'
            : isTw
              ? '處理時間超過預期，請點擊重試或重新查詢狀態。'
              : '处理时间超过预期，请点击重试或重新查询状态。',
        );
        return;
      }
      try {
        const res = await fetch(`/api/visual-enhance?action=status&taskId=${encodeURIComponent(taskId)}`, {
          cache: 'no-store',
        });
        const data = (await res.json()) as {
          status?: string;
          resultUrl?: string;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok) throw new Error(data.error || 'Status check failed');
        if (data.status === 'SUCCEEDED' && data.resultUrl) {
          setResultUrl(data.resultUrl);
          setPhase('succeeded');
          trackEvent('visual_enhancer_success', { locale, mode });
          return;
        }
        if (data.status === 'FAILED') {
          setPhase('failed');
          setErrorMsg(data.error || (isEn ? 'Processing failed.' : isTw ? '處理失敗。' : '处理失败。'));
          return;
        }
        setPhase('running');
        timer = window.setTimeout(poll, 2200);
      } catch (err) {
        if (cancelled) return;
        setPhase('failed');
        setErrorMsg(err instanceof Error ? err.message : 'Status check failed.');
      }
    };

    timer = window.setTimeout(poll, 1600);
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [taskId, phase, isEn, isTw]);

  const remainingFree = Math.max(0, dailyLimit - dailyUsed);
  const isQuotaBlocked = quotaReached || remainingFree <= 0;

  const handleSubmit = async () => {
    if (!file || !dims || apiStatus !== 'ready') return;
    if (isQuotaBlocked) {
      setQuotaReached(true);
      trackEvent('visual_enhancer_quota_reached', { locale, mode, source: 'client' });
      return;
    }
    setErrorMsg('');
    setResultUrl('');
    setPhase('uploading');

    try {
      const safeExt = file.type === 'image/png' ? 'png' : file.type === 'image/jpeg' ? 'jpg' : 'webp';
      const uploadRes = await fetch('/api/visual-enhance?action=upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: `dlss5app-input.${safeExt}`,
          contentType: file.type,
          size: file.size,
          width: dims.width,
          height: dims.height,
        }),
      });
      const ticket = (await uploadRes.json()) as {
        file_id?: string;
        upload_url?: string;
        headers?: Record<string, string>;
        error?: string;
      };
      if (!uploadRes.ok || !ticket.file_id || !ticket.upload_url) {
        throw new Error(ticket.error || 'Could not create upload ticket.');
      }

      let putOk = false;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const putRes = await fetch(ticket.upload_url, {
            method: 'PUT',
            headers: ticket.headers || { 'Content-Type': file.type },
            body: file,
          });
          if (putRes.ok) {
            putOk = true;
            break;
          }
        } catch {
          // retry once on transient network hiccup
        }
        if (attempt === 0) await new Promise(r => setTimeout(r, 1200));
      }
      if (!putOk) {
        trackEvent('visual_enhancer_upload_failure', { locale, mode });
        throw new Error(
          isEn
            ? 'Image upload was interrupted by a network issue. Click retry or try a smaller image.'
            : isTw
              ? '網路波動導致圖片上傳中斷，請點擊重試或換一張較小圖片。'
              : '网络波动导致图片上传中断，请点击重试或换一张较小图片。',
        );
      }
      trackEvent('visual_enhancer_upload_success', { locale, mode });

      const submitRes = await fetch('/api/visual-enhance?action=submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uploadId: ticket.file_id,
          mode,
          factor,
          width: dims.width,
          height: dims.height,
        }),
      });
      const job = (await submitRes.json()) as {
        taskId?: string;
        code?: string;
        error?: string;
        quotaLimit?: number;
        quotaRemaining?: number;
      };
      if (submitRes.status === 429 || job.code === 'quota_exceeded') {
        const limit = typeof job.quotaLimit === 'number' ? job.quotaLimit : dailyLimit;
        setDailyLimit(limit);
        setDailyUsed(limit);
        writeLocalDailyUsed(limit);
        setQuotaReached(true);
        setPhase('idle');
        trackEvent('visual_enhancer_quota_reached', { locale, mode, source: 'server_429' });
        return;
      }
      if (!submitRes.ok || !job.taskId) {
        throw new Error(job.error || 'Could not start processing task.');
      }

      const nextUsed =
        typeof job.quotaRemaining === 'number'
          ? Math.max(dailyUsed + 1, (job.quotaLimit || dailyLimit) - job.quotaRemaining)
          : dailyUsed + 1;
      setDailyUsed(nextUsed);
      writeLocalDailyUsed(nextUsed);
      setTaskId(job.taskId);
      setPhase('queued');
    } catch (err) {
      setPhase('failed');
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Could not process this image.'
            : isTw
              ? '無法處理此圖片。'
              : '无法处理此图片。',
      );
    }
  };

  const downloadImage = async (url: string, fileName: string) => {
    trackEvent('visual_enhancer_download', { locale, mode });
    setDownloading(true);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(objUrl), 1000);
    } catch {
      window.open(url, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloading(false);
    }
  };

  const resetOwn = () => {
    setFile(null);
    setResultUrl('');
    setTaskId('');
    setPhase('idle');
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleJumpToUpload = () => {
    trackEvent('visual_enhancer_jump_upload', { locale });
    document.getElementById('own-image')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const heading = isEn
    ? 'DLSS 5 Visual Online'
    : isTw
      ? 'DLSS 5 Visual Online 線上視覺增強器'
      : 'DLSS 5 Visual Online 在线视觉增强器';
  const title = isEn
    ? 'DLSS 5 Visual Online — Free Enhancer & Style Converter | Neural Architect'
    : isTw
      ? 'DLSS 5 Visual Online 線上視覺增強器 — 免費範例與即時對比 | Neural Architect'
      : 'DLSS 5 Visual Online 在线视觉增强器 — 免费示例与实时对比 | Neural Architect';
  const description = isEn
    ? 'Use DLSS 5 Visual Online directly in your browser: 7 interactive style-conversion & visual-enhancement comparisons plus upload, enhance (up to 1536 px), compare and download.'
    : isTw
      ? '直接在瀏覽器使用 DLSS 5 Visual Online：內建 7 組風格轉換與畫質增強對比滑桿，支援上傳圖片（最長邊 1536 px）增強、對比與下載。'
      : '直接在浏览器使用 DLSS 5 Visual Online：内置 7 组风格转换与画质增强对比滑块，支持上传图片（最长边 1536 px）增强、对比与下载。';

  const faqs = getVisualEnhancerFaq(locale);
  const busy = phase === 'uploading' || phase === 'queued' || phase === 'running';

  return (
    <main className="pt-16 px-6 pb-24">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`${canonicalHost}/${locale}/visual-enhancer`} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${canonicalHost}/${locale}/visual-enhancer`} />
        <meta property="og:image" content={`${canonicalHost}/og/dlss5-visual-preview-og.jpg`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={`${canonicalHost}/og/dlss5-visual-preview-og.jpg`} />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Organization',
                '@id': `${canonicalHost}/#organization`,
                name: 'DLSS 5 GPU Evidence Checker',
                url: `${canonicalHost}/`,
              },
              {
                '@type': 'WebApplication',
                name: heading,
                description,
                url: `${canonicalHost}/${locale}/visual-enhancer`,
                applicationCategory: 'MultimediaApplication',
                operatingSystem: 'Web',
                isAccessibleForFree: true,
                offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
                publisher: { '@id': `${canonicalHost}/#organization` },
              },
              {
                '@type': 'FAQPage',
                mainEntity: faqs.map(([name, text]) => ({
                  '@type': 'Question',
                  name,
                  acceptedAnswer: { '@type': 'Answer', text },
                })),
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: isEn ? 'Home' : isTw ? '首頁' : '首页', item: `${canonicalHost}/${locale}` },
                  { '@type': 'ListItem', position: 2, name: isEn ? 'DLSS 5 Visual Online' : isTw ? 'DLSS 5 Visual Online' : 'DLSS 5 Visual Online', item: `${canonicalHost}/${locale}/visual-enhancer` },
                ],
              },
            ],
          })}
        </script>
      </Helmet>

      <div className="mx-auto max-w-6xl space-y-14">
        <nav aria-label={isEn ? 'Breadcrumb' : isTw ? '麵包屑' : '面包屑'} className="text-sm text-on-surface-variant">
          <Link className="text-primary underline" to={`/${lang}`}>{isEn ? 'Home' : isTw ? '首頁' : '首页'}</Link>
          <span className="px-2">/</span>
          <span>DLSS 5 Visual Online</span>
        </nav>

        <header className="max-w-4xl space-y-4">
          <p className="text-primary text-xs font-bold tracking-[0.2em] uppercase">
            {isEn ? 'DLSS 5 GAME CHARACTER & FRAME STYLE CONVERSION' : isTw ? 'DLSS 5 遊戲角色與畫面風格轉換' : 'DLSS 5 游戏角色与画面风格转换'}
          </p>
          <h1 className="text-4xl md:text-6xl font-headline font-bold tracking-tight">{heading}</h1>
          <p className="text-on-surface-variant text-lg leading-relaxed">
            {isEn
              ? 'No RTX 50 yet? Preview DLSS 5-inspired lighting, materials and character redraws directly on your own game screenshots in the browser — 7 interactive examples plus 3 free no-login runs/day.'
              : isTw
                ? '還沒換 RTX 50 顯示卡？直接上傳你的遊戲角色或截圖，在瀏覽器即時預覽 DLSS 5 風格光影與材質重繪——內建 7 組對比滑桿，免登入每日免費體驗 3 次。'
                : '还没换 RTX 50 显卡？直接上传你的游戏角色或截图，在浏览器实时预览 DLSS 5 风格光影与材质重绘——内置 7 组对比滑块，免登录每日免费体验 3 次。'}
          </p>
          <p className="text-sm text-on-surface-variant/80">
            {isEn
              ? 'Independent browser neural redraw — not an official NVIDIA product or in-game DLSS 5 runtime.'
              : isTw
                ? '獨立瀏覽器神經重繪參考，非 NVIDIA 官方產品，也不執行遊戲內 DLSS 5 執行階段。'
                : '独立浏览器神经重绘参考，非 NVIDIA 官方产品，也不运行游戏内 DLSS 5 运行时。'}
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleJumpToUpload}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-on-primary font-headline font-bold text-sm hover:opacity-90 active:scale-95 transition-all shadow-[0_0_20px_rgba(75,226,119,0.25)]"
            >
              <Upload className="w-4 h-4" />
              <span>
                {isEn
                  ? `Upload Your Game Screenshot (${remainingFree} Free Today)`
                  : isTw
                    ? `上傳你的遊戲截圖（今日剩餘 ${remainingFree} 次免費）`
                    : `上传你的游戏截图（今日剩余 ${remainingFree} 次免费）`}
              </span>
              <ArrowDown className="w-4 h-4" />
            </button>
            <a
              href={registerUrl('hero_cta')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackEvent('visual_enhancer_upgrade_click', { placement: 'hero_cta', locale, mode });
                trackCompanionClick({ page: 'visual_enhancer', placement: 'hero_cta', target: 'register', locale, detail: mode });
              }}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-primary/50 bg-primary/10 text-primary font-headline font-bold text-sm hover:bg-primary hover:text-on-primary transition-colors"
            >
              <span>{isEn ? 'Claim 10 Free Credits (Full Studio)' : isTw ? '免費領 10 點（更多角色風格）' : '免费领 10 点（更多角色风格）'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <Link
              to={`/${lang}/open-source`}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-outline-variant/35 bg-surface-container-low text-white/90 font-headline font-semibold text-sm hover:border-primary/50 hover:text-primary transition-colors"
            >
              <span>{isEn ? 'Windows Tools Hub →' : isTw ? 'Windows 精品工具中心 →' : 'Windows 精品工具中心 →'}</span>
            </Link>
          </div>
        </header>

        {/* Section 1: Instant built-in interactive examples */}
        <section aria-labelledby="instant-examples" className="rounded-3xl border border-primary/25 bg-surface-container-low p-6 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 id="instant-examples" className="text-2xl md:text-3xl font-headline font-bold text-white flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-primary" />
                {isEn ? 'Try built-in examples instantly' : isTw ? '免登入直接體驗內建範例' : '免登录直接体验内置示例'}
              </h2>
              <p className="text-sm text-on-surface-variant">
                {isEn
                  ? 'Drag the slider left and right (or use arrow keys) to inspect lighting, material and edge detail.'
                  : isTw
                    ? '左右拖曳滑桿（或使用方向鍵）檢視光照、材質與邊緣細節變化。'
                    : '左右拖动滑块（或使用方向键）查看光照、材质与边缘细节变化。'}
              </p>
            </div>
            <button
              type="button"
              disabled={downloading}
              onClick={() => void downloadImage(activeSample.after, activeSample.downloadName)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-on-primary font-headline font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-60 self-start"
            >
              <Download className="w-4 h-4" />
              {isEn ? 'Download result' : isTw ? '下載結果' : '下载结果'}
            </button>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label={isEn ? 'Built-in examples' : isTw ? '內建範例' : '内置示例'}>
            {ENHANCER_SAMPLES.map(sample => {
              const active = sample.id === activeSample.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveSampleId(sample.id)}
                  className={`px-3.5 py-2 rounded-full text-xs font-headline font-bold border transition-colors ${
                    active
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container text-on-surface-variant border-outline-variant/30 hover:border-primary/50 hover:text-white'
                  }`}
                >
                  {sample.label[locale]}
                </button>
              );
            })}
          </div>

          <ImageSlider
            lowRes={activeSample.before}
            highRes={activeSample.after}
            alt={activeSample.label[locale]}
            inputLabel={isEn ? 'Input' : isTw ? '原圖' : '原图'}
            outputLabel={isEn ? 'Enhanced' : isTw ? '增強後' : '增强后'}
            compareLabel={activeSample.label[locale]}
            initialAspectRatio={1.5}
            lockAspectRatio
          />

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-on-surface-variant">
            <p>{activeSample.note[locale]}</p>
            <span className="px-2.5 py-1 rounded-full bg-white/5 border border-outline-variant/25 text-xs font-semibold">
              {activeSample.category[locale]}
            </span>
          </div>
        </section>

        {/* Section 2: Upload & Enhance Your Own Image */}
        <section id="own-image" aria-labelledby="own-image-heading" className="rounded-3xl border border-outline-variant/30 bg-surface-container-low p-6 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 id="own-image-heading" className="text-2xl md:text-3xl font-headline font-bold text-white">
                {isEn ? 'Enhance or redraw your own image' : isTw ? '上傳並處理自己的圖片' : '上传并处理自己的图片'}
              </h2>
              <p className="text-sm text-on-surface-variant">
                {isEn
                  ? `JPEG, PNG or WebP · up to ${MAX_UPLOAD_MIB} MiB · up to 16 MP · output capped at ${ENHANCE_MAX_EDGE} px.`
                  : isTw
                    ? `支援 JPEG、PNG、WebP · 最大 ${MAX_UPLOAD_MIB} MiB · 最高 16 MP · 輸出最長邊上限 ${ENHANCE_MAX_EDGE} px。`
                    : `支持 JPEG、PNG、WebP · 最大 ${MAX_UPLOAD_MIB} MiB · 最高 16 MP · 输出最长边上限 ${ENHANCE_MAX_EDGE} px。`}
              </p>
            </div>
            <div className="min-h-[28px] flex items-center self-start">
              {apiStatus === 'ready' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/15 border border-primary/40 text-primary text-xs font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isEn ? 'Live API online' : isTw ? '線上處理已就緒' : '在线处理已就绪'}
                </span>
              ) : apiStatus === 'checking' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-outline-variant/25 text-on-surface-variant text-xs font-bold">
                  {isEn ? 'Checking API…' : isTw ? '檢查服務狀態…' : '检查服务状态…'}
                </span>
              ) : null}
            </div>
          </div>

          {(apiStatus === 'unconfigured' || apiStatus === 'offline') && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {apiStatus === 'unconfigured'
                    ? (isEn
                        ? 'Live processing is temporarily paused on this preview deployment. All 7 built-in examples above remain fully interactive.'
                        : isTw
                          ? '目前預覽環境暫停處理自訂上傳圖片。上方 7 組內建範例仍可完整互動體驗。'
                          : '当前预览环境暂未启用自定义上传处理。上方 7 组内置示例仍可流畅体验。')
                    : (isEn
                        ? 'The live processing endpoint is unreachable in this preview environment. Try again shortly or use the hosted enhancer.'
                        : isTw
                          ? '目前環境暫時無法連線至後端處理介面，請稍後重試或使用託管增強頁。'
                          : '当前环境暂时无法连接到后端处理接口，请稍后重试或使用托管增强页。')}
                </p>
              </div>
              <a
                href={buildCompanionUrl('/visual-enhancer', { page: 'visual_enhancer', placement: 'inline_link' })}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCompanionClick({ page: 'visual_enhancer', placement: 'inline_link', target: 'visual-enhancer', locale })}
                className="inline-flex items-center gap-1.5 shrink-0 px-4 py-2 rounded-xl bg-amber-300 text-black font-headline font-bold text-xs hover:opacity-90"
              >
                {isEn ? 'Open hosted enhancer' : isTw ? '前往託管增強頁' : '打开托管增强页'}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Mode selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ENHANCER_PRESETS.map(preset => {
              const active = mode === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  disabled={busy}
                  onClick={() => setMode(preset.id)}
                  className={`rounded-2xl border p-4 text-left transition-colors disabled:opacity-60 ${
                    active
                      ? 'border-primary bg-primary/10'
                      : 'border-outline-variant/25 bg-surface-container hover:border-primary/40'
                  }`}
                >
                  <p className={`font-headline font-bold text-sm ${active ? 'text-primary' : 'text-white'}`}>
                    {preset.label[locale]}
                  </p>
                  <p className="mt-1.5 text-xs text-on-surface-variant leading-relaxed">
                    {preset.desc[locale]}
                  </p>
                </button>
              );
            })}
          </div>

          {mode === 'enhance' && (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="text-on-surface-variant font-medium">
                {isEn ? 'Target scale:' : isTw ? '目標縮放：' : '目标缩放：'}
              </span>
              {ENHANCE_FACTORS.map(f => (
                <button
                  key={f}
                  type="button"
                  disabled={busy}
                  onClick={() => setFactor(f)}
                  className={`px-3.5 py-1.5 rounded-full border font-headline font-bold text-xs transition-colors ${
                    factor === f
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container text-on-surface-variant border-outline-variant/30 hover:text-white'
                  }`}
                >
                  {f}×
                </button>
              ))}
              {dims && targetOutput && (
                <span className="text-xs text-on-surface-variant">
                  {dims.width}×{dims.height} → <strong className="text-white">{targetOutput.width}×{targetOutput.height}</strong>
                  {targetOutput.clamped && (
                    <span className="ml-1.5 text-amber-300">
                      ({isEn ? `clamped to ${ENHANCE_MAX_EDGE}px max` : isTw ? `受 ${ENHANCE_MAX_EDGE}px 上限限制` : `受 ${ENHANCE_MAX_EDGE}px 上限限制`})
                    </span>
                  )}
                </span>
              )}
              {autoResizedNote && (
                <span className="text-xs text-primary">{autoResizedNote}</span>
              )}
            </div>
          )}

          {/* Upload dropzone */}
          {!resultUrl && (
            <button
              type="button"
              disabled={busy}
              onDragOver={e => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={e => {
                e.preventDefault();
                setDragActive(false);
                handleFilePicked(e.dataTransfer.files?.[0]);
              }}
              onClick={() => !busy && fileInputRef.current?.click()}
              className={`w-full rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-colors disabled:cursor-not-allowed ${
                dragActive
                  ? 'border-primary bg-primary/10'
                  : 'border-outline-variant/40 bg-surface-container/60 hover:border-primary/50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={busy}
                className="hidden"
                onChange={e => handleFilePicked(e.target.files?.[0])}
              />
              {previewUrl ? (
                <div className="space-y-4">
                  <img
                    src={previewUrl}
                    alt={isEn ? 'Selected source preview' : isTw ? '已選圖片預覽' : '已选图片预览'}
                    className="max-h-72 mx-auto rounded-xl object-contain"
                  />
                  <p className="text-xs text-on-surface-variant">
                    {file?.name} {dims ? `· ${dims.width} × ${dims.height} px` : ''} ·{' '}
                    {file ? `${(file.size / 1024 / 1024).toFixed(2)} MiB` : ''}
                  </p>
                </div>
              ) : (
                <div className="space-y-2 py-4">
                  <Upload className="w-8 h-8 text-primary mx-auto" />
                  <p className="font-headline font-bold text-white">
                    {isEn ? 'Drop an image here or click to browse' : isTw ? '拖曳圖片到此處，或點擊選擇檔案' : '拖拽图片到此处，或点击选择文件'}
                  </p>
                  <p className="text-xs text-on-surface-variant">
                    JPEG · PNG · WebP · ≤ {MAX_UPLOAD_MIB} MiB · ≤ 16 MP
                  </p>
                </div>
              )}
            </button>
          )}

          {errorMsg && (
            <p role="alert" className="text-sm text-error bg-error/10 border border-error/30 rounded-xl px-4 py-3">
              {errorMsg}
            </p>
          )}

          {busy && (
            <div role="status" className="flex items-center gap-3 text-sm text-primary bg-primary/10 border border-primary/30 rounded-xl px-4 py-3">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>
                {phase === 'uploading'
                  ? (isEn ? 'Uploading your image…' : isTw ? '正在上傳圖片…' : '正在上传图片…')
                  : (isEn ? 'Running neural visual processing…' : isTw ? '正在執行視覺增強處理…' : '正在执行视觉增强处理…')}
              </span>
            </div>
          )}

          {/* Free daily quota pill + Pro shortcut */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant/25 bg-surface-container/60 px-4 py-2.5 text-xs">
            <span className="text-on-surface-variant">
              {isEn ? (
                <>
                  Free browser quota today (no login):{' '}
                  <strong className={remainingFree > 0 ? 'text-primary' : 'text-amber-300'}>
                    {remainingFree} / {dailyLimit} left
                  </strong>
                </>
              ) : isTw ? (
                <>
                  今日免登入免費體驗額度：{' '}
                  <strong className={remainingFree > 0 ? 'text-primary' : 'text-amber-300'}>
                    剩餘 {remainingFree} / {dailyLimit} 次
                  </strong>
                </>
              ) : (
                <>
                  今日免登录免费体验额度：{' '}
                  <strong className={remainingFree > 0 ? 'text-primary' : 'text-amber-300'}>
                    剩余 {remainingFree} / {dailyLimit} 次
                  </strong>
                </>
              )}
            </span>
            <a
              href={pricingUrl('quota_pill')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                trackEvent('visual_enhancer_upgrade_click', { placement: 'quota_pill', locale, mode });
                trackCompanionClick({ page: 'visual_enhancer', placement: 'quota_pill', target: 'pricing', locale, detail: mode });
              }}
              className="inline-flex items-center gap-1 font-headline font-bold text-primary hover:underline"
            >
              {isEn ? 'Need batch / higher limits? DLSS5NVIDIA Pro' : isTw ? '需要批量 / 更多額度？查看 Pro 方案' : '需要批量 / 更多额度？查看 Pro 方案'}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {isQuotaBlocked && !resultUrl && (
            <div
              role="region"
              aria-label={isEn ? 'Upgrade for more credits' : isTw ? '升級以獲取更多額度' : '升级以获取更多额度'}
              className="rounded-2xl border border-primary/40 bg-primary/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <p className="font-headline font-bold text-white text-base">
                  {isEn
                    ? `You’ve used all ${dailyLimit} free no-login runs for today`
                    : isTw
                      ? `今日 ${dailyLimit} 次免登入免費體驗已用完`
                      : `今日 ${dailyLimit} 次免登录免费体验已用完`}
                </p>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {isEn
                    ? 'Unlock monthly credits, batch desktop processing (DLSS5 Enhance), portrait retouch, background cutout and higher-volume runs on our companion billing portal.'
                    : isTw
                      ? '前往主站會員中心解鎖月度額度、Windows / macOS 批量桌面工具、人物精修、去背與更多 AI 影像工具。'
                      : '前往主站会员中心解锁月度额度、Windows / macOS 批量桌面工具、人物精修、抠图与更多 AI 影像工具。'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <a
                  href={registerUrl('quota_gate')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    trackEvent('visual_enhancer_upgrade_click', { placement: 'quota_gate_register', locale, mode });
                    trackCompanionClick({ page: 'visual_enhancer', placement: 'quota_gate', target: 'register', locale, detail: mode });
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-on-primary font-headline font-bold text-sm hover:opacity-90"
                >
                  {isEn ? 'Free Account (10 Credits)' : isTw ? '免費註冊領 10 點' : '免费注册领 10 点'}
                  <ExternalLink className="w-4 h-4" />
                </a>
                <a
                  href={pricingUrl('quota_gate')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    trackEvent('visual_enhancer_upgrade_click', { placement: 'quota_gate', locale, mode });
                    trackCompanionClick({ page: 'visual_enhancer', placement: 'quota_gate', target: 'pricing', locale, detail: mode });
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-primary/50 text-primary font-headline font-bold text-sm hover:bg-primary/10"
                >
                  {isEn ? 'View Pro Plans' : isTw ? '查看 Pro 方案' : '查看 Pro 方案'}
                </a>
              </div>
            </div>
          )}

          {!resultUrl ? (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={busy || apiStatus !== 'ready' || isQuotaBlocked || (Boolean(file) && !dims)}
                onClick={() => {
                  if (!file) {
                    fileInputRef.current?.click();
                    return;
                  }
                  void handleSubmit();
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-on-primary font-headline font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : file ? <Sparkles className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
                {isQuotaBlocked
                  ? (isEn ? 'Daily free quota reached' : isTw ? '今日免費額度已用完' : '今日免费额度已用完')
                  : !file
                    ? (isEn ? 'Choose an image to enhance' : isTw ? '選擇一張圖片開始增強' : '选择一张图片开始增强')
                    : (isEn ? 'Run Visual Enhancer' : isTw ? '開始視覺增強' : '开始视觉增强')}
              </button>
              {file && !busy && (
                <button
                  type="button"
                  onClick={resetOwn}
                  className="px-4 py-3 rounded-xl border border-outline-variant/40 text-sm text-on-surface-variant hover:text-white"
                >
                  {isEn ? 'Clear image' : isTw ? '清除圖片' : '清除图片'}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              <ImageSlider
                lowRes={previewUrl}
                highRes={resultUrl}
                alt={isEn ? 'Your visual enhancement comparison' : isTw ? '你的圖片增強前後對比' : '你的图片增强前后对比'}
                inputLabel={isEn ? 'Original' : isTw ? '原圖' : '原图'}
                outputLabel={isEn ? 'Enhanced' : isTw ? '增強後' : '增强后'}
                initialAspectRatio={dims ? Math.max(0.6, Math.min(2.2, dims.width / dims.height)) : 1.5}
                lockAspectRatio
              />
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={downloading}
                  onClick={() => void downloadImage(resultUrl, `dlss5app-${mode}-result.webp`)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-headline font-bold text-sm hover:opacity-90 disabled:opacity-60"
                >
                  <Download className="w-4 h-4" />
                  {isEn ? 'Download enhanced image' : isTw ? '下載增強結果' : '下载增强结果'}
                </button>
                <button
                  type="button"
                  onClick={resetOwn}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-outline-variant/40 text-sm text-white hover:bg-white/5"
                >
                  <RefreshCw className="w-4 h-4" />
                  {isEn ? 'Process another image' : isTw ? '處理另一張圖片' : '处理另一张图片'}
                </button>
              </div>
              <div className="rounded-2xl border border-primary/30 bg-surface-container p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-headline font-bold text-white text-sm">
                    {isEn
                      ? 'Like the result? Unlock batch runs & desktop processing'
                      : isTw
                        ? '滿意這次效果？解鎖批量處理與更多工具'
                        : '满意这次效果？解锁批量处理与更多工具'}
                  </p>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {isEn
                      ? `Remaining free today: ${remainingFree} / ${dailyLimit}. DLSS5NVIDIA Pro adds monthly credits, Windows/macOS batch desktop app, character outfit/retouch and background tools.`
                      : isTw
                        ? `今日剩餘免費額度：${remainingFree} / ${dailyLimit}。升級 DLSS5NVIDIA Pro 可獲月度額度、批量桌面端、人物換裝精修與去背工具。`
                        : `今日剩余免费额度：${remainingFree} / ${dailyLimit}。升级 DLSS5NVIDIA Pro 可获月度额度、批量桌面端、人物换装精修与抠图工具。`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={registerUrl('result_upsell')}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      trackEvent('visual_enhancer_upgrade_click', { placement: 'result_upsell_register', locale, mode });
                      trackCompanionClick({ page: 'visual_enhancer', placement: 'result_upsell', target: 'register', locale, detail: mode });
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-on-primary font-headline font-bold text-xs hover:opacity-90 transition-opacity"
                  >
                    {isEn ? 'Free Account (10 Credits) →' : isTw ? '免費註冊領 10 點 →' : '免费注册领 10 点 →'}
                  </a>
                  <a
                    href={pricingUrl('result_upsell')}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      trackEvent('visual_enhancer_upgrade_click', { placement: 'result_upsell', locale, mode });
                      trackCompanionClick({ page: 'visual_enhancer', placement: 'result_upsell', target: 'pricing', locale, detail: mode });
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-primary/60 text-primary font-headline font-bold text-xs hover:bg-primary hover:text-on-primary transition-colors"
                  >
                    {isEn ? 'View Pro Plans' : isTw ? '查看 Pro 方案' : '查看 Pro 方案'}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Honest boundaries & workflow */}
        <section aria-labelledby="how-to-review" className="grid gap-4 md:grid-cols-3">
          {[
            [
              isEn ? '1. Start with the largest source' : isTw ? '1. 使用原始大圖' : '1. 使用原始大图',
              isEn
                ? 'Avoid compressed screenshots when possible; larger clean inputs keep edges and colors more accurate.'
                : isTw
                  ? '儘量避開已壓縮的截圖；更乾淨的原圖能讓邊緣與色彩更穩定。'
                  : '尽量避开已压缩的截图；更干净的原图能让边缘与色彩更稳定。',
            ],
            [
              isEn ? '2. Compare side by side' : isTw ? '2. 拖曳滑桿逐處檢查' : '2. 拖动滑块逐处检查',
              isEn
                ? 'Drag the comparison slider across lighting transitions, reflections, metal edges and textured surfaces.'
                : isTw
                  ? '在光影過渡、反光、金屬邊緣與材質紋理處反覆拖曳對比。'
                  : '在光影过渡、反光、金属边缘与材质纹理处反复拖动对比。',
            ],
            [
              isEn ? '3. Verify sensitive detail' : isTw ? '3. 核對敏感細節' : '3. 核对敏感细节',
              isEn
                ? 'Generative models redraw plausible detail rather than proving missing pixels. Always check faces, text and logos.'
                : isTw
                  ? '生成模型重繪的是合理估計，無法證明缺失像素原本的內容。請務必檢查人臉、文字與 Logo。'
                  : '生成模型重绘的是合理估计，无法证明缺失像素原本的内容。请务必检查人脸、文字与 Logo。',
            ],
          ].map(([head, body]) => (
            <article key={head} className="rounded-2xl border border-outline-variant/20 bg-surface-container-low p-6">
              <h3 className="text-lg font-headline font-bold text-white">{head}</h3>
              <p className="mt-2.5 text-sm text-on-surface-variant leading-relaxed">{body}</p>
            </article>
          ))}
        </section>

        {/* FAQ */}
        <section aria-labelledby="enhancer-faq" className="space-y-6">
          <h2 id="enhancer-faq" className="text-3xl font-headline font-bold">
            {isEn ? 'Frequently asked questions' : isTw ? '常見問題' : '常见问题'}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {faqs.map(([q, a]) => (
              <article key={q} className="rounded-2xl border border-outline-variant/20 bg-surface-container-low p-6">
                <h3 className="text-lg font-bold text-white">{q}</h3>
                <p className="mt-3 text-on-surface-variant leading-relaxed">{a}</p>
              </article>
            ))}
          </div>
        </section>

        <nav className="flex flex-wrap gap-4 text-sm" aria-label={isEn ? 'Related pages' : isTw ? '相關頁面' : '相关页面'}>
          <Link className="text-primary underline font-semibold" to={`/${lang}/video-enhancer`}>{isEn ? 'DLSS 5 Video Enhancer' : isTw ? 'DLSS 5 影片增強' : 'DLSS 5 视频增强'}</Link>
          <Link className="text-primary underline" to={`/${lang}/open-source`}>{isEn ? 'Open-source Windows hub' : isTw ? '開源資源中心' : '开源资源中心'}</Link>
          <Link className="text-primary underline" to={`/${lang}/supported-cards`}>{isEn ? 'Supported GPUs matrix' : isTw ? '支援顯示卡矩陣' : '支持显卡矩阵'}</Link>
          <Link className="text-primary underline" to={`/${lang}/compare`}>{isEn ? 'Compare RTX GPUs' : isTw ? '比較 RTX 顯示卡' : '对比 RTX 显卡'}</Link>
          <Link className="text-primary underline" to={`/${lang}/games`}>{isEn ? 'DLSS 5 games tracker' : isTw ? 'DLSS 5 遊戲追蹤表' : 'DLSS 5 游戏追踪表'}</Link>
          <Link className="text-primary underline" to={`/${lang}/studio`}>{isEn ? 'Desktop Studio requirements' : isTw ? '桌面 Studio 要求' : '桌面 Studio 要求'}</Link>
        </nav>
      </div>
    </main>
  );
}
