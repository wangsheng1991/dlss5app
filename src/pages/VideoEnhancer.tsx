import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Download,
  ExternalLink,
  Film,
  MonitorPlay,
  Sparkles,
} from 'lucide-react';
import CardVisualPreview, { type CardVisualConfig } from '../components/CardVisualPreview';
import ImageSlider from '../components/ImageSlider';
import { trackEvent } from '../lib/analytics';
import { buildCompanionUrl, trackCompanionClick } from '../lib/companion';
import {
  VIDEO_ENHANCER_REVIEWED_DATE,
  VIDEO_FRAME_SAMPLES,
  VIDEO_TOOLS_MATRIX,
  getVideoEnhancerFaq,
  type VideoLocale,
} from '../videoEnhancerData';

const canonicalHost = 'https://www.dlss5.app';
const PRICING_VIDEO_URL = buildCompanionUrl('/pricing', {
  page: 'video_enhancer',
  placement: 'pricing_cta',
});
const REGISTER_VIDEO_URL = buildCompanionUrl('/register', {
  page: 'video_enhancer',
  placement: 'next_step_card',
});

export default function VideoEnhancer() {
  const { lang = 'en' } = useParams<{ lang: string }>();
  const locale: VideoLocale =
    lang === 'zh-TW' || lang === 'zh-HK' ? 'zh-TW' : lang.startsWith('zh') ? 'zh-CN' : 'en';
  const isEn = locale === 'en';
  const isTw = locale === 'zh-TW';

  const [activeId, setActiveId] = useState(VIDEO_FRAME_SAMPLES[0].id);
  const [downloading, setDownloading] = useState(false);

  const activeSample = useMemo(
    () => VIDEO_FRAME_SAMPLES.find(item => item.id === activeId) || VIDEO_FRAME_SAMPLES[0],
    [activeId],
  );

  const downloadFrame = async (url: string, fileName: string) => {
    trackEvent('video_enhancer_sample_download', { locale, sampleId: activeSample.id });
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

  const heading = isEn
    ? 'DLSS 5 Video Enhancer & Converter Online'
    : isTw
      ? 'DLSS 5 影片增強器與線上關鍵幀對比工具'
      : 'DLSS 5 视频增强器与在线关键帧对比工具';

  const title = isEn
    ? 'DLSS 5 Video Enhancer & Converter Online — Keyframe Test & Windows Players | Neural Architect'
    : isTw
      ? 'DLSS 5 影片增強與線上轉換 — 關鍵幀測試與 Windows 影片播放器指南 | Neural Architect'
      : 'DLSS 5 视频增强与在线转换 — 关键帧测试与 Windows 播放器矩阵 | Neural Architect';

  const description = isEn
    ? 'Compare real 720p video frame enhancements interactively in your browser, test your own video keyframe online with no login, and pick the right Windows video player or enhancer (Veyra-NRVideo, DLSS5 Video Player, Magpie, Studio).'
    : isTw
      ? '在瀏覽器直接拖曳對比真實 720p 影片抽幀增強效果，免登入線上測試你的影片關鍵幀，並橫向挑選合適的 Windows 本地影片增強與播放工具（Veyra-NRVideo、DLSS5 Video Player、Magpie、Studio）。'
      : '在浏览器直接拖动对比真实 720p 视频抽帧增强效果，免登录在线测试你的视频关键帧，并横向挑选合适的 Windows 本地视频增强与播放工具（Veyra-NRVideo、DLSS5 Video Player、Magpie、Studio）。';

  const faqs = getVideoEnhancerFaq(locale);

  return (
    <main className="pt-10 px-6 pb-24">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`${canonicalHost}/${locale}/video-enhancer`} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${canonicalHost}/${locale}/video-enhancer`} />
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
                url: `${canonicalHost}/${locale}/video-enhancer`,
                applicationCategory: 'MultimediaApplication',
                operatingSystem: 'Web, Windows',
                isAccessibleForFree: true,
                dateModified: VIDEO_ENHANCER_REVIEWED_DATE,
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
                  {
                    '@type': 'ListItem',
                    position: 1,
                    name: isEn ? 'Home' : isTw ? '首頁' : '首页',
                    item: `${canonicalHost}/${locale}`,
                  },
                  {
                    '@type': 'ListItem',
                    position: 2,
                    name: isEn ? 'DLSS 5 Video Enhancer' : isTw ? 'DLSS 5 影片增強' : 'DLSS 5 视频增强',
                    item: `${canonicalHost}/${locale}/video-enhancer`,
                  },
                ],
              },
            ],
          })}
        </script>
      </Helmet>

      <div className="mx-auto max-w-6xl space-y-10">
        <nav aria-label={isEn ? 'Breadcrumb' : isTw ? '麵包屑' : '面包屑'} className="text-sm text-on-surface-variant">
          <Link className="text-primary underline" to={`/${lang}`}>
            {isEn ? 'Home' : isTw ? '首頁' : '首页'}
          </Link>
          <span className="px-2">/</span>
          <span>{isEn ? 'DLSS 5 Video Enhancer' : isTw ? 'DLSS 5 影片增強' : 'DLSS 5 视频增强'}</span>
        </nav>

        <header className="space-y-4">
          <div className="max-w-4xl space-y-3">
            <p className="text-primary text-xs font-bold tracking-[0.2em] uppercase">
              {isEn
                ? 'VIDEO KEYFRAME TEST · WINDOWS LOCAL VIDEO ENHANCERS'
                : isTw
                  ? '影片關鍵幀線上測試 · WINDOWS 本機影片增強矩陣'
                  : '视频关键帧在线测试 · WINDOWS 本地视频增强矩阵'}
            </p>
            <h1 className="text-3xl md:text-5xl font-headline font-bold tracking-tight">{heading}</h1>
            <p className="text-on-surface-variant text-base md:text-lg leading-relaxed max-w-3xl">{description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/${lang}/visual-enhancer#own-image`}
              onClick={() => trackEvent('video_enhancer_tool_click', { locale, toolId: 'browser_keyframe_upload' })}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-headline font-bold text-sm hover:opacity-90"
            >
              <Sparkles className="w-4 h-4" />
              {isEn
                ? 'Test a video keyframe online (free, no login)'
                : isTw
                  ? '免登入線上測試影片關鍵幀（免費 3 次/日）'
                  : '免登录在线测试视频关键帧（免费 3 次/日）'}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#windows-video-tools"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-outline-variant/40 text-white font-headline font-bold text-sm hover:border-primary/60"
            >
              <MonitorPlay className="w-4 h-4 text-primary" />
              {isEn
                ? 'Compare Windows video tools'
                : isTw
                  ? '對比 Windows 本機影片工具'
                  : '对比 Windows 本地视频工具'}
            </a>
          </div>
          <p className="text-xs text-on-surface-variant/85 flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>
              {isEn
                ? 'Independent tool hub (not affiliated with NVIDIA): browser tests single keyframes; full MP4/MKV or capture cards run locally on Windows below. Never hosts NVIDIA DLLs.'
                : isTw
                  ? '獨立工具入口（與 NVIDIA 無關）：瀏覽器端測單張關鍵幀，完整 MP4/MKV 或擷取卡請使用下方 Windows 本機工具；本站不代管閉源 DLL。'
                  : '独立工具入口（与 NVIDIA 无关）：浏览器端测单张关键帧，完整 MP4/MKV 或采集卡请使用下方 Windows 本地工具；本站不托管闭源 DLL。'}
            </span>
          </p>
        </header>

        {/* Section 1: Interactive 720p Real-Video Frame Comparison (visible above the fold!) */}
        <section aria-labelledby="real-video-compare" className="rounded-3xl border border-primary/25 bg-surface-container-low p-6 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 id="real-video-compare" className="text-2xl md:text-3xl font-headline font-bold text-white flex items-center gap-2">
                <Film className="w-6 h-6 text-primary" />
                {isEn
                  ? 'Real 720p video frame comparisons'
                  : isTw
                    ? '真實 720p 影片抽幀前後對比'
                    : '真实 720p 视频抽帧前后对比'}
              </h2>
              <p className="text-sm text-on-surface-variant">
                {isEn
                  ? 'Drag the handle or use the 50/50 quick buttons below to compare compression cleanup and edge reconstruction.'
                  : isTw
                    ? '拖曳滑桿或點擊下方快速切換按鈕，對比影片壓縮雜訊清理與邊緣細節重構。'
                    : '拖动滑块或点击下方快速切换按钮，对比视频压缩噪点清理与边缘细节重构。'}
              </p>
            </div>
            <button
              type="button"
              disabled={downloading}
              onClick={() => void downloadFrame(activeSample.after, activeSample.downloadName)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-on-primary font-headline font-bold text-sm hover:opacity-90 disabled:opacity-60 self-start"
            >
              <Download className="w-4 h-4" />
              {isEn ? 'Download reference frame' : isTw ? '下載參考幀' : '下载参考帧'}
            </button>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label={isEn ? 'Real video samples' : isTw ? '實拍影片範例' : '实拍视频示例'}>
            {VIDEO_FRAME_SAMPLES.map(sample => {
              const active = sample.id === activeSample.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveId(sample.id)}
                  className={`px-4 py-2 rounded-full text-xs font-headline font-bold border transition-colors ${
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
            inputLabel={isEn ? '720p Input Frame' : isTw ? '720p 原始幀' : '720p 原始帧'}
            outputLabel={isEn ? 'Enhanced Reference' : isTw ? '增強參考幀' : '增强参考帧'}
            compareLabel={activeSample.label[locale]}
            initialAspectRatio={16 / 9}
            lockAspectRatio
          />

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-on-surface-variant">
            <p>{activeSample.note[locale]}</p>
            <span className="px-2.5 py-1 rounded-full bg-white/5 border border-outline-variant/25 text-xs font-semibold">
              {activeSample.resolution}
            </span>
          </div>
        </section>

        {/* Section 2: Windows Local Video Enhancer & Player Matrix */}
        <section id="windows-video-tools" aria-labelledby="windows-tools-heading" className="space-y-6">
          <div className="space-y-2">
            <h2 id="windows-tools-heading" className="text-3xl font-headline font-bold text-white">
              {isEn
                ? 'Choose a Windows DLSS 5 Video Enhancer or Player'
                : isTw
                  ? '按使用場景選擇 Windows 影片增強器 / 播放器'
                  : '按使用场景选择 Windows 视频增强器 / 播放器'}
            </h2>
            <p className="text-on-surface-variant text-sm max-w-3xl leading-relaxed">
              {isEn
                ? `Verified upstream repositories and documented local software paths as of ${VIDEO_ENHANCER_REVIEWED_DATE}. Every link points directly to the upstream Release or our hardware-evidence page.`
                : isTw
                  ? `截至 ${VIDEO_ENHANCER_REVIEWED_DATE} 複核的上游開源專案與本機軟體路徑；所有外部下載均直連上游 GitHub Releases，無第三方二次打包。`
                  : `截至 ${VIDEO_ENHANCER_REVIEWED_DATE} 复核的上游开源项目与本地软件路径；所有外部下载均直连上游 GitHub Releases，无第三方二次打包。`}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {VIDEO_TOOLS_MATRIX.map(tool => {
              const cardVisual: CardVisualConfig =
                tool.visual.mode === 'app-ui'
                  ? {
                      mode: 'app-ui',
                      image: tool.visual.image || '/examples/desktop/dlss5-enhance-desktop.webp',
                      width: tool.visual.width,
                      height: tool.visual.height,
                      badge: (tool.visual.badge || tool.badge)[locale],
                      caption: tool.visual.caption[locale],
                      zoomHint: tool.visual.zoomHint?.[locale] || (isEn ? 'Zoom' : '放大'),
                    }
                  : {
                      mode: 'split',
                      before: tool.visual.before || '/examples/real-video/f1-input-frame.jpg',
                      after: tool.visual.after || '/examples/real-video/f1-reference-frame.jpg',
                      width: tool.visual.width,
                      height: tool.visual.height,
                      leftTag: tool.visual.leftTag?.[locale] || 'Input',
                      rightTag: tool.visual.rightTag?.[locale] || 'Enhanced',
                      caption: tool.visual.caption[locale],
                      disclosure: tool.visual.disclosure?.[locale] || (isEn ? 'Preview' : '示意'),
                    };
              return (
                <article
                  key={tool.id}
                  className="rounded-2xl border border-outline-variant/25 bg-surface-container-low p-5 md:p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3.5">
                    <CardVisualPreview visual={cardVisual} alt={`${tool.name} — ${tool.badge[locale]}`} />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xl font-headline font-bold text-white">{tool.name}</h3>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-primary/15 border border-primary/40 text-primary">
                        {tool.badge[locale]}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-variant/85 font-semibold">
                      {tool.platform} · {tool.mode[locale]}
                    </p>
                    <p className="text-sm text-on-surface-variant leading-relaxed">{tool.bestFor[locale]}</p>
                    <p className="text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                      {tool.boundary[locale]}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-3 border-t border-outline-variant/15 text-xs font-headline font-bold">
                    {tool.isExternal ? (
                      <a
                        href={tool.primaryHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent('video_enhancer_tool_click', { locale, toolId: tool.id })}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary hover:opacity-90"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {tool.primaryLabel[locale]}
                      </a>
                    ) : (
                      <Link
                        to={`/${lang}${tool.primaryHref}`}
                        onClick={() => trackEvent('video_enhancer_tool_click', { locale, toolId: tool.id })}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary hover:opacity-90"
                      >
                        {tool.primaryLabel[locale]}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                    {tool.secondaryHref && tool.secondaryLabel && (
                      tool.secondaryHref.startsWith('http') ? (
                        <a
                          href={tool.secondaryHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-outline-variant/40 text-white hover:border-primary/60"
                        >
                          {tool.secondaryLabel[locale]}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <Link
                          to={`/${lang}${tool.secondaryHref}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-outline-variant/40 text-white hover:border-primary/60"
                        >
                          {tool.secondaryLabel[locale]}
                        </Link>
                      )
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Section 3: 3-Step Workflow + Pro Upsell Card */}
        <section aria-labelledby="video-workflow" className="rounded-3xl border border-primary/30 bg-surface-container-low p-6 md:p-8 space-y-6">
          <h2 id="video-workflow" className="text-2xl md:text-3xl font-headline font-bold text-white">
            {isEn
              ? 'Fastest way to test before enhancing a full video'
              : isTw
                ? '處理完整影片前最省時的 3 步驗證法'
                : '处理完整视频前最省时的 3 步验证法'}
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              [
                isEn ? '1. Export 1–2 keyframes' : isTw ? '1. 截取 1–2 張關鍵幀' : '1. 截取 1–2 张关键帧',
                isEn
                  ? 'Grab a bright texture frame and a dark/motion frame from your MP4 (VLC, PotPlayer or FFmpeg).'
                  : isTw
                    ? '用 VLC、PotPlayer 或 FFmpeg 截取 1 張紋理清晰幀與 1 張暗部/動態幀。'
                    : '用 VLC、PotPlayer 或 FFmpeg 截取 1 张细节帧和 1 张暗部/运动帧。',
              ],
              [
                isEn ? '2. Test online with zero setup' : isTw ? '2. 免安裝線上驗證' : '2. 免安装在线验证',
                isEn
                  ? 'Upload the keyframe to DLSS 5 Visual Online (3 free runs/day, no account) to check edge stability and faces/text.'
                  : isTw
                    ? '上傳到 DLSS 5 Visual Online（免登入每日 3 次免費）檢查邊緣穩定性、人臉與文字。'
                    : '上传到 DLSS 5 Visual Online（免登录每日 3 次免费）检查边缘稳定性、人脸与字幕。',
              ],
              [
                isEn ? '3. Run full video locally or in batch' : isTw ? '3. 本機或批量處理整段影片' : '3. 本地或批量处理整段视频',
                isEn
                  ? 'Use Veyra-NRVideo / Magpie for live playback, DLSS 5 Studio for offline RTX export, or Pro credits for batch keyframes.'
                  : isTw
                    ? '即時播放選 Veyra-NRVideo / Magpie，離線匯出選 DLSS 5 Studio，批量關鍵幀處理可升級 Pro 額度。'
                    : '实时播放选 Veyra-NRVideo / Magpie，离线导出选 DLSS 5 Studio，批量关键帧处理可升级 Pro 额度。',
              ],
            ].map(([h, p]) => (
              <article key={h} className="rounded-2xl border border-outline-variant/20 bg-surface-container p-5">
                <h3 className="font-headline font-bold text-white text-base">{h}</h3>
                <p className="mt-2 text-sm text-on-surface-variant leading-relaxed">{p}</p>
              </article>
            ))}
          </div>
          <div className="rounded-2xl border border-primary/35 bg-primary/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="font-headline font-bold text-white text-base">
                {isEn
                  ? 'Need batch desktop processing or higher monthly credits?'
                  : isTw
                    ? '需要桌面批量處理或更多月度處理額度？'
                    : '需要桌面批量处理或更多月度处理额度？'}
              </p>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {isEn
                  ? 'DLSS5NVIDIA Pro includes monthly credits, Windows/macOS batch desktop client (DLSS5 Enhance) and Studio workflow access.'
                  : isTw
                    ? 'DLSS5NVIDIA Pro 包含月度額度、Windows / macOS 批量桌面工具與完整影像/影片工作流程。'
                    : 'DLSS5NVIDIA Pro 包含月度额度、Windows / macOS 批量桌面工具与完整图像/视频工作流。'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={REGISTER_VIDEO_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackEvent('video_enhancer_upgrade_click', { locale, placement: 'workflow_banner_register' });
                  trackCompanionClick({ page: 'video_enhancer', placement: 'next_step_card', target: 'register', locale });
                }}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-on-primary font-headline font-bold text-sm hover:opacity-90"
              >
                {isEn ? 'Free Account (10 Credits)' : isTw ? '免費註冊領 10 點' : '免费注册领 10 点'}
                <ExternalLink className="w-4 h-4" />
              </a>
              <a
                href={PRICING_VIDEO_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackEvent('video_enhancer_upgrade_click', { locale, placement: 'workflow_banner' });
                  trackCompanionClick({ page: 'video_enhancer', placement: 'pricing_cta', target: 'pricing', locale });
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-primary/40 text-primary font-headline font-bold text-sm hover:bg-primary/10"
              >
                {isEn ? 'View Pro Plans' : isTw ? '查看 Pro 方案' : '查看 Pro 方案'}
              </a>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="video-faq" className="space-y-6">
          <h2 id="video-faq" className="text-3xl font-headline font-bold">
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
          <Link className="text-primary underline font-semibold" to={`/${lang}/visual-enhancer`}>
            DLSS 5 Visual Online
          </Link>
          <Link className="text-primary underline" to={`/${lang}/open-source`}>
            {isEn ? 'Open-Source Windows Hub' : isTw ? '開源資源中心' : '开源资源中心'}
          </Link>
          <Link className="text-primary underline" to={`/${lang}/studio`}>
            {isEn ? 'DLSS 5 Studio requirements' : isTw ? 'DLSS 5 Studio 要求' : 'DLSS 5 Studio 要求'}
          </Link>
          <Link className="text-primary underline" to={`/${lang}/supported-cards`}>
            {isEn ? 'Supported GPUs matrix' : isTw ? '支援顯示卡矩陣' : '支持显卡矩阵'}
          </Link>
          <Link className="text-primary underline" to={`/${lang}/games`}>
            {isEn ? 'DLSS 5 games tracker' : isTw ? 'DLSS 5 遊戲追蹤表' : 'DLSS 5 游戏追踪表'}
          </Link>
        </nav>
      </div>
    </main>
  );
}
