import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Calendar } from 'lucide-react';
import OpenCC from 'opencc-js';
import ConversionBridgeCard from '../components/ConversionBridgeCard';
import { buildCompanionUrl, trackCompanionClick } from '../lib/companion';

const toTraditionalChinese = OpenCC.Converter({ from: 'cn', to: 'tw' });

export const blogPosts = [
  {
    slug: 'dlss5-autopilot-dlss-5-guide',
    title: {
      en: 'DLSS5-Autopilot Guide: Game Library Detection, Injection Routes & Risks',
      zh: 'DLSS5-Autopilot 指南：游戏库识别、注入路线与反作弊边界'
    },
    description: {
      en: 'How Kizzuwatnaa/DLSS5-Autopilot automates DLSS 5 setup across DX11, DX12 and Vulkan games, plus anti-cheat warnings, license boundaries and browser alternatives.',
      zh: '解析 MIT 开源项目 Kizzuwatnaa/DLSS5-Autopilot 如何扫描游戏库并管理 DX11/DX12/Vulkan 接入路线，同时明确联机反作弊风险与授权边界。'
    },
    date: '2026-12-25',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=1600',
    featured: true
  },
  {
    slug: 'dlss-nr-on-intel-dlss-5-guide',
    title: {
      en: 'dlss-nr-on-intel Guide: Running DLSS-NR on Intel Arc XMX via Vulkan',
      zh: 'dlss-nr-on-intel 指南：在 Intel Arc XMX 上通过 Vulkan 运行 DLSS-NR 实验'
    },
    description: {
      en: 'How Uzbekunknown/dlss-nr-on-intel reimplements DLSS Neural Rendering on Intel Arc GPUs using Vulkan cooperative matrix instructions, plus honest performance and license limits.',
      zh: '详解 Apache-2.0 项目 Uzbekunknown/dlss-nr-on-intel 如何通过 Vulkan cooperative matrix 在 Intel Arc XMX 上复现 DLSS-NR 推理，以及性能开销与授权边界。'
    },
    date: '2026-12-25',
    image: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&q=80&w=1600',
    featured: false
  },
  {
    slug: 'framegen-manager-next-dlss-5-guide',
    title: {
      en: 'FrameGen-Manager-Next Guide: Multi-GPU Deployment, Backups & Limits',
      zh: 'FrameGen-Manager-Next 指南：多卡帧生成与 DLSS 5 部署、备份回滚与边界'
    },
    description: {
      en: 'Overview of XiaoQAQ10086/FrameGen-Manager-Next, a Rust and Electron rewrite for managing frame-generation and DLSS 5 components with backup/rollback and anti-cheat rules.',
      zh: '解析 MIT 开源项目 XiaoQAQ10086/FrameGen-Manager-Next（Rust + Electron 重写）如何管理多卡帧生成、ANR 与 DLSS 5 组件部署及备份回滚，并明确边界。'
    },
    date: '2026-12-25',
    image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1600',
    featured: false
  },
  {
    slug: 'optiscaler-dlss-5-guide',
    title: {
      en: 'OptiScaler & DLSS 5 Guide: Upscaling Proxy, Motion Vectors & Limits',
      zh: 'OptiScaler 与 DLSS 5 指南：超分代理、运动向量与使用边界'
    },
    description: {
      en: 'How OptiScaler and its OptiScaler_DLSSNR fork bridge DLSS, FSR and XeSS in compatible games, plus anti-cheat rules, license boundaries and browser alternatives.',
      zh: '详解 OptiScaler 及 OptiScaler_DLSSNR 分支如何利用游戏运动向量与深度信息桥接超分与补帧，并明确联机反作弊与授权边界。'
    },
    date: '2026-12-22',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=1600',
    featured: false
  },
  {
    slug: 'veyra-nrvideo-real-time-enhancement-guide',
    title: {
      en: 'Veyra-NRVideo Guide: Real-Time Capture & Video Enhancement',
      zh: 'Veyra-NRVideo 指南：主机采集卡、视频与串流实时画质增强'
    },
    description: {
      en: 'Overview of Veyra-NRVideo (Likely7/Veyra-NRVideo), its DirectX 12 video and console capture enhancement pipeline, honest license limits and browser alternatives.',
      zh: '介绍开源项目 Veyra-NRVideo（Likely7/Veyra-NRVideo）的 DirectX 12 视频、主机采集卡与串流实时增强管线，以及授权边界与在线替代入口。'
    },
    date: '2026-12-22',
    image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1600',
    featured: false
  },
  {
    slug: 'magpie-dlss-5-window-scaling-guide',
    title: {
      en: 'Magpie & Experimental DLSS 5 Window Scaling Guide',
      zh: 'Magpie 与 DLSS 5 窗口实时增强指南：Lossless Scaling 开源对标'
    },
    description: {
      en: 'How Blinue/Magpie and experimental community forks explore real-time window upscaling and neural rendering on Windows 10/11 as an open Lossless Scaling alternative.',
      zh: '详解 Blinue/Magpie 及社区实验分支如何在 Windows 10/11 上探索游戏窗口实时增强与补帧，直接对标 Lossless Scaling。'
    },
    date: '2026-12-22',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=1600',
    featured: false
  },
  {
    slug: 'dlss5-pytorch-neural-rendering-guide',
    title: {
      en: 'DLSS5-Pytorch (dlssnr-pytorch) Guide: Model Research & Boundaries',
      zh: 'DLSS5-Pytorch（dlssnr-pytorch）指南：网络复现、二次开发与授权边界'
    },
    description: {
      en: 'How mauri870/dlssnr-pytorch reproduces DLSS Neural Rendering architecture in PyTorch for research, custom modifications and licensing boundaries.',
      zh: '解析 mauri870/dlssnr-pytorch 如何用 PyTorch 复现 DLSS 神经渲染网络结构，适合模型研究与二次开发，并明确权重授权边界。'
    },
    date: '2026-12-22',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=1600',
    featured: false
  },
  {
    slug: 'dlssnr-amd-vulkan-inference-guide',
    title: {
      en: 'DLSSNR-AMD Guide: Vulkan Inference on Radeon GPUs & Evidence',
      zh: 'DLSSNR-AMD 指南：AMD Radeon Vulkan 高速推理与实测口径'
    },
    description: {
      en: "Overview of danielblnc/DLSS-NR-on-AMD bringing DLSS-NR inference to RDNA2/3/4 GPUs, clearly labeling the author's 3.27 ms RX 9070 XT report and license boundaries.",
      zh: '介绍开源项目 danielblnc/DLSS-NR-on-AMD 如何在 AMD RDNA2/3/4 上运行高速 Vulkan 推理，明确标注作者实测 RX 9070 XT 3.27ms 口径与授权边界。'
    },
    date: '2026-12-22',
    image: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&q=80&w=1600',
    featured: false
  },
  {
    slug: 'dlss-5-architecture-explained-blackwell-neural-rendering',
    title: {
      en: "DLSS 5 Architecture Explained: How Blackwell Powers Neural Rendering",
      zh: "DLSS 5 架构深度解析：Blackwell 如何驱动神经渲染"
    },
    description: {
      en: "A deep dive into the DLSS 5 architecture, explaining why neural rendering requires RTX 50 series Blackwell GPUs, Tensor Cores, and FP8 precision.",
      zh: "深入解析 DLSS 5 架构，揭秘为什么神经渲染需要 RTX 50 系列 Blackwell 显卡、Tensor Core 和 FP8 精度。"
    },
    date: '2026-04-13',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1600',
    featured: false
  },
  {
    slug: 'what-is-dlss-5-neural-rendering-guide',
    title: {
      en: "What Is DLSS 5? The Complete Technical Guide to Neural Rendering (2026)",
      zh: "DLSS 5 是什么？神经渲染完全技术指南（2026）"
    },
    description: {
      en: "A complete technical guide to NVIDIA's DLSS 5 neural rendering technology, explaining how it differs from previous versions and what it means for the future of gaming.",
      zh: "NVIDIA DLSS 5 神经渲染技术的完全技术指南，解释它与以前版本的不同之处以及它对游戏未来的意义。"
    },
    date: '2026-04-11',
    image: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&q=80&w=1600',
    featured: false
  },
  {
    slug: 'dlss5-vs-dlss4-vs-fsr4-comparison-2026',
    title: {
      en: "DLSS 5 vs DLSS 4 vs FSR 4: The 2026 Upscaling War, Explained",
      zh: "DLSS 5 vs DLSS 4 vs FSR 4：2026 超分辨率大战完全解析"
    },
    description: {
      en: "A detailed comparison of DLSS 5, DLSS 4, and FSR 4. Should you upgrade your GPU for DLSS 5? We break down the differences.",
      zh: "DLSS 5、DLSS 4 和 FSR 4 的详细对比。你应该为了 DLSS 5 升级显卡吗？我们为你解析差异。"
    },
    date: '2026-04-11',
    image: 'https://images.unsplash.com/photo-1655823769188-1234567890?auto=format&fit=crop&q=80&w=1600',
    featured: false
  },
  {
    slug: 'crimson-desert-pc-optimization-dlss-fsr-guide-2026',
    title: {
      en: "Crimson Desert PC Optimization Guide: DLSS 4.5, FSR 4, and Getting 60fps at 4K (2026)",
      zh: "绯红荒漠 PC 性能优化指南：DLSS 4.5、FSR 4 设置，4K 60fps 完整教程（2026）"
    },
    description: {
      en: "How to optimize Crimson Desert on PC for 4K 60fps using DLSS 4.5 and FSR 4. Best settings for RTX 50, RTX 40, and AMD GPUs.",
      zh: "如何使用 DLSS 4.5 和 FSR 4 在 PC 上优化绯红荒漠以实现 4K 60fps。RTX 50、RTX 40 和 AMD 显卡的最佳设置。"
    },
    date: '2026-04-11',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=1600',
    featured: false
  },
  {
    slug: 'best-ai-image-upscaler-2026-comparison',
    title: {
      en: "AI Image Upscaling in 2026: Which Tool Is Actually Best?",
      zh: "2026 年 AI 图片超分辨率工具横评：哪个最好用？"
    },
    description: {
      en: "A comprehensive comparison of the best AI image upscaling tools in 2026, including free, open-source, and premium options.",
      zh: "2026 年最佳 AI 图片超分辨率工具的全面横评，包括免费、开源和高级付费选项。"
    },
    date: '2026-04-11',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1600',
    featured: false
  },
  {
    slug: 'dlss5-artistic-vision-debate-honest-assessment',
    title: {
      en: "Will DLSS 5 Kill Artistic Vision in Games? An Honest Assessment",
      zh: "DLSS 5 会杀死游戏的艺术灵魂吗？一次诚实的评估"
    },
    description: {
      en: "A deep dive into the debate surrounding DLSS 5 and its impact on artistic vision and creative control in video games.",
      zh: "深入探讨围绕 DLSS 5 及其对视频游戏艺术愿景和创意控制影响的争论。"
    },
    date: '2026-04-11',
    image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=1600',
    featured: false
  },
  {
    slug: 'can-i-run-dlss-5-on-my-gpu',
    title: {
      en: 'Can I Run DLSS 5 on My GPU? A Source-Checked Guide',
      zh: '我的显卡能运行 DLSS 5 吗？一份有来源的判断指南'
    },
    description: {
      en: 'A source-checked guide to RTX 50 confirmation, RTX 40 uncertainty, older RTX and AMD scope, and the regular Studio path.',
      zh: '从来源出发判断 RTX 50、RTX 40、旧款 RTX 与 AMD 的范围，并说明 DLSS 5 Studio 的正规路径。'
    },
    date: '2026-10-10',
    image: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&q=80&w=1600',
    featured: false
  }
];

