import React, { useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Check, Minus, HelpCircle, ArrowRight } from 'lucide-react';
import { gpuData } from '../data';
import { REVIEWED_DATE } from '../siteMeta';
import { getCompareFaq } from '../compareData';
import { buildCompanionUrl, trackCompanionClick } from '../lib/companion';

const canonicalHost = 'https://www.dlss5.app';
const DEFAULT_IDS = ['rtx3080', 'rtx4090', 'rtx5080'];

const PRESETS: Array<{ label: string; ids: string[] }> = [
  { label: 'RTX 3080 vs 4090 vs 5080', ids: ['rtx3080', 'rtx4090', 'rtx5080'] },
  { label: 'RTX 5090 vs 5080 vs 5070 Ti', ids: ['rtx5090', 'rtx5080', 'rtx5070ti'] },
  { label: 'RTX 4070 Ti vs 5070 vs 5060 Ti', ids: ['rtx4070ti', 'rtx5070', 'rtx5060ti'] },
  { label: 'RTX 2080 Ti vs 3080 vs 4080', ids: ['rtx2080ti', 'rtx3080', 'rtx4080'] },
];

type GpuItem = (typeof gpuData.gpus)[number];

export default function CompareGpus() {
  const { lang = 'en' } = useParams<{ lang: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const locale: 'en' | 'zh-CN' | 'zh-TW' =
    lang === 'zh-TW' || lang === 'zh-HK' ? 'zh-TW' : lang.startsWith('zh') ? 'zh-CN' : 'en';
  const isEn = locale === 'en';
  const isTw = locale === 'zh-TW';

  const gpuById = useMemo(() => new Map(gpuData.gpus.map(g => [g.id, g])), []);
  const seriesById = useMemo(() => new Map(gpuData.gpu_series.map(s => [s.id, s])), []);

  const selectedIds = useMemo(() => {
    const raw = (searchParams.get('gpus') || '')
      .split(',')
      .map(s => s.trim().toLowerCase())
      .filter(id => gpuById.has(id));
    if (raw.length >= 2) return raw.slice(0, 3);
    if (raw.length === 1) {
      const fallback = DEFAULT_IDS.filter(id => id !== raw[0]).slice(0, 2);
      return [raw[0], ...fallback];
    }
    return DEFAULT_IDS;
  }, [searchParams, gpuById]);

  const selectedGpus: GpuItem[] = selectedIds.map(id => gpuById.get(id)!);

  const updateSlot = (slotIndex: number, newId: string) => {
    const next = [...selectedIds];
    next[slotIndex] = newId;
    setSearchParams({ gpus: next.join(',') }, { replace: true });
  };

  const applyPreset = (ids: string[]) => {
    setSearchParams({ gpus: ids.join(',') }, { replace: true });
  };

  const heading = isEn
    ? 'RTX GPU DLSS 5 Comparison Tool'
    : isTw
      ? 'RTX 顯示卡 DLSS 5 橫向比較工具'
      : 'RTX 显卡 DLSS 5 横向对比工具';
  const title = `${heading} | Neural Architect`;
  const description = isEn
    ? 'Compare 2 or 3 GeForce RTX GPUs side by side across official DLSS 5 status, VRAM, CUDA cores, memory bus, TDP, DLSS feature matrix and Studio local requirements.'
    : isTw
      ? '並排比較 2 到 3 張 GeForce RTX 顯示卡的官方 DLSS 5 狀態、顯存、CUDA 核心、位寬、TDP、特性矩陣與本機 Studio 要求。'
      : '并排对比 2 到 3 张 GeForce RTX 显卡的官方 DLSS 5 状态、显存、CUDA 核心、位宽、TDP、特性矩阵与本地 Studio 要求。';

  const statusText = (status: string) => {
    if (status === 'confirmed') return isEn ? 'Confirmed' : isTw ? '已確認' : '已确认';
    if (status === 'unconfirmed') return isEn ? 'Unconfirmed' : isTw ? '未確認' : '未确认';
    return isEn ? 'Unsupported' : isTw ? '不支援' : '不支持';
  };

  const statusColor = (status: string) => {
    if (status === 'confirmed') return 'text-primary';
    if (status === 'unconfirmed') return 'text-secondary';
    return 'text-error';
  };

  const featureValue = (feature: (typeof gpuData.feature_matrix)[number], seriesId: string) => {
    if (seriesId === 'rtx50') return feature.rtx50;
    if (seriesId === 'rtx40') return feature.rtx40;
    if (seriesId === 'rtx30') return feature.rtx30;
    return feature.label === 'DLSS Super Resolution' ? 'yes' : 'not-listed';
  };

  const renderFeatureCell = (val: string) => {
    if (val === 'yes' || val === 'confirmed') {
      return (
        <span className="inline-flex items-center gap-1.5 text-primary font-semibold">
          <Check className="w-4 h-4" />
          {val === 'confirmed'
            ? (isEn ? 'Confirmed' : isTw ? '已確認' : '已确认')
            : (isEn ? 'Supported' : isTw ? '支援' : '支持')}
        </span>
      );
    }
    if (val === 'unconfirmed') {
      return (
        <span className="inline-flex items-center gap-1.5 text-secondary font-semibold">
          <HelpCircle className="w-4 h-4" />
          {isEn ? 'Unconfirmed' : isTw ? '未確認' : '未确认'}
        </span>
      );
    }
    if (val === 'not-listed') {
      return (
        <span className="text-on-surface-variant/80 text-xs">
          {isEn ? 'Outside matrix (see card page)' : isTw ? '未列入矩陣（詳見型號頁）' : '未列入矩阵（详见型号页）'}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-error/90">
        <Minus className="w-4 h-4" />
        {isEn ? 'No' : isTw ? '不支援' : '不支持'}
      </span>
    );
  };

  const maxVram = Math.max(...selectedGpus.map(g => g.vram_gb));
  const maxCores = Math.max(...selectedGpus.map(g => g.spec.cores));
  const maxBus = Math.max(...selectedGpus.map(g => g.spec.bus));
  const faqs = getCompareFaq(locale);

  return (
    <main className="pt-16 px-6 pb-24">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`${canonicalHost}/${locale}/compare`} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${canonicalHost}/${locale}/compare`} />
        <meta name="twitter:card" content="summary" />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'WebPage',
                name: title,
                description,
                url: `${canonicalHost}/${locale}/compare`,
                dateModified: REVIEWED_DATE,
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
                  { '@type': 'ListItem', position: 2, name: isEn ? 'Compare GPUs' : isTw ? '比較顯示卡' : '对比显卡', item: `${canonicalHost}/${locale}/compare` },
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
          <span>{isEn ? 'Compare GPUs' : isTw ? '比較顯示卡' : '对比显卡'}</span>
        </nav>

        <header className="max-w-3xl space-y-4">
          <p className="text-primary text-xs font-bold tracking-[0.2em] uppercase">
            {isEn ? 'SIDE-BY-SIDE HARDWARE COMPARISON' : isTw ? '硬體規格與狀態並排比較' : '硬件规格与状态并排对比'}
          </p>
          <h1 className="text-4xl md:text-6xl font-headline font-bold tracking-tight">{heading}</h1>
          <p className="text-on-surface-variant text-lg leading-relaxed">{description}</p>
        </header>

        <section aria-label={isEn ? 'Quick presets and selectors' : isTw ? '快速組合與選擇器' : '快速组合与选择器'} className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map(preset => {
              const active = preset.ids.join(',') === selectedIds.join(',');
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset.ids)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-headline font-bold border transition-colors ${
                    active
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30 hover:border-primary/50 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {selectedGpus.map((gpu, idx) => (
              <div key={`${idx}-${gpu.id}`} className="rounded-2xl border border-outline-variant/20 bg-surface-container-low p-4 space-y-2">
                <label htmlFor={`gpu-slot-${idx}`} className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                  {isEn ? `GPU ${idx + 1}` : isTw ? `顯示卡 ${idx + 1}` : `显卡 ${idx + 1}`}
                </label>
                <select
                  id={`gpu-slot-${idx}`}
                  value={gpu.id}
                  onChange={e => updateSlot(idx, e.target.value)}
                  className="w-full rounded-xl bg-surface-container border border-outline-variant/40 px-3 py-2.5 text-sm font-semibold text-white focus:outline-none focus:border-primary"
                >
                  {gpuData.gpu_series.map(series => (
                    <optgroup key={series.id} label={`${series.name} (${series.architecture})`}>
                      {gpuData.gpus
                        .filter(item => item.series === series.id)
                        .map(item => (
                          <option key={item.id} value={item.id}>
                            GeForce {item.name} ({item.vram_gb} GB)
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="compare-table" className="overflow-x-auto rounded-2xl border border-outline-variant/20 bg-surface-container-low">
          <table id="compare-table" className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-surface-container-highest text-on-surface-variant">
              <tr>
                <th className="px-5 py-4 w-56">{isEn ? 'Metric / Feature' : isTw ? '項目 / 特性' : '项目 / 特性'}</th>
                {selectedGpus.map((gpu, idx) => (
                  <th key={`h-${idx}-${gpu.id}`} className="px-5 py-4 text-white text-base font-headline">
                    <Link to={`/${lang}/gpu/${gpu.id}`} className="text-primary underline hover:opacity-85">
                      GeForce {gpu.name}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-outline-variant/10">
                <th scope="row" className="px-5 py-4 font-semibold text-white">
                  {isEn ? 'DLSS 5 Official Status' : isTw ? 'DLSS 5 官方狀態' : 'DLSS 5 官方状态'}
                </th>
                {selectedGpus.map((gpu, idx) => (
                  <td key={`st-${idx}-${gpu.id}`} className={`px-5 py-4 font-bold ${statusColor(gpu.dlss5_status)}`}>
                    {statusText(gpu.dlss5_status)}
                  </td>
                ))}
              </tr>
              <tr className="border-t border-outline-variant/10">
                <th scope="row" className="px-5 py-4 font-semibold text-white">
                  {isEn ? 'Architecture' : isTw ? '架構' : '架构'}
                </th>
                {selectedGpus.map((gpu, idx) => (
                  <td key={`ar-${idx}-${gpu.id}`} className="px-5 py-4 text-on-surface-variant">
                    {seriesById.get(gpu.series)?.architecture}
                  </td>
                ))}
              </tr>
              <tr className="border-t border-outline-variant/10">
                <th scope="row" className="px-5 py-4 font-semibold text-white">
                  {isEn ? 'VRAM' : isTw ? '顯示記憶體' : '显存'}
                </th>
                {selectedGpus.map((gpu, idx) => (
                  <td key={`vr-${idx}-${gpu.id}`} className={`px-5 py-4 tabular-nums ${gpu.vram_gb === maxVram ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>
                    {gpu.vram_gb} GB
                  </td>
                ))}
              </tr>
              <tr className="border-t border-outline-variant/10">
                <th scope="row" className="px-5 py-4 font-semibold text-white">
                  {isEn ? 'CUDA Cores' : isTw ? 'CUDA 核心' : 'CUDA 核心'}
                </th>
                {selectedGpus.map((gpu, idx) => (
                  <td key={`cc-${idx}-${gpu.id}`} className={`px-5 py-4 tabular-nums ${gpu.spec.cores === maxCores ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>
                    {gpu.spec.cores.toLocaleString()}
                  </td>
                ))}
              </tr>
              <tr className="border-t border-outline-variant/10">
                <th scope="row" className="px-5 py-4 font-semibold text-white">
                  {isEn ? 'Memory Bus' : isTw ? '記憶體位寬' : '显存位宽'}
                </th>
                {selectedGpus.map((gpu, idx) => (
                  <td key={`bs-${idx}-${gpu.id}`} className={`px-5 py-4 tabular-nums ${gpu.spec.bus === maxBus ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>
                    {gpu.spec.bus}-bit
                  </td>
                ))}
              </tr>
              <tr className="border-t border-outline-variant/10">
                <th scope="row" className="px-5 py-4 font-semibold text-white">TDP</th>
                {selectedGpus.map((gpu, idx) => (
                  <td key={`tdp-${idx}-${gpu.id}`} className="px-5 py-4 text-on-surface-variant tabular-nums">
                    {gpu.spec.tdp} W
                  </td>
                ))}
              </tr>
              <tr className="border-t border-outline-variant/10">
                <th scope="row" className="px-5 py-4 font-semibold text-white">
                  {isEn ? 'GPU Die / Launch' : isTw ? '晶片代號 / 發布日' : '芯片代号 / 发布日'}
                </th>
                {selectedGpus.map((gpu, idx) => (
                  <td key={`dl-${idx}-${gpu.id}`} className="px-5 py-4 text-on-surface-variant tabular-nums">
                    {gpu.spec.die} · {gpu.spec.launch}
                  </td>
                ))}
              </tr>
              <tr className="border-t border-outline-variant/20 bg-surface-container-highest/50">
                <th colSpan={selectedGpus.length + 1} className="px-5 py-2.5 text-xs uppercase tracking-wider text-primary font-bold">
                  {isEn ? 'DLSS Feature Matrix' : isTw ? 'DLSS 特性矩陣' : 'DLSS 特性矩阵'}
                </th>
              </tr>
              {gpuData.feature_matrix.map(feature => (
                <tr key={feature.label} className="border-t border-outline-variant/10">
                  <th scope="row" className="px-5 py-4 font-semibold text-white">{feature.label}</th>
                  {selectedGpus.map((gpu, idx) => (
                    <td key={`${feature.label}-${idx}-${gpu.id}`} className="px-5 py-4">
                      {renderFeatureCell(featureValue(feature, gpu.series))}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t border-outline-variant/20 bg-surface-container-highest/50">
                <th colSpan={selectedGpus.length + 1} className="px-5 py-2.5 text-xs uppercase tracking-wider text-primary font-bold">
                  {isEn ? 'Independent Local Track' : isTw ? '獨立本機路線' : '独立本地路线'}
                </th>
              </tr>
              <tr className="border-t border-outline-variant/10">
                <th scope="row" className="px-5 py-4 font-semibold text-white">
                  {isEn ? 'DLSS 5 Studio (RTX 20+)' : isTw ? 'DLSS 5 Studio（RTX 20+）' : 'DLSS 5 Studio（RTX 20+）'}
                </th>
                {selectedGpus.map((gpu, idx) => (
                  <td key={`stu-${idx}-${gpu.id}`} className="px-5 py-4 text-on-surface-variant">
                    <span className="inline-flex items-center gap-1.5 text-primary font-semibold">
                      <Check className="w-4 h-4" />
                      {isEn ? 'Eligible GPU class' : isTw ? '符合 GPU 世代門檻' : '符合 GPU 世代门槛'}
                    </span>
                    <div className="text-xs text-on-surface-variant/75 mt-1">
                      <Link to={`/${lang}/studio`} className="underline hover:text-white">
                        {isEn ? 'See full OS/driver note →' : isTw ? '查看系統與驅動要求 →' : '查看系统与驱动要求 →'}
                      </Link>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </section>

        <section className="rounded-2xl border border-primary/30 bg-[#141c16] p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl font-headline font-bold text-white">
              {isEn
                ? 'Want to see style-conversion results before upgrading hardware?'
                : isTw
                  ? '升級顯示卡前，想先看風格轉換範例？'
                  : '升级显卡前，想先看风格转换示例？'}
            </h2>
            <p className="text-on-surface-variant text-sm leading-relaxed">
              {isEn
                ? 'Comparing specs tells you what runs locally. Our companion site hosts independent visual-conversion workflows, before/after examples and the DLSS 5 Studio desktop download page.'
                : isTw
                  ? '規格對比能確認本機相容性；姊妹站 dlss5nvidia.com 提供獨立的視覺轉換工作流程、前後對比範例與 Studio 桌面版下載資訊。'
                  : '规格对比能确认本地兼容性；姊妹站 dlss5nvidia.com 提供独立的视觉转换工作流、前后对比示例与 Studio 桌面版下载信息。'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={buildCompanionUrl('/register', { page: 'compare', placement: 'next_step_card' })}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCompanionClick({ page: 'compare', placement: 'next_step_card', target: 'register', locale })}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-headline font-bold text-sm hover:opacity-90 transition-opacity"
            >
              {isEn ? 'Free Account (10 Credits)' : isTw ? '免費註冊領 10 點' : '免费注册领 10 点'} <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={buildCompanionUrl('/comparisons', { page: 'compare', placement: 'inline_link' })}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCompanionClick({ page: 'compare', placement: 'inline_link', target: 'comparisons', locale })}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-primary/40 text-primary font-headline font-bold text-sm hover:bg-primary/10 transition-colors"
            >
              {isEn ? 'Visual comparisons' : isTw ? '視覺流程比較' : '视觉流程对比'}
            </a>
            <a
              href={buildCompanionUrl('/download', { page: 'compare', placement: 'download_cta', localizeZh: true, lang })}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCompanionClick({ page: 'compare', placement: 'download_cta', target: 'download', locale })}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-outline-variant/40 text-white/85 font-headline font-bold text-sm hover:border-primary/50 hover:text-white transition-colors"
            >
              {isEn ? 'DLSS 5 Studio' : 'DLSS 5 Studio'}
            </a>
          </div>
        </section>

        <section aria-labelledby="compare-faq" className="space-y-6">
          <h2 id="compare-faq" className="text-3xl font-headline font-bold">
            {isEn ? 'Comparison FAQ' : isTw ? '對比常見問題' : '对比常见问题'}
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
          <Link className="text-primary underline" to={`/${lang}/open-source`}>{isEn ? 'DLSS 5 Open-Source Windows Hub' : isTw ? '開源資源中心' : '开源资源中心'}</Link>
          <Link className="text-primary underline" to={`/${lang}/supported-cards`}>{isEn ? 'All 31 GPUs matrix' : isTw ? '全部 31 張顯示卡' : '全部 31 张显卡'}</Link>
          <Link className="text-primary underline" to={`/${lang}/games`}>{isEn ? 'DLSS 5 games tracker' : isTw ? 'DLSS 5 遊戲追蹤表' : 'DLSS 5 游戏追踪表'}</Link>
          <Link className="text-primary underline" to={`/${lang}/studio`}>{isEn ? 'Studio requirements' : isTw ? 'Studio 要求' : 'Studio 要求'}</Link>
          <Link className="text-primary underline" to={`/${lang}/blog`}>{isEn ? 'Technical guides' : isTw ? '技術指南' : '技术指南'}</Link>
        </nav>
      </div>
    </main>
  );
}
