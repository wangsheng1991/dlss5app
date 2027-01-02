import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { ExternalLink, Search } from 'lucide-react';
import {
  GAME_EVIDENCE,
  GAME_SOURCES,
  GAMES_CHECKED_DATE,
  RELEASE_TIMELINE,
  getGamesFaq,
  type GameStatus,
} from '../gamesData';
import { buildCompanionUrl, trackCompanionClick } from '../lib/companion';

const canonicalHost = 'https://www.dlss5.app';

type FilterState = 'all' | GameStatus;

export default function Games() {
  const { lang = 'en' } = useParams<{ lang: string }>();
  const locale: 'en' | 'zh-CN' | 'zh-TW' =
    lang === 'zh-TW' || lang === 'zh-HK' ? 'zh-TW' : lang.startsWith('zh') ? 'zh-CN' : 'en';
  const isEn = locale === 'en';
  const isTw = locale === 'zh-TW';

  const [filter, setFilter] = useState<FilterState>('all');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => ({
    all: GAME_EVIDENCE.length,
    launched: GAME_EVIDENCE.filter(item => item.state === 'launched').length,
    announced: GAME_EVIDENCE.filter(item => item.state === 'announced').length,
    unconfirmed: GAME_EVIDENCE.filter(item => item.state === 'unconfirmed').length,
  }), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GAME_EVIDENCE.filter(item => {
      if (filter !== 'all' && item.state !== filter) return false;
      if (!q) return true;
      return (
        item.game.toLowerCase().includes(q) ||
        item.detail[locale].toLowerCase().includes(q) ||
        item.evidenceDate.includes(q)
      );
    });
  }, [filter, query, locale]);

  const heading = isEn
    ? 'DLSS 5 Games Compatibility Tracker'
    : isTw
      ? 'DLSS 5 遊戲相容性追蹤表'
      : 'DLSS 5 游戏兼容性追踪表';
  const title = `${heading} | Neural Architect`;
  const description = isEn
    ? `Source-linked tracker of ${counts.all} games checked for DLSS 5 support: ${counts.launched} confirmed live, ${counts.announced} announced and ${counts.unconfirmed} unconfirmed, reviewed ${GAMES_CHECKED_DATE}.`
    : isTw
      ? `整理 ${counts.all} 款遊戲的 DLSS 5 官方支援狀態：${counts.launched} 款已上線、${counts.announced} 款已宣布、${counts.unconfirmed} 款尚未確認，複核日期 ${GAMES_CHECKED_DATE}。`
      : `整理 ${counts.all} 款游戏的 DLSS 5 官方支持状态：${counts.launched} 款已上线、${counts.announced} 款已宣布、${counts.unconfirmed} 款未确认，复核日期 ${GAMES_CHECKED_DATE}。`;

  const faqs = getGamesFaq(locale);

  const statusLabel = (state: GameStatus) => {
    if (state === 'launched') return isEn ? 'Launched' : isTw ? '已上線' : '已上线';
    if (state === 'announced') return isEn ? 'Announced' : isTw ? '已宣布' : '已宣布';
    return isEn ? 'Unconfirmed' : isTw ? '未確認' : '未确认';
  };

  const statusBadgeClass = (state: GameStatus) => {
    if (state === 'launched') return 'bg-primary/15 text-primary border-primary/40';
    if (state === 'announced') return 'bg-secondary/15 text-secondary border-secondary/40';
    return 'bg-white/5 text-on-surface-variant border-outline-variant/40';
  };

  const filterTabs: Array<[FilterState, string, number]> = [
    ['all', isEn ? 'All titles' : isTw ? '全部遊戲' : '全部游戏', counts.all],
    ['launched', statusLabel('launched'), counts.launched],
    ['announced', statusLabel('announced'), counts.announced],
    ['unconfirmed', statusLabel('unconfirmed'), counts.unconfirmed],
  ];

  return (
    <main className="pt-16 px-6 pb-24">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`${canonicalHost}/${locale}/games`} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${canonicalHost}/${locale}/games`} />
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
                name: title,
                description,
                url: `${canonicalHost}/${locale}/games`,
                dateModified: GAMES_CHECKED_DATE,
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
                  { '@type': 'ListItem', position: 2, name: isEn ? 'DLSS 5 games' : isTw ? 'DLSS 5 遊戲' : 'DLSS 5 游戏', item: `${canonicalHost}/${locale}/games` },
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
          <span>{isEn ? 'DLSS 5 games' : isTw ? 'DLSS 5 遊戲' : 'DLSS 5 游戏'}</span>
        </nav>

        <header className="max-w-3xl space-y-5">
          <p className="text-primary text-xs font-bold tracking-[0.2em] uppercase">
            {isEn ? 'SOURCE-LINKED GAME TRACKER' : isTw ? '來源可查的遊戲追蹤表' : '来源可查的游戏追踪表'}
          </p>
          <h1 className="text-4xl md:text-6xl font-headline font-bold tracking-tight">{heading}</h1>
          <p className="text-on-surface-variant text-lg leading-relaxed">{description}</p>
          <p className="text-sm text-on-surface-variant/80">
            {isEn
              ? `Every row separates confirmed launches from announced plans and unconfirmed mentions. Last source review: ${GAMES_CHECKED_DATE}. Independent reference — not affiliated with NVIDIA.`
              : isTw
                ? `每一列都將「已上線」、「已宣布」與「未確認」嚴格區分。最近來源複核：${GAMES_CHECKED_DATE}。獨立資料頁，與 NVIDIA 沒有隸屬關係。`
                : `每一行都将「已上线」、「已宣布」与「未确认」严格区分。最近来源复核：${GAMES_CHECKED_DATE}。独立资料页，与 NVIDIA 没有隶属关系。`}
          </p>
        </header>

        <section aria-label={isEn ? 'Summary counts' : isTw ? '狀態統計' : '状态统计'} className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-low p-5">
            <p className="text-xs uppercase tracking-wider text-on-surface-variant">{isEn ? 'Tracked' : isTw ? '已收錄' : '已收录'}</p>
            <p className="mt-2 text-3xl font-headline font-bold text-white">{counts.all}</p>
          </div>
          <div className="rounded-2xl border border-primary/30 bg-surface-container-low p-5">
            <p className="text-xs uppercase tracking-wider text-primary">{statusLabel('launched')}</p>
            <p className="mt-2 text-3xl font-headline font-bold text-primary">{counts.launched}</p>
          </div>
          <div className="rounded-2xl border border-secondary/30 bg-surface-container-low p-5">
            <p className="text-xs uppercase tracking-wider text-secondary">{statusLabel('announced')}</p>
            <p className="mt-2 text-3xl font-headline font-bold text-secondary">{counts.announced}</p>
          </div>
          <div className="rounded-2xl border border-outline-variant/20 bg-surface-container-low p-5">
            <p className="text-xs uppercase tracking-wider text-on-surface-variant">{statusLabel('unconfirmed')}</p>
            <p className="mt-2 text-3xl font-headline font-bold text-white">{counts.unconfirmed}</p>
          </div>
        </section>

        <section aria-labelledby="games-list" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 id="games-list" className="text-3xl font-headline font-bold">
              {isEn ? 'Tracked titles' : isTw ? '遊戲清單' : '游戏清单'}
            </h2>
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={isEn ? 'Search game title...' : isTw ? '搜尋遊戲名稱...' : '搜索游戏名称...'}
                aria-label={isEn ? 'Search games' : isTw ? '搜尋遊戲' : '搜索游戏'}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container border border-outline-variant/30 text-sm text-white placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label={isEn ? 'Filter by status' : isTw ? '依狀態篩選' : '按状态筛选'}>
            {filterTabs.map(([key, label, count]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                onClick={() => setFilter(key)}
                className={`px-4 py-2 rounded-full text-sm font-headline font-semibold border transition-colors ${
                  filter === key
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-container-low text-on-surface-variant border-outline-variant/30 hover:border-primary/50 hover:text-white'
                }`}
              >
                {label} ({count})
              </button>
            ))}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-outline-variant/20 bg-surface-container-low">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-surface-container-highest text-on-surface-variant">
                <tr>
                  <th className="px-5 py-4">{isEn ? 'Game' : isTw ? '遊戲' : '游戏'}</th>
                  <th className="px-5 py-4">{isEn ? 'Status' : isTw ? '狀態' : '状态'}</th>
                  <th className="px-5 py-4">{isEn ? 'Source date' : isTw ? '來源日期' : '来源日期'}</th>
                  <th className="px-5 py-4">{isEn ? 'Evidence summary & sources' : isTw ? '證據摘要與來源' : '证据摘要与来源'}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-on-surface-variant">
                      {isEn ? 'No games match the current filter.' : isTw ? '沒有符合目前篩選條件的遊戲。' : '没有符合当前筛选条件的游戏。'}
                    </td>
                  </tr>
                ) : (
                  filtered.map(item => (
                    <tr key={item.slug} className="border-t border-outline-variant/10 align-top">
                      <th scope="row" className="px-5 py-4 font-semibold text-white whitespace-nowrap">{item.game}</th>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full border text-xs font-bold ${statusBadgeClass(item.state)}`}>
                          {statusLabel(item.state)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-on-surface-variant whitespace-nowrap tabular-nums">{item.evidenceDate}</td>
                      <td className="px-5 py-4 text-on-surface-variant leading-relaxed space-y-2">
                        <p>{item.detail[locale]}</p>
                        <div className="flex flex-wrap gap-3 text-xs">
                          {item.sources.map(srcKey => {
                            const src = GAME_SOURCES[srcKey];
                            return (
                              <a
                                key={srcKey}
                                href={src.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-primary underline hover:text-primary/80"
                              >
                                {src.label[locale]}
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="release-timeline" className="space-y-6">
          <h2 id="release-timeline" className="text-3xl font-headline font-bold">
            {isEn ? 'Official release timeline' : isTw ? '官方發布時間線' : '官方发布时间线'}
          </h2>
          <ol className="space-y-4 border-l border-outline-variant/30 pl-6">
            {RELEASE_TIMELINE.map(entry => {
              const src = GAME_SOURCES[entry.source];
              return (
                <li key={entry.date} className="relative rounded-2xl border border-outline-variant/20 bg-surface-container-low p-5">
                  <span className="absolute -left-[31px] top-6 w-3 h-3 rounded-full bg-primary border-2 border-background" aria-hidden="true" />
                  <div className="flex flex-wrap items-center gap-3 text-xs text-on-surface-variant mb-2">
                    <time dateTime={entry.date} className="font-headline font-bold text-primary">{entry.date}</time>
                    <a href={src.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-white inline-flex items-center gap-1">
                      {src.label[locale]} <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-on-surface-variant leading-relaxed">{entry.event[locale]}</p>
                </li>
              );
            })}
          </ol>
        </section>

        <section aria-labelledby="companion-cta" className="rounded-2xl border border-primary/30 bg-[#141c16] p-7 space-y-4">
          <p className="text-primary text-xs font-bold tracking-[0.2em] uppercase">
            {isEn ? 'NO RTX 50 GPU YET?' : isTw ? '還沒有 RTX 50 顯示卡？' : '还没有 RTX 50 显卡？'}
          </p>
          <h2 id="companion-cta" className="text-2xl md:text-3xl font-headline font-bold text-white">
            {isEn
              ? 'Separate hardware check vs. style-conversion reference'
              : isTw
                ? '區分遊戲硬體支援與獨立風格轉換參考'
                : '区分游戏硬件支持与独立风格转换参考'}
          </h2>
          <p className="text-on-surface-variant max-w-3xl leading-relaxed">
            {isEn
              ? 'This tracker covers official in-game DLSS 5 availability only. If you want to explore game-character style conversion examples or review the independent DLSS 5 Studio desktop workflow, visit our companion site.'
              : isTw
                ? '本頁只追蹤遊戲內的官方 DLSS 5 上線狀態。如果你想看遊戲角色風格轉換範例，或了解獨立的 DLSS 5 Studio 桌面工作流程，請前往姊妹站 dlss5nvidia.com。'
                : '本页只追踪游戏内的官方 DLSS 5 上线状态。如果你想看游戏角色风格转换示例，或了解独立的 DLSS 5 Studio 桌面工作流，请前往姊妹站 dlss5nvidia.com。'}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={buildCompanionUrl('/register', { page: 'games', placement: 'next_step_card' })}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCompanionClick({ page: 'games', placement: 'next_step_card', target: 'register', locale })}
              className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-headline font-bold text-sm hover:opacity-90 transition-opacity"
            >
              {isEn ? 'Create Free Account (10 Credits) →' : isTw ? '免費註冊領 10 點額度 →' : '免费注册领 10 点额度 →'}
            </a>
            <a
              href={buildCompanionUrl('/game-character-style', { page: 'games', placement: 'inline_link' })}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCompanionClick({ page: 'games', placement: 'inline_link', target: 'game-character-style', locale })}
              className="px-5 py-2.5 rounded-xl border border-primary/40 text-primary font-headline font-bold text-sm hover:bg-primary/10 transition-colors"
            >
              {isEn ? 'See style-conversion examples →' : isTw ? '查看風格轉換範例 →' : '查看风格转换示例 →'}
            </a>
            <a
              href={buildCompanionUrl('/download', { page: 'games', placement: 'download_cta', localizeZh: true, lang })}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCompanionClick({ page: 'games', placement: 'download_cta', target: 'download', locale })}
              className="px-5 py-2.5 rounded-xl border border-outline-variant/40 text-white/85 font-headline font-bold text-sm hover:border-primary/50 hover:text-white transition-colors"
            >
              {isEn ? 'DLSS 5 Studio download →' : isTw ? '前往 Studio 下載頁 →' : '前往 Studio 下载页 →'}
            </a>
          </div>
        </section>

        <section aria-labelledby="games-faq" className="space-y-6">
          <h2 id="games-faq" className="text-3xl font-headline font-bold">
            {isEn ? 'Games FAQ' : isTw ? '遊戲相容性常見問題' : '游戏兼容性常见问题'}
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
          <Link className="text-primary underline" to={`/${lang}/supported-cards`}>{isEn ? 'Supported GPUs matrix' : isTw ? '支援顯示卡矩陣' : '支持显卡矩阵'}</Link>
          <Link className="text-primary underline" to={`/${lang}/compare`}>{isEn ? 'Compare RTX GPUs' : isTw ? '比較 RTX 顯示卡' : '对比 RTX 显卡'}</Link>
          <Link className="text-primary underline" to={`/${lang}/studio`}>{isEn ? 'Studio requirements' : isTw ? 'Studio 要求' : 'Studio 要求'}</Link>
          <Link className="text-primary underline" to={`/${lang}/blog`}>{isEn ? 'Technical guides' : isTw ? '技術指南' : '技术指南'}</Link>
          <a
            className="text-primary underline"
            href={buildCompanionUrl('/before-after', { page: 'games', placement: 'footer_link' })}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackCompanionClick({ page: 'games', placement: 'footer_link', target: 'before-after', locale })}
          >
            {isEn ? 'Before/after comparisons' : isTw ? '前後對比範例' : '前后对比示例'}
          </a>
        </nav>
      </div>
    </main>
  );
}
