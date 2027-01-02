import { gpuMetadata } from '../seo/metadata';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { gpuData } from '../data';
import { getGpuDetailContent } from '../gpuDetailContent';
import { buildCompanionUrl, trackCompanionClick } from '../lib/companion';

const source = 'https://www.nvidia.com/en-us/geforce/news/dlss-5-3d-guided-neural-rendering/';

const toneClass: Record<string, string> = {
  met: 'text-primary',
  below: 'text-amber-400',
  info: 'text-white/70',
};

export default function GpuDetail() {
  const { lang = 'en', id = '' } = useParams<{ lang: string; id: string }>();
  const gpu = gpuData.gpus.find(entry => entry.id === id);
  if (!gpu) return <main className="pt-32 text-center text-white"><h1>GPU not found</h1><Link to={`/${lang}`} className="text-primary">Back to checker</Link></main>;
  const series = gpuData.gpu_series.find(entry => entry.id === gpu.series);
  const copy = getGpuDetailContent(
    lang === 'zh-CN' || lang === 'zh-TW' ? lang : 'en',
    gpu,
    series,
    gpuData.feature_matrix,
    gpuData.gpus,
    gpuData.spec_sources,
  );
  const metadata = gpuMetadata(lang, gpu, copy.status);
  const toolHref = gpu.series === 'rtx50' ? '/game-character-style' : gpu.series === 'rtx40' ? '/video-upscaler' : '/image-quality-enhancer';
  const toolLabel = gpu.series === 'rtx50'
    ? (lang === 'zh-TW' ? '在 DLSS5NVIDIA 試用人物風格轉換 →' : lang === 'zh-CN' ? '在 DLSS5NVIDIA 试用人物风格转换 →' : 'Try character style conversion on DLSS5NVIDIA →')
    : gpu.series === 'rtx40'
      ? (lang === 'zh-TW' ? '在 DLSS5NVIDIA 查看影片增強工作流程 →' : lang === 'zh-CN' ? '在 DLSS5NVIDIA 查看视频增强工作流 →' : 'Open the video enhancement workflow on DLSS5NVIDIA →')
      : (lang === 'zh-TW' ? '在 DLSS5NVIDIA 開啟影像品質增強器 →' : lang === 'zh-CN' ? '在 DLSS5NVIDIA 打开图像质量增强器 →' : 'Open the image quality enhancer on DLSS5NVIDIA →');
  return (
    <main className="pt-32 px-6 pb-24 max-w-5xl mx-auto text-white">
      <Helmet>
        <title>{metadata.title}</title>
        <meta name="description" content={metadata.description} />
        <link rel="canonical" href={`https://www.dlss5.app/${lang}/gpu/${gpu.id}`} />
      </Helmet>
      <p className="text-primary text-xs tracking-[0.2em] font-bold">{copy.eyebrow}</p>
      <h1 className="text-4xl md:text-6xl font-bold mt-4">{copy.title}</h1>
      <p className="text-white/70 text-lg mt-5">{gpu.name} · {series?.architecture} · {gpu.vram_gb} GB VRAM</p>

      <section className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-8 space-y-5">
        <h2 className="text-2xl font-bold">{copy.statusHeading}</h2>
        <p className="text-white/75 leading-8">{copy.statusExplanation}</p>
        <p className="text-2xl text-primary font-bold">{copy.status}</p>
        <p className="text-white/80">{copy.modelNoteLabel}：{gpu.note}</p>
        <p className="text-white/70">{copy.sourceLabel}：<a className="text-primary underline" href={source}>{source}</a></p>
        <p className="text-white/50 text-sm">{copy.disclaimer}</p>
      </section>

      <section aria-labelledby="windows-runnable-today" className="mt-8 rounded-2xl border border-primary/35 bg-primary/5 p-8 space-y-5">
        <h2 id="windows-runnable-today" className="text-2xl font-bold text-white">
          {lang === 'zh-TW'
            ? `今天用 ${gpu.name} 在 Windows 上能直接做什麼？`
            : lang.startsWith('zh')
              ? `今天用 ${gpu.name} 在 Windows 上能直接运行什么？`
              : `What you can actually run on Windows with ${gpu.name} today`}
        </h2>
        <p className="text-white/75 leading-7 text-sm">
          {gpu.series === 'rtx50'
            ? (lang === 'zh-TW'
                ? `${gpu.name} 屬於官方已確認的 RTX 50 Blackwell 硬體範圍；在單款遊戲正式上線 DLSS 5 前，你也可以直接體驗瀏覽器線上增強、Windows 本機影片工具與單機開源生態。`
                : lang.startsWith('zh')
                  ? `${gpu.name} 属于官方已确认的 RTX 50 Blackwell 硬件范围；在具体游戏陆续上线 DLSS 5 的同时，你也可以直接使用浏览器在线增强、Windows 本地视频工具与单机开源生态。`
                  : `${gpu.name} sits inside NVIDIA’s confirmed RTX 50 Blackwell scope. Alongside upcoming native game releases, you can also use our browser enhancer, Windows local video players and single-player open-source tools today.`)
            : gpu.series === 'rtx40'
              ? (lang === 'zh-TW'
                  ? `雖然 NVIDIA 尚未確認 ${gpu.name} 是否獲得官方遊戲內 DLSS 5 支援，但這不影響你在 Windows 上立即使用免安裝線上增強、本機影片工具（Veyra-NRVideo / Magpie / Studio）與單機社群工具。注意：社群開源工具 ≠ NVIDIA 官方遊戲內支援。`
                  : lang.startsWith('zh')
                    ? `虽然 NVIDIA 尚未确认 ${gpu.name} 是否获得官方游戏内 DLSS 5 支持，但这不影响你在 Windows 上立即使用免安装在线增强、本地视频工具（Veyra-NRVideo / Magpie / Studio）与单机社区工具。注意：社区开源工具 ≠ NVIDIA 官方游戏内支持。`
                    : `While official in-game DLSS 5 support for ${gpu.name} remains unconfirmed, you can still run browser image/keyframe enhancement, local Windows video tools (Veyra-NRVideo, Magpie, Studio) and single-player open-source managers today. Note: community tools are not official NVIDIA support.`)
              : (lang === 'zh-TW'
                  ? `${gpu.name} 目前不在 NVIDIA 官方遊戲內 DLSS 5 清單內，但無需立刻換卡也能體驗：免安裝瀏覽器增強不吃本機顯存，Windows 視窗縮放（Magpie）與本機 Studio 離線路徑（支援 RTX 20+）也都能使用。注意：社群工具 ≠ NVIDIA 官方支援。`
                  : lang.startsWith('zh')
                    ? `${gpu.name} 当前不在 NVIDIA 官方游戏内 DLSS 5 列表内，但无需立刻换卡也能体验：免安装浏览器增强不挑本地显卡，Windows 窗口放大（Magpie）与本地 Studio 离线路径（支持 RTX 20+）也都可使用。注意：社区工具 ≠ NVIDIA 官方支持。`
                    : `${gpu.name} sits outside the current official in-game DLSS 5 list, yet you do not have to upgrade immediately to test visual or video workflows: browser enhancement runs with zero local VRAM requirements, Magpie scales Windows apps/games without DLL mods, and the local Studio track targets RTX 20+. Community tools are separate from official NVIDIA support.`)}
        </p>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Link
            to={`/${lang}/visual-enhancer`}
            className="rounded-xl border border-primary/40 bg-black/40 p-4 hover:border-primary transition-colors block space-y-1.5"
          >
            <p className="font-bold text-primary text-sm">DLSS 5 Visual Online →</p>
            <p className="text-xs text-white/70 leading-relaxed">
              {lang === 'zh-TW'
                ? '免安裝直接體驗 7 組前後對比，並享每日 3 次免登入免費圖片增強。'
                : lang.startsWith('zh')
                  ? '免安装直接体验 7 组前后对比，并享每日 3 次免登录免费图片增强。'
                  : 'Test 7 built-in sliders or upload your own frame (3 free no-login runs/day).'}
            </p>
          </Link>
          <a
            href={buildCompanionUrl('/register', { page: 'gpu_detail', placement: 'next_step_card' })}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackCompanionClick({ page: 'gpu_detail', placement: 'next_step_card', target: 'register', locale: lang, detail: gpu.id })}
            className="rounded-xl border border-primary/50 bg-primary/10 p-4 hover:border-primary transition-colors block space-y-1.5"
          >
            <p className="font-bold text-primary text-sm">
              {lang === 'zh-TW' ? '免費註冊領 10 點額度 →' : lang.startsWith('zh') ? '免费注册领 10 点额度 →' : 'Free Account (10 Credits) →'}
            </p>
            <p className="text-xs text-white/80 leading-relaxed">
              {lang === 'zh-TW'
                ? '不挑本機顯卡，立即在雲端或 2.2 MB Rust 批量工具中增強你的截圖與影片幀。'
                : lang.startsWith('zh')
                  ? '不挑本地显卡，立即在云端或 2.2 MB Rust 批量工具中增强你的截图与视频帧。'
                  : 'Run cloud enhancement & our 2.2 MB Rust batch CLI on any PC with 10 instant credits.'}
            </p>
          </a>
          <Link
            to={`/${lang}/video-enhancer`}
            className="rounded-xl border border-white/15 bg-black/40 p-4 hover:border-primary transition-colors block space-y-1.5"
          >
            <p className="font-bold text-white text-sm">
              {lang === 'zh-TW' ? 'DLSS 5 影片增強與播放器 →' : lang.startsWith('zh') ? 'DLSS 5 视频增强与播放器 →' : 'DLSS 5 Video Enhancer →'}
            </p>
            <p className="text-xs text-white/70 leading-relaxed">
              {lang === 'zh-TW'
                ? '對比 720p 實拍影片幀，挑選 Veyra-NRVideo、Magpie 或 Studio 離線方案。'
                : lang.startsWith('zh')
                  ? '对比 720p 实拍视频帧，挑选 Veyra-NRVideo、Magpie 或 Studio 离线方案。'
                  : 'Compare 720p real video frames and pick Veyra-NRVideo, Magpie or Studio.'}
            </p>
          </Link>
          <Link
            to={`/${lang}/open-source`}
            className="rounded-xl border border-white/15 bg-black/40 p-4 hover:border-primary transition-colors block space-y-1.5"
          >
            <p className="font-bold text-white text-sm">
              {lang === 'zh-TW' ? 'Windows 精品工具中心 →' : lang.startsWith('zh') ? 'Windows 精品工具中心 →' : 'Windows Tools Hub (6 Flagship) →'}
            </p>
            <p className="text-xs text-white/70 leading-relaxed">
              {lang === 'zh-TW'
                ? '6 款即裝 Windows 工具（Magpie、Autopilot、Veyra、FrameGen）附 30 秒上手與回滾步驟。'
                : lang.startsWith('zh')
                  ? '6 款即装 Windows 工具（Magpie、Autopilot、Veyra、FrameGen）附 30 秒上手与回滚步骤。'
                  : '6 ready-to-run Windows apps (Magpie, Autopilot, Veyra, FrameGen) with 30s setup & rollback.'}
            </p>
          </Link>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-8 space-y-5">
        <h2 className="text-2xl font-bold">{copy.factsHeading}</h2>
        <table className="w-full text-left text-white/75">
          <tbody>
            {copy.facts.map(fact => (
              <tr key={fact.label} className="border-b border-white/10 last:border-0">
                <th scope="row" className="py-3 pr-6 font-semibold text-white/60 align-top">{fact.label}</th>
                <td className="py-3">{fact.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {copy.evidenceParagraphs.map(paragraph => <p key={paragraph} className="text-white/75 leading-8">{paragraph}</p>)}
      </section>

      <section className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-8 space-y-5">
        <h2 className="text-2xl font-bold">{copy.specHeading}</h2>
        {copy.specRows.length > 0 && (
          <table className="w-full text-left text-white/75">
            <tbody>
              {copy.specRows.map(row => (
                <tr key={row.label} className="border-b border-white/10 last:border-0">
                  <th scope="row" className="py-3 pr-6 font-semibold text-white/60 align-top">{row.label}</th>
                  <td className="py-3">{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {copy.specParagraphs.map(paragraph => <p key={paragraph} className="text-white/75 leading-8">{paragraph}</p>)}
        {copy.specSourceUrl && (
          <p className="text-white/50 text-sm">
            {copy.specSourceLabel}：<a className="text-primary underline" href={copy.specSourceUrl}>{copy.specSourceUrl}</a> — {copy.specSourceNote}
          </p>
        )}
      </section>

      <section className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-8 space-y-5">
        <h2 className="text-2xl font-bold">{copy.studioHeading}</h2>
        <p className={`text-lg font-semibold ${toneClass[copy.studioVerdictTone]}`}>{copy.studioVerdict}</p>
        <table className="w-full text-left text-white/75">
          <tbody>
            {copy.studioChecks.map(check => (
              <tr key={check.label} className="border-b border-white/10 last:border-0">
                <th scope="row" className="py-3 pr-6 font-semibold text-white/60 align-top">{check.label}</th>
                <td className={`py-3 ${toneClass[check.verdict]}`}>{check.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {copy.studioParagraphs.map(paragraph => <p key={paragraph} className="text-white/75 leading-8">{paragraph}</p>)}
      </section>

      <section className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-8 space-y-5">
        <h2 className="text-2xl font-bold">{copy.featuresHeading}</h2>
        <table className="w-full text-left text-white/75">
          <tbody>
            {copy.featureRows.map(row => (
              <tr key={row.label} className="border-b border-white/10 last:border-0">
                <th scope="row" className="py-3 pr-6 font-semibold text-white/60 align-top">{row.label}</th>
                <td className="py-3">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {copy.featureParagraphs.map(paragraph => <p key={paragraph} className="text-white/75 leading-8">{paragraph}</p>)}
      </section>

      <section className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-8 space-y-5">
        <h2 className="text-2xl font-bold">{copy.peersHeading}</h2>
        <ul className="space-y-2 text-white/75">
          {copy.peers.map(peer => (
            <li key={peer.id}>
              <Link className="text-primary underline" to={`/${lang}/gpu/${peer.id}`}>{peer.name || peer.id}</Link>
              {` · ${peer.vram_gb} GB${peer.spec ? ` · ${peer.spec.cores.toLocaleString('en-US')} CUDA cores` : ''}`}
            </li>
          ))}
        </ul>
        {copy.peersParagraphs.map(paragraph => <p key={paragraph} className="text-white/75 leading-8">{paragraph}</p>)}
      </section>

      <section className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-8 space-y-5">
        <h2 className="text-2xl font-bold">{copy.nextHeading}</h2>
        <ol className="list-decimal pl-6 space-y-3 text-white/75">{copy.nextSteps.map(step => <li key={step}>{step}</li>)}</ol>
      </section>

      <section className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-8 space-y-5">
        <h2 className="text-2xl font-bold">{copy.faqHeading}</h2>
        {copy.faq.map(({ question, answer }) => <div key={question}><h3 className="text-lg font-semibold text-white">{question}</h3><p className="mt-2 text-white/70 leading-7">{answer}</p></div>)}
      </section>

      <div className="mt-8 flex flex-wrap gap-4">
        <Link className="text-primary underline" to={`/${lang}`}>← {copy.back}</Link>
        <Link className="text-primary underline font-semibold" to={`/${lang}/visual-enhancer`}>DLSS 5 Visual Online</Link>
        <Link className="text-primary underline font-semibold" to={`/${lang}/video-enhancer`}>{lang === 'zh-TW' ? 'DLSS 5 影片增強' : lang.startsWith('zh') ? 'DLSS 5 视频增强' : 'DLSS 5 Video Enhancer'}</Link>
        <Link className="text-primary underline" to={`/${lang}/open-source`}>{lang === 'zh-TW' ? '開源資源中心' : lang.startsWith('zh') ? '开源资源中心' : 'DLSS 5 Open-Source Windows Hub'}</Link>
        <Link className="text-primary underline" to={`/${lang}/games`}>{lang === 'zh-TW' ? '遊戲追蹤表' : lang.startsWith('zh') ? '游戏追踪表' : 'DLSS 5 games tracker'}</Link>
        <Link className="text-primary underline" to={`/${lang}/compare`}>{lang === 'zh-TW' ? '顯示卡比較' : lang.startsWith('zh') ? '显卡对比' : 'Compare RTX GPUs'}</Link>
        <Link className="text-primary underline" to={`/${lang}/studio`}>{copy.studioLink}</Link>
        <Link className="text-primary underline" to={`/${lang}/blog`}>{copy.guidesLink}</Link>
        <a
          className="text-primary underline"
          href={buildCompanionUrl(toolHref, { page: 'gpu_detail', placement: 'footer_link' })}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackCompanionClick({ page: 'gpu_detail', placement: 'footer_link', target: toolHref, locale: lang, detail: gpu.id })}
        >
          {toolLabel}
        </a>
      </div>
    </main>
  );
}
