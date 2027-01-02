export const ENHANCE_MIN_EDGE = 256;
export const ENHANCE_MAX_EDGE = 1536;
export const ENHANCE_FACTORS = [2, 4] as const;
export type EnhanceFactor = (typeof ENHANCE_FACTORS)[number];

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const MAX_UPLOAD_MIB = 10;
export const MAX_IMAGE_PIXELS = 16_777_216; // 16 MP (4096 x 4096)

export const roundTo16 = (value: number) => Math.max(16, Math.round(value / 16) * 16);

const clampProviderEdge = (value: number) =>
  Math.min(ENHANCE_MAX_EDGE, Math.max(ENHANCE_MIN_EDGE, roundTo16(value)));

export function enhanceOutput(sourceWidth: number, sourceHeight: number, factor: EnhanceFactor) {
  let scale = Math.min(factor, ENHANCE_MAX_EDGE / sourceWidth, ENHANCE_MAX_EDGE / sourceHeight);
  if (sourceWidth * scale < ENHANCE_MIN_EDGE || sourceHeight * scale < ENHANCE_MIN_EDGE) {
    scale = Math.min(
      ENHANCE_MAX_EDGE / Math.max(sourceWidth, sourceHeight),
      Math.max(scale, ENHANCE_MIN_EDGE / Math.min(sourceWidth, sourceHeight)),
    );
  }
  return {
    width: clampProviderEdge(sourceWidth * scale),
    height: clampProviderEdge(sourceHeight * scale),
    effectiveFactor: Math.round(scale * 100) / 100,
    clamped: scale < factor,
  };
}

export type EnhancerMode = 'enhance' | 'cinematic' | 'neon' | 'concept';

export interface EnhancerPreset {
  id: EnhancerMode;
  label: { en: string; 'zh-CN': string; 'zh-TW': string };
  desc: { en: string; 'zh-CN': string; 'zh-TW': string };
  prompt: (w: number, h: number) => string;
}

export const ENHANCER_PRESETS: EnhancerPreset[] = [
  {
    id: 'cinematic',
    label: { en: 'DLSS 5 Game Lighting', 'zh-CN': '游戏电影感重绘', 'zh-TW': '遊戲電影感重繪' },
    desc: {
      en: 'DLSS 5-inspired game-frame lighting, shadows and material depth while preserving composition.',
      'zh-CN': '以 DLSS 5 风格重绘游戏画面光影、阴影与材质层次，保留原始构图。',
      'zh-TW': '以 DLSS 5 風格重繪遊戲畫面光影、陰影與材質層次，保留原始構圖。',
    },
    prompt: () =>
      'Redraw as a cinematic DLSS 5-inspired game-frame visual reference. Preserve composition and avoid text.',
  },
  {
    id: 'neon',
    label: { en: 'Cyberpunk Character', 'zh-CN': '赛博游戏角色', 'zh-TW': '賽博遊戲角色' },
    desc: {
      en: 'Game-character neural-render redraw with wet reflections and neon rim lighting.',
      'zh-CN': '游戏角色神经渲染重绘，强化雨夜反光、衣料质感与霓虹轮廓光。',
      'zh-TW': '遊戲角色神經渲染重繪，強化雨夜反光、衣料質感與霓虹輪廓光。',
    },
    prompt: () =>
      'Redraw as a neon-lit game-character visual reference. Preserve composition and avoid text.',
  },
  {
    id: 'concept',
    label: { en: 'Fantasy & Concept Polish', 'zh-CN': '奇幻概念图精修', 'zh-TW': '奇幻概念圖精修' },
    desc: {
      en: 'Polished armor, skin and environment surface rendering with balanced contrast and depth.',
      'zh-CN': '强化盔甲、材质与环境层次，输出电影概念图级别光影质感。',
      'zh-TW': '強化盔甲、材質與環境層次，輸出電影概念圖等級光影質感。',
    },
    prompt: () =>
      'Redraw as a polished game concept-art visual reference. Preserve composition and avoid text.',
  },
  {
    id: 'enhance',
    label: { en: 'HD Detail Enhance (2×/4×)', 'zh-CN': '高清细节增强（2×/4×）', 'zh-TW': '高畫質細節增強（2×/4×）' },
    desc: {
      en: 'Keep framing and colors stable while redrawing crisp edges and textures (up to 1536 px).',
      'zh-CN': '保持原图构图与色彩稳定，仅强化清晰度、边缘与纹理（上限 1536 px）。',
      'zh-TW': '保持原圖構圖與色彩穩定，僅強化清晰度、邊緣與紋理（上限 1536 px）。',
    },
    prompt: (w, h) =>
      `Enhance this photo to ${w} × ${h} pixels: restore realistic detail, texture and sharpness while keeping the composition, framing, lighting and colors identical.`,
  },
];

