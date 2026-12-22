export const GAMES_CHECKED_DATE = '2026-12-10';

export const GAME_SOURCES = {
  november23: {
    url: 'https://www.nvidia.com/en-in/geforce/news/warhammer-40000-dawn-of-war-4-geforce-rtx-spark-game-ready-driver/',
    label: {
      en: 'NVIDIA driver post (2026-11-23)',
      'zh-CN': 'NVIDIA 驱动文章（2026-11-23）',
      'zh-TW': 'NVIDIA 驅動文章（2026-11-23）',
    },
  },
  november12: {
    url: 'https://www.nvidia.com/en-us/geforce/news/war-thunder-dlss-5-3d-guided-neural-rendering-out-now/',
    label: {
      en: 'NVIDIA War Thunder post (2026-11-12)',
      'zh-CN': 'NVIDIA War Thunder 文章（2026-11-12）',
      'zh-TW': 'NVIDIA War Thunder 文章（2026-11-12）',
    },
  },
  november5: {
    url: 'https://www.nvidia.com/en-us/geforce/news/hogwarts-legacy-war-thunder-dlss-5-3d-guided-neural-rendering/',
    label: {
      en: 'NVIDIA Hogwarts Legacy post (2026-11-05)',
      'zh-CN': 'NVIDIA 霍格沃茨之遗文章（2026-11-05）',
      'zh-TW': 'NVIDIA 霍格華茲的傳承文章（2026-11-05）',
    },
  },
  october: {
    url: 'https://www.nvidia.com/en-us/geforce/news/dlss-5-faster-ai-model-hogwarts-legacy-rtx-spark-laptops/',
    label: {
      en: 'NVIDIA October update (2026-10-13)',
      'zh-CN': 'NVIDIA 十月更新（2026-10-13）',
      'zh-TW': 'NVIDIA 十月更新（2026-10-13）',
    },
  },
  march: {
    url: 'https://www.nvidia.com/en-gb/geforce/news/dlss5-breakthrough-in-visual-fidelity-for-games/',
    label: {
      en: 'NVIDIA March announcement (2026-03-16)',
      'zh-CN': 'NVIDIA 三月公告（2026-03-16）',
      'zh-TW': 'NVIDIA 三月公告（2026-03-16）',
    },
  },
  launch: {
    url: 'https://www.nvidia.com/en-us/geforce/news/dlss-5-3d-guided-neural-rendering/',
    label: {
      en: 'NVIDIA DLSS 5 launch article',
      'zh-CN': 'NVIDIA DLSS 5 首发文章',
      'zh-TW': 'NVIDIA DLSS 5 首發文章',
    },
  },
} as const;

export type GameSourceKey = keyof typeof GAME_SOURCES;
export type GameStatus = 'launched' | 'announced' | 'unconfirmed';
export type LocalizedText = { en: string; 'zh-CN': string; 'zh-TW': string };

export interface GameEvidenceRow {
  slug: string;
  game: string;
  state: GameStatus;
  evidenceDate: string;
  checked: string;
  detail: LocalizedText;
  sources: GameSourceKey[];
}

const slugify = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const announcedDetail: LocalizedText = {
  en: 'Named in the March 2026 planned list. The reviewed October article does not confirm a live release for this title; title-specific GPU, driver and release conditions remain unconfirmed here.',
  'zh-CN': '出现在 2026 年 3 月的计划名单中。此次核对的 10 月正文未确认该游戏已上线；具体显卡、驱动与上线条件暂未确认。',
  'zh-TW': '出現在 2026 年 3 月的計畫名單中。此次核對的 10 月正文未確認該遊戲已上線；具體顯示卡、驅動與上線條件暫未確認。',
};

