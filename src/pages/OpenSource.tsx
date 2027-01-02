import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Code2,
  Download,
  ExternalLink,
  Film,
  Gamepad2,
  Layers,
  Monitor,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import CardVisualPreview, { type CardVisualConfig } from '../components/CardVisualPreview';
import ConversionBridgeCard from '../components/ConversionBridgeCard';
import { trackEvent } from '../lib/analytics';
import {
  CATEGORY_LABELS,
  DEVELOPER_RESEARCH_PROJECTS,
  FLAGSHIP_WINDOWS_APPS,
  OPEN_SOURCE_PROJECTS,
  OPEN_SOURCE_REVIEWED_DATE,
  PACKAGE_STATUS_LABELS,
  WINDOWS_SCENARIOS,
  getOpenSourceFaq,
  type FlagshipGoalId,
  type FlagshipVisual,
  type ProjectCategory,
} from '../openSourceData';

const canonicalHost = 'https://www.dlss5.app';

type DevCategory = 'all' | ProjectCategory;

function goalIcon(goal: Exclude<FlagshipGoalId, 'all'>) {
  if (goal === 'window') return <Monitor className="w-4 h-4 text-primary shrink-0" />;
  if (goal === 'singleplayer') return <Gamepad2 className="w-4 h-4 text-primary shrink-0" />;
  if (goal === 'video') return <Film className="w-4 h-4 text-primary shrink-0" />;
  return <Layers className="w-4 h-4 text-primary shrink-0" />;
}

function localizeVisual(visual: FlagshipVisual, locale: 'en' | 'zh-CN' | 'zh-TW'): CardVisualConfig {
  if (visual.mode === 'app-ui') {
    return {
      mode: 'app-ui',
      image: visual.image,
      width: visual.width,
      height: visual.height,
      badge: visual.badge[locale],
      caption: visual.caption[locale],
      zoomHint: visual.zoomHint[locale],
    };
  }
  return {
    mode: 'split',
    before: visual.before,
    after: visual.after,
    width: visual.width,
    height: visual.height,
    leftTag: visual.leftTag[locale],
    rightTag: visual.rightTag[locale],
    caption: visual.caption[locale],
    disclosure: visual.disclosure[locale],
  };
}

