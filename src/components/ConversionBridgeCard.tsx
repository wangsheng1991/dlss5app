import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, UserPlus } from 'lucide-react';
import {
  buildCompanionUrl,
  trackCompanionClick,
  type CompanionPage,
} from '../lib/companion';

interface ConversionBridgeCardProps {
  page: CompanionPage;
  lang: string;
  /** Optional contextual lead line overriding the default problem-first prompt. */
  heading?: string;
  detail?: string;
  /** Hide the on-site Visual Online secondary button when already on /visual-enhancer. */
  hideOnSiteTrial?: boolean;
}

export default function ConversionBridgeCard({
  page,
  lang,
  heading,
  detail,
  hideOnSiteTrial = false,
}: ConversionBridgeCardProps) {
  const isTw = lang === 'zh-TW' || lang === 'zh-HK';
  const isZh = lang.startsWith('zh');
  const locale = isTw ? 'zh-TW' : isZh ? 'zh-CN' : 'en';

  const registerHref = buildCompanionUrl('/register', {
    page,
    placement: 'next_step_card',
  });
  const pricingHref = buildCompanionUrl('/pricing', {
    page,
    placement: 'pricing_cta',
  });

  const defaultHeading = isTw
    ? '想把實拍截圖或影片幀批次變清晰？免費註冊即領 10 點雲端額度'
    : isZh
      ? '想把自己的截图或视频帧批量变高清？免费注册即领 10 点云端额度'
      : 'Ready to Enhance Your Own Captures? Start Free With 10 Cloud Credits';

  const subCopy = isTw
    ? '無需 RTX 50 顯示卡、不掃描硬體、絕不打包或注入遊戲 DLL。瀏覽器單張免登入每天可試 3 次；註冊 dlss5nvidia.com 免費帳號立刻獲得 10 點額度，並支援我們的 2.2 MB Rust 批量工具與高畫質方案。'
    : isZh
      ? '无需 RTX 50 显卡、不扫描本地硬件、绝不打包或注入游戏 DLL。浏览器单张免登录每天可免费试 3 次；注册 dlss5nvidia.com 免费账号即领 10 点云端额度，可直接在网页或 2.2 MB Rust 批量工具中复用。'
      : 'No RTX 50 GPU required, zero hardware scanning, and zero game DLL injection. Test 3 browser runs/day with no login, or create a free dlss5nvidia.com account for 10 instant cloud credits usable in the web studio and our 2.2 MB Rust batch CLI.';

  const trustPills = isTw
    ? ['獨立證據站 · 非 NVIDIA 官方', '註冊即送 10 點免費額度', 'SHA-256 校驗 · 隨時取消']
    : isZh
      ? ['独立证据站 · 非 NVIDIA 官方', '免费注册即送 10 点额度', 'SHA-256 校验 · 透明计费']
      : ['Independent desk · Not NVIDIA', '10 free credits on signup', 'SHA-256 verified · Clear limits'];

  return (
    <section
      aria-label={isTw ? '下一步行動與免費帳號' : isZh ? '下一步行动与免费账号' : 'Next step and free account'}
      className="rounded-2xl border border-primary/35 bg-gradient-to-br from-[#131d16] via-surface-container-low to-surface-container p-6 md:p-8 space-y-5 shadow-[0_0_40px_-18px_rgba(75,226,119,0.28)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-headline font-bold uppercase tracking-[0.18em] text-primary">
          <Sparkles className="w-3.5 h-3.5" />
          {isTw ? '從查證到實測 · 零門檻上手' : isZh ? '从查证到实测 · 零门槛上手' : 'FROM VERIFICATION TO REAL RESULTS'}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-200/90 bg-primary/10 border border-primary/25 px-3 py-1 rounded-full">
          <ShieldCheck className="w-3.5 h-3.5 text-primary shrink-0" />
          {isTw ? '免硬體掃描 · 零封鎖風險' : isZh ? '不扫硬件 · 零封号风险' : 'Zero hardware scan · Zero ban risk'}
        </span>
      </div>

      <div className="space-y-2.5 max-w-3xl">
        <h2 className="text-xl md:text-2xl font-headline font-bold text-white leading-snug">
          {heading || defaultHeading}
        </h2>
        <p className="text-sm text-on-surface-variant leading-relaxed">
          {subCopy}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <a
          href={registerHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackCompanionClick({
              page,
              placement: 'next_step_card',
              target: 'register',
              locale,
              detail,
            })
          }
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-on-primary font-headline font-bold text-sm hover:opacity-90 transition-opacity"
        >
          <UserPlus className="w-4 h-4" />
          {isTw
            ? '免費註冊領 10 點額度'
            : isZh
              ? '免费注册领 10 点额度'
              : 'Create Free Account (10 Credits)'}
          <ArrowRight className="w-4 h-4" />
        </a>

        <a
          href={pricingHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackCompanionClick({
              page,
              placement: 'pricing_cta',
              target: 'pricing',
              locale,
              detail,
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-primary/40 text-primary font-headline font-bold text-sm hover:bg-primary/10 transition-colors"
        >
          {isTw ? '查看 Pro 進階方案' : isZh ? '查看 Pro 进阶方案' : 'View Pro Plans'}
        </a>

        {!hideOnSiteTrial && (
          <Link
            to={`/${lang}/visual-enhancer`}
            className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-outline-variant/35 text-white/85 font-headline font-semibold text-sm hover:border-primary/50 hover:text-white transition-colors"
          >
            {isTw
              ? '先免登入試用 3 次 →'
              : isZh
                ? '先免登录试用 3 次 →'
                : 'Try 3 Free No-Login Runs →'}
          </Link>
        )}
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 border-t border-white/10 text-xs text-white/65">
        {trustPills.map((pill) => (
          <span key={pill} className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
            {pill}
          </span>
        ))}
      </div>
    </section>
  );
}
