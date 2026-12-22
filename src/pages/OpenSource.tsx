import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  Download,
  ExternalLink,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  CATEGORY_LABELS,
  OPEN_SOURCE_PROJECTS,
  OPEN_SOURCE_REVIEWED_DATE,
  PACKAGE_STATUS_LABELS,
  getOpenSourceFaq,
  type ProjectCategory,
} from '../openSourceData';

const canonicalHost = 'https://www.dlss5.app';

type FilterCategory = 'all' | 'featured' | ProjectCategory;

export default function OpenSource() {
  const { lang = 'en' } = useParams<{ lang: string }>();
  const locale: 'en' | 'zh-CN' | 'zh-TW' =
    lang === 'zh-TW' || lang === 'zh-HK' ? 'zh-TW' : lang.startsWith('zh') ? 'zh-CN' : 'en';
  const isEn = locale === 'en';
  const isTw = locale === 'zh-TW';

  const [category, setCategory] = useState<FilterCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OPEN_SOURCE_PROJECTS.filter(item => {
      if (category === 'featured' && !item.featured) return false;
      if (category !== 'all' && category !== 'featured' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.summary[locale].toLowerCase().includes(q) ||
        item.platforms.join(' ').toLowerCase().includes(q)
      );
    });
  }, [category, query, locale]);

  const heading = isEn
    ? 'DLSS 5 Open-Source Hub & Windows Downloads'
    : isTw
      ? 'DLSS 5 開源生態與 Windows 資源下載中心'
      : 'DLSS 5 开源生态与 Windows 资源下载中心';
  const title = `${heading} | Neural Architect`;
  const description = isEn
    ? `Curated index of ${OPEN_SOURCE_PROJECTS.length} DLSS 5-related open-source projects across real-time game/video frameworks, standalone PyTorch/Vulkan/ONNX/MLX inference, Tauri desktop apps and verified upstream Windows releases.`
    : isTw
      ? `精選收錄 ${OPEN_SOURCE_PROJECTS.length} 個 DLSS 5 相關開源專案：涵蓋即時遊戲與影片框架、獨立模型推論（PyTorch/Vulkan/ONNX/MLX）、Tauri 桌面應用與上游 Windows 下載連結，並標註授權與合規邊界。`
      : `精选收录 ${OPEN_SOURCE_PROJECTS.length} 个 DLSS 5 相关开源项目：涵盖实时游戏与视频框架、独立模型推理（PyTorch/Vulkan/ONNX/MLX）、Tauri 桌面应用与上游 Windows 下载入口，并明确授权与合规边界。`;

  const tabs: Array<[FilterCategory, string, number]> = [
    ['all', isEn ? 'All projects' : isTw ? '全部專案' : '全部项目', OPEN_SOURCE_PROJECTS.length],
    ['featured', isEn ? 'Top 5 Focus' : isTw ? '重點 5 項' : '重点 5 项', OPEN_SOURCE_PROJECTS.filter(p => p.featured).length],
    ['realtime', CATEGORY_LABELS.realtime[locale], OPEN_SOURCE_PROJECTS.filter(p => p.category === 'realtime').length],
    ['inference', CATEGORY_LABELS.inference[locale], OPEN_SOURCE_PROJECTS.filter(p => p.category === 'inference').length],
    ['tauri', CATEGORY_LABELS.tauri[locale], OPEN_SOURCE_PROJECTS.filter(p => p.category === 'tauri').length],
    ['adapters', CATEGORY_LABELS.adapters[locale], OPEN_SOURCE_PROJECTS.filter(p => p.category === 'adapters').length],
    ['ours', CATEGORY_LABELS.ours[locale], OPEN_SOURCE_PROJECTS.filter(p => p.category === 'ours').length],
  ];

  const faqs = getOpenSourceFaq(locale);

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
            {isEn ? 'CURATED RESOURCE HUB · WINDOWS & CROSS-PLATFORM' : isTw ? '精選資源集合 · WINDOWS 與跨平台' : '精选资源集合 · WINDOWS 与跨平台'}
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
              to={`/${lang}/supported-cards`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-outline-variant/40 text-white font-headline font-bold text-sm hover:border-primary/50"
            >
              {isEn ? 'Check GPU compatibility' : isTw ? '檢查顯示卡相容性' : '检查显卡兼容性'}
            </Link>
          </div>
        </header>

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
                ? `Open-source community code is NOT the same as open-source NVIDIA model weights. This hub does not host, repackage or redistribute proprietary DLLs (such as nvngx_dlssnr.dll). Links point directly to verified upstream GitHub repositories or Releases; unverified or partial-source items are labeled explicitly. Reviewed ${OPEN_SOURCE_REVIEWED_DATE}.`
                : isTw
                  ? `社群實作開源不等於 NVIDIA 模型權重開源，商業分發需單獨核對授權。本站絕不代管、打包或散布任何閉源 DLL（如 nvngx_dlssnr.dll）。下載入口均直連已核實的上游 GitHub 倉庫或 Releases；部分開源與待複核項目均明確標註。複核日期：${OPEN_SOURCE_REVIEWED_DATE}。`
                  : `社区实现开源不等于 NVIDIA 模型权重开源，商业分发需单独核对授权。本站绝不托管、打包或分发任何闭源 DLL（如 nvngx_dlssnr.dll）。下载入口均直连已核实的上游 GitHub 仓库或 Releases；仅部分开源与待复核项目均明确标注。复核日期：${OPEN_SOURCE_REVIEWED_DATE}。`}
            </p>
          </div>
        </section>

        {/* Filters */}
        <section aria-labelledby="projects-directory" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 id="projects-directory" className="text-3xl font-headline font-bold">
              {isEn ? 'Project Directory' : isTw ? '專案目錄' : '项目目录'}
            </h2>
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={isEn ? 'Search project, platform, stack...' : isTw ? '搜尋專案、平台或框架...' : '搜索项目、平台或框架...'}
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

                <div className="flex flex-wrap gap-3 pt-2 border-t border-outline-variant/15 text-xs font-headline font-bold">
                  {project.releaseUrl && (
                    <a
                      href={project.releaseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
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
                </div>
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
          <Link className="text-primary underline" to={`/${lang}/visual-enhancer`}>DLSS 5 Visual Online</Link>
          <Link className="text-primary underline" to={`/${lang}/supported-cards`}>{isEn ? 'Supported GPUs matrix' : isTw ? '支援顯示卡矩陣' : '支持显卡矩阵'}</Link>
          <Link className="text-primary underline" to={`/${lang}/compare`}>{isEn ? 'Compare RTX GPUs' : isTw ? '比較 RTX 顯示卡' : '对比 RTX 显卡'}</Link>
          <Link className="text-primary underline" to={`/${lang}/games`}>{isEn ? 'DLSS 5 games tracker' : isTw ? 'DLSS 5 遊戲追蹤表' : 'DLSS 5 游戏追踪表'}</Link>
          <Link className="text-primary underline" to={`/${lang}/studio`}>{isEn ? 'Studio requirements' : isTw ? 'Studio 要求' : 'Studio 要求'}</Link>
        </nav>
      </div>
    </main>
  );
}
