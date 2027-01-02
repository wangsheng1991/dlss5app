import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Mic,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { buildCompanionUrl, trackCompanionClick } from '../lib/companion';

const SHOWCASE_CASES = [
  {
    id: 'frame-1',
    label: ['Real Frame #1 · Motion', '实测帧 #1 · 动作', '實測幀 #1 · 動作'],
    before: '/examples/real-video/f1-input-frame.jpg',
    after: '/examples/real-video/f1-reference-frame.jpg',
    note: [
      'Unblurred 1280×720 source frame (131 KB) vs. enhanced output (176 KB). Offline post-capture run — not live in-game FPS.',
      '清晰 1280×720 原始视频帧（131 KB）对比增强输出（176 KB），无假模糊。属于离线后处理实测，非游戏内实时帧率。',
      '清晰 1280×720 原始影片幀（131 KB）對比增強輸出（176 KB），無假模糊。屬於離線後處理實測，非遊戲內即時幀率。',
    ],
  },
  {
    id: 'frame-2',
    label: ['Real Frame #2 · Foliage', '实测帧 #2 · 纹理', '實測幀 #2 · 紋理'],
    before: '/examples/real-video/f2-input-frame.jpg',
    after: '/examples/real-video/f2-reference-frame.jpg',
    note: [
      'Same framing and sharp input resolution (134 KB vs 178 KB) to inspect fine edge, foliage, and compression-artifact recovery honestly.',
      '同构图、同清晰度底子（134 KB vs 178 KB），如实查看树叶边缘、人物轮廓与压缩伪影的恢复效果。',
      '同構圖、同清晰度底子（134 KB vs 178 KB），如實查看樹葉邊緣、人物輪廓與壓縮偽影的恢復效果。',
    ],
  },
] as const;

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-[#131313]';

export default function Studio() {
  const { lang = 'en' } = useParams<{ lang: string }>();
  const traditional = lang === 'zh-TW';
  const chinese = lang === 'zh-CN' || traditional;
  const li = lang === 'zh-CN' ? 1 : traditional ? 2 : 0;

  const [caseIdx, setCaseIdx] = useState(0);
  const [split, setSplit] = useState(50);
  const stageRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const activeCase = SHOWCASE_CASES[caseIdx];

  // Preload alternate showcase frames to prevent black-frame flicker on tab switch.
  useEffect(() => {
    SHOWCASE_CASES.forEach((c) => {
      const i1 = new Image();
      i1.src = c.before;
      const i2 = new Image();
      i2.src = c.after;
    });
  }, []);

  const updateSplitFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const next = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    setSplit(next);
  };

  const heroDownloadUrl = buildCompanionUrl('/download', {
    page: 'studio',
    placement: 'hero_cta',
    localizeZh: true,
    lang,
  });
  const freeDownloadUrl = buildCompanionUrl('/download', {
    page: 'studio',
    placement: 'download_cta',
    localizeZh: true,
    lang,
  });
  const proPricingUrl = buildCompanionUrl('/pricing', {
    page: 'studio',
    placement: 'pricing_cta',
  });

  const seoTitle = traditional
    ? 'DLSS 5 Studio — 離線畫質增強、遊戲即時語音字幕與開源整合包'
    : lang === 'zh-CN'
      ? 'DLSS 5 Studio — 离线画质增强、游戏实时语音字幕与开源整合包'
      : 'DLSS 5 Studio — Offline Video Enhancer, Game Voice Subtitles & Utility Pack';

  const heroTitle = traditional
    ? '畫質增強、語音字幕，一次買斷'
    : lang === 'zh-CN'
      ? '画质增强、语音字幕，一次买断'
      : 'Enhance Clips. Caption Comms. Pay Once.';

  const description = traditional
    ? '獨立 Windows 桌面套件：離線影片/截圖增強 + 非注入式遊戲語音字幕 + 預配置開源工具。Free $0 免費上手，Pro $29 一次買斷（無強制訂閱）。'
    : lang === 'zh-CN'
      ? '独立 Windows 桌面套件：离线视频/截图增强 + 非注入式游戏语音字幕 + 预配置开源工具。Free $0 免费上手，Pro $29 一次买断（无强制订阅）。'
      : 'An independent Windows desktop suite: offline clip/screenshot enhancement, non-injecting game voice subtitles, and pre-configured OSS utilities. Free ($0) or $29 one-time.';

  const modules = [
    {
      Icon: Sparkles,
      tag: traditional ? '01 · 離線後處理' : lang === 'zh-CN' ? '01 · 离线后处理' : '01 · OFFLINE ENHANCER',
      name: traditional ? '本地影片與截圖增強' : lang === 'zh-CN' ? '本地视频与截图增强' : 'Local Clip & Frame Enhancer',
      desc: traditional
        ? '基於 ONNX Runtime 與 FFmpeg 在本機 GPU 處理錄影與截圖（非遊戲內即時幀率工具），素材不離機。'
        : lang === 'zh-CN'
          ? '基于 ONNX Runtime 与 FFmpeg 在本地 GPU 处理录像与截图（非游戏内实时帧率工具），素材不离机。'
          : 'Runs on ONNX Runtime and FFmpeg on your local GPU to enhance recorded clips and captures (not real-time in-game FPS).',
    },
    {
      Icon: Mic,
      tag: traditional ? '02 · 非注入懸浮窗' : lang === 'zh-CN' ? '02 · 非注入悬浮窗' : '02 · NON-INJECTING OVERLAY',
      name: traditional ? '遊戲即時語音轉寫字幕' : lang === 'zh-CN' ? '游戏实时语音转写字幕' : 'Real-Time Game Voice Subtitles',
      desc: traditional
        ? '基於 faster-whisper 的透明置頂視窗：不注入 DLL、不讀寫遊戲記憶體，支援外服開黑與錄屏複盤。'
        : lang === 'zh-CN'
          ? '基于 faster-whisper 的透明置顶窗口：不注入 DLL、不读写游戏内存，支持外服开黑与录屏复盘。'
          : 'Powered by faster-whisper inside a transparent topmost window—zero DLL injection, zero game memory reads.',
    },
    {
      Icon: Wrench,
      tag: traditional ? '03 · 省心整合' : lang === 'zh-CN' ? '03 · 省心整合' : '03 · PRE-CONFIGURED OSS',
      name: traditional ? '開源工具一鍵管理包' : lang === 'zh-CN' ? '开源工具一键管理包' : 'Curated Open-Source Bundle',
      desc: traditional
        ? '明確列出並整合 FFmpeg、faster-whisper 與 ONNX 模型管線，省去自己配置 Python / CUDA 環境的時間。'
        : lang === 'zh-CN'
          ? '明确列出并整合 FFmpeg、faster-whisper 与 ONNX 模型管线，省去自己配置 Python / CUDA 环境的时间。'
          : 'Packages FFmpeg, faster-whisper, and ONNX pipelines behind one desktop GUI—no manual Python/CUDA wrangling.',
    },
  ];

  const freeFeatures = traditional
    ? [
        '免登入本機執行，基礎畫質增強預設',
        '單語種即時語音轉寫體驗',
        '預配置 FFmpeg + 基礎模型一鍵包',
        '包含開源元件授權與使用說明',
      ]
    : lang === 'zh-CN'
      ? [
          '免登录本地运行，基础画质增强预设',
          '单语种实时语音转写体验',
          '预配置 FFmpeg + 基础模型一键包',
          '附带开源组件授权与使用说明',
        ]
      : [
          'No account required for core local presets',
          'Single-language live voice transcription',
          'Pre-configured FFmpeg + starter model bundle',
          'Full open-source attributions included',
        ];

  const proFeatures = traditional
    ? [
        '解鎖批次 4K 影片增強與匯出佇列',
        '多語種低延遲透明置頂字幕懸浮窗',
        '支援離線啟動金鑰（最多 2 台個人電腦）',
        '含 v1.x 全系列更新與 14 天退款保證',
      ]
    : lang === 'zh-CN'
      ? [
          '解锁批量 4K 视频增强与导出队列',
          '多语种低延迟透明置顶字幕悬浮窗',
          '支持离线激活密钥（最多 2 台个人电脑）',
          '含 v1.x 全系列更新与 14 天退款保证',
        ]
      : [
          'Batch 4K video enhancement & export queue',
          'Multi-language low-latency topmost subtitle overlay',
          'Offline license key (up to 2 personal PCs)',
          'All v1.x updates + 14-day refund policy',
        ];

  const compRows = traditional
    ? [
        ['核心定位', '離線錄影增強 + 語音字幕 + 開源整合', 'Topaz：專業離線影片增強', 'Lossless Scaling ($6.99)：即時遊戲插幀'],
        ['定價方式', 'Free $0 / Pro $29 一次買斷', '高價年度授權 / 買斷', 'Steam 一次買斷 $6.99'],
        ['適用場景', '修截圖/錄屏 + 外服語音字幕一站搞定', '追求極致影視/老片修復', '打遊戲當下即時拉高幀率'],
        ['誠實取捨', '非即時渲染；中端卡跑片較慢', '價格高、不含語音字幕', '不做離線畫質重修與字幕'],
      ]
    : lang === 'zh-CN'
      ? [
          ['核心定位', '离线录像增强 + 语音字幕 + 开源整合', 'Topaz：专业离线视频增强', 'Lossless Scaling ($6.99)：实时游戏插帧'],
          ['定价方式', 'Free $0 / Pro $29 一次买断', '高价年度授权 / 买断', 'Steam 一次买断 $6.99'],
          ['适用场景', '修截图/录屏 + 外服语音字幕一站搞定', '追求极致影视/老片修复', '打游戏当下实时拉高帧率'],
          ['诚实取舍', '非实时渲染；中端卡跑片较慢', '价格高、不含语音字幕', '不做离线画质重修与字幕'],
        ]
      : [
          ['Core job', 'Offline clip enhancement + voice subtitles + OSS GUI', 'Topaz Video AI: dedicated offline upscaling', 'Lossless Scaling ($6.99): live in-game FPS/FG'],
          ['Pricing', 'Free $0 / Pro $29 one-time', 'Higher-cost annual license / upgrade plans', '$6.99 one-time on Steam'],
          ['Best for', 'Post-capture polish + squad subtitle workflow', 'Heavy film restoration & pro video pipelines', 'Real-time frame boosting during gameplay'],
          ['Honest tradeoff', 'Offline batch only (slower on mid-range GPUs)', 'Expensive; no voice subtitles', 'No offline enhancement or transcription'],
        ];

  const faqs = traditional
    ? [
        ['這是遊戲內即時 DLSS 5 嗎？', '不是。本頁面介紹的是獨立的 Windows 桌面工具套件（離線影片/截圖後處理 + 語音字幕），與 NVIDIA 官方遊戲內渲染管線無關。如果要打遊戲時即時插幀，建議直接買 Steam 上的 Lossless Scaling。'],
        ['語音字幕懸浮窗會觸發反作弊（Vanguard / EAC / VAC）封號嗎？', '懸浮窗採用系統原生透明置頂視窗（Borderless Fullscreen 相容），不注入 DLL、不 hook DirectX/Vulkan、不讀寫遊戲記憶體。'],
        ['為什麼不用免費的 GitHub 開源工具？', '你完全可以自己裝 FFmpeg + faster-whisper + ONNX。Studio 賣的是打包好的圖形介面、環境依賴管理、批次佇列與持續更新，幫你省下折騰時間。'],
        ['RTX 3060 / 4070 速度如何？硬碟需要多大？', '目前公開實測僅涵蓋 RTX 4090 24 GB（87.4 秒約處理 36 幀 720p→1440p，即 2.43 秒/幀）。RTX 3060/4070 實測數據尚待補測；本體約 3 GB，下載 AI 權重後建議預留 10–15 GB 空間。'],
        ['$29 買斷包含哪些授權與退款條件？', '支援最多 2 台個人電腦離線啟用、包含 v1.x 所有更新，並提供 14 天內不滿意退款。'],
      ]
    : lang === 'zh-CN'
      ? [
          ['这是游戏内实时 DLSS 5 吗？', '不是。本页面介绍的是独立的 Windows 桌面工具套件（离线视频/截图后处理 + 语音字幕），与 NVIDIA 官方游戏内渲染管线无关。如果要在游戏当下实时插帧，建议直接买 Steam 上的 Lossless Scaling。'],
          ['语音字幕悬浮窗会触发反作弊（Vanguard / EAC / VAC）封号吗？', '悬浮窗采用系统原生透明置顶窗口（兼容无边框全屏），不注入 DLL、不 hook DirectX/Vulkan、不读写游戏内存。'],
          ['为什么不直接自己装免费开源工具？', '你完全可以自己装 FFmpeg + faster-whisper + ONNX。Studio 收费的是打包好的图形界面、环境依赖管理、批量队列与持续更新，省下折腾 Python / CUDA 的时间。'],
          ['RTX 3060 / 4070 速度如何？硬盘需要多大？', '目前公开实测仅覆盖 RTX 4090 24 GB（87.4 秒约处理 36 帧 720p→1440p，即 2.43 秒/帧）。RTX 3060/4070 实测数据待补齐；本体约 3 GB，下载完整 AI 权重后建议预留 10–15 GB 空间。'],
          ['$29 买断包含哪些授权与退款条件？', '支持最多 2 台个人电脑离线激活、包含 v1.x 所有更新，并提供 14 天退款保证。'],
        ]
      : [
          ['Is this real-time in-game DLSS 5?', 'No. This is an independent Windows desktop suite for offline clip/screenshot enhancement and voice subtitles — separate from NVIDIA’s official in-game renderer. If you want live in-game FPS boosting, get Lossless Scaling on Steam.'],
          ['Could the voice subtitle overlay trigger anti-cheat (Vanguard / EAC / VAC)?', 'The overlay runs as a standard transparent topmost desktop window (borderless fullscreen compatible) with zero DLL injection, zero DirectX/Vulkan hooks, and zero game memory reads.'],
          ['Why pay $29 instead of installing open-source tools myself?', 'You are totally free to install FFmpeg, faster-whisper, and ONNX yourself. Studio charges for the unified GUI, dependency management, batch queue, and updates so you skip Python/CUDA setup headaches.'],
          ['How fast is it on RTX 3060 / 4070, and how much disk space do I need?', 'Our only published video benchmark so far is on an RTX 4090 24 GB (87.4s for ~36 frames at 720p→1440p, 2.43 s/frame). Mid-range RTX 3060/4070 benchmarks are pending. Core install is ~3 GB; plan 10–15 GB once AI model weights are downloaded.'],
          ['What are the $29 license & refund terms?', 'One-time purchase covering up to 2 personal PCs with offline activation, all v1.x updates, and a 14-day refund window.'],
        ];

  const minSpecs = traditional
    ? [
        ['作業系統', 'Windows 10 1909+ / Windows 11'],
        ['顯示卡 / 顯存', 'RTX 20 系列以上（建議 8–12 GB+ VRAM）'],
        ['記憶體 / 空間', '16 GB RAM · 本體 ~3 GB（含權重建議 10–15 GB）'],
      ]
    : lang === 'zh-CN'
      ? [
          ['操作系统', 'Windows 10 1909+ / Windows 11'],
          ['显卡 / 显存', 'RTX 20 系列以上（建议 8–12 GB+ VRAM）'],
          ['内存 / 空间', '16 GB RAM · 本体 ~3 GB（含权重建议 10–15 GB）'],
        ]
      : [
          ['OS', 'Windows 10 1909+ / Windows 11'],
          ['GPU / VRAM', 'RTX 20 series+ (8–12 GB+ VRAM recommended)'],
          ['RAM / Disk', '16 GB RAM · ~3 GB app (10–15 GB w/ weights)'],
        ];

  const beforeLabel = traditional ? '原圖 BEFORE' : lang === 'zh-CN' ? '原图 BEFORE' : 'BEFORE';
  const afterLabel = traditional ? '增強後 AFTER' : lang === 'zh-CN' ? '增强后 AFTER' : 'AFTER';

  return (
    <main className="pt-8 md:pt-12 px-5 md:px-6 pb-24 max-w-6xl mx-auto text-white">
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`https://www.dlss5.app/${lang}/studio`} />
      </Helmet>

      {/* Hero — tight above-the-fold framing */}
      <section className="text-center max-w-4xl mx-auto">
        <p className="text-primary text-xs tracking-[0.2em] font-bold uppercase">
          {chinese ? 'DLSS 5 STUDIO · 獨立桌面後處理與字幕套件' : 'DLSS 5 STUDIO · INDEPENDENT DESKTOP SUITE'}
        </p>
        <h1 className="font-headline tracking-tight text-4xl md:text-6xl font-extrabold mt-3 leading-[1.08]">
          {heroTitle}
        </h1>
        <p className="text-white/75 text-base md:text-lg mt-4 max-w-2xl mx-auto leading-relaxed">
          {description}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
          <a
            href={heroDownloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackCompanionClick({ page: 'studio', placement: 'hero_cta', target: 'download', locale: lang })}
            className={`group inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm md:text-base font-bold text-black hover:opacity-90 active:scale-[0.98] transition-all ${FOCUS_RING}`}
          >
            {traditional ? '免費下載 Free ($0)' : lang === 'zh-CN' ? '免费下载 Free ($0)' : 'Download Free ($0)'}
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <a
            href="#suite-access"
            className={`inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/5 px-6 py-3 text-sm md:text-base font-semibold text-white hover:bg-white/10 active:scale-[0.98] transition-all ${FOCUS_RING}`}
          >
            {traditional ? 'Pro 買斷詳情 ($29)' : lang === 'zh-CN' ? 'Pro 买断详情 ($29)' : 'See Pro ($29 One-Time)'}
          </a>
        </div>
        <p className="mt-3.5 text-xs text-white/65">
          {traditional
            ? '下載入口跳轉至我們的產品站 dlss5nvidia.com；獨立開發工具，非 NVIDIA 官方執行期。'
            : lang === 'zh-CN'
              ? '下载入口跳转至我们的产品站 dlss5nvidia.com；独立开发工具，非 NVIDIA 官方运行时。'
              : 'Downloads are hosted on our companion site dlss5nvidia.com. Independent tool — not NVIDIA’s official runtime.'}
        </p>
      </section>

      {/* Interactive Before / After Stage (direct pointer/touch/keyboard drag) */}
      <section className="mt-8 rounded-2xl border border-white/10 bg-surface-container p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-headline text-lg md:text-xl font-bold">
              {traditional
                ? '真實未壓縮影片幀對比（直接拖動畫面或滑塊）'
                : lang === 'zh-CN'
                  ? '真实未压缩视频帧对比（直接拖动画面或滑块）'
                  : 'Honest Unblurred Frame Comparison (Drag Stage Directly)'}
            </h2>
            <p className="text-xs md:text-sm text-white/65 mt-1">{activeCase.note[li]}</p>
          </div>
          <div
            role="tablist"
            aria-label="Comparison sample selector"
            className="inline-flex flex-wrap rounded-xl bg-black/40 p-1 border border-white/10 shrink-0"
          >
            {SHOWCASE_CASES.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={idx === caseIdx}
                onClick={() => setCaseIdx(idx)}
                className={`min-h-[38px] px-4 py-2 rounded-lg text-xs font-bold transition-all active:scale-[0.98] ${FOCUS_RING} ${
                  idx === caseIdx ? 'bg-primary text-black' : 'text-white/75 hover:text-white hover:bg-white/10'
                }`}
              >
                {c.label[li]}
              </button>
            ))}
          </div>
        </div>

        <div className="max-w-4xl mx-auto">
          <div
            ref={stageRef}
            role="slider"
            tabIndex={0}
            aria-label="Before and after comparison divider"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(split)}
            onPointerDown={(e) => {
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              updateSplitFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              updateSplitFromClientX(e.clientX);
            }}
            onPointerUp={() => {
              draggingRef.current = false;
            }}
            onKeyDown={(e) => {
              const step = e.shiftKey ? 10 : 2;
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setSplit((v) => Math.max(0, v - step));
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                setSplit((v) => Math.min(100, v + step));
              }
            }}
            className={`relative w-full aspect-video rounded-xl overflow-hidden border border-white/15 bg-black select-none touch-none cursor-ew-resize ${FOCUS_RING}`}
          >
            <img
              src={activeCase.before}
              alt="Unblurred 1280x720 source video frame"
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <img
              src={activeCase.after}
              alt="Enhanced reference output frame"
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover"
              style={{ clipPath: `inset(0 0 0 ${split}%)` }}
            />
            {/* Tactile vertical divider + handle */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.9)] pointer-events-none"
              style={{ left: `${split}%` }}
            >
              <div className="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-primary text-black shadow-[0_0_20px_rgba(75,226,119,0.5)] flex items-center justify-center">
                <ChevronLeft className="w-4 h-4 -mr-1" />
                <ChevronRight className="w-4 h-4 -ml-1" />
              </div>
            </div>
            <span
              className={`absolute bottom-3 left-3 rounded bg-black/75 backdrop-blur-sm px-2.5 py-1 text-[11px] font-bold tracking-wider pointer-events-none transition-opacity duration-150 ${
                split < 14 ? 'opacity-0' : 'opacity-100'
              }`}
            >
              {beforeLabel}
            </span>
            <span
              className={`absolute bottom-3 right-3 rounded bg-primary/95 text-black backdrop-blur-sm px-2.5 py-1 text-[11px] font-bold tracking-wider pointer-events-none transition-opacity duration-150 ${
                split > 86 ? 'opacity-0' : 'opacity-100'
              }`}
            >
              {afterLabel}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(split)}
              onChange={(e) => setSplit(Number(e.target.value))}
              aria-label="Before and after split percentage"
              className="flex-1 min-w-[160px] accent-primary cursor-pointer"
            />
            <div className="flex items-center gap-1.5 text-xs font-mono tabular-nums">
              {[0, 50, 100].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setSplit(v)}
                  className={`px-2 py-1 rounded border transition ${FOCUS_RING} ${
                    Math.round(split) === v
                      ? 'border-primary text-primary bg-primary/10'
                      : 'border-white/15 text-white/65 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {v}%
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3 Modules — sit directly on page background for visual rhythm */}
      <section className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
        {modules.map(({ Icon, tag, name, desc }) => (
          <div
            key={name}
            className="rounded-2xl border border-white/10 bg-surface-container-low p-6 hover:border-white/20 hover:bg-white/[0.06] transition-colors"
          >
            <div className="flex items-center gap-2 text-primary">
              <Icon className="w-4 h-4 shrink-0" />
              <p className="text-xs font-bold tracking-wider">{tag}</p>
            </div>
            <h2 className="font-headline text-lg font-bold mt-2.5">{name}</h2>
            <p className="text-sm text-white/70 mt-2.5 leading-relaxed">{desc}</p>
          </div>
        ))}
      </section>

      {/* Pricing — concrete Free vs Pro checklist */}
      <section id="suite-access" className="mt-14 scroll-mt-24">
        <p className="text-xs font-bold tracking-wider text-primary uppercase">
          {chinese ? '版本與定價 · 無強制訂閱' : 'EDITIONS & PRICING · NO FORCED SUBSCRIPTION'}
        </p>
        <h2 className="font-headline text-2xl md:text-3xl font-bold mt-1">
          {traditional ? '免費本地上手，Pro 一次買斷' : lang === 'zh-CN' ? '免费本地上手，Pro 一次买断' : 'Start free on your own PC. Unlock Pro once.'}
        </h2>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-white/10 bg-surface-container p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-headline text-xl font-bold">
                  {traditional ? 'Free 本地基礎版' : lang === 'zh-CN' ? 'Free 本地基础版' : 'Free Local Edition'}
                </h3>
                <span className="text-3xl font-extrabold font-mono tabular-nums">$0</span>
              </div>
              <ul className="mt-5 space-y-3 text-sm text-white/75">
                {freeFeatures.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-white/50 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <a
              href={freeDownloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCompanionClick({ page: 'studio', placement: 'download_cta', target: 'download', locale: lang })}
              className={`group mt-7 inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-bold hover:bg-white/15 active:scale-[0.98] transition-all ${FOCUS_RING}`}
            >
              {traditional ? '前往 dlss5nvidia.com 免費下載' : lang === 'zh-CN' ? '前往 dlss5nvidia.com 免费下载' : 'Download Free on dlss5nvidia.com'}
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>

          <div className="rounded-2xl border border-primary/70 bg-[#141c16] shadow-[0_0_32px_-12px_rgba(75,226,119,0.35)] p-7 flex flex-col justify-between">
            <div>
              <span className="inline-block rounded-full bg-primary/15 border border-primary/40 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-primary mb-3">
                {traditional ? '早鳥買斷 · 含 v1.x 更新' : lang === 'zh-CN' ? '早鸟买断 · 含 v1.x 更新' : 'EARLY-BIRD · v1.x UPDATES INCLUDED'}
              </span>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-headline text-xl font-bold">
                  {traditional ? 'Pro 終身授權版' : lang === 'zh-CN' ? 'Pro 终身授权版' : 'Pro Desktop Suite'}
                </h3>
                <span className="text-3xl font-extrabold font-mono tabular-nums">
                  $29 <span className="text-xs font-sans font-normal text-white/65">{chinese ? '一次買斷' : 'one-time'}</span>
                </span>
              </div>
              <ul className="mt-5 space-y-3 text-sm text-white/85">
                {proFeatures.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <a
              href={proPricingUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCompanionClick({ page: 'studio', placement: 'pricing_cta', target: 'pricing', locale: lang })}
              className={`group mt-7 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary text-black px-5 py-3 text-sm font-extrabold hover:opacity-90 active:scale-[0.98] transition-all ${FOCUS_RING}`}
            >
              {traditional ? '前往開通 Pro ($29)' : lang === 'zh-CN' ? '前往开通 Pro ($29)' : 'Get Pro License ($29)'}
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>
        </div>

        {/* Anti-cheat & Safety Trust Strip */}
        <div className="mt-5 rounded-xl border border-white/10 bg-surface-container-low p-4 flex flex-col sm:flex-row sm:items-center gap-3 text-xs text-white/75">
          <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
          <p className="leading-relaxed">
            {traditional
              ? '安全與反作弊聲明：字幕懸浮窗採系統原生透明置頂視窗（非 DLL 注入、無 DirectX Hook、不讀寫遊戲記憶體）；核心流程本機離線執行，安裝包提供 SHA-256 校驗與開源授權清單。'
              : lang === 'zh-CN'
                ? '安全与反作弊声明：字幕悬浮窗采用系统原生透明置顶窗口（非 DLL 注入、无 DirectX Hook、不读写游戏内存）；核心流程本地离线运行，安装包提供 SHA-256 校验与开源授权清单。'
                : 'Safety & Anti-Cheat Note: The subtitle overlay is a native transparent topmost window (zero DLL injection, zero DirectX hooks, zero game memory reads). Core processing runs locally offline, with SHA-256 verification and OSS attributions.'}
          </p>
        </div>
      </section>

      {/* Honest Named Comparison (Dual Desktop Table / Mobile Cards) */}
      <section className="mt-14 rounded-2xl border border-white/10 bg-surface-container p-6 md:p-8">
        <p className="text-xs font-bold tracking-wider text-primary uppercase">
          {chinese ? '誠實對比 · 各擅勝場' : 'HONEST COMPARISON · PICK THE RIGHT TOOL'}
        </p>
        <h2 className="font-headline text-2xl font-bold mt-1 mb-6">
          {traditional ? '與 Topaz Video AI、Lossless Scaling 的真實差異' : lang === 'zh-CN' ? '与 Topaz Video AI、Lossless Scaling 的真实差异' : 'DLSS 5 Studio vs. Topaz Video AI vs. Lossless Scaling'}
        </h2>

        {/* Mobile stacked cards */}
        <div className="md:hidden space-y-4">
          {compRows.map(([dim, ours, topaz, ls]) => (
            <div key={dim} className="rounded-xl border border-white/10 bg-black/30 p-4 space-y-2 text-sm">
              <div className="text-xs font-bold text-white/55 uppercase tracking-wider">{dim}</div>
              <div className="rounded-lg bg-primary/10 border border-primary/25 p-2.5">
                <span className="text-[11px] font-bold text-primary block">DLSS 5 Studio</span>
                <span className="text-white font-semibold">{ours}</span>
              </div>
              <div className="text-white/70 text-xs pt-1">{topaz}</div>
              <div className="text-white/70 text-xs">{ls}</div>
            </div>
          ))}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm table-fixed">
            <thead>
              <tr className="text-white/60 border-b border-white/10">
                <th className="py-3 pr-4 w-[16%]">{traditional ? '維度' : lang === 'zh-CN' ? '维度' : 'Dimension'}</th>
                <th className="py-3 px-4 w-[30%] text-primary bg-primary/[0.06] rounded-t-lg">DLSS 5 Studio</th>
                <th className="py-3 px-4 w-[27%]">Topaz Video AI</th>
                <th className="py-3 pl-4 w-[27%]">Lossless Scaling</th>
              </tr>
            </thead>
            <tbody>
              {compRows.map(([dim, ours, topaz, ls]) => (
                <tr key={dim} className="border-t border-white/10 align-top">
                  <th className="py-3.5 pr-4 font-medium text-white/75">{dim}</th>
                  <td className="py-3.5 px-4 text-white font-semibold bg-primary/[0.06]">{ours}</td>
                  <td className="py-3.5 px-4 text-white/65">{topaz}</td>
                  <td className="py-3.5 pl-4 text-white/65">{ls}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Separated Requirements & Benchmark Telemetry */}
      <section className="mt-14">
        <h2 className="font-headline text-2xl font-bold mb-5">
          {traditional ? '硬體要求與透明實測' : lang === 'zh-CN' ? '硬件要求与透明实测' : 'System Requirements & Benchmark Telemetry'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {minSpecs.map(([label, val]) => (
            <div key={label} className="rounded-xl border border-white/10 bg-surface-container-low p-5">
              <p className="text-xs font-bold tracking-wider text-white/55 uppercase">{label}</p>
              <p className="text-sm font-semibold text-white mt-2">{val}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-xl border border-white/10 bg-surface-container p-5">
          <p className="text-xs font-bold tracking-wider text-primary uppercase mb-3">
            {traditional ? '已公開單機實測（僅代表該配置）' : lang === 'zh-CN' ? '已公开单机实测（仅代表该配置）' : 'Published Single-Machine Benchmark'}
          </p>
          <div className="flex flex-wrap gap-2 font-mono tabular-nums text-xs">
            <span className="rounded-lg bg-black/40 border border-white/15 px-3 py-1.5">RTX 4090 24 GB</span>
            <span className="rounded-lg bg-black/40 border border-white/15 px-3 py-1.5">720p → 2560×1440 H.264</span>
            <span className="rounded-lg bg-black/40 border border-white/15 px-3 py-1.5">~36 frames · 87.4s</span>
            <span className="rounded-lg bg-primary/15 border border-primary/40 text-primary px-3 py-1.5">2.43 s/frame</span>
          </div>
          <p className="text-xs text-white/55 mt-3">
            {traditional
              ? '註：RTX 3060 / 4070 中端卡實測數據尚待補測；切勿將上述離線批處理耗時等同於遊戲內即時幀率。'
              : lang === 'zh-CN'
                ? '注：RTX 3060 / 4070 中端卡实测数据待补齐；请勿将上述离线批处理耗时等同于游戏内实时帧率。'
                : 'Note: Mid-range RTX 3060 / 4070 benchmarks are pending. Do not confuse offline batch processing time with live in-game FPS.'}
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-14">
        <h2 className="font-headline text-2xl font-bold mb-5">
          {traditional ? '常見問題（FAQ）' : lang === 'zh-CN' ? '常见问题（FAQ）' : 'Frequently Asked Questions'}
        </h2>
        <div className="space-y-3">
          {faqs.map(([q, a]) => (
            <details
              key={q}
              className="group rounded-xl border border-white/10 bg-surface-container-low open:bg-surface-container transition-colors"
            >
              <summary className={`cursor-pointer list-none px-5 py-4 font-semibold text-sm md:text-base flex items-center justify-between gap-4 rounded-xl ${FOCUS_RING}`}>
                <span>{q}</span>
                <span className="text-primary text-lg leading-none transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="px-5 pb-4 text-sm text-white/70 leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Clean pill footer nav */}
      <div className="mt-12 flex flex-wrap justify-between gap-4 text-sm">
        <Link
          className={`group inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-white/80 hover:text-white hover:bg-white/10 transition-all ${FOCUS_RING}`}
          to={`/${lang}`}
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          {traditional ? '返回 GPU 證據檢查器' : lang === 'zh-CN' ? '返回 GPU 证据检测器' : 'Back to GPU Evidence Checker'}
        </Link>
        <Link
          className={`group inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-primary hover:bg-white/10 transition-all ${FOCUS_RING}`}
          to={`/${lang}/supported-cards`}
        >
          {traditional ? '查看 31 款 RTX 顯卡相容列表' : lang === 'zh-CN' ? '查看 31 款 RTX 显卡兼容列表' : 'Browse 31 RTX GPU Records'}
          <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </main>
  );
}