export default function BlogList() {
  const { i18n } = useTranslation();
  const { lang } = useParams<{ lang: string }>();
  const isZh = i18n.language.startsWith('zh');
  const isTraditional = lang === 'zh-TW';
  const currentLang = lang || 'en';
  const localizeChinese = (value: string) => isTraditional ? toTraditionalChinese(value) : value;

  const featuredPost = blogPosts.find(p => p.featured);
  const regularPosts = blogPosts.filter(p => !p.featured);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 md:py-24">
      <Helmet>
        <title>{isZh ? (isTraditional ? 'DLSS 5 網誌與新聞 | Neural Architect' : 'DLSS 5 博客与新闻 | Neural Architect') : 'DLSS 5 Blog & News | Neural Architect'}</title>
        <meta name="description" content={isZh ? (isTraditional ? '探索 DLSS 5 的最新動態、技術分析與產業爭議。' : '探索 DLSS 5 的最新动态、技术分析和行业争议。') : 'Explore the latest updates, technical analysis, and industry controversies surrounding DLSS 5.'} />
        <link rel="canonical" href={`https://www.dlss5.app/${currentLang}/blog`} />
        
        {/* Open Graph */}
        <meta property="og:title" content={isZh ? (isTraditional ? 'DLSS 5 網誌與新聞 | Neural Architect' : 'DLSS 5 博客与新闻 | Neural Architect') : 'DLSS 5 Blog & News | Neural Architect'} />
        <meta property="og:description" content={isZh ? (isTraditional ? '探索 DLSS 5 的最新動態、技術分析與產業爭議。' : '探索 DLSS 5 的最新动态、技术分析和行业争议。') : 'Explore the latest updates, technical analysis, and industry controversies surrounding DLSS 5.'} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`https://www.dlss5.app/${currentLang}/blog`} />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={isZh ? (isTraditional ? 'DLSS 5 網誌與新聞 | Neural Architect' : 'DLSS 5 博客与新闻 | Neural Architect') : 'DLSS 5 Blog & News | Neural Architect'} />
        <meta name="twitter:description" content={isZh ? (isTraditional ? '探索 DLSS 5 的最新動態、技術分析與產業爭議。' : '探索 DLSS 5 的最新动态、技术分析和行业争议。') : 'Explore the latest updates, technical analysis, and industry controversies surrounding DLSS 5.'} />
      </Helmet>
      <div className="mb-16 text-center">
        <h1 className="text-4xl md:text-5xl font-headline font-bold mb-4">Neural Architect <span className="text-primary">Blog</span></h1>
        <p className="text-on-surface-variant text-lg max-w-2xl mx-auto">
          {isZh ? (isTraditional ? '探索 DLSS 5 的最新動態、技術分析與產業爭議。' : '探索 DLSS 5 的最新动态、技术分析和行业争议。') : 'Explore the latest updates, technical analysis, and industry controversies surrounding DLSS 5.'}
        </p>
        <p className="text-on-surface-variant text-sm max-w-2xl mx-auto mt-4">
          {isZh
            ? (isTraditional ? '想知道怎麼把這些結論用在圖片與影片上？' : '想知道怎么把这些结论用在图片和视频上？')
            : 'Looking for the workflow side of these conclusions?'}{' '}
          <a
            className="text-primary underline"
            href={buildCompanionUrl('/blog', { page: 'blog_list', placement: 'inline_link' })}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackCompanionClick({ page: 'blog_list', placement: 'inline_link', target: 'blog', locale: currentLang })}
          >
            {isZh
              ? (isTraditional ? '前往 DLSS5NVIDIA 工作流程指南 →' : '前往 DLSS5NVIDIA 工作流指南 →')
              : 'Open the DLSS5NVIDIA workflow guides →'}
          </a>
        </p>
      </div>

      {featuredPost && (
        <div className="mb-16">
          <Link to={`/${currentLang}/blog/${featuredPost.slug}`} className="group block relative rounded-3xl overflow-hidden border border-white/10 bg-surface-container hover:border-primary/50 transition-all duration-500">
            <div className="grid md:grid-cols-2 gap-0">
              <div className="relative aspect-video md:aspect-auto overflow-hidden">
                <img 
                  src={featuredPost.image} 
                  alt={isZh ? localizeChinese(featuredPost.title.zh) : featuredPost.title.en}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-[#131313] via-[#131313]/50 to-transparent opacity-80 md:opacity-100"></div>
              </div>
              <div className="p-8 md:p-12 flex flex-col justify-center relative z-10 bg-[#131313] md:bg-transparent -mt-20 md:mt-0">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-bold tracking-widest uppercase w-fit mb-6">
                  {isZh ? '热门文章' : 'Featured'}
                </div>
                <h2 className="text-3xl md:text-4xl font-headline font-bold mb-4 group-hover:text-primary transition-colors">
                  {isZh ? localizeChinese(featuredPost.title.zh) : featuredPost.title.en}
                </h2>
                <p className="text-on-surface-variant text-lg mb-8 line-clamp-3">
                  {isZh ? localizeChinese(featuredPost.description.zh) : featuredPost.description.en}
                </p>
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-2 text-sm text-on-surface-variant">
                    <Calendar className="w-4 h-4" />
                    <span>{featuredPost.date}</span>
                  </div>
                  <span className="inline-flex items-center gap-2 text-primary font-bold group-hover:translate-x-2 transition-transform">
                    {isZh ? '阅读全文' : 'Read Article'} <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
          </Link>
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {regularPosts.map(post => (
          <Link key={post.slug} to={`/${currentLang}/blog/${post.slug}`} className="group block rounded-2xl overflow-hidden border border-white/10 bg-surface-container hover:border-primary/30 transition-all duration-300 flex flex-col h-full">
            <div className="relative aspect-video overflow-hidden">
              <img 
                src={post.image} 
                alt={isZh ? localizeChinese(post.title.zh) : post.title.en}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="p-6 flex flex-col flex-grow">
              <div className="flex items-center gap-2 text-xs text-on-surface-variant mb-4">
                <Calendar className="w-3.5 h-3.5" />
                <span>{post.date}</span>
              </div>
              <h3 className="text-xl font-headline font-bold mb-3 group-hover:text-primary transition-colors line-clamp-2">
                {isZh ? localizeChinese(post.title.zh) : post.title.en}
              </h3>
              <p className="text-on-surface-variant text-sm mb-6 line-clamp-3 flex-grow">
                {isZh ? localizeChinese(post.description.zh) : post.description.en}
              </p>
              <span className="inline-flex items-center gap-1 text-primary text-sm font-bold group-hover:gap-2 transition-all">
                {isZh ? '阅读全文' : 'Read Article'} <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
      <div className="mt-16">
        <ConversionBridgeCard page="blog_list" lang={currentLang} />
      </div>
    </div>
  );
}
