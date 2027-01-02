/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate, useParams, useNavigate, Outlet } from 'react-router-dom';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { 
  Menu, Cpu, Check, Globe, Terminal, ChevronDown, ArrowRight, Sparkles
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Home from './pages/Home';
import SupportedCards from './pages/SupportedCards';
import GpuDetail from './pages/GpuDetail';
import Studio from './pages/Studio';
import Games from './pages/Games';
import CompareGpus from './pages/CompareGpus';
import VisualEnhancer from './pages/VisualEnhancer';
import VideoEnhancer from './pages/VideoEnhancer';
import OpenSource from './pages/OpenSource';
import BlogList from './pages/BlogList';
import BlogPost from './pages/BlogPost';
import SiteInfo from './pages/SiteInfo';
import Updates from './pages/Updates';
import { trackPageView } from './lib/analytics';
import { buildCompanionUrl, routeToCompanionPage, trackCompanionClick } from './lib/companion';

export default function App() {
  return (
    <HelmetProvider>
      <Router>
        <AnalyticsBridge />
        <Routes>
          <Route path="/:lang" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="studio" element={<Studio />} />
            <Route path="gpu/:id" element={<GpuDetail />} />
            <Route path="supported-cards" element={<SupportedCards />} />
            <Route path="blog" element={<BlogList />} />
            <Route path="blog/:slug" element={<BlogPost />} />
            <Route path="updates" element={<Updates />} />
            <Route path="about" element={<SiteInfo slug="about" />} />
            <Route path="editorial-policy" element={<SiteInfo slug="editorial-policy" />} />
            <Route path="contact" element={<SiteInfo slug="contact" />} />
            <Route path="privacy" element={<SiteInfo slug="privacy" />} />
            <Route path="games" element={<Games />} />
            <Route path="compare" element={<CompareGpus />} />
            <Route path="visual-enhancer" element={<VisualEnhancer />} />
            <Route path="video-enhancer" element={<VideoEnhancer />} />
            <Route path="open-source" element={<OpenSource />} />
          </Route>
          <Route path="*" element={<LanguageRedirect />} />
        </Routes>
      </Router>
    </HelmetProvider>
  );
}

function AnalyticsBridge() {
  const location = useLocation();
  const pathLanguage = location.pathname.split('/')[1] || 'en';

  useEffect(() => {
    trackPageView(location.pathname, pathLanguage);
  }, [location.pathname, pathLanguage]);

  return null;
}

function LanguageRedirect() {
  const { i18n } = useTranslation();
  const location = useLocation();
  const lang = i18n.language || 'en';
  const supportedLangs = ['en', 'zh-CN', 'zh-TW', 'zh-HK', 'ko', 'ja', 'es', 'fr', 'de', 'fi', 'zh'];
  const pathLang = location.pathname.split('/')[1];
  
  if (supportedLangs.includes(pathLang)) {
    return <Navigate to={`/${pathLang}`} replace />;
  }
  
  return <Navigate to={`/${lang}${location.pathname}`} replace />;
}

function SEOHead() {
  const location = useLocation();
  const { lang } = useParams<{ lang: string }>();
  const basePath = location.pathname.replace(new RegExp(`^/${lang}`), '') || '';
  // Only advertise routes that have a matching pre-rendered, localized document.
  // The language picker still exposes the runtime translations, but we avoid
  // publishing hreflang links to routes that are not in the sitemap.
  const sampleRoute = basePath === '' || basePath === '/supported-cards';
  const languages = sampleRoute ? ['en', 'zh-CN', 'zh-TW', 'ja', 'ko'] : ['en', 'zh-CN', 'zh-TW'];

  return (
    <Helmet>
      <link rel="alternate" hrefLang="x-default" href={`https://www.dlss5.app/en${basePath}`} />
      {languages.map(code => (
        <link key={code} rel="alternate" hrefLang={code} href={`https://www.dlss5.app/${code}${basePath}`} />
      ))}
    </Helmet>
  );
}

function Layout() {
  const { lang } = useParams<{ lang: string }>();
  const { i18n } = useTranslation();
  const supportedLangs = ['en', 'zh-CN', 'zh-TW', 'zh-HK', 'ko', 'ja', 'es', 'fr', 'de', 'fi', 'zh'];
  
  useEffect(() => {
    if (lang && supportedLangs.includes(lang) && i18n.language !== lang) {
      i18n.changeLanguage(lang);
    }
  }, [lang, i18n]);

  if (lang && !supportedLangs.includes(lang)) {
    return <Navigate to={`/en`} replace />;
  }

  return (
    <div className="selection:bg-primary selection:text-on-primary min-h-screen flex flex-col">
      <SEOHead />
      <Banner lang={lang || 'en'} />
      <Header lang={lang || 'en'} />
      <div className="flex-grow">
        <Outlet />
      </div>
      <Footer lang={lang || 'en'} />
    </div>
  );
}

function Banner({ lang }: { lang: string }) {
  const isTw = lang === 'zh-TW' || lang === 'zh-HK';
  const isZh = lang.startsWith('zh') && !isTw;
  return (
    <div className="bg-primary text-on-primary px-4 py-2 text-center text-xs sm:text-sm font-headline font-bold flex flex-wrap items-center justify-center gap-x-3 gap-y-1 z-[60] relative">
      <span>
        {isTw
          ? '還沒換 RTX 50？傳一張你的遊戲角色／截圖，免費線上預覽 DLSS 5 風格神經渲染（每日 3 次免登入）'
          : isZh
            ? '还没换 RTX 50？传一张你的游戏角色/截图，免费在线预览 DLSS 5 风格神经渲染（每日 3 次免登录）'
            : 'No RTX 50 yet? Upload your game character or screenshot to preview DLSS 5-style neural rendering (3 free/day)'}
      </span>
      <span className="inline-flex items-center gap-3">
        <Link to={`/${lang}/visual-enhancer`} className="inline-flex items-center gap-1 underline decoration-on-primary/60 hover:decoration-on-primary transition-all">
          {isTw ? '立即上傳對比' : isZh ? '立即上传对比' : 'Try With Your Frame'} <ArrowRight className="w-3 h-3" />
        </Link>
        <Link to={`/${lang}/open-source`} className="inline-flex items-center gap-1 underline decoration-on-primary/60 hover:decoration-on-primary transition-all">
          {isTw ? 'Windows 工具' : isZh ? 'Windows 工具' : 'Windows Tools'} <ArrowRight className="w-3 h-3" />
        </Link>
      </span>
    </div>
  );
}

function Header({ lang }: { lang: string }) {
  const { t, i18n } = useTranslation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const languages = [
    { code: 'en', label: 'EN', full: 'English' },
    { code: 'zh-CN', label: '简中', full: '简体中文' },
    { code: 'zh-TW', label: '繁中', full: '繁體中文 (TW)' },
    { code: 'zh-HK', label: '繁中', full: '繁體中文 (HK)' },
    { code: 'ko', label: 'KO', full: '한국어' },
    { code: 'ja', label: 'JA', full: '日本語' },
    { code: 'es', label: 'ES', full: 'Español' },
    { code: 'fr', label: 'FR', full: 'Français' },
    { code: 'de', label: 'DE', full: 'Deutsch' },
    { code: 'fi', label: 'FI', full: 'Suomi' }
  ];

  const currentLang = languages.find(l => l.code === i18n.language) || languages[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setIsLangMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [langMenuRef]);

  const changeLanguage = (code: string) => {
    const currentPath = location.pathname;
    const newPath = currentPath.replace(new RegExp(`^/${lang}`), `/${code}`);
    navigate(newPath);
    setIsLangMenuOpen(false);
  };

  const isHome = location.pathname === `/${lang}` || location.pathname === `/${lang}/`;
  const acqPage = routeToCompanionPage(location.pathname);
  const isTw = lang === 'zh-TW' || lang === 'zh-HK';
  const isZh = lang.startsWith('zh') && !isTw;
  const stickyRegisterHref = buildCompanionUrl('/register', { page: acqPage, placement: 'sticky_bar' });
  const stickyCtaLabel = isTw ? '免費領 10 點' : isZh ? '免费领 10 点' : 'Free 10 Credits';

  return (
    <header className="sticky top-0 w-full z-50 bg-[#131313]/90 backdrop-blur-md border-b border-white/10 shadow-[0_20px_40px_rgba(0,0,0,0.4)]">
      <nav className="flex justify-between items-center px-4 sm:px-6 h-16 w-full max-w-7xl mx-auto gap-3">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            aria-label={isTw ? '切換導覽選單' : isZh ? '切换导航菜单' : 'Toggle navigation menu'}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-primary active:scale-95 transition-transform md:hidden p-1"
          >
            <Menu className="w-6 h-6" />
          </button>
          <Link to={`/${lang}`} className="text-lg sm:text-xl font-bold tracking-tighter text-primary font-headline whitespace-nowrap">NEURAL ARCHITECT</Link>
        </div>
        <div className="hidden md:flex items-center gap-4 lg:gap-6 text-white/70 font-headline text-sm font-medium">
          {isHome ? (
            <>
              <a href="#hero" className="hover:text-primary transition-colors duration-300">{t('nav.home')}</a>
              <Link to={`/${lang}/supported-cards`} className="hover:text-primary transition-colors duration-300">{t('nav.checker')}</Link>
              <a href="#matrix" className="hover:text-primary transition-colors duration-300">{t('nav.matrix')}</a>
              <a href="#faq" className="hover:text-primary transition-colors duration-300">{t('nav.faq')}</a>
            </>
          ) : (
            <Link to={`/${lang}`} className="hover:text-primary transition-colors duration-300">{t('nav.home')}</Link>
          )}
          {!isHome && <Link to={`/${lang}/supported-cards`} className="hover:text-primary transition-colors duration-300">{t('nav.checker')}</Link>}
          <Link to={`/${lang}/visual-enhancer`} className="text-primary font-semibold hover:opacity-80 transition-opacity duration-300 whitespace-nowrap">Visual Online</Link>
          <Link to={`/${lang}/video-enhancer`} className="hover:text-primary transition-colors duration-300 whitespace-nowrap">{isTw ? '影片增強' : isZh ? '视频增强' : 'Video'}</Link>
          <Link to={`/${lang}/open-source`} className="hover:text-primary transition-colors duration-300 whitespace-nowrap">{isTw ? '開源資源' : isZh ? '开源资源' : 'Open Source'}</Link>
          <Link to={`/${lang}/compare`} className="hover:text-primary transition-colors duration-300 whitespace-nowrap">{isTw ? '比較顯示卡' : isZh ? '对比显卡' : 'Compare'}</Link>
          <Link to={`/${lang}/blog`} className="hover:text-primary transition-colors duration-300 whitespace-nowrap">{t('nav.blog')}</Link>
          <Link to={`/${lang}/games`} className="hover:text-primary transition-colors duration-300 whitespace-nowrap">{t('nav.games')}</Link>
        </div>
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="relative" ref={langMenuRef}>
            <button
              type="button"
              onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white transition-all duration-300 font-headline text-xs font-bold tracking-wider"
            >
              <Globe className="w-3.5 h-3.5 text-primary" />
              <span>{currentLang.label}</span>
              <ChevronDown className={`w-3 h-3 transition-transform duration-300 ${isLangMenuOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {isLangMenuOpen && (
              <div className="absolute right-0 mt-3 w-[320px] bg-[#131313]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.5)] overflow-hidden animate-in fade-in slide-in-from-top-2 z-50">
                <div className="p-3 grid grid-cols-2 gap-1.5">
                  {languages.map((l) => (
                    <button
                      type="button"
                      key={l.code}
                      onClick={() => changeLanguage(l.code)}
                      className={`w-full text-left px-4 py-3 text-sm font-headline rounded-xl transition-all duration-200 flex items-center justify-between group ${
                        i18n.language === l.code 
                          ? 'text-primary bg-primary/10 font-bold shadow-[inset_0_0_0_1px_rgba(75,226,119,0.2)]' 
                          : 'text-white/70 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="group-hover:translate-x-1 transition-transform duration-200">{l.full}</span>
                      {i18n.language === l.code && <Check className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <a
            href={stickyRegisterHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackCompanionClick({ page: acqPage, placement: 'sticky_bar', target: 'register', locale: lang })}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-headline text-xs font-bold tracking-wide hover:opacity-90 active:scale-95 transition-all whitespace-nowrap shadow-[0_0_16px_rgba(75,226,119,0.25)]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{stickyCtaLabel}</span>
            <ArrowRight className="w-3 h-3" />
          </a>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-16 left-0 w-full bg-[#131313]/95 backdrop-blur-xl border-b border-white/10 flex flex-col p-6 gap-4 font-headline text-sm font-medium shadow-2xl animate-in slide-in-from-top-2">
          <Link to={`/${lang}`} onClick={() => setIsMobileMenuOpen(false)} className="text-white hover:text-primary py-2">{t('nav.home')}</Link>
          <Link to={`/${lang}/supported-cards`} onClick={() => setIsMobileMenuOpen(false)} className="text-white hover:text-primary py-2">{t('nav.checker')}</Link>
          <Link to={`/${lang}/visual-enhancer`} onClick={() => setIsMobileMenuOpen(false)} className="text-primary font-semibold py-2">DLSS 5 Visual Online</Link>
          <Link to={`/${lang}/video-enhancer`} onClick={() => setIsMobileMenuOpen(false)} className="text-white hover:text-primary py-2">{isTw ? 'DLSS 5 影片增強' : isZh ? 'DLSS 5 视频增强' : 'DLSS 5 Video Enhancer'}</Link>
          <Link to={`/${lang}/open-source`} onClick={() => setIsMobileMenuOpen(false)} className="text-white hover:text-primary py-2">{isTw ? '開源資源中心' : isZh ? '开源资源中心' : 'Open-Source Hub'}</Link>
          <Link to={`/${lang}/compare`} onClick={() => setIsMobileMenuOpen(false)} className="text-white hover:text-primary py-2">{isTw ? '比較顯示卡' : isZh ? '对比显卡' : 'Compare'}</Link>
          <Link to={`/${lang}/blog`} onClick={() => setIsMobileMenuOpen(false)} className="text-white hover:text-primary py-2">{t('nav.blog')}</Link>
          <Link to={`/${lang}/games`} onClick={() => setIsMobileMenuOpen(false)} className="text-white hover:text-primary py-2">{t('nav.games')}</Link>
          <a
            href={stickyRegisterHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              trackCompanionClick({ page: acqPage, placement: 'sticky_bar', target: 'register', locale: lang });
              setIsMobileMenuOpen(false);
            }}
            className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-primary text-on-primary font-headline font-bold text-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>{stickyCtaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      )}
    </header>
  );
}

function Footer({ lang }: { lang: string }) {
  const isEnglish = lang === 'en';
  const isTraditional = lang === 'zh-TW';
  const links: Array<[string, string]> = [
    [isEnglish ? 'GPU checker' : isTraditional ? 'GPU 檢查器' : 'GPU 检测器', `/${lang}`],
    [isEnglish ? 'Supported cards' : isTraditional ? '支援顯示卡' : '支持显卡', `/${lang}/supported-cards`],
    [isEnglish ? 'DLSS 5 Visual Online' : isTraditional ? 'DLSS 5 Visual Online' : 'DLSS 5 Visual Online', `/${lang}/visual-enhancer`],
    [isEnglish ? 'DLSS 5 Video Enhancer' : isTraditional ? 'DLSS 5 影片增強' : 'DLSS 5 视频增强', `/${lang}/video-enhancer`],
    [isEnglish ? 'Open-Source Hub' : isTraditional ? '開源資源中心' : '开源资源中心', `/${lang}/open-source`],
    [isEnglish ? 'Compare GPUs' : isTraditional ? '比較顯示卡' : '对比显卡', `/${lang}/compare`],
    [isEnglish ? 'Games tracker' : isTraditional ? '遊戲追蹤表' : '游戏追踪表', `/${lang}/games`],
    [isEnglish ? 'Studio requirements' : isTraditional ? 'Studio 要求' : 'Studio 要求', `/${lang}/studio`],
    [isEnglish ? 'Technical guides' : isTraditional ? '技術指南' : '技术指南', `/${lang}/blog`],
    [isEnglish ? 'Updates' : isTraditional ? '更新紀錄' : '更新记录', `/${lang}/updates`],
    [isEnglish ? 'About' : isTraditional ? '關於本站' : '关于本站', `/${lang}/about`],
    [isEnglish ? 'Editorial policy' : isTraditional ? '編輯政策' : '编辑政策', `/${lang}/editorial-policy`],
    [isEnglish ? 'Contact' : isTraditional ? '聯絡我們' : '联系我们', `/${lang}/contact`],
    [isEnglish ? 'Privacy' : isTraditional ? '隱私' : '隐私', `/${lang}/privacy`],
  ];
  return (
    <footer className="bg-[#131313] border-t border-white/5 py-12 px-6 mt-auto">
      <div className="flex flex-col md:flex-row justify-between items-center gap-8 w-full max-w-7xl mx-auto">
        <div className="flex flex-col items-center md:items-start gap-4">
          <span className="text-primary font-bold font-headline text-lg">NEURAL ARCHITECT</span>
          <p className="text-white/40 text-sm tracking-wide">© 2027 NEURAL ARCHITECT. POWERED BY DLSS 5.</p>
          <p className="text-white/30 text-xs tracking-wide max-w-xs text-center md:text-left">{isEnglish ? 'Independent reference. Not affiliated with NVIDIA.' : isTraditional ? '獨立資料頁，與 NVIDIA 沒有隸屬關係。' : '独立资料页，与 NVIDIA 没有隶属关系。'}</p>
        </div>
        <nav aria-label={isEnglish ? 'Site information' : isTraditional ? '站點資訊' : '站点信息'} className="flex flex-wrap justify-center gap-6 text-white/40 text-sm tracking-wide">
          {links.map(([label, to]) => (
            <Link key={to} to={to} className="hover:text-white transition-colors">{label}</Link>
          ))}
          <a href="https://code2any.com/" target="_blank" rel="noopener" className="hover:text-white transition-colors">Code2Any 3D</a>
          <a href="https://aipixelhouse.com/" target="_blank" rel="noopener" className="hover:text-white transition-colors">PixelHouse AI</a>
          <a href="/llms.txt" className="hover:text-white transition-colors">{isEnglish ? 'llms.txt' : 'llms.txt'}</a>
        </nav>
        <div className="flex gap-4">
          <Link to={`/${lang}/visual-enhancer`} aria-label="DLSS 5 Visual Online" className="text-white/30 hover:text-primary transition-colors">
            <Globe className="w-5 h-5" />
          </Link>
          <Link to={`/${lang}/open-source`} aria-label={isEnglish ? 'Open-Source Hub' : isTraditional ? '開源資源中心' : '开源资源中心'} className="text-white/30 hover:text-primary transition-colors">
            <Terminal className="w-5 h-5" />
          </Link>
          <Link to={`/${lang}/supported-cards`} aria-label={isEnglish ? 'Supported GPUs' : isTraditional ? '支援顯示卡' : '支持显卡'} className="text-white/30 hover:text-primary transition-colors">
            <Cpu className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