export const GAME_EVIDENCE: GameEvidenceRow[] = [
  {
    slug: 'nba-2k27',
    game: 'NBA 2K27',
    state: 'launched',
    evidenceDate: '2026-10-13',
    checked: GAMES_CHECKED_DATE,
    sources: ['october', 'launch'],
    detail: {
      en: 'NVIDIA’s October article confirms the feature launched in September. The launch source names RTX 50 Series desktops/laptops, GeForce NOW and driver 616.64 WHQL. October 16 is the announced new-model date naming RTX 50 Series, RTX Spark laptops and GeForce NOW; the article alone does not confirm a separate driver version.',
      'zh-CN': 'NVIDIA 十月正文确认游戏功能已于九月上线。首发来源点名 RTX 50 系列桌面显卡及笔记本、GeForce NOW 与驱动 616.64 WHQL。10 月 16 日是宣布的新模型日期，范围点名 RTX 50 系列、RTX Spark 笔记本与 GeForce NOW；该文未给出新驱动版本号。',
      'zh-TW': 'NVIDIA 十月正文確認遊戲功能已於九月上線。首發來源點名 RTX 50 系列桌機與筆電、GeForce NOW 與驅動 616.64 WHQL。10 月 16 日是宣布的新模型日期，範圍點名 RTX 50 系列、RTX Spark 筆電與 GeForce NOW；該文未給出新驅動版本號。',
    },
  },
  {
    slug: 'hogwarts-legacy',
    game: 'Hogwarts Legacy',
    state: 'launched',
    evidenceDate: '2026-11-05',
    checked: GAMES_CHECKED_DATE,
    sources: ['november5'],
    detail: {
      en: 'NVIDIA’s November 5 article confirms the update is available on GeForce RTX 50 Series GPUs and laptops, RTX Spark PCs and GeForce NOW Ultimate. Update the game, then enable Neural Rendering in its in-game options. These are vendor statements, not our hardware test.',
      'zh-CN': 'NVIDIA 11 月 5 日正文确认更新已可用，点名 GeForce RTX 50 系列显卡及笔记本、RTX Spark PC 和 GeForce NOW Ultimate。更新游戏后在游戏选项中启用 Neural Rendering。以上为厂商公告，非本站硬件实测。',
      'zh-TW': 'NVIDIA 11 月 5 日正文確認更新已可用，點名 GeForce RTX 50 系列顯示卡及筆電、RTX Spark PC 與 GeForce NOW Ultimate。更新遊戲後於遊戲選項啟用 Neural Rendering。以上為廠商公告，非本站硬體實測。',
    },
  },
  {
    slug: 'war-thunder',
    game: 'War Thunder',
    state: 'launched',
    evidenceDate: '2026-11-12',
    checked: GAMES_CHECKED_DATE,
    sources: ['november12'],
    detail: {
      en: 'NVIDIA’s November 12 article states that the Eagle’s Shadow update has gone live with DLSS 5 for GeForce RTX 50 Series and RTX Spark systems. The game update is required; no universal installer or support on other local GPUs is implied.',
      'zh-CN': 'NVIDIA 11 月 12 日正文确认 Eagle’s Shadow 更新已上线，为 GeForce RTX 50 系列与 RTX Spark 系统加入 DLSS 5。需要对应游戏更新，不代表存在通用安装器或支持其他本地显卡。',
      'zh-TW': 'NVIDIA 11 月 12 日正文確認 Eagle’s Shadow 更新已上線，為 GeForce RTX 50 系列與 RTX Spark 系統加入 DLSS 5。需要對應遊戲更新，不代表存在通用安裝器或支援其他本機顯示卡。',
    },
  },
  {
    slug: 'where-winds-meet',
    game: 'Where Winds Meet',
    state: 'launched',
    evidenceDate: '2026-11-23',
    checked: GAMES_CHECKED_DATE,
    sources: ['november23', 'november12'],
    detail: {
      en: 'NVIDIA’s November 23 driver article confirms DLSS 5 with 3D-Guided Neural Rendering has been introduced in Where Winds Meet for GeForce RTX 50 Series and RTX Spark systems. This supersedes the earlier scheduled date; it is vendor release evidence, not our hardware test.',
      'zh-CN': 'NVIDIA 11 月 23 日驱动文章确认 Where Winds Meet 已加入带 3D 引导神经渲染的 DLSS 5，点名 GeForce RTX 50 系列与 RTX Spark 系统。该确认取代此前计划日期；属于厂商发布证据，非本站硬件实测。',
      'zh-TW': 'NVIDIA 11 月 23 日驅動文章確認 Where Winds Meet 已加入帶 3D 引導神經渲染的 DLSS 5，點名 GeForce RTX 50 系列與 RTX Spark 系統。該確認取代先前計畫日期；屬於廠商發布證據，非本站硬體實測。',
    },
  },
  ...[
    'AION 2',
    'Assassin’s Creed Shadows',
    'Black State',
    'CINDER CITY',
    'Delta Force',
    'Justice',
    'NARAKA: BLADEPOINT',
    'NTE: Neverness to Everness',
    'Phantom Blade Zero',
    'Resident Evil Requiem',
    'Sea of Remnants',
    'Starfield',
    'The Elder Scrolls IV: Oblivion Remastered',
  ].map((game): GameEvidenceRow => ({
    slug: slugify(game),
    game,
    state: 'announced',
    evidenceDate: '2026-03-16',
    checked: GAMES_CHECKED_DATE,
    sources: ['march', 'october'],
    detail: announcedDetail,
  })),
  ...['Honkai: Star Rail', 'Marvel Rivals'].map((game): GameEvidenceRow => ({
    slug: slugify(game),
    game,
    state: 'unconfirmed',
    evidenceDate: '2026-10-13',
    checked: GAMES_CHECKED_DATE,
    sources: ['october'],
    detail: {
      en: 'The reviewed article body contains no DLSS 5 support confirmation for this title. A news-list excerpt is not release evidence; driver and hardware conditions remain unconfirmed.',
      'zh-CN': '此次核对的新闻正文没有确认该游戏支持 DLSS 5。新闻列表摘要不构成上线证据，驱动与硬件条件均未确认。',
      'zh-TW': '此次核對的新聞正文沒有確認該遊戲支援 DLSS 5。新聞列表摘要不構成上線證據，驅動與硬體條件均未確認。',
    },
  })),
  ...['Fallout 4 RTX', 'Mirror’s Edge RTX'].map((game): GameEvidenceRow => ({
    slug: slugify(game),
    game,
    state: 'unconfirmed',
    evidenceDate: '2026-10-13',
    checked: GAMES_CHECKED_DATE,
    sources: ['october'],
    detail: {
      en: 'Shown as an in-development RTX Remix mod project using a preview build. Mentioned demonstration, not a confirmed public game release; no title-specific driver or GPU requirement is established.',
      'zh-CN': '以使用预览版、仍在开发中的 RTX Remix 模组项目出现。属于演示提及，不是已确认公开发布的游戏支持；未确立具体驱动或显卡要求。',
      'zh-TW': '以使用預覽版、仍在開發中的 RTX Remix 模組專案出現。屬於示範提及，不是已確認公開發布的遊戲支援；未確立具體驅動或顯示卡要求。',
    },
  })),
];

