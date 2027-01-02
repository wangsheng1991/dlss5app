import { homeMetadata } from '../seo/metadata';
import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { 
  Cpu, CheckCircle2, Check, Star, Zap, 
  ChevronDown, X, ArrowRight, ScanSearch, ExternalLink, ShieldCheck
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { gpuData } from '../data';
import HomeComparisons from '../components/HomeComparisons';
import ConversionBridgeCard from '../components/ConversionBridgeCard';
import { detectLocalGpu, type LocalGpuDetectResult } from '../lib/gpuDetect';
import { buildCompanionUrl, trackCompanionClick } from '../lib/companion';
import { trackEvent } from '../lib/analytics';

export default function Home() {
  const { t } = useTranslation();
  const { lang } = useParams<{ lang: string }>();
  const currentLang = lang || 'en';
  const { title: pageTitle, description: pageDescription } = homeMetadata(currentLang);
  return (
    <main className="pt-16">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <link rel="canonical" href={`https://www.dlss5.app/${currentLang}`} />
        
        {/* Open Graph */}
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`https://www.dlss5.app/${currentLang}`} />
        <meta property="og:image" content="https://www.dlss5.app/og/dlss5-visual-preview-og.jpg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content="https://www.dlss5.app/og/dlss5-visual-preview-og.jpg" />
        
        {/* JSON-LD Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Organization",
                "@id": "https://www.dlss5.app/#organization",
                "name": "DLSS 5 GPU Evidence Checker",
                "url": "https://www.dlss5.app/",
                "description": "Independent DLSS 5 GPU compatibility evidence checker and local Neural Architect studio reference.",
                "sameAs": ["https://www.dlss5.app/", "https://codex.dlss5.app/"]
              },
              {
                "@type": "WebSite",
                "@id": "https://www.dlss5.app/#website",
                "name": "Neural Architect",
                "url": "https://www.dlss5.app/",
                "publisher": { "@id": "https://www.dlss5.app/#organization" },
                "potentialAction": {
                  "@type": "SearchAction",
                  "target": "https://www.dlss5.app/?q={search_term_string}",
                  "query-input": "required name=search_term_string"
                }
              },
              {
                "@type": "SoftwareApplication",
                "@id": "https://www.dlss5.app/#application",
                "name": "Neural Architect",
                "applicationCategory": "UtilitiesApplication",
                "operatingSystem": "Web",
                "isAccessibleForFree": true,
                "url": `https://www.dlss5.app/${currentLang}`,
                "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
                "publisher": { "@id": "https://www.dlss5.app/#organization" }
              },
              {
                "@type": "HowTo",
                "name": currentLang === 'zh-TW' ? '如何查核顯示卡的 DLSS 5 證據' : currentLang === 'zh-CN' ? '如何查核显卡的 DLSS 5 证据' : "How to check a GPU's DLSS 5 evidence",
                "step": (currentLang === 'zh-TW'
                  ? ['在檢查器裡查找你的顯示卡型號', '閱讀該顯示卡顯示的狀態', '開啟該型號的證據頁', '開啟頁面上掛出的 NVIDIA 來源並核對原文']
                  : currentLang === 'zh-CN'
                    ? ['在检测器里查找你的显卡型号', '阅读该显卡显示的状态', '打开该型号的证据页', '打开页面上挂出的 NVIDIA 来源并核对原文']
                    : ['Search for your GPU model in the checker', 'Read the status shown for that card', "Open the card's evidence page", 'Open the NVIDIA source linked on that page and verify the wording']
                ).map((name, index) => ({ '@type': 'HowToStep', position: index + 1, name }))
              }
            ]
          })}
        </script>
      </Helmet>
      <HeroSection />
      <HomeComparisons lang={currentLang} />
      <AboutSection />
      <CompatibilitySection />
      <EvolutionMatrix />
      <div className="max-w-7xl mx-auto px-6 pt-12">
        <ConversionBridgeCard page="home" lang={currentLang} />
      </div>
      <FAQSection />
    </main>
  );
}

function getStatusBadge(status: string) {
  if (status === 'confirmed') return { key: 'status.confirmed', color: 'text-primary bg-primary/10' };
  if (status === 'unconfirmed') return { key: 'status.unconfirmed', color: 'text-secondary bg-secondary/10' };
  return { key: 'status.unsupported', color: 'text-error bg-error/10' };
}

const POPULAR_GPU_IDS = ['rtx5090', 'rtx4090', 'rtx4060ti', 'rtx3080', 'rtx3060'] as const;

function HeroSection() {
  const { t } = useTranslation();
  const { lang } = useParams<{ lang: string }>();
  const currentLang = lang || 'en';
  const isTw = currentLang === 'zh-TW' || currentLang === 'zh-HK';
  const isZh = currentLang.startsWith('zh') && !isTw;
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<typeof gpuData.gpus>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [result, setResult] = useState<typeof gpuData.gpus[0] | null>(null);
  const [detectState, setDetectState] = useState<LocalGpuDetectResult | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const popularGpus = POPULAR_GPU_IDS
    .map(id => gpuData.gpus.find(g => g.id === id))
    .filter((g): g is typeof gpuData.gpus[0] => Boolean(g));

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  useEffect(() => {
    setFocusedIndex(-1);
  }, [query]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setNotFound(false);
    setDetectState(null);
    if (val.trim().length > 0) {
      const searchTerms = val.toLowerCase().split(/\s+/).filter(Boolean);
      const filtered = gpuData.gpus.filter(g => {
        const searchableText = `nvidia geforce ${g.name.toLowerCase()}`;
        return searchTerms.every(term => searchableText.includes(term));
      });
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
    setResult(null);
  };

  const handleSelect = (gpu: typeof gpuData.gpus[0], method: 'dropdown' | 'chip' = 'dropdown') => {
    setQuery(gpu.name);
    setResult(gpu);
    setDetectState(null);
    setNotFound(false);
    setShowSuggestions(false);
    trackEvent('gpu_checker_result', {
      locale: currentLang,
      gpuId: gpu.id,
      status: gpu.dlss5_status,
      method,
    });
  };

  const handleCheck = () => {
    if (result && result.name.toLowerCase() === query.trim().toLowerCase()) {
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }
    if (!query.trim()) return;

    const normalizedQuery = query.toLowerCase().replace(/nvidia|geforce/gi, '').replace(/\s+/g, ' ').trim();
    const searchTerms = query.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = gpuData.gpus.filter(g => {
      const searchableText = `nvidia geforce ${g.name.toLowerCase()}`;
      return searchTerms.every(term => searchableText.includes(term));
    });

    if (matches.length > 0) {
      const exactMatch = matches.find(g => g.name.toLowerCase() === normalizedQuery);
      const selected = exactMatch || matches[0];
      setResult(selected);
      setQuery(selected.name);
      setDetectState(null);
      setNotFound(false);
      trackEvent('gpu_checker_result', {
        locale: currentLang,
        gpuId: selected.id,
        status: selected.dlss5_status,
        method: 'search',
      });
    } else {
      setResult(null);
      setDetectState(null);
      setNotFound(true);
      trackEvent('gpu_checker_result', {
        locale: currentLang,
        gpuId: 'none',
        status: 'not_found',
        method: 'search',
      });
    }
    setShowSuggestions(false);
  };

  const handleAutoDetect = () => {
    const detected = detectLocalGpu();
    setDetectState(detected);
    setShowSuggestions(false);
    setNotFound(false);
    if (detected.status === 'matched' && detected.matchedGpu) {
      setQuery(detected.matchedGpu.name);
      setResult(detected.matchedGpu);
      trackEvent('gpu_checker_result', {
        locale: currentLang,
        gpuId: detected.matchedGpu.id,
        status: detected.matchedGpu.dlss5_status,
        method: 'webgl_auto',
      });
    } else {
      setResult(null);
      trackEvent('gpu_checker_result', {
        locale: currentLang,
        gpuId: 'none',
        status: detected.status,
        method: 'webgl_auto',
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex(prev => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (showSuggestions && focusedIndex >= 0 && focusedIndex < suggestions.length) {
        handleSelect(suggestions[focusedIndex], 'dropdown');
      } else {
        handleCheck();
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const heroRegisterHref = buildCompanionUrl('/register', { page: 'home', placement: 'hero_cta' });

  return (
    <section id="hero" className="relative min-h-[707px] flex flex-col items-center justify-center px-6 py-20 overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#4be27722_0%,transparent_70%)]"></div>
      </div>
      <div className="relative z-30 w-full max-w-4xl text-center space-y-8">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[0.65rem] font-bold tracking-[0.2em] uppercase">
          {t('hero.badge')}
        </div>
        <h1 className="text-5xl md:text-7xl font-headline font-bold tracking-tighter leading-none">
          {t('hero.title1')} <br /><span className="text-primary">{t('hero.title2')}</span>
        </h1>
        <p className="text-on-surface-variant text-lg md:text-xl max-w-2xl mx-auto font-light leading-relaxed">
          {t('hero.desc')}
        </p>
        
        <div className="w-full max-w-2xl mx-auto relative space-y-3" ref={wrapperRef}>
          <div className="flex flex-col md:flex-row gap-4 p-2 rounded-xl bg-surface-container-low border border-outline-variant/20 shadow-2xl focus-within:border-primary/50 transition-colors">
            <div className="relative flex-grow flex items-center px-4">
              <Cpu className="text-outline-variant absolute left-4 w-5 h-5" />
              <input 
                type="text" 
                value={query}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={t('hero.placeholder')} 
                className="w-full bg-transparent border-none focus:ring-0 focus:outline-none pl-10 py-4 text-on-surface placeholder:text-on-surface-variant/40"
              />
              {query && (
                <button
                  type="button"
                  aria-label={isTw ? '清除搜尋' : isZh ? '清除搜索' : 'Clear search'}
                  onClick={() => { setQuery(''); setResult(null); setDetectState(null); setNotFound(false); setShowSuggestions(false); }}
                  className="absolute right-4 text-on-surface-variant hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={handleCheck}
              className="primary-gradient text-on-primary font-headline font-bold px-10 py-4 rounded-lg active:scale-95 transition-transform shadow-[0_0_20px_rgba(75,226,119,0.3)] hover:shadow-[0_0_30px_rgba(75,226,119,0.5)]">
              {t('hero.btn')}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <button
              type="button"
              onClick={handleAutoDetect}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary/15 border border-primary/40 text-primary font-headline font-bold hover:bg-primary hover:text-on-primary transition-colors"
            >
              <ScanSearch className="w-3.5 h-3.5" />
              <span>{isTw ? '一鍵偵測本機顯卡' : isZh ? '一键检测本机显卡' : 'Detect My GPU'}</span>
            </button>
            <span className="text-white/25 hidden sm:inline">·</span>
            {popularGpus.map(gpu => (
              <button
                key={gpu.id}
                type="button"
                onClick={() => handleSelect(gpu, 'chip')}
                className={`px-3 py-1.5 rounded-full border font-headline font-semibold transition-colors ${
                  result?.id === gpu.id
                    ? 'bg-primary/20 border-primary text-primary'
                    : 'bg-surface-container-low border-outline-variant/25 text-on-surface-variant hover:text-white hover:border-primary/40'
                }`}
              >
                {gpu.name}
              </button>
            ))}
          </div>
          <p className="inline-flex items-center justify-center gap-1.5 text-[11px] text-on-surface-variant/75">
            <ShieldCheck className="w-3.5 h-3.5 text-primary/80 shrink-0" />
            <span>
              {isTw
                ? '100% 本機 WebGL 偵測 · 絕不上傳硬體資訊'
                : isZh
                  ? '100% 本地 WebGL 检测 · 绝不上传硬件信息'
                  : '100% local WebGL check · zero hardware data uploaded'}
            </span>
          </p>

          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-[76px] left-0 w-full mt-2 bg-[#131313]/95 backdrop-blur-xl border border-primary/20 rounded-xl shadow-[0_20px_40px_rgba(0,0,0,0.6)] z-[100] max-h-60 overflow-y-auto">
              {suggestions.map((gpu, index) => (
                <div 
                  key={gpu.id} 
                  onClick={() => handleSelect(gpu, 'dropdown')}
                  className={`px-6 py-4 cursor-pointer flex justify-between items-center border-b border-white/5 last:border-0 transition-colors ${focusedIndex === index ? 'bg-primary/20 text-primary' : 'hover:bg-white/5'}`}
                >
                  <span className={`font-bold ${focusedIndex === index ? 'text-primary' : 'text-white'}`}>{gpu.name}</span>
                  <span className="text-sm text-on-surface-variant">{gpu.vram_gb} GB</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {result && (
          <div ref={resultRef} className="mt-6 w-full max-w-2xl mx-auto p-6 rounded-xl glass-card border border-primary/30 shadow-2xl text-left animate-in fade-in slide-in-from-bottom-4 space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-2xl font-headline font-bold text-white">NVIDIA GeForce {result.name}</h3>
                <p className="text-on-surface-variant text-sm mt-1">
                  {gpuData.gpu_series.find(s => s.id === result.series)?.architecture} {t('hero.arch')} • {result.vram_gb} GB {t('hero.vram')}
                  {detectState?.status === 'matched' && detectState.isLaptop && (
                    <span className="ml-2 text-amber-300">
                      ({isTw ? '偵測為筆電版，以桌機規格作為參考' : isZh ? '检测为笔记本版，以桌面版规格为参考' : 'Laptop GPU detected — desktop spec shown'})
                    </span>
                  )}
                </p>
              </div>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold tracking-wider ${getStatusBadge(result.dlss5_status).color}`}>
                {t(getStatusBadge(result.dlss5_status).key)}
              </span>
            </div>
            <p className="text-on-surface-variant text-sm border-t border-white/5 pt-4">
              {result.note || (result.dlss5 ? t('hero.supported') : t('hero.unsupported'))}
            </p>
            <p className="text-xs text-white/80 leading-relaxed">
              {result.series === 'rtx50'
                ? (isTw
                    ? '已確認 RTX 50 硬體範圍。在原生遊戲陸續上線同時，也可先上傳遊戲截圖免費線上預覽 DLSS 5 風格光影重繪（每日 3 次）。'
                    : isZh
                      ? '已确认 RTX 50 硬件范围。在原生游戏陆续上线同时，也可先上传游戏截图免费在线预览 DLSS 5 风格光影重绘（每日 3 次）。'
                      : 'Confirmed RTX 50 hardware scope. While native games roll out, preview DLSS 5-style lighting and character redraws on your own screenshots free (3/day).')
                : (isTw
                    ? '還沒換 RTX 50？直接上傳你的遊戲角色或截圖，30 秒在瀏覽器免費預覽 DLSS 5 風格光影與材質重繪（每日 3 次，不挑顯卡）。'
                    : isZh
                      ? '还没换 RTX 50？直接上传你的游戏角色或截图，30 秒在浏览器免费预览 DLSS 5 风格光影与材质重绘（每日 3 次，不挑显卡）。'
                      : 'No RTX 50 yet? Upload your game character or screenshot to preview DLSS 5-style lighting and material redraws free in your browser (3/day, any GPU).')}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-white/5">
              <Link
                to={`/${currentLang}/visual-enhancer`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary font-headline font-bold text-xs hover:opacity-90 transition-opacity"
              >
                <span>{isTw ? '傳遊戲截圖免費預覽（3 次/天）' : isZh ? '传游戏截图免费预览（3 次/天）' : 'Preview on Your Game Frame (3 Free/Day)'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to={`/${currentLang}/gpu/${result.id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-primary/40 bg-primary/10 text-primary font-headline font-bold text-xs hover:bg-primary hover:text-on-primary transition-colors"
              >
                <span>
                  {isTw ? `查看 ${result.name} 完整證據` : isZh ? `查看 ${result.name} 完整证据` : `${result.name} Evidence & Specs`}
                </span>
              </Link>
              <a
                href={heroRegisterHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCompanionClick({ page: 'home', placement: 'hero_cta', target: 'register', locale: currentLang, detail: result.id })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/20 bg-white/5 text-white font-headline font-bold text-xs hover:border-primary/60 hover:text-primary transition-colors"
              >
                <span>{isTw ? '免費領 10 點雲端額度' : isZh ? '免费领 10 点云端额度' : 'Claim 10 Free Credits'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        )}

        {detectState && !result && (
          <div ref={resultRef} className="mt-6 w-full max-w-2xl mx-auto p-6 rounded-xl glass-card border border-amber-400/40 shadow-2xl text-left animate-in fade-in slide-in-from-bottom-4 space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs font-headline font-bold uppercase tracking-wider text-amber-300">
                {detectState.status === 'non_rtx'
                  ? (isTw ? '偵測到非 NVIDIA RTX 顯卡' : isZh ? '检测到非 NVIDIA RTX 显卡' : 'Non-RTX GPU Detected Locally')
                  : (isTw ? '瀏覽器已隱藏本機顯卡型號' : isZh ? '浏览器已隐藏本机显卡型号' : 'Browser Masked Local GPU Name')}
              </p>
              {detectState.rawRenderer && (
                <p className="text-sm font-mono text-white/90 break-all">{detectState.rawRenderer}</p>
              )}
              <p className="text-on-surface-variant text-sm leading-relaxed">
                {detectState.status === 'non_rtx'
                  ? (isTw
                      ? 'NVIDIA 官方遊戲內 DLSS 5 目前僅確認支援 RTX 50 Blackwell 顯卡。不過你現在就能直接用免挑顯卡的瀏覽器線上增強、雲端免費 10 點額度，或跨顯卡開源工具。'
                      : isZh
                        ? 'NVIDIA 官方游戏内 DLSS 5 当前仅确认支持 RTX 50 Blackwell 显卡。但你现在就能直接使用不挑显卡的浏览器在线增强、云端免费 10 点额度，或跨显卡开源工具。'
                        : 'Official in-game DLSS 5 is currently confirmed for NVIDIA RTX 50 Blackwell only. You can still run browser enhancement with zero local VRAM, claim 10 free cloud credits, or browse cross-GPU Windows tools today.')
                  : (isTw
                      ? '基於隱私保護，目前瀏覽器未回報具體 GPU 型號。請直接點擊上方熱門顯卡按鈕或輸入型號查詢，也可直接免挑顯卡體驗線上增強。'
                      : isZh
                        ? '出于隐私保护，当前浏览器未返回具体 GPU 型号。请直接点击上方热门显卡标签或输入型号查询，也可直接免挑显卡体验在线增强。'
                        : 'Your browser masks hardware GPU names for privacy. Pick a popular GPU chip above or type your model — or launch browser enhancement right away on any device.')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-white/10">
              <Link
                to={`/${currentLang}/visual-enhancer`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary font-headline font-bold text-xs hover:opacity-90 transition-opacity"
              >
                <span>{isTw ? '不挑顯卡：免費線上增強 →' : isZh ? '不挑显卡：免费在线增强 →' : 'Try Visual Online (Any GPU) →'}</span>
              </Link>
              <a
                href={heroRegisterHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCompanionClick({ page: 'home', placement: 'hero_cta', target: 'register', locale: currentLang, detail: detectState.status })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-primary/40 bg-primary/10 text-primary font-headline font-bold text-xs hover:bg-primary hover:text-on-primary transition-colors"
              >
                <span>{isTw ? '免費註冊領 10 點雲端額度' : isZh ? '免费注册领 10 点云端额度' : 'Claim 10 Free Cloud Credits'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <Link
                to={`/${currentLang}/open-source`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/15 text-white/80 font-headline font-semibold text-xs hover:text-white hover:border-white/30 transition-colors"
              >
                <span>{isTw ? '瀏覽跨顯卡開源工具' : isZh ? '浏览跨显卡开源工具' : 'Cross-GPU Open-Source Hub'}</span>
              </Link>
            </div>
          </div>
        )}

        {notFound && (
          <div ref={resultRef} className="mt-6 w-full max-w-2xl mx-auto p-6 rounded-xl glass-card border border-error/50 shadow-2xl text-left animate-in fade-in slide-in-from-bottom-4 space-y-4">
            <div>
              <div className="flex items-center gap-3 text-error mb-2">
                <X className="w-6 h-6" />
                <h3 className="text-xl font-headline font-bold">{t('hero.notFound')}</h3>
              </div>
              <p className="text-on-surface-variant text-sm">
                {t('hero.notFoundDesc').replace('{{query}}', query)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-white/10">
              <Link
                to={`/${currentLang}/supported-cards`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 text-white font-headline font-bold text-xs hover:bg-white/15 transition-colors"
              >
                <span>{isTw ? '查看全部 31 款顯示卡矩陣' : isZh ? '查看全部 31 款显卡矩阵' : 'Browse All 31 GPUs'}</span>
              </Link>
              <Link
                to={`/${currentLang}/visual-enhancer`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary text-on-primary font-headline font-bold text-xs hover:opacity-90 transition-opacity"
              >
                <span>{isTw ? '直接體驗線上增強（不挑顯卡）' : isZh ? '直接体验在线增强（不挑显卡）' : 'Try Visual Online (Any GPU)'}</span>
              </Link>
              <a
                href={heroRegisterHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCompanionClick({ page: 'home', placement: 'hero_cta', target: 'register', locale: currentLang, detail: 'not_found' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-primary/40 text-primary font-headline font-bold text-xs hover:bg-primary hover:text-on-primary transition-colors"
              >
                <span>{isTw ? '免費領 10 點雲端額度' : isZh ? '免费领 10 点云端额度' : 'Claim 10 Free Credits'}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm font-headline">
          <Link
            to={`/${currentLang}/visual-enhancer`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/15 border border-primary/50 text-primary font-bold hover:bg-primary hover:text-on-primary transition-colors"
          >
            <Zap className="w-4 h-4" />
            <span>DLSS 5 Visual Online</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to={`/${currentLang}/video-enhancer`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-low border border-primary/35 text-white hover:border-primary transition-colors"
          >
            {isTw ? '影片增強與播放器' : isZh ? '视频增强与播放器' : 'Video Enhancer'}
          </Link>
          <Link
            to={`/${currentLang}/open-source`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-low border border-outline-variant/30 text-white hover:border-primary/50 transition-colors"
          >
            {isTw ? '開源生態與 Windows 下載' : isZh ? '开源生态与 Windows 下载' : 'Open-Source & Windows Hub'}
          </Link>
          <Link
            to={`/${currentLang}/games`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-low border border-outline-variant/30 text-on-surface-variant hover:text-white hover:border-primary/40 transition-colors"
          >
            {isTw ? '遊戲追蹤表' : isZh ? '游戏追踪表' : 'Games Tracker'}
          </Link>
          <Link
            to={`/${currentLang}/compare`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-low border border-outline-variant/30 text-on-surface-variant hover:text-white hover:border-primary/40 transition-colors"
          >
            {isTw ? '顯示卡比較' : isZh ? '显卡对比' : 'Compare GPUs'}
          </Link>
        </div>
      </div>

      <div className="mt-20 w-full max-w-6xl grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
        <StatCard value={t('stats.s1_val')} label={t('stats.s1_lbl')} />
        <StatCard value={t('stats.s2_val')} label={t('stats.s2_lbl')} />
        <StatCard value={t('stats.s3_val')} label={t('stats.s3_lbl')} />
      </div>
    </section>
  );
}

function StatCard({ value, label }: { value: string, label: string }) {
  return (
    <div className="p-8 rounded-xl bg-surface-container border border-outline-variant/10 hover:bg-surface-container-high transition-colors">
      <span className="text-primary font-headline text-4xl font-bold">{value}</span>
      <p className="text-sm text-on-surface-variant mt-2 font-headline tracking-widest uppercase">{label}</p>
    </div>
  );
}

function AboutSection() {
  const { t } = useTranslation();
  return (
    <section className="bg-surface-container-low py-24 px-6">
      <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div className="space-y-8">
          <h2 className="text-4xl font-headline font-bold tracking-tight">{t('about.title1')} <span className="text-primary">{t('about.title2')}</span></h2>
          <div className="space-y-6 text-on-surface-variant leading-relaxed">
            <p>{t('about.p1')}</p>
            <p>{t('about.p2')}</p>
          </div>
          <ul className="space-y-4">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="text-primary mt-1 w-5 h-5 shrink-0" />
              <div>
                <h3 className="font-bold block text-white text-lg m-0">{t('about.f1_title')}</h3>
                <span className="text-sm text-on-surface-variant">{t('about.f1_desc')}</span>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="text-primary mt-1 w-5 h-5 shrink-0" />
              <div>
                <h3 className="font-bold block text-white text-lg m-0">{t('about.f2_title')}</h3>
                <span className="text-sm text-on-surface-variant">{t('about.f2_desc')}</span>
              </div>
            </li>
          </ul>
        </div>
        <div className="relative aspect-video rounded-2xl overflow-hidden border border-outline-variant/20 shadow-2xl">
          <img 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCB_vIF29PCEy3nMF1PU4yMKEJBrthcOf2fRXhRN2f3PKMEi2CGdw6_YY8UpGulrbSsYDwsDdDyGYM6QxTZbP_QS0stYAYgfHzly9YTHX4goQy_rHzxtwE7dMpoO5gcvNWodeMo28OhPaTycD9NiiWMO99bM6F2Epn8IzirzBAKzDYue3QfGcb1Tg8jjfCOGViYgeDeq8IifohCx3O_HHc--O16WCCtkN5iQ0Wf4KQguv25yTo_JPkRzS3hV-wJ84dh67iuHKp2iiY" 
            alt="Neural Network Visualization" 
            width={1280}
            height={720}
            loading="lazy"
            className="w-full h-full object-cover grayscale brightness-75 hover:grayscale-0 transition-all duration-700"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low via-transparent to-transparent"></div>
        </div>
      </div>
    </section>
  );
}

function CompatibilitySection() {
  const { t } = useTranslation();
  const { lang } = useParams<{ lang: string }>();
  const currentLang = lang || 'en';
  const [activeFilter, setActiveFilter] = useState('ALL');
  const filters = ['ALL', 'RTX 50 SERIES', 'RTX 40 SERIES', 'RTX 30 SERIES', 'RTX 20 SERIES'];

  const filteredGpus = gpuData.gpus.filter(gpu => {
    if (activeFilter === 'ALL') return true;
    if (activeFilter === 'RTX 50 SERIES') return gpu.series === 'rtx50';
    if (activeFilter === 'RTX 40 SERIES') return gpu.series === 'rtx40';
    if (activeFilter === 'RTX 30 SERIES') return gpu.series === 'rtx30';
    if (activeFilter === 'RTX 20 SERIES') return gpu.series === 'rtx20';
    return true;
  });

  return (
    <section id="checker" className="py-24 px-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
        <div className="space-y-4">
          <h2 className="text-4xl font-headline font-bold">{t('checker.title1')} <span className="text-primary">{t('checker.title2')}</span></h2>
          <p className="text-on-surface-variant">{t('checker.desc')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {filters.map(filter => (
            <button 
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-6 py-2 rounded-full font-headline text-sm transition-colors ${
                activeFilter === filter 
                  ? 'bg-primary text-on-primary font-bold' 
                  : 'bg-surface-container-highest text-on-surface-variant hover:text-white'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-surface-container rounded-xl overflow-hidden border border-outline-variant/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-high">
              <tr>
                <th className="px-8 py-5 font-headline text-xs font-bold tracking-widest text-on-surface-variant uppercase">{t('checker.col1')}</th>
                <th className="px-8 py-5 font-headline text-xs font-bold tracking-widest text-on-surface-variant uppercase">{t('checker.col2')}</th>
                <th className="px-8 py-5 font-headline text-xs font-bold tracking-widest text-on-surface-variant uppercase">{t('checker.col3')}</th>
                <th className="px-8 py-5 font-headline text-xs font-bold tracking-widest text-on-surface-variant uppercase text-right">{t('checker.col4')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredGpus.map((gpu, index) => (
                <tr key={gpu.id} className={`${index % 2 !== 0 ? 'bg-surface-container-low/50' : ''} hover:bg-white/5 transition-colors`}>
                  <td className="px-8 py-6 font-bold text-white"><Link className="hover:text-primary transition-colors" to={`/${currentLang}/gpu/${gpu.id}`}>{gpu.name}</Link></td>
                  <td className="px-8 py-6 text-on-surface-variant">{gpuData.gpu_series.find(s => s.id === gpu.series)?.architecture}</td>
                  <td className="px-8 py-6 text-on-surface-variant">{gpu.vram_gb}</td>
                  <td className="px-8 py-6 text-right">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] tracking-wider font-bold ${getStatusBadge(gpu.dlss5_status).color}`}>
                      {t(getStatusBadge(gpu.dlss5_status).key)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function EvolutionMatrix() {
  const { t } = useTranslation();
  return (
    <section id="matrix" className="bg-surface-container-low py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl font-headline font-bold text-center mb-16">{t('matrix.title1')} <span className="text-primary">{t('matrix.title2')}</span></h2>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Feature Column */}
          <div className="hidden md:flex flex-col gap-4">
            <div className="h-20 flex items-center px-4 font-headline text-xs font-bold tracking-widest text-on-surface-variant uppercase">{t('matrix.col1')}</div>
            {gpuData.feature_matrix.map((feature, i) => (
              <FeatureRow key={i} label={feature.label} />
            ))}
          </div>

          {/* RTX 30 Series */}
          <div className="flex flex-col gap-4 text-center">
            <div className="h-20 flex flex-col items-center justify-center font-headline text-lg font-bold">{t('matrix.col2')}</div>
            {gpuData.feature_matrix.map((feature, i) => (
              <StatusCell key={i} status={feature.rtx30 === 'yes' ? 'check' : 'none'} />
            ))}
          </div>

          {/* RTX 40 Series */}
          <div className="flex flex-col gap-4 text-center">
            <div className="h-20 flex flex-col items-center justify-center font-headline text-lg font-bold">{t('matrix.col3')}</div>
            {gpuData.feature_matrix.map((feature, i) => (
              <StatusCell key={i} status={feature.rtx40 === 'yes' ? 'check' : feature.rtx40 === 'unconfirmed' ? 'star' : 'none'} />
            ))}
          </div>

          {/* RTX 50 Series */}
          <div className="flex flex-col gap-4 text-center relative">
            <div className="absolute -top-4 inset-x-0 mx-auto w-fit px-3 py-1 bg-primary text-on-primary text-[10px] font-bold rounded-full z-10 tracking-wider">{t('matrix.badge')}</div>
            <div className="h-20 flex flex-col items-center justify-center font-headline text-lg font-bold text-primary">{t('matrix.col4')}</div>
            {gpuData.feature_matrix.map((feature, i) => (
              <StatusCell key={i} status={feature.rtx50 === 'confirmed' || feature.rtx50 === 'yes' ? 'check' : 'none'} highlight />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const FeatureRow: React.FC<{ label: string }> = ({ label }) => {
  return (
    <div className="bg-surface-container h-16 flex items-center px-6 rounded-lg text-sm border border-outline-variant/10 text-on-surface">
      {label}
    </div>
  );
};

const StatusCell: React.FC<{ status: 'check' | 'none' | 'star' | 'zap', highlight?: boolean }> = ({ status, highlight = false }) => {
  const baseClasses = "h-16 flex items-center justify-center rounded-lg border";
  const highlightClasses = highlight 
    ? "bg-primary/10 border-primary/30" 
    : "bg-surface-container border-outline-variant/10";

  return (
    <div className={`${baseClasses} ${highlightClasses}`}>
      {status === 'check' && <Check className="text-primary w-5 h-5" />}
      {status === 'star' && <Star className="text-secondary w-5 h-5" />}
      {status === 'zap' && <Zap className="text-primary w-5 h-5 fill-primary" />}
      {status === 'none' && <span className="text-on-surface-variant/20">—</span>}
    </div>
  );
};

function FAQSection() {
  const { t } = useTranslation();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 px-6 max-w-3xl mx-auto">
      <h2 className="text-4xl font-headline font-bold text-center mb-16">{t('faq.title1')} <span className="text-primary">{t('faq.title2')}</span></h2>
      <div className="space-y-4">
        {[1, 2, 3, 4, 5, 6, 7].map((num, index) => (
          <div 
            key={index} 
            className="bg-surface-container rounded-xl border border-outline-variant/10 overflow-hidden transition-all duration-300"
          >
            <button 
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              className="w-full flex justify-between items-center px-8 py-6 text-left focus:outline-none"
            >
              <h3 className="font-bold text-white text-base m-0">{t(`faq.q${num}`)}</h3>
              <ChevronDown className={`text-on-surface-variant transition-transform duration-300 ${openIndex === index ? 'rotate-180' : ''}`} />
            </button>
            <div 
              className={`px-8 overflow-hidden transition-all duration-300 ease-in-out ${
                openIndex === index ? 'max-h-48 pb-6 opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <p className="text-on-surface-variant leading-relaxed">
                {t(`faq.a${num}`)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
