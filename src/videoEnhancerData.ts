export type VideoLocale = 'en' | 'zh-CN' | 'zh-TW';

export const VIDEO_ENHANCER_REVIEWED_DATE = '2027-01-01';

export interface VideoFrameSample {
  id: string;
  label: Record<VideoLocale, string>;
  resolution: string;
  before: string;
  after: string;
  aspectRatio: number;
  note: Record<VideoLocale, string>;
  downloadName: string;
}

export const VIDEO_FRAME_SAMPLES: VideoFrameSample[] = [
  {
    id: 'real-video-f1',
    label: {
      en: '720p Real Video · Scene 1',
      'zh-CN': '720p 实拍视频帧 · 场景 1',
      'zh-TW': '720p 實拍影片幀 · 場景 1',
    },
    resolution: '1280 × 720 (16:9)',
    before: '/examples/real-video/f1-input-frame.jpg',
    after: '/examples/real-video/f1-reference-frame.jpg',
    aspectRatio: 16 / 9,
    note: {
      en: 'Extracted 720p video frame compared against an AI-enhanced reference frame. Inspect edges, micro-texture and motion-blur boundaries at 100% zoom.',
      'zh-CN': '实拍 720p 视频抽帧与增强参考帧对比。建议重点拖动滑块查看边缘锐度、暗部噪点与运动模糊边界。',
      'zh-TW': '實拍 720p 影片抽幀與增強參考幀對比。建議重點拖曳滑桿檢視邊緣銳度、暗部雜訊與動態模糊邊界。',
    },
    downloadName: 'dlss5app-video-scene1-enhanced.jpg',
  },
  {
    id: 'real-video-f2',
    label: {
      en: '720p Real Video · Scene 2',
      'zh-CN': '720p 实拍视频帧 · 场景 2',
      'zh-TW': '720p 實拍影片幀 · 場景 2',
    },
    resolution: '1280 × 720 (16:9)',
    before: '/examples/real-video/f2-input-frame.jpg',
    after: '/examples/real-video/f2-reference-frame.jpg',
    aspectRatio: 16 / 9,
    note: {
      en: 'Second 720p frame pair highlighting surface reconstruction and compression-artifact cleanup. Generative output is a visual estimate, not lossless camera recovery.',
      'zh-CN': '第二组 720p 视频抽帧对比，重点观察压缩块清理与纹理重建效果；生成结果为视觉重绘估计，并非无损真值还原。',
      'zh-TW': '第二組 720p 影片抽幀對比，重點觀察壓縮塊清理與紋理重建效果；產生結果為視覺重繪估計，並非無損真值還原。',
    },
    downloadName: 'dlss5app-video-scene2-enhanced.jpg',
  },
];

export interface VideoToolVisual {
  mode: 'split' | 'app-ui';
  before?: string;
  after?: string;
  image?: string;
  width: number;
  height: number;
  leftTag?: Record<VideoLocale, string>;
  rightTag?: Record<VideoLocale, string>;
  badge?: Record<VideoLocale, string>;
  caption: Record<VideoLocale, string>;
  disclosure?: Record<VideoLocale, string>;
  zoomHint?: Record<VideoLocale, string>;
}

export interface VideoToolItem {
  id: string;
  name: string;
  visual: VideoToolVisual;
  badge: Record<VideoLocale, string>;
  bestFor: Record<VideoLocale, string>;
  platform: string;
  mode: Record<VideoLocale, string>;
  boundary: Record<VideoLocale, string>;
  primaryHref: string;
  primaryLabel: Record<VideoLocale, string>;
  secondaryHref?: string;
  secondaryLabel?: Record<VideoLocale, string>;
  isExternal?: boolean;
}