export interface EnhancerSampleItem {
  id: string;
  label: { en: string; 'zh-CN': string; 'zh-TW': string };
  category: { en: string; 'zh-CN': string; 'zh-TW': string };
  before: string;
  after: string;
  aspectRatio: number;
  note: { en: string; 'zh-CN': string; 'zh-TW': string };
  downloadName: string;
}

export const ENHANCER_SAMPLES: EnhancerSampleItem[] = [
  {
    id: 'cyber-character',
    label: { en: 'Cyberpunk Character', 'zh-CN': '赛博角色重绘', 'zh-TW': '賽博角色重繪' },
    category: { en: 'Style conversion', 'zh-CN': '风格转换', 'zh-TW': '風格轉換' },
    before: '/examples/game-style/game-cyber-1-before.jpg',
    after: '/examples/game-style/game-cyber-1-after.jpg',
    aspectRatio: 1.5,
    note: {
      en: 'Independent visual-conversion reference preserving silhouette while enhancing wet pavement reflections and neon lighting.',
      'zh-CN': '独立风格转换参考：保留角色轮廓与服装结构，强化雨夜反光与霓虹光照。',
      'zh-TW': '獨立風格轉換參考：保留角色輪廓與服裝結構，強化雨夜反光與霓虹光照。',
    },
    downloadName: 'dlss5app-cyber-character-after.jpg',
  },
  {
    id: 'fantasy-character',
    label: { en: 'Fantasy Character', 'zh-CN': '奇幻角色重绘', 'zh-TW': '奇幻角色重繪' },
    category: { en: 'Style conversion', 'zh-CN': '风格转换', 'zh-TW': '風格轉換' },
    before: '/examples/game-style/game-fantasy-1-before.jpg',
    after: '/examples/game-style/game-fantasy-1-after.jpg',
    aspectRatio: 1.201,
    note: {
      en: 'Material and lighting redraw on a fantasy character frame showing sharper armor specularity and ambient light.',
      'zh-CN': '奇幻角色画面的材质与光照重绘，提升盔甲高光与环境光层次。',
      'zh-TW': '奇幻角色畫面的材質與光照重繪，提升盔甲高光與環境光層次。',
    },
    downloadName: 'dlss5app-fantasy-character-after.jpg',
  },
  {
    id: 'sci-fi-frame',
    label: { en: 'Sci-Fi Scene', 'zh-CN': '科幻场景重绘', 'zh-TW': '科幻場景重繪' },
    category: { en: 'Style conversion', 'zh-CN': '风格转换', 'zh-TW': '風格轉換' },
    before: '/examples/game-style/game-sci-fi-1-before.jpg',
    after: '/examples/game-style/game-sci-fi-1-after.jpg',
    aspectRatio: 1.5,
    note: {
      en: 'Sci-fi frame visual reference showing reconstructed surface shading and atmospheric depth.',
      'zh-CN': '科幻场景视觉参考，重构表面明暗与空气透视层次。',
      'zh-TW': '科幻場景視覺參考，重構表面明暗與空氣透視層次。',
    },
    downloadName: 'dlss5app-scifi-frame-after.jpg',
  },
  {
    id: 'photo-enhance',
    label: { en: 'Photo Detail Enhance', 'zh-CN': '照片细节增强', 'zh-TW': '照片細節增強' },
    category: { en: 'Visual enhance', 'zh-CN': '画质增强', 'zh-TW': '畫質增強' },
    before: '/examples/enhancer/sample1-photo-low.webp',
    after: '/examples/enhancer/sample1-photo.webp',
    aspectRatio: 1.0,
    note: {
      en: 'Cached low-res photo enhancement example demonstrating plausible edge and texture redraw.',
      'zh-CN': '缓存的低清照片增强示例，展示合理的边缘与纹理重绘效果。',
      'zh-TW': '快取的低清照片增強範例，展示合理的邊緣與紋理重繪效果。',
    },
    downloadName: 'dlss5app-photo-enhanced.webp',
  },
  {
    id: 'architecture',
    label: { en: 'Architecture Render', 'zh-CN': '建筑场景增强', 'zh-TW': '建築場景增強' },
    category: { en: 'Visual enhance', 'zh-CN': '画质增强', 'zh-TW': '畫質增強' },
    before: '/examples/enhancer/case-architecture-low.jpg',
    after: '/examples/enhancer/case-architecture.jpg',
    aspectRatio: 1.5,
    note: {
      en: 'Architectural surface enhancement example. Always check straight lines, windows and signage at 100% zoom.',
      'zh-CN': '建筑材质增强示例。发布前请放大至 100% 检查直线、窗户与标识细节。',
      'zh-TW': '建築材質增強範例。發布前請放大至 100% 檢查直線、窗戶與標示細節。',
    },
    downloadName: 'dlss5app-architecture-enhanced.jpg',
  },
  {
    id: 'product',
    label: { en: 'Product Shot', 'zh-CN': '产品图增强', 'zh-TW': '產品圖增強' },
    category: { en: 'Visual enhance', 'zh-CN': '画质增强', 'zh-TW': '畫質增強' },
    before: '/examples/enhancer/case-product-low.jpg',
    after: '/examples/enhancer/case-product.jpg',
    aspectRatio: 1.5,
    note: {
      en: 'Product enhancement example showing reconstructed reflections and surface contrast. Verify labels carefully.',
      'zh-CN': '产品图增强示例，改善反光与表面质感；细小文字标签请与原图核对。',
      'zh-TW': '產品圖增強範例，改善反光與表面質感；細小文字標籤請與原圖核對。',
    },
    downloadName: 'dlss5app-product-enhanced.jpg',
  },
  {
    id: 'portrait',
    label: { en: 'Portrait Reference', 'zh-CN': '人像参考增强', 'zh-TW': '人像參考增強' },
    category: { en: 'Visual enhance', 'zh-CN': '画质增强', 'zh-TW': '畫質增強' },
    before: '/examples/enhancer/case-portrait-low.jpg',
    after: '/examples/enhancer/case-portrait.jpg',
    aspectRatio: 0.8,
    note: {
      en: 'Portrait visual reference. Generative redraw can alter fine facial details, so keep the original.',
      'zh-CN': '人像增强参考：生成式重绘可能改变细微五官特征，请务必保留原图。',
      'zh-TW': '人像增強參考：生成式重繪可能改變細微五官特徵，請務必保留原圖。',
    },
    downloadName: 'dlss5app-portrait-enhanced.jpg',
  },
];