export interface ReleaseTimelineItem {
  date: string;
  source: GameSourceKey;
  event: LocalizedText;
}

export const RELEASE_TIMELINE: ReleaseTimelineItem[] = [
  {
    date: '2026-03-16',
    source: 'march',
    event: {
      en: 'NVIDIA published the initial DLSS 5 announcement and planned game list. Listed titles count as announced, not shipped.',
      'zh-CN': 'NVIDIA 发布 DLSS 5 初始公告与计划游戏名单。名单中的游戏记为「已宣布」，不记为已上线。',
      'zh-TW': 'NVIDIA 發布 DLSS 5 初始公告與計畫遊戲名單。名單中的遊戲記為「已宣布」，不記為已上線。',
    },
  },
  {
    date: '2026-10-13',
    source: 'october',
    event: {
      en: 'NVIDIA confirmed NBA 2K27 had launched DLSS 5 in September and announced upcoming model, Hogwarts Legacy, Where Winds Meet and RTX Remix updates.',
      'zh-CN': 'NVIDIA 确认 NBA 2K27 已于 9 月上线 DLSS 5，并预告新模型、Hogwarts Legacy、Where Winds Meet 与 RTX Remix 更新。',
      'zh-TW': 'NVIDIA 確認 NBA 2K27 已於 9 月上線 DLSS 5，並預告新模型、Hogwarts Legacy、Where Winds Meet 與 RTX Remix 更新。',
    },
  },
  {
    date: '2026-11-05',
    source: 'november5',
    event: {
      en: 'Hogwarts Legacy DLSS 5 update confirmed live for RTX 50 Series, RTX Spark PCs and GeForce NOW Ultimate.',
      'zh-CN': '霍格沃茨之遗 DLSS 5 更新确认上线，范围涵盖 RTX 50 系列、RTX Spark PC 与 GeForce NOW Ultimate。',
      'zh-TW': '霍格華茲的傳承 DLSS 5 更新確認上線，範圍涵蓋 RTX 50 系列、RTX Spark PC 與 GeForce NOW Ultimate。',
    },
  },
  {
    date: '2026-11-12',
    source: 'november12',
    event: {
      en: 'War Thunder Eagle’s Shadow update confirmed live with DLSS 5 for RTX 50 Series and RTX Spark systems.',
      'zh-CN': 'War Thunder Eagle’s Shadow 更新确认上线并加入 DLSS 5，范围涵盖 RTX 50 系列与 RTX Spark 系统。',
      'zh-TW': 'War Thunder Eagle’s Shadow 更新確認上線並加入 DLSS 5，範圍涵蓋 RTX 50 系列與 RTX Spark 系統。',
    },
  },
  {
    date: '2026-11-23',
    source: 'november23',
    event: {
      en: 'Where Winds Meet confirmed live with DLSS 5 3D-Guided Neural Rendering for RTX 50 Series and RTX Spark systems.',
      'zh-CN': 'Where Winds Meet 确认已加入带 3D 引导神经渲染的 DLSS 5，范围涵盖 RTX 50 系列与 RTX Spark 系统。',
      'zh-TW': 'Where Winds Meet 確認已加入帶 3D 引導神經渲染的 DLSS 5，範圍涵蓋 RTX 50 系列與 RTX Spark 系統。',
    },
  },
];

