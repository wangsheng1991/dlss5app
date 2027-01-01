import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  Download,
  ExternalLink,
  Film,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { trackEvent } from '../lib/analytics';
import {
  CATEGORY_LABELS,
  OPEN_SOURCE_PROJECTS,
  OPEN_SOURCE_REVIEWED_DATE,
  PACKAGE_STATUS_LABELS,
  WINDOWS_SCENARIOS,
  getOpenSourceFaq,
  type ProjectCategory,
  type WindowsScenarioId,
} from '../openSourceData';

const canonicalHost = 'https://www.dlss5.app';

type FilterCategory = 'all' | 'featured' | ProjectCategory;

export default function OpenSource() {
  const { lang = 'en' } = useParams<{ lang: string }>();
  const locale: 'en' | 'zh-CN' | 'zh-TW' =
    lang === 'zh-TW' || lang === 'zh-HK' ? 'zh-TW' : lang.startsWith('zh') ? 'zh-CN' : 'en';
  const isEn = locale === 'en';
  const isTw = locale === 'zh-TW';

  const [scenario, setScenario] = useState<'all' | WindowsScenarioId>('all');
  const [category, setCategory] = useState<FilterCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OPEN_SOURCE_PROJECTS.filter(item => {
      if (scenario !== 'all' && !item.scenarios.includes(scenario)) return false;
      if (category === 'featured' && !item.featured) return false;
      if (category !== 'all' && category !== 'featured' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.summary[locale].toLowerCase().includes(q) ||
        item.platforms.join(' ').toLowerCase().includes(q) ||
        item.licenseNote[locale].toLowerCase().includes(q)
      );
    });
  }, [scenario, category, query, locale]);

  const heading = isEn
    ? 'DLSS 5 Open-Source Hub & Windows Downloads'
    : isTw
      ? 'DLSS 5 開源生態與 Windows 資源下載中心'
      : 'DLSS 5 开源生态与 Windows 资源下载中心';
  const title = `${heading} | Neural Architect`;
  const description = isEn
    ? `Curated index of ${OPEN_SOURCE_PROJECTS.length} verified DLSS 5 open-source projects by Windows scenario: single-player game hooks (OptiScaler, DLSS5-Autopilot, FrameGen-Manager-Next), window scaling (Magpie), local video enhancers, Tauri desktop apps and AMD/Intel/PyTorch inference.`
    : isTw
      ? `按 Windows 使用場景精選收錄 ${OPEN_SOURCE_PROJECTS.length} 個已核驗授權的 DLSS 5 開源專案：涵蓋單機遊戲代理（OptiScaler、DLSS5-Autopilot、FrameGen-Manager-Next）、視窗無損縮放、本機影片增強、Tauri 桌面端與 AMD/Intel/PyTorch 獨立推論。`
      : `按 Windows 使用场景精选收录 ${OPEN_SOURCE_PROJECTS.length} 个已核验授权的 DLSS 5 开源项目：涵盖单机游戏代理（OptiScaler、DLSS5-Autopilot、FrameGen-Manager-Next）、窗口无损放大、本地视频增强、Tauri 桌面端与 AMD/Intel/PyTorch 独立推理。`;

  const tabs: Array<[FilterCategory, string, number]> = [
    ['all', isEn ? 'All projects' : isTw ? '全部專案' : '全部项目', OPEN_SOURCE_PROJECTS.length],
    ['featured', isEn ? 'Top Focus' : isTw ? '重點推薦' : '重点推荐', OPEN_SOURCE_PROJECTS.filter(p => p.featured).length],
    ['realtime', CATEGORY_LABELS.realtime[locale], OPEN_SOURCE_PROJECTS.filter(p => p.category === 'realtime').length],
    ['inference', CATEGORY_LABELS.inference[locale], OPEN_SOURCE_PROJECTS.filter(p => p.category === 'inference').length],
    ['tauri', CATEGORY_LABELS.tauri[locale], OPEN_SOURCE_PROJECTS.filter(p => p.category === 'tauri').length],
    ['adapters', CATEGORY_LABELS.adapters[locale], OPEN_SOURCE_PROJECTS.filter(p => p.category === 'adapters').length],
    ['ours', CATEGORY_LABELS.ours[locale], OPEN_SOURCE_PROJECTS.filter(p => p.category === 'ours').length],
  ];

  const faqs = getOpenSourceFaq(locale);

  const selectScenario = (next: 'all' | WindowsScenarioId) => {
    setScenario(next);
    if (next !== 'all') {
      setCategory('all');
      trackEvent('open_source_scenario_select', { locale, scenario: next });
    }
  };

  return (
    <main className="pt-16 px-6 pb-24">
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
                  { '@type': 'ListItem', position: 2, name: isEn ? 'Open-Source Hub' : isTw ? '開源資源中心' : '开源资源中心', item: `${canonicalHost}/${locale}/open-source` },
                ],
              },
            ],
          })}
        </script>
      </Helmet>

      <div className="mx-auto max-w-6xl space-y-12">
        <nav aria-label={isEn ? 'Breadcrumb' : isTw ? '麵包屑' : '面包屑'} className="text-sm text-on-surface-variant">
          <Link className="text-primary underline" to={`/${lang}`}>{isEn ? 'Home' : isTw ? '首頁' : '首页'}</Link>
          <span className="px-2">/</span>
          <span>{isEn ? 'Open-Source Hub' : isTw ? '開源資源中心' : '开源资源中心'}</span>
        </nav>

        <header className="max-w-4xl space-y-5">
          <p className="text-primary text-xs font-bold tracking-[0.2em] uppercase">
            {isEn ? 'WINDOWS SCENARIO HUB · LICENSE-VERIFIED DIRECTORY' : isTw ? 'WINDOWS 場景資源中心 · 授權核驗目錄' : 'WINDOWS 场景资源中心 · 授权核验目录'}
          </p>
          <h1 className="text-4xl md:text-6xl font-headline font-bold tracking-tight">{heading}</h1>
          <p className="text-on-surface-variant text-lg leading-relaxed">{description}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to={`/${lang}/visual-enhancer`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-on-primary font-headline font-bold text-sm hover:opacity-90"
            >
              <Sparkles className="w-4 h-4" />
              {isEn ? 'Try DLSS 5 Visual Online (no install)' : isTw ? '免安裝體驗 DLSS 5 Visual Online' : '免安装体验 DLSS 5 Visual Online'}
            </Link>
            <Link
              to={`/${lang}/video-enhancer`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-primary/45 text-white font-headline font-bold text-sm hover:border-primary"
            >
              <Film className="w-4 h-4 text-primary" />
              {isEn ? 'DLSS 5 Video Enhancer & Players' : isTw ? 'DLSS 5 影片增強與播放器' : 'DLSS 5 视频增强与播放器'}
            </Link>
            <Link
              to={`/${lang}/supported-cards`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-outline-variant/40 text-white font-headline font-bold text-sm hover:border-primary/50"
            >
              {isEn ? 'Check GPU compatibility' : isTw ? '檢查顯示卡相容性' : '检查显卡兼容性'}
            </Link>
          </div>
        </header>

        {/* 5-Scenario Windows Quick Selector */}
        <section aria-labelledby="windows-scenarios" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="windows-scenarios" className="text-2xl font-headline font-bold text-white">
              {isEn
                ? 'Pick by Windows goal (5 scenarios)'
                : isTw
                  ? '按你的 Windows 目標一鍵篩選（5 大場景）'
                  : '按你的 Windows 目标一键筛选（5 大场景）'}
            </h2>
            {scenario !== 'all' && (
              <button
                type="button"
                onClick={() => selectScenario('all')}
                className="text-xs font-headline font-bold text-primary underline"
              >
                {isEn ? 'Reset scenario filter' : isTw ? '顯示全部場景' : '显示全部场景'}
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {WINDOWS_SCENARIOS.map(card => {
              const active = scenario === card.id;
              const count = OPEN_SOURCE_PROJECTS.filter(p => p.scenarios.includes(card.id)).length;
              return (
                <button
                  key={card.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectScenario(active ? 'all' : card.id)}
                  className={`rounded-2xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-primary bg-primary/15'
                      : 'border-outline-variant/25 bg-surface-container-low hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className={`font-headline font-bold text-sm ${active ? 'text-primary' : 'text-white'}`}>
                      {card.title[locale]}
                    </p>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/5 text-on-surface-variant">
                      {count}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-on-surface-variant leading-relaxed">
                    {card.desc[locale]}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Compliance & Packaging Notice */}
        <section className="rounded-2xl border border-amber-500/35 bg-amber-500/10 p-6 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          <div className="space-y-1.5 text-sm text-amber-100 leading-relaxed">
            <p className="font-headline font-bold">
              {isEn
                ? 'License & Binary Packaging Policy'
                : isTw
                  ? '授權與打包分發聲明'
                  : '授权与打包分发声明'}
            </p>
            <p>
              {isEn
                ? `Open-source community code is NOT the same as open-source NVIDIA model weights. This hub excludes repos without a verified open-source license (NOASSERTION) and never hosts, repackages or redistributes proprietary DLLs (such as nvngx_dlssnr.dll). Links point directly to verified upstream GitHub repositories or Releases. Reviewed ${OPEN_SOURCE_REVIEWED_DATE}.`
                : isTw
                  ? `社群實作開源不等於 NVIDIA 模型權重開源，商業分發需單獨核對授權。本中心不收錄未標明開源協議（NOASSERTION）的倉庫作為下載推薦，絕不代管或散布閉源 DLL（如 nvngx_dlssnr.dll）。下載入口均直連已核實的上游 GitHub 倉庫或 Releases。複核日期：${OPEN_SOURCE_REVIEWED_DATE}。`
                  : `社区实现开源不等于 NVIDIA 模型权重开源，商业分发需单独核对授权。本中心不收录缺少明确开源协议（NOASSERTION）的仓库作为下载推荐，绝不托管或分发闭源 DLL（如 nvngx_dlssnr.dll）。下载入口均直连已核实的上游 GitHub 仓库或 Releases。复核日期：${OPEN_SOURCE_REVIEWED_DATE}。`}
            </p>
          </div>
        </section>

        {/* Filters */}
        <section aria-labelledby="projects-directory" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 id="projects-directory" className="text-3xl font-headline font-bold">
              {isEn ? `Project Directory (${filtered.length})` : isTw ? `專案目錄（${filtered.length}）` : `项目目录（${filtered.length}）`}
            </h2>
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={isEn ? 'Search project, platform, license...' : isTw ? '搜尋專案、平台或授權...' : '搜索项目、平台或授权...'}
                aria-label={isEn ? 'Search open-source projects' : isTw ? '搜尋開源專案' : '搜索开源项目'}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container border border-outline-variant/30 text-sm text-white placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label={isEn ? 'Project categories' : isTw ? '專案分類' : '项目分类'}>
            {tabs.map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={category === key}
                onClick={() => setCategory(key)}
                className={`px-3.5 py-2 rounded-full text-xs font-headline font-bold border transition-colors ${
                  category === key
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30 hover:border-primary/50 hover:text-white'
                }`}
              >
                {label} ({count})
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map(project => (
              <article
                key={project.id}
                className={`rounded-2xl border p-6 flex flex-col justify-between gap-4 bg-surface-container-low ${
                  project.featured ? 'border-primary/45' : 'border-outline-variant/20'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xl font-headline font-bold text-white flex items-center gap-2">
                      {project.name}
                      {project.featured && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/15 border border-primary/40 text-primary text-[10px] font-bold uppercase tracking-wider">
                          <Star className="w-3 h-3" />
                          {isEn ? 'Focus' : isTw ? '重點' : '重点'}
                        </span>
                      )}
                    </h3>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/5 border border-outline-variant/30 text-on-surface-variant">
                      {PACKAGE_STATUS_LABELS[project.packageStatus][locale]}
                    </span>
                  </div>

                  <p className="text-xs text-primary/90 font-semibold">
                    {CATEGORY_LABELS[project.category][locale]}
                  </p>

                  <p className="text-sm text-on-surface-variant leading-relaxed">
                    {project.summary[locale]}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {project.platforms.map(p => (
                      <span
                        key={p}
                        className="text-[11px] px-2 py-0.5 rounded bg-surface-container border border-outline-variant/25 text-white/75"
                      >
                        {p}
                      </span>
                    ))}
                  </div>

                  <p className="text-xs text-on-surface-variant/80">
                    {isEn ? 'License: ' : isTw ? '授權：' : '授权：'}
                    {project.licenseNote[locale]}
                  </p>

                  {project.caveat && (
                    <p className="text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                      {project.caveat[locale]}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2.5 pt-2 border-t border-outline-variant/15 text-xs font-headline font-bold">
                  {project.releaseUrl && (
                    <a
                      href={project.releaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent('open_source_release_click', { locale, projectId: project.id })}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary text-on-primary hover:opacity-90"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {isEn ? 'Releases / Download' : isTw ? 'Releases / 下載' : 'Releases / 下载'}
                    </a>
                  )}
                  {project.repoUrl ? (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-outline-variant/40 text-white hover:border-primary/60"
                    >
                      GitHub
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center px-3 py-2 rounded-lg bg-white/5 text-on-surface-variant/75">
                      {isEn ? 'No verified public download URL' : isTw ? '暫無已核實的公開下載連結' : '暂无已核实的公开下载链接'}
                    </span>
                  )}
                  {project.guideSlug && (
                    <Link
                      to={`/${lang}/blog/${project.guideSlug}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-primary/40 text-primary hover:bg-primary/10"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      {isEn ? 'Guide' : isTw ? '深度指南' : '深度指南'}
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Windows Safe Install & Rollback Checklist */}
        <section aria-labelledby="windows-safe-install" className="rounded-3xl border border-outline-variant/25 bg-surface-container-low p-6 md:p-8 space-y-5">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-primary shrink-0" />
            <h2 id="windows-safe-install" className="text-2xl md:text-3xl font-headline font-bold text-white">
              {isEn
                ? 'Windows Safe Install, SmartScreen & Rollback Checklist'
                : isTw
                  ? 'Windows 安全安裝、SmartScreen 與一鍵回滾清單'
                  : 'Windows 安全安装、SmartScreen 与一键回滚清单'}
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              [
                isEn ? '1. Upstream Releases + SHA-256' : isTw ? '1. 僅從上游 Releases 下載並驗哈希' : '1. 仅从上游 Releases 下载并核对哈希',
                isEn
                  ? 'Download directly from the GitHub Releases link listed above. Unsigned indie Windows builds may trigger SmartScreen — verify the publisher repo and SHA-256 hash before clicking Run anyway.'
                  : isTw
                    ? '一律從上方直連的 GitHub Releases 下載。未簽章開源工具常觸發 SmartScreen 提示，請先核對倉庫來源與 SHA-256 校驗值再執行。'
                    : '一律从上方直连的 GitHub Releases 下载。未签名开源工具常触发 SmartScreen 提示，请先核对仓库来源与 SHA-256 校验值再运行。',
              ],
              [
                isEn ? '2. Single-Player Games Only' : isTw ? '2. 嚴格限定單機離線遊戲' : '2. 严格限定单机离线游戏',
                isEn
                  ? 'Never drop proxy DLLs (OptiScaler, Autopilot, ReShade bridges) into games with EAC, BattlEye, Vanguard or Ricochet anti-cheat. Use Magpie window scaling if you want zero game-folder changes.'
                  : isTw
                    ? '切勿將代理 DLL（OptiScaler、Autopilot、ReShade 橋接）放入帶 EAC、BattlEye、Vanguard 等反作弊的聯機遊戲；不想改遊戲目錄請改用 Magpie 視窗縮放。'
                    : '切勿将代理 DLL（OptiScaler、Autopilot、ReShade 桥接）放入带 EAC、BattlEye、Vanguard 等反作弊的联机游戏；不想改游戏目录请改用 Magpie 窗口缩放。',
              ],
              [
                isEn ? '3. Back Up for 1-Click Rollback' : isTw ? '3. 注入前備份，隨時可回滾' : '3. 注入前备份，随时可回滚',
                isEn
                  ? 'Before replacing or adding any proxy DLL in a single-player folder, keep a backup list of added files or use a manager with rollback (DLSS5-Autopilot / FrameGen-Manager-Next), or verify game files in Steam.'
                  : isTw
                    ? '在單機遊戲目錄加入代理檔案前，記錄新增檔案或使用帶回滾功能的管理器（DLSS5-Autopilot / FrameGen-Manager-Next），出問題可直接刪除或透過 Steam 驗證完整性還原。'
                    : '在单机游戏目录加入代理文件前，记录新增文件或使用带回滚功能的管理器（DLSS5-Autopilot / FrameGen-Manager-Next），出问题可直接删除或通过 Steam 验证完整性还原。',
              ],
              [
                isEn ? '4. Avoid Unofficial DLL Mirrors' : isTw ? '4. 拒絕來路不明的閉源 DLL 鏡像' : '4. 拒绝来路不明的闭源 DLL 镜像',
                isEn
                  ? 'Open-source code does not grant redistribution rights to nvngx_dlssnr.dll. Avoid random third-party DLL download sites that bundle adware or tampered binaries.'
                  : isTw
                    ? '開源程式碼不等於官方閉源 DLL 可任意轉發，請遠離來路不明的第三方 DLL 下載站，避免捆綁木馬或遭篡改的檔案。'
                    : '开源代码不等于官方闭源 DLL 可任意转发，请远离来路不明的第三方 DLL 下载站，避免捆绑木马或遭篡改的文件。',
              ],
            ].map(([h, p]) => (
              <article key={h} className="rounded-2xl border border-outline-variant/20 bg-surface-container p-5">
                <h3 className="font-headline font-bold text-white text-sm">{h}</h3>
                <p className="mt-2 text-xs text-on-surface-variant leading-relaxed">{p}</p>
              </article>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="os-faq" className="space-y-6">
          <h2 id="os-faq" className="text-3xl font-headline font-bold">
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