export function getVisualEnhancerFaq(lang: 'en' | 'zh-CN' | 'zh-TW'): Array<[string, string]> {
  if (lang === 'zh-CN') {
    return [
      ['这个在线视觉增强器是 NVIDIA 官方工具吗？', '不是。这是一个独立的浏览器视觉参考与画质增强工具，不分发 NVIDIA 二进制文件，也不运行官方 DLSS 5 游戏运行时。'],
      ['可以不用登录直接体验吗？', '可以。页面上的 7 组示例无需登录即可一键加载、拖动滑块对比并下载结果；上传自己的图片处理时，只要部署环境已配置后端 API 密钥即可直接在本页完成增强、对比和下载。'],
      ['输出尺寸和上传限制是多少？', '支持 JPEG、PNG、WebP，单张文件不超过 10 MiB、总像素不超过 16 MP。目标缩放支持 2× / 4×，输出最长边上限为 1536 px（自动按 16 像素对齐）。'],
      ['它能无损恢复本来不存在的细节吗？', '不能。模型生成的是合理的视觉估计（重绘），并非像素级真值还原；使用前请重点核对人脸、文字、Logo 与细小结构。'],
    ];
  }
  if (lang === 'zh-TW') {
    return [
      ['這個線上視覺增強器是 NVIDIA 官方工具嗎？', '不是。這是一個獨立的瀏覽器視覺參考與畫質增強工具，不散布 NVIDIA 二進位檔，也不執行官方 DLSS 5 遊戲執行階段。'],
      ['可以不用登入直接體驗嗎？', '可以。頁面上的 7 組範例無需登入即可一鍵載入、拖曳滑桿對比並下載結果；上傳自己的圖片處理時，只要部署環境已設定後端 API 金鑰即可直接在本頁完成增強、對比與下載。'],
      ['輸出尺寸與上傳限制是多少？', '支援 JPEG、PNG、WebP，單張檔案不超過 10 MiB、總像素不超過 16 MP。目標縮放支援 2× / 4×，輸出最長邊上限為 1536 px（自動依 16 像素對齊）。'],
      ['它能無損還原原本不存在的細節嗎？', '不能。模型產生的是合理的視覺估計（重繪），並非像素級真值還原；使用前請重點核對人臉、文字、Logo 與細小結構。'],
    ];
  }
  return [
    ['Is this an official NVIDIA visual enhancer?', 'No. This is an independent browser tool for visual references and image enhancement. It does not distribute NVIDIA binaries or run the official DLSS 5 game runtime.'],
    ['Can I use it right away without signing in?', 'Yes. All 7 built-in examples run instantly with drag-to-compare and download, no account required. Uploading your own image runs directly on this page whenever the deployment has its backend API key configured.'],
    ['What are the upload and output size limits?', 'JPEG, PNG or WebP up to 10 MiB and 16 MP. Target scale supports 2× and 4×, with the longest output edge capped at 1536 px and rounded to multiples of 16.'],
    ['Can it recover detail that was never captured?', 'No. Generative enhancement produces plausible visual estimates, not pixel-exact recovery. Always inspect faces, text, logos and straight edges against the original.'],
  ];
}