export function getGamesFaq(lang: 'en' | 'zh-CN' | 'zh-TW'): Array<[string, string]> {
  if (lang === 'zh-CN') {
    return [
      ['目前有哪些游戏已确认上线 DLSS 5？', '截至 2026-12-10 复核的 NVIDIA 官方文章，已确认上线 4 款游戏：NBA 2K27、Hogwarts Legacy、War Thunder 和 Where Winds Meet。'],
      ['“已宣布”和“已上线”有什么区别？', '“已宣布”表示游戏出现在 NVIDIA 2026 年 3 月等公告名单中，但尚未核实到该游戏具体上线公告；“已上线”必须有明确标示更新可用的厂商发布文章。'],
      ['为什么有些社区视频说其他游戏也能开 DLSS 5？', '社区模组或注入包不等同于官方游戏集成，本页面只记录有 NVIDIA 官方来源可核对的状态，不托管也不背书第三方模组。'],
      ['没有 RTX 50 显卡，能先看 DLSS 5 风格的视觉参考吗？', '可以。游戏内 DLSS 5 需要对应硬件与游戏更新；如果你想先体验独立的风格转换参考或了解本地 Studio 路线，可以访问姊妹站 dlss5nvidia.com。'],
    ];
  }
  if (lang === 'zh-TW') {
    return [
      ['目前有哪些遊戲已確認上線 DLSS 5？', '截至 2026-12-10 複核的 NVIDIA 官方文章，已確認上線 4 款遊戲：NBA 2K27、Hogwarts Legacy、War Thunder 與 Where Winds Meet。'],
      ['「已宣布」和「已上線」有什麼差別？', '「已宣布」表示遊戲出現在 NVIDIA 2026 年 3 月等公告名單中，但尚未核實到該遊戲具體上線公告；「已上線」必須有明確標示更新可用的廠商發布文章。'],
      ['為什麼有些社群影片說其他遊戲也能開 DLSS 5？', '社群模組或注入包不等同於官方遊戲整合，本頁只記錄有 NVIDIA 官方來源可核對的狀態，不代管也不背書第三方模組。'],
      ['沒有 RTX 50 顯示卡，能先看 DLSS 5 風格的視覺參考嗎？', '可以。遊戲內 DLSS 5 需要對應硬體與遊戲更新；如果你想先體驗獨立的風格轉換參考或了解本機 Studio 路線，可以造訪姊妹站 dlss5nvidia.com。'],
    ];
  }
  return [
    ['Which games have confirmed live DLSS 5 support?', 'Based on NVIDIA articles reviewed through 2026-12-10, four titles are confirmed live: NBA 2K27, Hogwarts Legacy, War Thunder and Where Winds Meet.'],
    ['What is the difference between announced and launched?', 'Announced means a title appeared in NVIDIA’s planned list (such as March 2026) without a verified release post for that title. Launched requires a vendor post stating the update is available.'],
    ['Why do community clips show DLSS 5 in other games?', 'Community mods or injected runtimes are separate from official game integrations. This tracker records only NVIDIA-sourced statuses and does not host or endorse third-party mods.'],
    ['Can I preview DLSS 5-style visual references without an RTX 50 GPU?', 'Yes. In-game DLSS 5 requires supported hardware and a game update. For independent style-conversion examples and local Studio details, visit our companion site at dlss5nvidia.com.'],
  ];
}