export const VIDEO_TOOLS_MATRIX: VideoToolItem[] = [
  {
    id: 'veyra-nrvideo',
    name: 'Veyra-NRVideo',
    visual: {
      mode: 'split',
      before: '/examples/real-video/f1-input-frame.jpg',
      after: '/examples/real-video/f1-reference-frame.jpg',
      width: 1280,
      height: 720,
      leftTag: { en: '720p Source', 'zh-CN': '720p 原画', 'zh-TW': '720p 原畫' },
      rightTag: { en: 'DX12 Enhanced', 'zh-CN': 'DX12 增强', 'zh-TW': 'DX12 增強' },
      caption: { en: 'Real-time capture card & local MP4 enhancement', 'zh-CN': '主机采集卡与本地视频实时超分插帧', 'zh-TW': '主機擷取卡與本機影片即時超分插幀' },
      disclosure: { en: '720p frame', 'zh-CN': '720p 抽帧', 'zh-TW': '720p 抽幀' },
    },
    badge: {
      en: 'Real-time Capture & Video',
      'zh-CN': '实时采集卡 / 本地视频',
      'zh-TW': '即時擷取卡 / 本機影片',
    },
    bestFor: {
      en: 'Console capture cards (PS5 / Switch), local MP4/MKV playback and live streams on Windows DX12.',
      'zh-CN': '面向主机采集卡（PS5 / Switch）、本地 MP4/MKV 播放与串流的 Windows DX12 实时超分与插帧。',
      'zh-TW': '面向主機擷取卡（PS5 / Switch）、本機 MP4/MKV 播放與串流的 Windows DX12 即時超分與插幀。',
    },
    platform: 'Windows · DirectX 12',
    mode: {
      en: 'Real-time GPU pipeline (open source)',
      'zh-CN': '本地 GPU 实时管线（开源）',
      'zh-TW': '本機 GPU 即時管線（開源）',
    },
    boundary: {
      en: 'Upstream GitHub Releases only; does not bundle NVIDIA proprietary DLLs or weights.',
      'zh-CN': '仅链接上游 GitHub Releases，不包含 NVIDIA 闭源 DLL 或模型权重。',
      'zh-TW': '僅連結上游 GitHub Releases，不包含 NVIDIA 閉源 DLL 或模型權重。',
    },
    primaryHref: 'https://github.com/Likely7/Veyra-NRVideo/releases',
    primaryLabel: {
      en: 'GitHub Releases',
      'zh-CN': '前往 GitHub Releases',
      'zh-TW': '前往 GitHub Releases',
    },
    secondaryHref: '/blog/veyra-nrvideo-real-time-enhancement-guide',
    secondaryLabel: {
      en: 'Read setup guide',
      'zh-CN': '阅读配置指南',
      'zh-TW': '閱讀設定指南',
    },
    isExternal: true,
  },
  {
    id: 'dlss5-video-player',
    name: 'DLSS5 Video Player',
    visual: {
      mode: 'split',
      before: '/examples/real-video/f2-input-frame.jpg',
      after: '/examples/real-video/f2-reference-frame.jpg',
      width: 1280,
      height: 720,
      leftTag: { en: 'Original Frame', 'zh-CN': '原始视频帧', 'zh-TW': '原始影片幀' },
      rightTag: { en: 'Side-by-Side Test', 'zh-CN': '逐帧对比测试', 'zh-TW': '逐幀對比測試' },
      caption: { en: 'Inspect local video upscaling frame by frame', 'zh-CN': '专为本地视频逐帧对比超分与补帧测试', 'zh-TW': '專為本機影片逐幀對比超分與補幀測試' },
      disclosure: { en: '720p frame', 'zh-CN': '720p 抽帧', 'zh-TW': '720p 抽幀' },
    },
    badge: {
      en: 'Local Video Player',
      'zh-CN': '本地视频对比播放器',
      'zh-TW': '本機影片對比播放器',
    },
    bestFor: {
      en: 'Playing local videos and frames side by side to test neural rendering, upscaling and frame generation.',
      'zh-CN': '专门用于本地视频与图片的神经渲染、超分和补帧逐帧对比测试。',
      'zh-TW': '專門用於本機影片與圖片的神經渲染、超分和補幀逐幀對比測試。',
    },
    platform: 'Windows',
    mode: {
      en: 'Standalone experimental player',
      'zh-CN': '独立实验性播放器',
      'zh-TW': '獨立實驗性播放器',
    },
    boundary: {
      en: 'Experimental open-source repo; check upstream LICENSE and build notes before use.',
      'zh-CN': '实验性开源仓库，使用前请核对上游 LICENSE 与构建说明。',
      'zh-TW': '實驗性開源倉庫，使用前請核對上游 LICENSE 與建置說明。',
    },
    primaryHref: 'https://github.com/2600th/dlss5-video-player/releases',
    primaryLabel: {
      en: 'GitHub Releases',
      'zh-CN': '前往 GitHub Releases',
      'zh-TW': '前往 GitHub Releases',
    },
    secondaryHref: 'https://github.com/2600th/dlss5-video-player',
    secondaryLabel: {
      en: 'View source repo',
      'zh-CN': '查看源码仓库',
      'zh-TW': '檢視原始碼倉庫',
    },
    isExternal: true,
  },
  {
    id: 'magpie-window',
    name: 'Magpie (Window Scaling)',
    visual: {
      mode: 'split',
      before: '/examples/game-style/game-cyber-1-before.jpg',
      after: '/examples/game-style/game-cyber-1-after.jpg',
      width: 1536,
      height: 1024,
      leftTag: { en: 'Windowed Player', 'zh-CN': '窗口化播放器', 'zh-TW': '視窗化播放器' },
      rightTag: { en: 'Scaled Full-Screen', 'zh-CN': '一键全屏放大', 'zh-TW': '一鍵全螢幕放大' },
      caption: { en: 'Works over PotPlayer, MPC-HC & browser video', 'zh-CN': '直接放大 PotPlayer / 浏览器视频，不改文件', 'zh-TW': '直接放大 PotPlayer / 瀏覽器影片，不改檔案' },
      disclosure: { en: 'Visual preview', 'zh-CN': '效果示意', 'zh-TW': '效果示意' },
    },
    badge: {
      en: 'Any Player Window',
      'zh-CN': '任意播放器窗口放大',
      'zh-TW': '任意播放器視窗放大',
    },
    bestFor: {
      en: 'Real-time window upscaling over PotPlayer, MPC-HC, browser videos or older games without file injection.',
      'zh-CN': '不注入文件、不改源码，直接放大 PotPlayer、MPC-HC、浏览器视频或窗口化游戏。',
      'zh-TW': '不注入檔案、不改原始碼，直接放大 PotPlayer、MPC-HC、瀏覽器影片或視窗化遊戲。',
    },
    platform: 'Windows 10 / 11',
    mode: {
      en: 'Real-time window capture scaling',
      'zh-CN': '实时窗口捕获与缩放',
      'zh-TW': '即時視窗擷取與縮放',
    },
    boundary: {
      en: 'No game DLL injection; community experimental branches add neural-style shaders separately.',
      'zh-CN': '无需注入游戏 DLL；社区实验分支可另行探索神经风格缩放。',
      'zh-TW': '無需注入遊戲 DLL；社群實驗分支可另行探索神經風格縮放。',
    },
    primaryHref: 'https://github.com/Blinue/Magpie/releases',
    primaryLabel: {
      en: 'Download Magpie',
      'zh-CN': '下载 Magpie',
      'zh-TW': '下載 Magpie',
    },
    secondaryHref: '/blog/magpie-dlss-5-window-scaling-guide',
    secondaryLabel: {
      en: 'Read Magpie guide',
      'zh-CN': '阅读 Magpie 指南',
      'zh-TW': '閱讀 Magpie 指南',
    },
    isExternal: true,
  },
  {
    id: 'dlss5-studio-offline',
    name: 'DLSS 5 Studio (Offline Video Track)',
    visual: {
      mode: 'app-ui',
      image: '/examples/desktop/dlss5-enhance-desktop.webp',
      width: 1280,
      height: 935,
      badge: { en: 'Desktop Track', 'zh-CN': '桌面实机界面', 'zh-TW': '桌面實機介面' },
      caption: { en: 'Offline RTX 20+ H.264 export + companion batch desktop app', 'zh-CN': '离线 RTX 20+ 视频导出 + 配套桌面批量工具', 'zh-TW': '離線 RTX 20+ 影片匯出 + 配套桌面批次工具' },
      zoomHint: { en: 'Zoom UI', 'zh-CN': '点击放大', 'zh-TW': '點擊放大' },
    },
    badge: {
      en: 'Offline H.264 Export',
      'zh-CN': '离线 H.264 视频导出',
      'zh-TW': '離線 H.264 影片匯出',
    },
    bestFor: {
      en: 'Offline RTX video upscaling on Windows 10 1909+/11 (RTX 20+). Measured RTX 4090 run: 720p → 2560×1440 H.264 in 87.4 s (2.43 s/frame).',
      'zh-CN': 'Windows 10 1909+/11（RTX 20 系列及以上）离线视频增强导出。已公开单机实测（RTX 4090 24 GB，驱动 591.86）：720p → 2560×1440 H.264 耗时 87.4 秒（2.43 秒/帧）。',
      'zh-TW': 'Windows 10 1909+/11（RTX 20 系列以上）離線影片增強匯出。已公開單機實測（RTX 4090 24 GB，驅動 591.86）：720p → 2560×1440 H.264 耗時 87.4 秒（2.43 秒/幀）。',
    },
    platform: 'Windows 10/11 · RTX 20+',
    mode: {
      en: 'Offline local export (NVENC requires 610+ driver)',
      'zh-CN': '本地离线导出（NVENC 需 610+ 驱动）',
      'zh-TW': '本機離線匯出（NVENC 需 610+ 驅動）',
    },
    boundary: {
      en: '87.4 s is one single-machine measurement, not a real-time speed guarantee for all GPUs.',
      'zh-CN': '87.4 秒为单台设备实测，不代表所有显卡都能达到实时速度。',
      'zh-TW': '87.4 秒為單台裝置實測，不代表所有顯示卡都能達到即時速度。',
    },
    primaryHref: '/studio',
    primaryLabel: {
      en: 'View Studio specs',
      'zh-CN': '查看 Studio 配置与实测',
      'zh-TW': '檢視 Studio 規格與實測',
    },
    secondaryHref: 'https://www.dlss5nvidia.com/download?utm_source=dlss5_app&utm_medium=referral&utm_campaign=video_enhancer&utm_content=download_cta',
    secondaryLabel: {
      en: 'Download page',
      'zh-CN': '前往下载页',
      'zh-TW': '前往下載頁',
    },
    isExternal: false,
  },
];