export default function OpenSource() {
  const { lang = 'en' } = useParams<{ lang: string }>();
  const locale: 'en' | 'zh-CN' | 'zh-TW' =
    lang === 'zh-TW' || lang === 'zh-HK' ? 'zh-TW' : lang.startsWith('zh') ? 'zh-CN' : 'en';
  const isEn = locale === 'en';
  const isTw = locale === 'zh-TW';

  const [goalFilter, setGoalFilter] = useState<FlagshipGoalId>('all');
  const [expandedAppId, setExpandedAppId] = useState<string | null>(null);
  const [devCategory, setDevCategory] = useState<DevCategory>('all');
  const [devQuery, setDevQuery] = useState('');

  const visibleFlagship = useMemo(() => {
    if (goalFilter === 'all') return FLAGSHIP_WINDOWS_APPS;
    return FLAGSHIP_WINDOWS_APPS.filter(app => app.goal === goalFilter);
  }, [goalFilter]);

  const filteredDevProjects = useMemo(() => {
    const q = devQuery.trim().toLowerCase();
    return DEVELOPER_RESEARCH_PROJECTS.filter(item => {
      if (devCategory !== 'all' && item.category !== devCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.summary[locale].toLowerCase().includes(q) ||
        item.platforms.join(' ').toLowerCase().includes(q) ||
        item.licenseNote[locale].toLowerCase().includes(q)
      );
    });
  }, [devCategory, devQuery, locale]);

  const heading = isEn
    ? 'DLSS 5 Windows Tools & Open-Source Downloads'
    : isTw
      ? 'DLSS 5 Windows 精品工具與開源下載中心'
      : 'DLSS 5 Windows 精品工具与开源下载中心';
  const title = `${heading} | Neural Architect`;
  const description = isEn
    ? `Curated showcase of ${FLAGSHIP_WINDOWS_APPS.length} ready-to-run Windows apps (Magpie, DLSS5-Autopilot, Veyra-NRVideo, FrameGen-Manager-Next, OptiScaler, DLSS5 Enhance) with exact Release assets, 30-second setup and rollback guides, plus ${DEVELOPER_RESEARCH_PROJECTS.length} developer & cross-GPU research repos.`
    : isTw
      ? `嚴選 ${FLAGSHIP_WINDOWS_APPS.length} 款開箱即用的 Windows 精品工具（Magpie、DLSS5-Autopilot、Veyra-NRVideo、FrameGen-Manager-Next、OptiScaler、DLSS5 Enhance），附明確 Release 下載檔名、30 秒安裝與回滾步驟，並另設 ${DEVELOPER_RESEARCH_PROJECTS.length} 個開發者跨卡研究倉庫。`
      : `严选 ${FLAGSHIP_WINDOWS_APPS.length} 款开箱即用的 Windows 精品工具（Magpie、DLSS5-Autopilot、Veyra-NRVideo、FrameGen-Manager-Next、OptiScaler、DLSS5 Enhance），附明确 Release 下载文件名、30 秒安装与回滚步骤，并另设 ${DEVELOPER_RESEARCH_PROJECTS.length} 个开发者跨卡研究仓库。`;

  const goalButtons: Array<[FlagshipGoalId, string]> = [
    ['all', isEn ? `All ${FLAGSHIP_WINDOWS_APPS.length} Solutions` : isTw ? `全部 ${FLAGSHIP_WINDOWS_APPS.length} 個方案` : `全部 ${FLAGSHIP_WINDOWS_APPS.length} 个方案`],
    ['window', isEn ? 'Blurry Window / Zero Ban Risk' : isTw ? '怕封號 / 舊遊戲視窗糊' : '怕封号 / 老游戏窗口糊'],
    ['singleplayer', isEn ? 'Single-Player Visuals & FPS' : isTw ? '單機想提畫質提幀率' : '单机想提画质提帧率'],
    ['video', isEn ? 'Blurry MP4 / PS5 Capture' : isTw ? '本機影片 / 擷取卡糊' : '本地视频 / 采集卡糊'],
    ['desktop', isEn ? 'Batch-Fix Many Screenshots' : isTw ? '要批次修一堆截圖' : '要批量修一堆截图'],
  ];

  const devTabs: Array<[DevCategory, string]> = [
    ['all', isEn ? `All (${DEVELOPER_RESEARCH_PROJECTS.length})` : isTw ? `全部 (${DEVELOPER_RESEARCH_PROJECTS.length})` : `全部 (${DEVELOPER_RESEARCH_PROJECTS.length})`],
    ['inference', CATEGORY_LABELS.inference[locale]],
    ['tauri', CATEGORY_LABELS.tauri[locale]],
    ['adapters', CATEGORY_LABELS.adapters[locale]],
    ['ours', CATEGORY_LABELS.ours[locale]],
  ];

  const faqs = getOpenSourceFaq(locale);

  const selectGoal = (next: FlagshipGoalId) => {
    setGoalFilter(next);
    trackEvent('open_source_scenario_select', { locale, scenario: next });
  };

  return (
    <main className="pt-12 px-6 pb-24">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`${canonicalHost}/${locale}/open-source`} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${canonicalHost}/${locale}/open-source`} />
        <meta name="twitter:card" content="summary" />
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
                '@type': 'CollectionPage',
                name: heading,
                description,
                url: `${canonicalHost}/${locale}/open-source`,
                dateModified: OPEN_SOURCE_REVIEWED_DATE,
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
                  { '@type': 'ListItem', position: 2, name: isEn ? 'Windows Tools Hub' : isTw ? 'Windows 精品工具' : 'Windows 精品工具', item: `${canonicalHost}/${locale}/open-source` },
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
          <span>{isEn ? 'Windows Tools Hub' : isTw ? 'Windows 精品工具' : 'Windows 精品工具'}</span>
        </nav>

        {/* Hero + Compact Trust Strip */}
        <header className="space-y-5">
          <div className="max-w-4xl space-y-4">
            <p className="text-primary text-xs font-bold tracking-[0.2em] uppercase">
              {isEn ? 'CURATED WINDOWS SOFTWARE · QUALITY OVER QUANTITY' : isTw ? '嚴選 WINDOWS 精品軟體 · 品質優先' : '严选 WINDOWS 精品软件 · 质量大于数量'}
            </p>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-headline font-bold tracking-tight">{heading}</h1>
            <p className="text-on-surface-variant text-base md:text-lg leading-relaxed max-w-3xl">
              {isEn
                ? `Start with ${FLAGSHIP_WINDOWS_APPS.length} ready-to-run Windows tools — each audited for exact GitHub Release files, GPU compatibility, anti-cheat safety and 10-second rollback. Source-only developer repos are separated cleanly below.`
                : isTw
                  ? `優先精選 ${FLAGSHIP_WINDOWS_APPS.length} 款可立即下載執行的 Windows 成品工具——逐一核實官方 Release 檔名、適用顯示卡、防封邊界與 10 秒回滾步驟；需自行編譯的開發者原始碼倉庫已單獨分層至下方。`
                  : `优先精选 ${FLAGSHIP_WINDOWS_APPS.length} 款可直接下载运行的 Windows 成品工具——逐一核实官方 Release 文件名、适用显卡、防封边界与 10 秒回滚步骤；需自行编译的开发者源码仓库已单独分层至下方。`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#flagship-windows-apps"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-headline font-bold text-sm hover:opacity-90"
            >
              <Download className="w-4 h-4" />
              {isEn ? `Jump to ${FLAGSHIP_WINDOWS_APPS.length} Ready-to-Run Apps` : isTw ? `直達 ${FLAGSHIP_WINDOWS_APPS.length} 款即裝精品` : `直达 ${FLAGSHIP_WINDOWS_APPS.length} 款即装精品`}
            </a>
            <Link
              to={`/${lang}/visual-enhancer`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-primary/45 text-white font-headline font-bold text-sm hover:border-primary"
            >
              <Sparkles className="w-4 h-4 text-primary" />
              {isEn ? 'Try in Browser (No Install)' : isTw ? '免安裝線上體驗' : '免安装在线体验'}
            </Link>
            <Link
              to={`/${lang}/video-enhancer`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-outline-variant/40 text-on-surface-variant hover:text-white hover:border-primary/50 font-headline font-bold text-sm transition-colors"
            >
              <Film className="w-4 h-4 text-primary" />
              {isEn ? 'Video Enhancer' : isTw ? '影片增強專頁' : '视频增强专页'}
            </Link>
          </div>

          {/* Sleek Trust Strip (replaces heavy top yellow warning slab) */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-outline-variant/25 bg-surface-container-low px-4 py-3 text-xs text-on-surface-variant">
            <span className="inline-flex items-center gap-1.5 text-white font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
              {isEn ? 'Official Upstream Releases Only' : isTw ? '全站直連官方 Releases' : '全站直连官方 Releases'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
              {isEn ? 'Zero Bundled NVIDIA DLLs' : isTw ? '零捆綁閉源 DLL' : '零捆绑闭源 DLL'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
              {isEn ? 'Explicit MIT / GPL-3.0 / Apache-2.0 Only' : isTw ? '僅收錄明確開源授權' : '仅收录明确开源协议'}
            </span>
            <span className="ml-auto text-on-surface-variant/75">
              {isEn ? `Verified ${OPEN_SOURCE_REVIEWED_DATE}` : isTw ? `核驗日期 ${OPEN_SOURCE_REVIEWED_DATE}` : `核验日期 ${OPEN_SOURCE_REVIEWED_DATE}`}
            </span>
          </div>
        </header>

        {/* TIER 1: 6 Flagship Ready-to-Run Windows Apps */}
        <section id="flagship-windows-apps" aria-labelledby="flagship-heading" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 id="flagship-heading" className="text-2xl md:text-3xl font-headline font-bold text-white">
                {isEn
                  ? `Pick by Problem You Want to Solve (${visibleFlagship.length})`
                  : isTw
                    ? `按你要解決的問題直接選軟體（${visibleFlagship.length} 款精品）`
                    : `按你要解决的问题直接选软件（${visibleFlagship.length} 款精品）`}
              </h2>
              <p className="text-sm text-on-surface-variant">
                {isEn
                  ? 'No guessing what a GitHub repo name means — every card leads with the exact problem it solves, what you get immediately, and which Windows file to download.'
                  : isTw
                    ? '不用猜英文倉庫名是什麼——每張卡一眼寫清「解決什麼痛點 → 裝完立刻能幹嘛」，展開即可看該下哪個檔與 10 秒回滾。'
                    : '不用猜英文仓库名是什么——每张卡一眼写清「解决什么痛点 → 装完立刻能干嘛」，展开即可看该下哪个文件与 10 秒回滚。'}
              </p>
            </div>
          </div>

          {/* Crisp Single-Row Goal Pills (zero orphan wrapping!) */}
          <div className="flex flex-wrap gap-2" role="tablist" aria-label={isEn ? 'Filter Windows apps by goal' : isTw ? '依目標篩選精品工具' : '按目标筛选精品工具'}>
            {goalButtons.map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={goalFilter === key}
                onClick={() => selectGoal(key)}
                className={`px-4 py-2 rounded-full text-xs font-headline font-bold border transition-colors whitespace-nowrap ${
                  goalFilter === key
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30 hover:border-primary/50 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Flagship Boutique Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {visibleFlagship.map((app, index) => {
              const isExpanded = expandedAppId === app.id;
              return (
                <article
                  key={app.id}
                  className="rounded-3xl border border-primary/30 bg-surface-container-low p-5 md:p-6 flex flex-col justify-between gap-4 shadow-[0_12px_32px_rgba(0,0,0,0.28)]"
                >
                  <div className="space-y-4">
                    {/* Top 16:9 Interactive Visual Preview Banner */}
                    <CardVisualPreview
                      visual={localizeVisual(app.visual, locale)}
                      alt={`${app.name} — ${app.headline[locale]}`}
                      priority={index < 2}
                    />

                    {/* Problem-First Header: brand strip on top, big clear outcome headline below */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0 flex-wrap">
                          <div className="w-7 h-7 rounded-lg bg-primary/15 border border-primary/35 flex items-center justify-center shrink-0">
                            {goalIcon(app.goal)}
                          </div>
                          <span className="font-headline font-bold text-sm text-primary">
                            {app.name}
                          </span>
                          <span className="text-xs font-mono text-white/75">{app.latestVersion}</span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 border border-outline-variant/30 text-white/85 text-[11px] font-semibold whitespace-nowrap">
                            <Star className="w-3 h-3 text-primary" />
                            {app.starsLabel}
                          </span>
                          <span className="text-[11px] text-on-surface-variant">{app.licenseSpdx}</span>
                        </div>
                        <span className="shrink-0 text-[11px] font-headline font-bold px-2.5 py-1 rounded-full bg-primary/15 border border-primary/35 text-primary whitespace-nowrap">
                          {app.installBadge[locale]}
                        </span>
                      </div>

                      <h3 className="text-lg md:text-xl font-headline font-bold text-white leading-snug">
                        {app.headline[locale]}
                      </h3>
                    </div>

                    {/* Problem -> Outcome visual callout */}
                    <div className="rounded-2xl bg-black/30 border border-outline-variant/20 p-3.5 space-y-2.5 text-xs md:text-[13px] leading-relaxed">
                      <div className="flex items-start gap-2.5">
                        <span className="shrink-0 mt-0.5 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-200 font-headline font-bold text-[10px] uppercase tracking-wider">
                          {isEn ? 'Pain' : isTw ? '痛點' : '痛点'}
                        </span>
                        <p className="text-on-surface-variant">{app.painPoint[locale]}</p>
                      </div>
                      <div className="flex items-start gap-2.5 pt-2 border-t border-outline-variant/15">
                        <span className="shrink-0 mt-0.5 px-2 py-0.5 rounded bg-primary/15 border border-primary/35 text-primary font-headline font-bold text-[10px] uppercase tracking-wider">
                          {isEn ? 'Result' : isTw ? '效果' : '效果'}
                        </span>
                        <p className="text-white/90 font-medium">{app.outcome[locale]}</p>
                      </div>
                    </div>

                    {/* 2x2 Decision Grid */}
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-xl bg-surface-container border border-outline-variant/20 px-3 py-2.5">
                        <p className="text-[10px] uppercase tracking-wider text-on-surface-variant">
                          {isEn ? 'Difficulty' : isTw ? '上手難度' : '上手难度'}
                        </p>
                        <p className="mt-0.5 font-semibold text-white">{app.difficulty[locale]}</p>
                      </div>
                      <div className="rounded-xl bg-surface-container border border-outline-variant/20 px-3 py-2.5">
                        <p className="text-[10px] uppercase tracking-wider text-on-surface-variant">
                          {isEn ? 'GPU Support' : isTw ? '適用顯示卡' : '适用显卡'}
                        </p>
                        <p className="mt-0.5 font-semibold text-white">{app.gpuSupport[locale]}</p>
                      </div>
                      <div className="rounded-xl bg-surface-container border border-outline-variant/20 px-3 py-2.5">
                        <p className="text-[10px] uppercase tracking-wider text-on-surface-variant">
                          {isEn ? 'Verified Package' : isTw ? '核驗安裝包' : '核验安装包'}
                        </p>
                        <p className="mt-0.5 font-semibold text-white">
                          {app.installBadge[locale]} · <span className="font-mono text-primary">{app.assetSize}</span>
                        </p>
                      </div>
                      <div
                        className={`rounded-xl border px-3 py-2.5 ${
                          app.safetyTone === 'safe'
                            ? 'bg-primary/10 border-primary/30'
                            : 'bg-amber-500/10 border-amber-500/30'
                        }`}
                      >
                        <p className="text-[10px] uppercase tracking-wider text-on-surface-variant">
                          {isEn ? 'Anti-Cheat Safety' : isTw ? '安全邊界' : '安全边界'}
                        </p>
                        <p
                          className={`mt-0.5 font-semibold inline-flex items-center gap-1 ${
                            app.safetyTone === 'safe' ? 'text-primary' : 'text-amber-200'
                          }`}
                        >
                          {app.safetyTone === 'safe' ? (
                            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                          )}
                          <span>{app.safetyLabel[locale]}</span>
                        </p>
                      </div>
                    </div>

                    {/* Expandable 30-Second Setup & 10-Second Rollback Drawer */}
                    <div className="rounded-2xl border border-outline-variant/25 bg-black/25 overflow-hidden">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => setExpandedAppId(isExpanded ? null : app.id)}
                        className="w-full flex items-center justify-between gap-2 px-4 py-2.5 text-xs font-headline font-bold text-white/90 hover:text-primary transition-colors"
                      >
                        <span>
                          {isEn
                            ? '30-Second Setup, File to Pick & 10-Second Rollback'
                            : isTw
                              ? '展開 30 秒上手、選哪個安裝檔與 10 秒回滾步驟'
                              : '展开 30 秒上手、选哪个安装包与 10 秒回滚步骤'}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${isExpanded ? 'rotate-180 text-primary' : ''}`}
                        />
                      </button>
                      {isExpanded && (
                        <div className="px-4 pb-4 pt-1 space-y-3 border-t border-outline-variant/15 text-xs text-on-surface-variant">
                          <div className="rounded-lg bg-surface-container px-3 py-2 border border-outline-variant/20">
                            <span className="text-white/60">
                              {isEn ? 'Pick asset: ' : isTw ? '推薦檔案：' : '推荐下载：'}
                            </span>
                            <code className="font-mono text-primary break-all">{app.recommendedAsset}</code>
                            <span className="text-white/60 ml-1.5">({app.assetSize})</span>
                          </div>
                          <ol className="list-decimal pl-4 space-y-1.5 leading-relaxed text-white/80">
                            {app.setupSteps[locale].map(step => (
                              <li key={step}>{step}</li>
                            ))}
                          </ol>
                          <p className="text-[11px] text-emerald-200/90 bg-primary/10 border border-primary/20 rounded-lg px-3 py-2 leading-relaxed">
                            <strong className="text-primary">
                              {isEn ? '10-sec rollback: ' : isTw ? '10 秒卸載回滾：' : '10 秒卸载回滚：'}
                            </strong>
                            {app.rollbackStep[locale]}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Footer */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-outline-variant/15 text-xs font-headline font-bold">
                    <a
                      href={app.releaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent('open_source_release_click', { locale, projectId: app.id, tier: 'flagship' })}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-on-primary hover:opacity-90"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {isEn
                        ? `Download ${app.latestVersion}`
                        : isTw
                          ? `下載 ${app.latestVersion}`
                          : `下载 ${app.latestVersion}`}
                    </a>
                    {app.guideSlug && (
                      <Link
                        to={`/${lang}/blog/${app.guideSlug}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-primary/40 text-primary hover:bg-primary/10"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        {isEn ? 'Deep-Dive Guide' : isTw ? '實操指南' : '实操指南'}
                      </Link>
                    )}
                    <a
                      href={app.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-outline-variant/35 text-white/85 hover:border-primary/60 hover:text-white ml-auto"
                    >
                      GitHub
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Quick Side-by-Side Comparison Matrix (Problem -> Recommended Software) */}
        <section aria-labelledby="windows-quick-matrix" className="space-y-4">
          <h2 id="windows-quick-matrix" className="text-2xl md:text-3xl font-headline font-bold text-white">
            {isEn
              ? '5-Second Decision Table: Match Your Problem to the Right App'
              : isTw
                ? '5 秒對號入座：依你的問題直接找到該裝哪一款'
                : '5 秒对号入座：按你的问题直接找到该装哪一款'}
          </h2>
          <div className="rounded-2xl border border-outline-variant/25 bg-surface-container-low overflow-x-auto">
            <table className="w-full text-left text-xs md:text-sm border-collapse min-w-[760px]">
              <thead className="bg-surface-container text-on-surface-variant text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3.5 font-bold">{isEn ? 'What You Want to Solve' : isTw ? '你要解決的問題' : '你要解决的问题'}</th>
                  <th className="px-4 py-3.5 font-bold">{isEn ? 'Install This App' : isTw ? '直接裝這款' : '直接装这款'}</th>
                  <th className="px-4 py-3.5 font-bold">{isEn ? 'Package' : isTw ? '安裝包' : '安装包'}</th>
                  <th className="px-4 py-3.5 font-bold">{isEn ? 'GPUs' : isTw ? '支援顯示卡' : '支持显卡'}</th>
                  <th className="px-4 py-3.5 font-bold">{isEn ? 'Safety' : isTw ? '安全邊界' : '安全边界'}</th>
                  <th className="px-4 py-3.5 font-bold text-right">{isEn ? 'Download' : isTw ? '官方下載' : '官方下载'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/15">
                {FLAGSHIP_WINDOWS_APPS.map(app => (
                  <tr key={app.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3.5 text-white font-medium">{app.scenarioShort[locale]}</td>
                    <td className="px-4 py-3.5 font-headline font-bold text-primary whitespace-nowrap">
                      {app.name}
                      <span className="ml-1.5 text-[11px] font-mono text-white/70">{app.latestVersion}</span>
                    </td>
                    <td className="px-4 py-3.5 text-white/85 whitespace-nowrap">
                      {app.installBadge[locale]} ({app.assetSize})
                    </td>
                    <td className="px-4 py-3.5 text-on-surface-variant">{app.gpuSupport[locale]}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          app.safetyTone === 'safe'
                            ? 'bg-primary/15 text-primary'
                            : 'bg-amber-500/15 text-amber-200'
                        }`}
                      >
                        {app.safetyLabel[locale]}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <a
                        href={app.releaseUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary font-headline font-bold hover:underline inline-flex items-center gap-1"
                      >
                        Releases <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Cloud + Free Account Bridge for users without RTX 50 or preferring zero-config batch */}
        <ConversionBridgeCard
          page="open_source"
          lang={lang}
          heading={
            isEn
              ? 'No RTX 50 GPU or Prefer Zero-Config Batch? Claim 10 Free Cloud Credits'
              : isTw
                ? '沒有 RTX 50 或不想折騰本機設定？免費註冊領 10 點雲端額度'
                : '没有 RTX 50 或不想折腾本地配置？免费注册领 10 点云端额度'
          }
        />

        {/* TIER 2: Clearly Separated Developer & Research Codebases */}
        <section aria-labelledby="projects-directory" className="space-y-6 pt-4 border-t border-outline-variant/20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant inline-flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5 text-primary" />
                {isEn ? 'FOR DEVELOPERS & RESEARCHERS' : isTw ? '開發者與研究人員專區' : '开发者与研究人员专区'}
              </p>
              <h2 id="projects-directory" className="text-2xl md:text-3xl font-headline font-bold text-white">
                {isEn
                  ? `Source Code & Cross-GPU Research (${filteredDevProjects.length} / ${DEVELOPER_RESEARCH_PROJECTS.length})`
                  : isTw
                    ? `源碼研究與跨卡推論倉庫（${filteredDevProjects.length} / ${DEVELOPER_RESEARCH_PROJECTS.length}）`
                    : `源码研究与跨卡推理仓库（${filteredDevProjects.length} / ${DEVELOPER_RESEARCH_PROJECTS.length}）`}
              </h2>
              <p className="text-sm text-on-surface-variant max-w-3xl">
                {isEn
                  ? `These ${DEVELOPER_RESEARCH_PROJECTS.length} repos require Python, Rust, Vulkan or C++ toolchains (PyTorch, AMD Vulkan, Intel Arc XMX, ONNX, MLX, Tauri scaffolds). Everyday Windows users can skip this section and stick to the 6 Flagship apps above.`
                  : isTw
                    ? `以下 ${DEVELOPER_RESEARCH_PROJECTS.length} 個倉庫面向開發與研究（PyTorch、AMD Vulkan、Intel Arc XMX、ONNX、MLX、Tauri 原始碼），通常需要自行編譯或配置環境；一般玩家直接用上方 6 款精品軟體即可。`
                    : `以下 ${DEVELOPER_RESEARCH_PROJECTS.length} 个仓库面向开发与研究（PyTorch、AMD Vulkan、Intel Arc XMX、ONNX、MLX、Tauri 源码），通常需要自行编译或配环境；普通玩家直接用上方 6 款精品软件即可。`}
              </p>
            </div>
            <div className="relative w-full md:w-72 shrink-0">
              <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={devQuery}
                onChange={e => setDevQuery(e.target.value)}
                placeholder={isEn ? 'Search PyTorch, Vulkan, Intel...' : isTw ? '搜尋 PyTorch、Vulkan、Intel...' : '搜索 PyTorch、Vulkan、Intel...'}
                aria-label={isEn ? 'Search developer repositories' : isTw ? '搜尋開發者倉庫' : '搜索开发者仓库'}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-container border border-outline-variant/30 text-sm text-white placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label={isEn ? 'Developer categories' : isTw ? '開發者分類' : '开发者分类'}>
            {devTabs.map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={devCategory === key}
                onClick={() => setDevCategory(key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-headline font-bold border transition-colors ${
                  devCategory === key
                    ? 'bg-white text-black border-white'
                    : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30 hover:border-white/50 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDevProjects.map(project => (
              <article
                key={project.id}
                className="rounded-2xl border border-outline-variant/20 bg-surface-container-low p-5 flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-lg font-headline font-bold text-white leading-snug">
                        {project.name}
                      </h3>
                      <p className="text-xs text-primary/85 font-semibold mt-0.5">
                        {CATEGORY_LABELS[project.category][locale]}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/5 border border-outline-variant/25 text-on-surface-variant whitespace-nowrap">
                      {PACKAGE_STATUS_LABELS[project.packageStatus][locale]}
                    </span>
                  </div>

                  <p className="text-xs md:text-sm text-on-surface-variant leading-relaxed">
                    {project.summary[locale]}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {project.platforms.map(p => (
                      <span
                        key={p}
                        className="text-[11px] px-2 py-0.5 rounded bg-surface-container border border-outline-variant/20 text-white/70"
                      >
                        {p}
                      </span>
                    ))}
                  </div>

                  <p className="text-[11px] text-on-surface-variant/80">
                    {isEn ? 'License: ' : isTw ? '授權：' : '授权：'}
                    {project.licenseNote[locale]}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2.5 border-t border-outline-variant/15 text-xs font-headline font-bold">
                  {project.releaseUrl && (
                    <a
                      href={project.releaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-white hover:bg-white/20"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Releases
                    </a>
                  )}
                  {project.repoUrl ? (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline-variant/35 text-white/90 hover:border-primary/60"
                    >
                      GitHub
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-white/5 text-on-surface-variant/75">
                      {isEn ? 'Reference only' : isTw ? '僅供參考' : '仅供参考'}
                    </span>
                  )}
                  {project.guideSlug && (
                    <Link
                      to={`/${lang}/blog/${project.guideSlug}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-primary/35 text-primary hover:bg-primary/10"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      {isEn ? 'Guide' : isTw ? '指南' : '指南'}
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Windows Safe Install, SmartScreen & License Policy */}
        <section id="windows-safe-install" aria-labelledby="safe-install-heading" className="rounded-3xl border border-outline-variant/25 bg-surface-container-low p-6 md:p-8 space-y-5">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-primary shrink-0" />
            <h2 id="safe-install-heading" className="text-2xl font-headline font-bold text-white">
              {isEn
                ? 'Windows Safe Install, SmartScreen & License Policy'
                : isTw
                  ? 'Windows 安全安裝、SmartScreen 與授權合規說明'
                  : 'Windows 安全安装、SmartScreen 与授权合规说明'}
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              [
                isEn ? '1. Upstream Releases + SHA-256' : isTw ? '1. 官方 Releases + SHA-256' : '1. 官方 Releases + SHA-256',
                isEn
                  ? 'Unsigned indie Windows builds often trigger SmartScreen. Always download from the verified GitHub Releases URL above and check SHA-256 when provided.'
                  : isTw
                    ? '未簽章開源 Windows 程式常觸發 SmartScreen 提示，請一律從上方官方 Releases 下載並在有提供時核對 SHA-256。'
                    : '未签名开源 Windows 程序常触发 SmartScreen 提示，请一律从上方官方 Releases 下载并在有提供时核对 SHA-256。',
              ],
              [
                isEn ? '2. Single-Player Games Only' : isTw ? '2. 代理工具僅限單機' : '2. 代理工具仅限单机',
                isEn
                  ? 'Never inject proxy DLLs (OptiScaler, Autopilot, FrameGen) into games with EAC, BattlEye or Vanguard anti-cheat. Use Magpie window scaling for zero file edits.'
                  : isTw
                    ? '切勿將代理 DLL 注入帶 EAC、BattlEye、Vanguard 的連線遊戲；不想動任何遊戲檔案請直接用 Magpie。'
                    : '切勿将代理 DLL 注入带 EAC、BattlEye、Vanguard 的联机游戏；不想动任何游戏文件请直接用 Magpie。',
              ],
              [
                isEn ? '3. Keep Backups for 10s Rollback' : isTw ? '3. 保留備份，10 秒回滾' : '3. 保留备份，10 秒回滚',
                isEn
                  ? 'Keep auto-backup on inside DLSS5-Autopilot / FrameGen-Manager-Next, or verify game files in Steam anytime to restore stock files.'
                  : isTw
                    ? '在 DLSS5-Autopilot / FrameGen-Manager-Next 保持自動備份開啟，或隨時在 Steam 驗證檔案完整性還原。'
                    : '在 DLSS5-Autopilot / FrameGen-Manager-Next 保持自动备份开启，或随时在 Steam 验证文件完整性还原。',
              ],
              [
                isEn ? '4. Open Code ≠ Open Weights' : isTw ? '4. 程式碼開源 ≠ 權重開源' : '4. 代码开源 ≠ 权重开源',
                isEn
                  ? `We exclude NOASSERTION unlicensed repos and never host proprietary NVIDIA binaries (nvngx_dlssnr.dll). Total audited index: ${OPEN_SOURCE_PROJECTS.length} entries (${WINDOWS_SCENARIOS.length} scenarios), reviewed ${OPEN_SOURCE_REVIEWED_DATE}.`
                  : isTw
                    ? `本站排除無明確協議（NOASSERTION）倉庫，絕不代管 NVIDIA 閉源 DLL（nvngx_dlssnr.dll）。總收錄 ${OPEN_SOURCE_PROJECTS.length} 項（${WINDOWS_SCENARIOS.length} 場景），複核 ${OPEN_SOURCE_REVIEWED_DATE}。`
                    : `本站排除无明确协议（NOASSERTION）仓库，绝不托管 NVIDIA 闭源 DLL（nvngx_dlssnr.dll）。总收录 ${OPEN_SOURCE_PROJECTS.length} 项（${WINDOWS_SCENARIOS.length} 场景），复核 ${OPEN_SOURCE_REVIEWED_DATE}。`,
              ],
            ].map(([h, p]) => (
              <article key={h} className="rounded-2xl border border-outline-variant/20 bg-surface-container p-4">
                <h3 className="font-headline font-bold text-white text-sm">{h}</h3>
                <p className="mt-2 text-xs text-on-surface-variant leading-relaxed">{p}</p>
              </article>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="os-faq" className="space-y-6">
          <h2 id="os-faq" className="text-2xl md:text-3xl font-headline font-bold">
            {isEn ? 'Frequently asked questions' : isTw ? '常見問題' : '常见问题'}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {faqs.map(([q, a]) => (
              <article key={q} className="rounded-2xl border border-outline-variant/20 bg-surface-container-low p-6">
                <h3 className="text-base md:text-lg font-bold text-white">{q}</h3>
                <p className="mt-2.5 text-sm text-on-surface-variant leading-relaxed">{a}</p>
              </article>
            ))}
          </div>
        </section>

        <nav className="flex flex-wrap gap-4 text-sm" aria-label={isEn ? 'Related pages' : isTw ? '相關頁面' : '相关页面'}>
          <Link className="text-primary underline font-semibold" to={`/${lang}/visual-enhancer`}>DLSS 5 Visual Online</Link>
          <Link className="text-primary underline font-semibold" to={`/${lang}/video-enhancer`}>{isEn ? 'DLSS 5 Video Enhancer' : isTw ? 'DLSS 5 影片增強' : 'DLSS 5 视频增强'}</Link>
          <Link className="text-primary underline" to={`/${lang}/supported-cards`}>{isEn ? 'Supported GPUs matrix' : isTw ? '支援顯示卡矩陣' : '支持显卡矩阵'}</Link>
          <Link className="text-primary underline" to={`/${lang}/compare`}>{isEn ? 'Compare RTX GPUs' : isTw ? '比較 RTX 顯示卡' : '对比 RTX 显卡'}</Link>
          <Link className="text-primary underline" to={`/${lang}/games`}>{isEn ? 'DLSS 5 games tracker' : isTw ? 'DLSS 5 遊戲追蹤表' : 'DLSS 5 游戏追踪表'}</Link>
          <Link className="text-primary underline" to={`/${lang}/studio`}>{isEn ? 'Studio requirements' : isTw ? 'Studio 要求' : 'Studio 要求'}</Link>
        </nav>
      </div>
    </main>
  );
}