export function getVideoEnhancerFaq(lang: VideoLocale): Array<[string, string]> {
  if (lang === 'zh-CN') {
    return [
      [
        '浏览器里可以直接在线处理一整段 4K 视频吗？',
        '不能。浏览器页面只适合免安装测试单张视频关键帧（通过 DLSS 5 Visual Online，支持最长边 1536 px、每日 3 次免登录免费体验）。完整 MP4/MKV 视频或采集卡实时增强需要本地 Windows GPU 工具（如 Veyra-NRVideo、DLSS5 Video Player、Magpie 或 DLSS 5 Studio）。',
      ],
      [
        'Veyra-NRVideo、DLSS5 Video Player 和 Magpie 该怎么选？',
        '接 PS5/Switch 采集卡或看本地视频想跑 DX12 神经渲染管线选 Veyra-NRVideo；想逐帧对比本地视频测试结果选 DLSS5 Video Player；只想直接把 PotPlayer/浏览器视频窗口实时无损放大且不折腾配置选 Magpie。',
      ],
      [
        '非 RTX 50 显卡（如 RTX 30/40 或老显卡）能跑这些本地视频工具吗？',
        '可以区分两条轴：NVIDIA 官方游戏内 DLSS 5 目前仅确认 RTX 50 系列；但本地离线工具（DLSS 5 Studio 支持 RTX 20+）以及社区窗口缩放工具（Magpie）并不要求 RTX 50 显卡。',
      ],
      [
        'dlss5.app 会提供 NVIDIA 官方闭源 DLL 下载吗？',
        '不会。本站不托管、不打包、不分发 nvngx_dlssnr.dll 或任何闭源权重，所有开源工具均直连上游 GitHub 仓库或 Releases。',
      ],
    ];
  }
  if (lang === 'zh-TW') {
    return [
      [
        '瀏覽器裡可以直接線上處理一整段 4K 影片嗎？',
        '不能。瀏覽器頁面只適合免安裝測試單張影片關鍵幀（透過 DLSS 5 Visual Online，支援最長邊 1536 px、每日 3 次免登入免費體驗）。完整 MP4/MKV 影片或擷取卡即時增強需要本機 Windows GPU 工具（如 Veyra-NRVideo、DLSS5 Video Player、Magpie 或 DLSS 5 Studio）。',
      ],
      [
        'Veyra-NRVideo、DLSS5 Video Player 與 Magpie 該怎麼選？',
        '接 PS5/Switch 擷取卡或看本機影片想跑 DX12 神經渲染管線選 Veyra-NRVideo；想逐幀對比本機影片測試結果選 DLSS5 Video Player；只想直接把 PotPlayer/瀏覽器影片視窗即時無損放大且不折騰設定選 Magpie。',
      ],
      [
        '非 RTX 50 顯示卡（如 RTX 30/40）能跑這些本機影片工具嗎？',
        '請區分兩條判定軸：NVIDIA 官方遊戲內 DLSS 5 目前僅確認 RTX 50 系列；但本機離線工具（DLSS 5 Studio 支援 RTX 20+）以及社群視窗縮放工具（Magpie）並不要求 RTX 50 顯示卡。',
      ],
      [
        'dlss5.app 會提供 NVIDIA 官方閉源 DLL 下載嗎？',
        '不會。本站不代管、不打包、不散布 nvngx_dlssnr.dll 或任何閉源權重，所有開源工具均直連上游 GitHub 倉庫或 Releases。',
      ],
    ];
  }
  return [
    [
      'Can a browser tab convert a full-length 4K video with DLSS 5 online?',
      'No. Browser processing is built for fast, no-install keyframe tests (up to 1536 px via DLSS 5 Visual Online, 3 free no-login runs/day). Full-length MP4/MKV upscaling or live capture-card video requires a local Windows GPU tool such as Veyra-NRVideo, DLSS5 Video Player, Magpie, or DLSS 5 Studio.',
    ],
    [
      'How do I choose between Veyra-NRVideo, DLSS5 Video Player and Magpie?',
      'Choose Veyra-NRVideo for PS5/console capture cards and DX12 video pipelines, DLSS5 Video Player for local file frame-by-frame experiments, and Magpie when you simply want real-time window upscaling over PotPlayer, MPC-HC or browser video without DLL injection.',
    ],
    [
      'Do I need an RTX 50 GPU to enhance local videos on Windows?',
      'No. Official in-game DLSS 5 is only confirmed for RTX 50 Series, but local video tools follow separate hardware rules: Magpie runs across modern Windows GPUs, and the published DLSS 5 Studio offline track targets Windows 10 1909+/11 with RTX 20 Series or newer.',
    ],
    [
      'Does dlss5.app host nvngx_dlssnr.dll or proprietary NVIDIA weights?',
      'Never. We only link verified upstream GitHub repositories and Releases and never redistribute proprietary NVIDIA binaries or unlicensed weights.',
    ],
  ];
}
