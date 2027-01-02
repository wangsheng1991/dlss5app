export const OPEN_SOURCE_REVIEWED_DATE = '2027-01-02';

export type ProjectCategory =
  | 'realtime'
  | 'inference'
  | 'tauri'
  | 'adapters'
  | 'ours';

export type WindowsScenarioId =
  | 'singleplayer-game'
  | 'window-scaling'
  | 'video-capture'
  | 'desktop-no-mod'
  | 'research-crossgpu';

export type FlagshipGoalId = 'all' | 'window' | 'singleplayer' | 'video' | 'desktop';

export type PackageStatus =
  | 'upstream-releases'
  | 'source-build'
  | 'mac-release'
  | 'win-mac-release'
  | 'partial-source'
  | 'pending-verify';

export type LocalizedText = { en: string; 'zh-CN': string; 'zh-TW': string };

export interface FlagshipSplitVisual {
  mode: 'split';
  before: string;
  after: string;
  width: number;
  height: number;
  leftTag: LocalizedText;
  rightTag: LocalizedText;
  caption: LocalizedText;
  disclosure: LocalizedText;
}

export interface FlagshipAppUiVisual {
  mode: 'app-ui';
  image: string;
  width: number;
  height: number;
  badge: LocalizedText;
  caption: LocalizedText;
  zoomHint: LocalizedText;
}

export type FlagshipVisual = FlagshipSplitVisual | FlagshipAppUiVisual;

export interface FlagshipWindowsApp {
  id: string;
  name: string;
  /** Visual preview banner shown at the top of each flagship card. */
  visual: FlagshipVisual;
  /** Problem-first headline so any user knows what it solves in 2 seconds. */
  headline: LocalizedText;
  /** Concrete pain point the user is experiencing right now. */
  painPoint: LocalizedText;
  /** Concrete outcome right after installing/running the tool. */
  outcome: LocalizedText;
  /** One-line scenario cell for Column 1 of the comparison matrix. */
  scenarioShort: LocalizedText;
  tagline: LocalizedText;
  goal: Exclude<FlagshipGoalId, 'all'>;
  goalLabel: LocalizedText;
  starsLabel: string;
  latestVersion: string;
  licenseSpdx: string;
  installBadge: LocalizedText;
  recommendedAsset: string;
  assetSize: string;
  difficulty: LocalizedText;
  gpuSupport: LocalizedText;
  safetyLabel: LocalizedText;
  safetyTone: 'safe' | 'singleplayer';
  setupSteps: { en: [string, string, string]; 'zh-CN': [string, string, string]; 'zh-TW': [string, string, string] };
  rollbackStep: LocalizedText;
  releaseUrl: string;
  repoUrl: string;
  guideSlug?: string;
}

export const FLAGSHIP_WINDOWS_APPS: FlagshipWindowsApp[] = [
  {
    id: 'magpie',
    name: 'Magpie',
    visual: {
      mode: 'split',
      before: '/examples/game-style/game-cyber-1-before.jpg',
      after: '/examples/game-style/game-cyber-1-after.jpg',
      width: 1536,
      height: 1024,
      leftTag: { en: '720p Window', 'zh-CN': '720p 窗口原画', 'zh-TW': '720p 視窗原畫' },
      rightTag: { en: 'Scaled Full-Screen', 'zh-CN': '实时高清放大', 'zh-TW': '即時高清放大' },
      caption: {
        en: 'Hover or click · Win + Shift + A scales any window cleanly',
        'zh-CN': '鼠标划过/点击对比 · Win + Shift + A 一键全屏放大',
        'zh-TW': '滑鼠移入/點擊對比 · Win + Shift + A 一鍵全螢幕放大',
      },
      disclosure: { en: 'Visual preview', 'zh-CN': '效果示意', 'zh-TW': '效果示意' },
    },
    headline: {
      en: 'Make Blurry Games & Video Windows Crisp — Zero Ban Risk',
      'zh-CN': '老游戏 / 模糊视频窗口一键变高清，绝不改文件、零封号风险',
      'zh-TW': '舊遊戲 / 模糊影片視窗一鍵變高清，不改檔案、零封鎖風險',
    },
    painPoint: {
      en: '720p/1080p older games or web videos look blurry on a 2K/4K screen, and you refuse to inject DLLs that risk anti-cheat bans.',
      'zh-CN': '720p/1080p 老游戏或播放器在 2K/4K 屏上发糊，又不敢往游戏里塞补丁怕被反作弊封号。',
      'zh-TW': '720p/1080p 舊遊戲或播放器在 2K/4K 螢幕上模糊，又不敢往遊戲塞補丁怕觸發反作弊。',
    },
    outcome: {
      en: 'Press Win + Shift + A on any windowed game or player to scale it full-screen cleanly on NVIDIA, AMD or Intel GPUs.',
      'zh-CN': '任意窗口按 Win + Shift + A 实时高清放大铺满全屏，N/A/I 全显卡通用，删文件夹即卸载。',
      'zh-TW': '任意視窗按 Win + Shift + A 即時高清放大滿版，N/A/I 全顯示卡通用，刪資料夾即移除。',
    },
    scenarioShort: {
      en: 'Blurry game/video window, zero game-file edits wanted',
      'zh-CN': '老游戏/视频窗口糊，绝对不想改游戏文件',
      'zh-TW': '舊遊戲/影片視窗糊，絕不想動遊戲檔案',
    },
    tagline: {
      en: 'Zero-risk real-time window upscaling for any windowed game or video player — zero game-folder modifications.',
      'zh-CN': '零封号风险的任意窗口实时放大神器，支持老游戏、浏览器与本地播放器，完全不改游戏文件。',
      'zh-TW': '零封鎖風險的任意視窗即時放大工具，支援舊遊戲、瀏覽器與本機播放器，完全不改遊戲檔案。',
    },
    goal: 'window',
    goalLabel: { en: 'Window Scaling', 'zh-CN': '窗口无损放大', 'zh-TW': '視窗無損放大' },
    starsLabel: '17.1k',
    latestVersion: 'v0.13.1',
    licenseSpdx: 'GPL-3.0',
    installBadge: { en: 'Portable .zip', 'zh-CN': '绿色免装 .zip', 'zh-TW': '免安裝 .zip' },
    recommendedAsset: 'Magpie-v0.13.1-x64.zip',
    assetSize: '9.6 MB',
    difficulty: { en: 'Beginner · 1 min', 'zh-CN': '新手 · 1 分钟', 'zh-TW': '新手 · 1 分鐘' },
    gpuSupport: { en: 'Any GPU (RTX / AMD / Intel)', 'zh-CN': '全显卡通用（N/A/I 卡）', 'zh-TW': '全顯示卡通用（N/A/I 卡）' },
    safetyLabel: { en: 'Zero game-file edits', 'zh-CN': '零注入 · 不触碰游戏文件', 'zh-TW': '零注入 · 不觸碰遊戲檔案' },
    safetyTone: 'safe',
    setupSteps: {
      en: [
        'Download Magpie-v0.13.1-x64.zip (9.6 MB) from Releases and unzip to any folder.',
        'Run Magpie.exe, choose a scaling profile (e.g. FSR / Anime4K), and switch your game or video player to Windowed mode.',
        'Press Win + Shift + A on the target window to scale full-screen instantly.',
      ],
      'zh-CN': [
        '在 Releases 下载 Magpie-v0.13.1-x64.zip（9.6 MB），解压到任意英文路径文件夹。',
        '双击运行 Magpie.exe，选好缩放算法（如 FSR / Anime4K），将目标游戏或播放器切为窗口模式。',
        '切回目标窗口按下快捷键 Win + Shift + A，即可一键全屏放大。',
      ],
      'zh-TW': [
        '在 Releases 下載 Magpie-v0.13.1-x64.zip（9.6 MB），解壓至任意英文路徑資料夾。',
        '執行 Magpie.exe，選好縮放模式（如 FSR / Anime4K），將遊戲或播放器切為視窗模式。',
        '切回目標視窗按下 Win + Shift + A，即可一鍵全螢幕放大。',
      ],
    },
    rollbackStep: {
      en: 'Close Magpie and delete the unzipped folder — nothing is written into your game directories or registry.',
      'zh-CN': '退出 Magpie 并直接删除解压目录即可彻底清理，不残留任何游戏目录文件。',
      'zh-TW': '關閉 Magpie 並直接刪除解壓資料夾即可完整清理，不殘留任何遊戲目錄檔案。',
    },
    releaseUrl: 'https://github.com/Blinue/Magpie/releases',
    repoUrl: 'https://github.com/Blinue/Magpie',
    guideSlug: 'magpie-dlss-5-window-scaling-guide',
  },
  {
    id: 'dlss5-autopilot',
    name: 'DLSS5-Autopilot',
    visual: {
      mode: 'split',
      before: '/examples/game-style/game-fantasy-1-before.jpg',
      after: '/examples/game-style/game-fantasy-1-after.jpg',
      width: 1536,
      height: 1024,
      leftTag: { en: 'Stock Game', 'zh-CN': '默认单机画面', 'zh-TW': '預設單機畫面' },
      rightTag: { en: '1-Click Preset', 'zh-CN': '一键预设增强', 'zh-TW': '一鍵預設增強' },
      caption: {
        en: 'Hover or click · Auto-scans Steam / Epic / GOG with 1-click restore',
        'zh-CN': '鼠标划过/点击对比 · 自动扫描单机库并保留一键备份',
        'zh-TW': '滑鼠移入/點擊對比 · 自動掃描單機庫並保留一鍵備份',
      },
      disclosure: { en: 'Visual preview', 'zh-CN': '效果示意', 'zh-TW': '效果示意' },
    },
    headline: {
      en: '1-Click Single-Player DLSS 5 & OptiScaler Setup (No Manual .ini)',
      'zh-CN': '一键给单机游戏自动配好 DLSS 5 / OptiScaler，不用手改配置',
      'zh-TW': '一鍵幫單機遊戲自動配好 DLSS 5 / OptiScaler，免手改設定檔',
    },
    painPoint: {
      en: 'Manually copying proxy DLLs and editing .ini files per game is error-prone, and breaking a 100 GB install is painful.',
      'zh-CN': '想在单机里试神经渲染/超分，但自己找文件、改 .ini 太折腾，还怕改坏 100 GB 游戏重下。',
      'zh-TW': '想在單機測試神經渲染/超分，但手動放檔案、改 .ini 太折騰，又怕弄壞上百 GB 遊戲。',
    },
    outcome: {
      en: '20 MB native Rust app scans your Steam/Epic/GOG single-player library, applies presets in one click and restores stock files anytime.',
      'zh-CN': '20 MB 轻量 Rust 单文件自动扫描 Steam/Epic/GOG 单机库，一键套用预设、不满意一键复原。',
      'zh-TW': '20 MB 輕量 Rust 單檔自動掃描 Steam/Epic/GOG 單機庫，一鍵套用預設、隨時一鍵還原。',
    },
    scenarioShort: {
      en: 'Auto-configure single-player games without manual configs',
      'zh-CN': '单机游戏一键配好 DLSS 5 / OptiScaler',
      'zh-TW': '單機遊戲一鍵配好 DLSS 5 / OptiScaler',
    },
    tagline: {
      en: 'Lightweight native Rust Windows manager that scans your single-player Steam/Epic/GOG games and configures presets with 1-click restore.',
      'zh-CN': 'Rust 编写的 20 MB 轻量单机管理工具，自动扫描 Steam/Epic/GOG 游戏库配置预设并支持一键还原。',
      'zh-TW': 'Rust 編寫的 20 MB 輕量單機管理工具，自動掃描 Steam/Epic/GOG 遊戲庫套用預設並支援一鍵還原。',
    },
    goal: 'singleplayer',
    goalLabel: { en: 'Single-Player Manager', 'zh-CN': '单机游戏一键管理', 'zh-TW': '單機遊戲一鍵管理' },
    starsLabel: '1,070',
    latestVersion: 'v3.0.1',
    licenseSpdx: 'MIT',
    installBadge: { en: 'Rust .exe / .zip', 'zh-CN': 'Rust 单文件 .exe', 'zh-TW': 'Rust 單檔 .exe' },
    recommendedAsset: 'DLSS5-Autopilot-rs.exe',
    assetSize: '20.7 MB',
    difficulty: { en: 'Beginner · 2 min', 'zh-CN': '新手 · 2 分钟', 'zh-TW': '新手 · 2 分鐘' },
    gpuSupport: { en: 'NVIDIA RTX / AMD Radeon', 'zh-CN': 'NVIDIA RTX / AMD 显卡', 'zh-TW': 'NVIDIA RTX / AMD 顯示卡' },
    safetyLabel: { en: 'Single-player only', 'zh-CN': '仅限单机 · 勿用于联机', 'zh-TW': '僅限單機 · 勿用於連線' },
    safetyTone: 'singleplayer',
    setupSteps: {
      en: [
        'Download DLSS5-Autopilot-rs.exe (20.7 MB native Rust binary) or DLSS5-Autopilot-v3.0.1-win64.zip (9.3 MB) from Releases.',
        'Launch the app and let it scan your offline single-player game libraries (skip all multiplayer / anti-cheat titles).',
        'Pick one single-player title, apply the preset, and keep the automatic backup enabled.',
      ],
      'zh-CN': [
        '在 Releases 下载 DLSS5-Autopilot-rs.exe（20.7 MB Rust 单文件）或 win64.zip（9.3 MB）。',
        '运行程序扫描本地单机游戏库（务必跳过所有带反作弊的多人联机游戏）。',
        '选中一款单机游戏应用预设，并保留默认的自动备份选项。',
      ],
      'zh-TW': [
        '在 Releases 下載 DLSS5-Autopilot-rs.exe（20.7 MB Rust 單檔）或 win64.zip（9.3 MB）。',
        '啟動程式掃描本機單機遊戲庫（務必跳過所有帶反作弊的多人連線遊戲）。',
        '選擇一款單機遊戲套用預設，並保留內建自動備份開關。',
      ],
    },
    rollbackStep: {
      en: 'Click Restore inside DLSS5-Autopilot for that game, or run Steam "Verify integrity of game files".',
      'zh-CN': '在软件内对该游戏点「还原/恢复备份」，或在 Steam 右键「验证游戏文件完整性」即可复原。',
      'zh-TW': '於軟體內對該遊戲點擊「還原備份」，或在 Steam 執行「驗證遊戲檔案完整性」即可復原。',
    },
    releaseUrl: 'https://github.com/Kizzuwatnaa/DLSS5-Autopilot/releases',
    repoUrl: 'https://github.com/Kizzuwatnaa/DLSS5-Autopilot',
    guideSlug: 'dlss5-autopilot-dlss-5-guide',
  },
  {
    id: 'veyra-nrvideo',
    name: 'Veyra-NRVideo',
    visual: {
      mode: 'split',
      before: '/examples/real-video/f1-input-frame.jpg',
      after: '/examples/real-video/f1-reference-frame.jpg',
      width: 1280,
      height: 720,
      leftTag: { en: '720p Video Input', 'zh-CN': '720p 原始视频帧', 'zh-TW': '720p 原始影片幀' },
      rightTag: { en: 'Enhanced Frame', 'zh-CN': '实时增强参考', 'zh-TW': '即時增強參考' },
      caption: {
        en: 'Real 720p frame comparison · MP4 / MKV & PS5/Switch capture cards',
        'zh-CN': '实拍 720p 视频帧对比 · 支持本地影片与主机 HDMI 采集卡',
        'zh-TW': '實拍 720p 影片幀對比 · 支援本機影片與主機 HDMI 擷取卡',
      },
      disclosure: { en: '720p frame', 'zh-CN': '720p 抽帧', 'zh-TW': '720p 抽幀' },
    },
    headline: {
      en: 'Turn PS5/Switch Capture Cards & 720p Local MP4s Crisp & Fluid',
      'zh-CN': '把 PS5/Switch 采集卡画面和本地 720p 影片，实时变清晰流畅',
      'zh-TW': '把 PS5/Switch 擷取卡畫面與本機 720p 影片，即時變清晰流暢',
    },
    painPoint: {
      en: 'Console HDMI capture feeds and older low-bitrate MP4/MKV files look soft and choppy in normal media players.',
      'zh-CN': '主机采集卡接电脑画面发糊，老电影/录屏码率低还卡顿掉帧，普通播放器只能硬拉分辨率。',
      'zh-TW': '主機擷取卡接電腦畫面模糊，舊影片/錄影低碼率又卡頓，一般播放器只能硬拉解析度。',
    },
    outcome: {
      en: 'Runs a dedicated DX12 GPU super-resolution + frame-generation pipeline on local video files or live capture sources.',
      'zh-CN': '载入本地 MP4/MKV 或 HDMI 采集卡源，用显卡 DX12 实时跑 AI 超分 + 插帧，不碰游戏目录。',
      'zh-TW': '載入本機 MP4/MKV 或 HDMI 擷取卡源，透過 DX12 即時跑 AI 超分 + 補幀，不碰遊戲目錄。',
    },
    scenarioShort: {
      en: 'Upscale PS5/Switch capture cards or local MP4/MKV videos',
      'zh-CN': 'PS5/Switch 采集卡或本地 MP4 实时变清晰',
      'zh-TW': 'PS5/Switch 擷取卡或本機 MP4 即時變清晰',
    },
    tagline: {
      en: 'Dedicated DX12 Windows enhancer for PS5/Switch capture cards, local MP4/MKV videos and live streams with SHA-256 verification.',
      'zh-CN': '专为 PS5/Switch 主机采集卡、本地 MP4/MKV 与串流打造的 Windows DX12 实时画质增强与插帧软件。',
      'zh-TW': '專為 PS5/Switch 主機擷取卡、本機 MP4/MKV 與串流打造的 Windows DX12 即時畫質增強與插幀軟體。',
    },
    goal: 'video',
    goalLabel: { en: 'Video & Capture', 'zh-CN': '视频与采集卡增强', 'zh-TW': '影片與擷取卡增強' },
    starsLabel: '7.4k',
    latestVersion: 'v2.2.7',
    licenseSpdx: 'GPL-3.0',
    installBadge: { en: '.exe / Portable', 'zh-CN': '安装包 / 绿色版', 'zh-TW': '安裝包 / 免安裝版' },
    recommendedAsset: 'Veyra-2.2.7-NVIDIA-win64-setup.exe',
    assetSize: '~807 MB',
    difficulty: { en: 'Intermediate · 3 min', 'zh-CN': '进阶 · 3 分钟', 'zh-TW': '進階 · 3 分鐘' },
    gpuSupport: { en: 'NVIDIA / AMD (Separate Builds)', 'zh-CN': '分 N 卡 / A 卡独立版（DX12）', 'zh-TW': '分 N 卡 / A 卡獨立版（DX12）' },
    safetyLabel: { en: 'Standalone player (no mod)', 'zh-CN': '独立视频端 · 不改游戏', 'zh-TW': '獨立影片端 · 不改遊戲' },
    safetyTone: 'safe',
    setupSteps: {
      en: [
        'Pick the build matching your GPU on Releases: NVIDIA-win64-setup.exe or AMD-win64-setup.exe (verify against SHA256SUMS.txt).',
        'Run the Windows installer (or extract the portable zip) on Windows 10/11 with updated GPU drivers.',
        'Open a local MP4/MKV file or select your HDMI capture card source to enable real-time upscaling and frame generation.',
      ],
      'zh-CN': [
        '在 Releases 按显卡选择对应安装包（NVIDIA-win64 或 AMD-win64），并可对照 SHA256SUMS.txt 核验哈希。',
        '在已更新显卡驱动的 Windows 10/11 上完成安装（或解压 portable 绿色版）。',
        '载入本地 MP4/MKV 或选择 HDMI 采集卡输入，即可开启 DX12 实时超分与插帧。',
      ],
      'zh-TW': [
        '在 Releases 依顯示卡選擇對應安裝包（NVIDIA-win64 或 AMD-win64），並可核對 SHA256SUMS.txt。',
        '在已更新驅動的 Windows 10/11 上完成安裝（或解壓 portable 免安裝版）。',
        '載入本機 MP4/MKV 或選擇 HDMI 擷取卡輸入，即可啟用 DX12 即時超分與插幀。',
      ],
    },
    rollbackStep: {
      en: 'Uninstall via Windows Settings → Apps (or delete the portable folder). Never touches installed games.',
      'zh-CN': '在 Windows「设置 → 应用」直接卸载（绿色版直接删除目录），完全不涉及游戏文件。',
      'zh-TW': '於 Windows「設定 → 應用程式」直接解除安裝（免安裝版直接刪資料夾），不涉及遊戲檔案。',
    },
    releaseUrl: 'https://github.com/Likely7/Veyra-NRVideo/releases',
    repoUrl: 'https://github.com/Likely7/Veyra-NRVideo',
    guideSlug: 'veyra-nrvideo-real-time-enhancement-guide',
  },
  {
    id: 'framegen-manager-next',
    name: 'FrameGen-Manager-Next',
    visual: {
      mode: 'split',
      before: '/examples/game-style/game-sci-fi-1-before.jpg',
      after: '/examples/game-style/game-sci-fi-1-after.jpg',
      width: 1536,
      height: 1024,
      leftTag: { en: 'Base Render', 'zh-CN': '原始渲染', 'zh-TW': '原始渲染' },
      rightTag: { en: 'FrameGen Console', 'zh-CN': '补帧与渲染预设', 'zh-TW': '補幀與渲染預設' },
      caption: {
        en: 'Hover or click · Multi-GPU Frame Gen & reversible per-game backups',
        'zh-CN': '鼠标划过/点击对比 · 统一管理补帧后端与逐游戏自动备份',
        'zh-TW': '滑鼠移入/點擊對比 · 統一管理補幀後端與逐遊戲自動備份',
      },
      disclosure: { en: 'Visual preview', 'zh-CN': '效果示意', 'zh-TW': '效果示意' },
    },
    headline: {
      en: 'Boost Single-Player FPS with Multi-GPU Frame Gen & Auto Backups',
      'zh-CN': '单机游戏帧率不够高？统一管理补帧方案、双卡协作与自动备份',
      'zh-TW': '單機遊戲幀率不夠高？統一管理補幀方案、雙卡協作與自動備份',
    },
    painPoint: {
      en: 'A single-player game lacks native frame gen, or switching backends across dual GPUs manually turns game folders into a mess.',
      'zh-CN': '单机游戏原生没给补帧，或想在多显卡/不同补帧后端间切换，手工换文件极易把目录搞乱。',
      'zh-TW': '單機遊戲原生沒有補幀，或想在多顯示卡/不同後端間切換，手動替換檔案容易把目錄弄亂。',
    },
    outcome: {
      en: 'Manage per-game frame-generation & adaptive rendering presets from one visual console with reversible automatic backups.',
      'zh-CN': '在图形化控制台按游戏管理补帧与自适应预设，每次改动自动建可逆备份，出问题秒回滚。',
      'zh-TW': '在圖形控制台依遊戲管理補幀與自適應預設，每次變更自動建立可逆備份，出問題秒還原。',
    },
    scenarioShort: {
      en: 'Low single-player FPS — manage Frame Gen & backups visually',
      'zh-CN': '单机帧率低，想统一管理补帧与自动备份',
      'zh-TW': '單機幀率低，想統一管理補幀與自動備份',
    },
    tagline: {
      en: 'Rust + Electron desktop console coordinating multi-GPU frame generation, adaptive presets and reversible per-game backups.',
      'zh-CN': 'MIT 开源 Rust + Electron 桌面控制台，统一管理多显卡帧生成、自适应渲染预设与逐游戏可逆备份。',
      'zh-TW': 'MIT 開源 Rust + Electron 桌面控制台，統一管理多顯示卡幀生成、自適應渲染預設與逐遊戲可逆備份。',
    },
    goal: 'singleplayer',
    goalLabel: { en: 'FrameGen & Backups', 'zh-CN': '帧生成与备份管理', 'zh-TW': '幀生成與備份管理' },
    starsLabel: '216',
    latestVersion: 'v2.8.1',
    licenseSpdx: 'MIT',
    installBadge: { en: 'Windows .exe Setup', 'zh-CN': 'Windows .exe 安装包', 'zh-TW': 'Windows .exe 安裝包' },
    recommendedAsset: 'FrameGenManagerNext-2.8.1-win-Setup.exe',
    assetSize: '226.9 MB',
    difficulty: { en: 'Intermediate · 3 min', 'zh-CN': '进阶 · 3 分钟', 'zh-TW': '進階 · 3 分鐘' },
    gpuSupport: { en: 'NVIDIA / AMD / Dual-GPU', 'zh-CN': 'NVIDIA / AMD / 双卡组合', 'zh-TW': 'NVIDIA / AMD / 雙卡組合' },
    safetyLabel: { en: 'Single-player only', 'zh-CN': '仅限单机 · 带回滚备份', 'zh-TW': '僅限單機 · 附還原備份' },
    safetyTone: 'singleplayer',
    setupSteps: {
      en: [
        'Download FrameGenManagerNext-2.8.1-win-Setup.exe (226.9 MB) from GitHub Releases and install.',
        'Add your offline single-player game directory and review the detected GPU / FrameGen backend.',
        'Enable backup before toggling presets so every file change remains one-click reversible.',
      ],
      'zh-CN': [
        '在 Releases 下载 FrameGenManagerNext-2.8.1-win-Setup.exe（226.9 MB）并运行安装。',
        '添加本地单机游戏目录，确认检测到的显卡与帧生成后端。',
        '在应用预设前保持备份开启，确保所有改动随时可一键回退。',
      ],
      'zh-TW': [
        '在 Releases 下載 FrameGenManagerNext-2.8.1-win-Setup.exe（226.9 MB）並完成安裝。',
        '加入本機單機遊戲目錄，確認偵測到的顯示卡與幀生成後端。',
        '套用預設前保持備份開啟，確保所有變更皆可一鍵回退。',
      ],
    },
    rollbackStep: {
      en: 'Use the built-in Rollback button per game before uninstalling the manager from Windows Apps.',
      'zh-CN': '卸载软件前先在对应游戏条目点击「一键回滚」，再通过 Windows 应用管理卸载。',
      'zh-TW': '解除安裝前先在對應遊戲條目點擊「一鍵還原」，再透過 Windows 應用程式管理移除。',
    },
    releaseUrl: 'https://github.com/XiaoQAQ10086/FrameGen-Manager-Next/releases',
    repoUrl: 'https://github.com/XiaoQAQ10086/FrameGen-Manager-Next',
    guideSlug: 'framegen-manager-next-dlss-5-guide',
  },
  {
    id: 'optiscaler',
    name: 'OptiScaler',
    visual: {
      mode: 'split',
      before: '/examples/enhancer/case-architecture-low.jpg',
      after: '/examples/enhancer/case-architecture.jpg',
      width: 1200,
      height: 800,
      leftTag: { en: 'Locked Upscaler', 'zh-CN': '原生单一超分', 'zh-TW': '原生單一超分' },
      rightTag: { en: 'DLSS / FSR / XeSS', 'zh-CN': 'Insert 面板自由切换', 'zh-TW': 'Insert 選單自由切換' },
      caption: {
        en: 'Hover or click · Press Insert in-game to swap upscalers & sharpness',
        'zh-CN': '鼠标划过/点击对比 · 游戏内按 Insert 实时切换超分管线',
        'zh-TW': '滑鼠移入/點擊對比 · 遊戲內按 Insert 即時切換超分管線',
      },
      disclosure: { en: 'Visual preview', 'zh-CN': '效果示意', 'zh-TW': '效果示意' },
    },
    headline: {
      en: 'Swap DLSS, FSR & XeSS Live Inside Single-Player Games (Pro Engine)',
      'zh-CN': '让 AMD / Intel 和老 RTX 卡也能在单机里自由切换超分管线',
      'zh-TW': '讓 AMD / Intel 與舊 RTX 卡也能在單機自由切換超分管線',
    },
    painPoint: {
      en: 'A game ships only one vendor upscaler (e.g. DLSS only, no FSR/XeSS), or advanced users want granular motion-vector tuning.',
      'zh-CN': '很多游戏只锁某一家超分（比如只有 DLSS 没有 FSR/XeSS），或进阶玩家想精细调校画质与锐化。',
      'zh-TW': '許多遊戲只鎖單一廠商超分（如僅有 DLSS 無 FSR/XeSS），或進階玩家想微調畫質與銳化。',
    },
    outcome: {
      en: 'Drop into a single-player game folder and press Insert in-game to swap upscalers and tune sharpness in real time.',
      'zh-CN': '放入单机目录后游戏内按 Insert 呼出面板，实时切换 DLSS/FSR/XeSS 管线并调优参数。',
      'zh-TW': '放入單機目錄後於遊戲內按 Insert 呼出選單，即時切換 DLSS/FSR/XeSS 管線與參數。',
    },
    scenarioShort: {
      en: 'Power users: swap DLSS/FSR/XeSS live inside single-player games',
      'zh-CN': '高阶玩家：单机内自由切换 DLSS / FSR / XeSS',
      'zh-TW': '進階玩家：單機內自由切換 DLSS / FSR / XeSS',
    },
    tagline: {
      en: 'The foundational open-source upscaling proxy (14k★) bridging DLSS, FSR and XeSS using native game motion vectors and depth.',
      'zh-CN': '社区底层标杆（1.4 万 Star），利用单机游戏原生运动向量与深度缓冲桥接 DLSS / FSR / XeSS 管线。',
      'zh-TW': '社群底層標竿（1.4 萬 Star），利用單機遊戲原生運動向量與深度緩衝橋接 DLSS / FSR / XeSS 管線。',
    },
    goal: 'singleplayer',
    goalLabel: { en: 'Core Game Proxy', 'zh-CN': '底层单机超分引擎', 'zh-TW': '底層單機超分引擎' },
    starsLabel: '14.0k',
    latestVersion: 'Stable / Nightly',
    licenseSpdx: 'GPL-3.0',
    installBadge: { en: 'Manual DLL Proxy', 'zh-CN': '手动代理压缩包', 'zh-TW': '手動代理壓縮檔' },
    recommendedAsset: 'Latest stable release archive (skip nightly unless testing)',
    assetSize: '~5–15 MB',
    difficulty: { en: 'Advanced · 5 min', 'zh-CN': '高级 · 5 分钟', 'zh-TW': '進階 · 5 分鐘' },
    gpuSupport: { en: 'RTX / AMD / Intel Arc', 'zh-CN': 'RTX / AMD / Intel Arc 全支持', 'zh-TW': 'RTX / AMD / Intel Arc 全支援' },
    safetyLabel: { en: 'Single-player only', 'zh-CN': '仅限单机 · 禁联机反作弊', 'zh-TW': '僅限單機 · 禁連線反作弊' },
    safetyTone: 'singleplayer',
    setupSteps: {
      en: [
        'Download the latest stable release archive from GitHub Releases (beginners should use DLSS5-Autopilot instead of manual setup).',
        'Extract into your single-player game executable folder and run the included setup script to pick the proxy DLL name.',
        'Launch the game and press Insert to open the in-game OptiScaler overlay and tune presets.',
      ],
      'zh-CN': [
        '在 Releases 下载最新稳定版压缩包（新手建议直接用上方的 DLSS5-Autopilot 自动管理）。',
        '解压至单机游戏主程序（.exe）同级目录，按指引运行配置脚本选择代理 DLL 名称。',
        '启动单机游戏后按 Insert 键呼出内置面板，实时切换超分与锐化参数。',
      ],
      'zh-TW': [
        '在 Releases 下載最新穩定版壓縮檔（新手建議優先使用上方的 DLSS5-Autopilot）。',
        '解壓至單機遊戲主程式（.exe）同層目錄，依指引執行設定腳本選定代理 DLL 名稱。',
        '啟動單機遊戲後按 Insert 鍵開啟內建選單，即時調整超分與銳化參數。',
      ],
    },
    rollbackStep: {
      en: 'Delete the extracted OptiScaler files (and nvngx.ini / proxy DLL) from the game folder, then verify files in Steam.',
      'zh-CN': '删除游戏目录中解压进去的 OptiScaler 文件与配置文件，并在 Steam 验证游戏完整性即可完全还原。',
      'zh-TW': '刪除遊戲目錄中放入的 OptiScaler 相關檔案與設定檔，再透過 Steam 驗證完整性即可完整還原。',
    },
    releaseUrl: 'https://github.com/optiscaler/OptiScaler/releases',
    repoUrl: 'https://github.com/optiscaler/OptiScaler',
    guideSlug: 'optiscaler-dlss-5-guide',
  },
  {
    id: 'our-enhancer-cli',
    name: 'DLSS5 Enhance Desktop (Tauri 2 + Rust)',
    visual: {
      mode: 'app-ui',
      image: '/examples/desktop/dlss5-enhance-desktop.webp',
      width: 1280,
      height: 935,
      badge: { en: 'Real App UI', 'zh-CN': '实机界面', 'zh-TW': '實機介面' },
      caption: {
        en: 'DLSS5 Enhance v0.3.0: 1.8 MB Tauri 2 + Rust Windows GUI (down 98.4% from 116 MB Electron) with Auto-resize >16 MP & Compare',
        'zh-CN': 'DLSS5 Enhance v0.3.0：1.8 MB Tauri 2 + Rust 图形桌面版（从 116 MB 瘦身 98.4%），自带超大原图自动压图与 Compare 对比',
        'zh-TW': 'DLSS5 Enhance v0.3.0：1.8 MB Tauri 2 + Rust 圖形桌面版（自 116 MB 瘦身 98.4%），內建超大原圖自動縮放與 Compare 對比',
      },
      zoomHint: { en: 'Zoom UI', 'zh-CN': '点击放大', 'zh-TW': '點擊放大' },
    },
    headline: {
      en: '1.8 MB Tauri + Rust GUI: Batch-Enhance Screenshot Folders & Auto-Resize >16 MP',
      'zh-CN': '仅 1.8 MB 的 Rust + Tauri 图形桌面端：整文件夹截图一键批量变高清',
      'zh-TW': '僅 1.8 MB 的 Rust + Tauri 圖形桌面端：整資料夾截圖一鍵批次變高清',
    },
    painPoint: {
      en: 'Uploading dozens of 4K/18 MP captures one by one in a browser is slow, oversized shots fail 10 MiB limits, and Electron apps weigh 100+ MB.',
      'zh-CN': '几十张截图或视频帧一张张传网页太慢，超过 16 MP/10 MiB 还会上传报错，动辄上百 MB 的 Electron 安装包也太重。',
      'zh-TW': '數十張截圖或影片幀逐張上傳網頁太慢，超過 16 MP/10 MiB 還會失敗，上百 MB Electron 安裝包也過重。',
    },
    outcome: {
      en: 'Install the 1.8 MB native WebView2 + Rust GUI (or 4.5 MB portable .exe), drag in a folder, auto-resize >16 MP locally, and inspect side-by-side results.',
      'zh-CN': '1.8 MB 原生 WebView2 + Rust 图形安装包（或 4.5 MB 绿色便携版），拖入文件夹自动压缩超限大图、批量增强并弹窗对比（注册即送 10 点额度）。',
      'zh-TW': '1.8 MB 原生 WebView2 + Rust 圖形安裝包（或 4.5 MB 綠色免安裝版），拖入資料夾自動縮放超限大圖、批次增強並彈窗對比（註冊即送 10 點額度）。',
    },
    scenarioShort: {
      en: 'Batch-enhance dozens of screenshots/keyframes (1.8 MB Tauri + Rust GUI)',
      'zh-CN': '几十张截图/视频帧批量变高清（1.8 MB Tauri + Rust 图形版）',
      'zh-TW': '數十張截圖/影片幀批次變高清（1.8 MB Tauri + Rust 圖形版）',
    },
    tagline: {
      en: 'Our MIT Tauri 2 + pure-Rust v0.3.0 desktop GUI (1.8 MB Windows Setup / 4.5 MB portable / 2.2 MB CLI) with built-in Lanczos3 auto-resize & SHA-256 verification.',
      'zh-CN': '本团队 MIT 开源 Tauri 2 + 纯 Rust v0.3.0 轻量桌面端（Windows 安装包仅 1.8 MB / 便携版 4.5 MB / CLI 2.2 MB），内置 Lanczos3 自动压图与 SHA-256 校验。',
      'zh-TW': '本團隊 MIT 開源 Tauri 2 + 純 Rust v0.3.0 輕量桌面端（Windows 安裝包僅 1.8 MB / 攜帶版 4.5 MB / CLI 2.2 MB），內建 Lanczos3 自動縮圖與 SHA-256 校驗。',
    },
    goal: 'desktop',
    goalLabel: { en: '1.8 MB Rust GUI', 'zh-CN': '官方 1.8 MB 桌面端', 'zh-TW': '官方 1.8 MB 桌面端' },
    starsLabel: 'Team App',
    latestVersion: 'v0.3.0',
    licenseSpdx: 'MIT',
    installBadge: { en: 'Tauri 1.8 MB Setup', 'zh-CN': 'Tauri 1.8 MB 安装包', 'zh-TW': 'Tauri 1.8 MB 安裝包' },
    recommendedAsset: 'DLSS5.Enhance-0.3.0-tauri-win-x64-Setup.exe',
    assetSize: '1.8 MB',
    difficulty: { en: 'Beginner · 30 sec', 'zh-CN': '新手 · 30 秒', 'zh-TW': '新手 · 30 秒' },
    gpuSupport: { en: 'Any Windows PC (Cloud API)', 'zh-CN': '任意 Windows 电脑（云端推理）', 'zh-TW': '任意 Windows 電腦（雲端推論）' },
    safetyLabel: { en: 'Zero game-file edits · SHA-256', 'zh-CN': '不改游戏 · 附 SHA256SUMS', 'zh-TW': '不改遊戲 · 附 SHA256SUMS' },
    safetyTone: 'safe',
    setupSteps: {
      en: [
        'Download DLSS5.Enhance-0.3.0-tauri-win-x64-Setup.exe (1.8 MB installer) or the 4.5 MB portable .exe from v0.3.0 Releases, and verify against SHA256SUMS-tauri.txt.',
        'Sign in with your free dlss5nvidia.com account (10 free credits on signup, shared 0600 credentials with our 2.2 MB Rust CLI).',
        'Drag in a folder of screenshots (Auto-resize >16 MP is on by default), click Enhance, and inspect before/after directly in Compare.',
      ],
      'zh-CN': [
        '在 v0.3.0 Releases 下载 DLSS5.Enhance-0.3.0-tauri-win-x64-Setup.exe（仅 1.8 MB 安装包）或 4.5 MB 绿色便携版，对照 SHA256SUMS-tauri.txt 校验哈希。',
        '登录免费 dlss5nvidia.com 账号（新号即送 10 点额度，与同页 2.2 MB Rust CLI 共享本地 0600 凭证）。',
        '把截图文件夹直接拖进窗口（默认开启 Auto-resize >16 MP 自动压缩超大原图），点 Enhance 批量处理并在弹窗点击 Compare 对照前后细节。',
      ],
      'zh-TW': [
        '在 v0.3.0 Releases 下載 DLSS5.Enhance-0.3.0-tauri-win-x64-Setup.exe（僅 1.8 MB 安裝包）或 4.5 MB 綠色免安裝版，核對 SHA256SUMS-tauri.txt。',
        '登入免費 dlss5nvidia.com 帳號（新帳號即送 10 點額度，與同頁 2.2 MB Rust CLI 共用本機 0600 憑證）。',
        '將截圖資料夾拖進視窗（預設開啟 Auto-resize >16 MP 自動縮放超大原圖），點擊 Enhance 批次處理並用 Compare 對照前後細節。',
      ],
    },
    rollbackStep: {
      en: 'Uninstall from Windows Settings → Apps (or delete the 4.5 MB portable .exe). Original images are never overwritten.',
      'zh-CN': '在 Windows「设置 → 应用」卸载即可（绿色便携版直接删除单个 .exe），处理过程绝不覆盖原始图片。',
      'zh-TW': '於 Windows「設定 → 應用程式」移除即可（攜帶版直接刪除單一 .exe），處理過程絕不覆蓋原始圖片。',
    },
    releaseUrl: 'https://github.com/wangsheng1991/dlss5-enhancer-cli/releases/tag/v0.3.0',
    repoUrl: 'https://github.com/wangsheng1991/dlss5-enhancer-cli',
  },
];

export const FLAGSHIP_APP_IDS = new Set(FLAGSHIP_WINDOWS_APPS.map(app => app.id));

export interface OpenSourceProject {
  id: string;
  name: string;
  category: ProjectCategory;
  scenarios: WindowsScenarioId[];
  guideSlug?: string;
  repoUrl?: string;
  releaseUrl?: string;
  platforms: string[];
  licenseNote: LocalizedText;
  packageStatus: PackageStatus;
  featured?: boolean;
  summary: LocalizedText;
  caveat?: LocalizedText;
}

export interface WindowsScenarioCard {
  id: WindowsScenarioId;
  title: LocalizedText;
  desc: LocalizedText;
}

export const WINDOWS_SCENARIOS: WindowsScenarioCard[] = [
  {
    id: 'singleplayer-game',
    title: {
      en: 'Single-Player Games',
      'zh-CN': '单机游戏代理',
      'zh-TW': '單機遊戲代理',
    },
    desc: {
      en: 'OptiScaler, Autopilot & FrameGen managers for offline games.',
      'zh-CN': 'OptiScaler、Autopilot 与 FrameGen 管理器（仅限单机）。',
      'zh-TW': 'OptiScaler、Autopilot 與 FrameGen 管理器（僅限單機）。',
    },
  },
  {
    id: 'window-scaling',
    title: {
      en: 'Window Scaling',
      'zh-CN': '窗口无损放大',
      'zh-TW': '視窗無損放大',
    },
    desc: {
      en: 'Scale windowed games & players without injecting DLLs.',
      'zh-CN': 'Magpie 直接放大任意窗口，零封号风险不改游戏目录。',
      'zh-TW': 'Magpie 直接放大任意視窗，零封鎖風險不改遊戲目錄。',
    },
  },
  {
    id: 'video-capture',
    title: {
      en: 'Video & Capture',
      'zh-CN': '视频与采集卡',
      'zh-TW': '影片與擷取卡',
    },
    desc: {
      en: 'Veyra-NRVideo, DLSS5 Video Player & player scaling.',
      'zh-CN': '面向 PS5/Switch 采集卡、本地 MP4/MKV 与串流增强。',
      'zh-TW': '面向 PS5/Switch 擷取卡、本機 MP4/MKV 與串流增強。',
    },
  },
  {
    id: 'desktop-no-mod',
    title: {
      en: 'Desktop Clients',
      'zh-CN': '独立桌面工具',
      'zh-TW': '獨立桌面工具',
    },
    desc: {
      en: 'Standalone Tauri & Electron apps decoupled from games.',
      'zh-CN': '脱离游戏运行的桌面批量与配置工具，开箱即用。',
      'zh-TW': '脫離遊戲執行的桌面批次與設定工具，開箱即用。',
    },
  },
  {
    id: 'research-crossgpu',
    title: {
      en: 'Cross-GPU Research',
      'zh-CN': '跨卡推理研究',
      'zh-TW': '跨卡推論研究',
    },
    desc: {
      en: 'Vulkan, PyTorch, ONNX & MLX neural-rendering codebases.',
      'zh-CN': 'AMD、Intel Arc、PyTorch、ONNX 与 MLX 源码复现。',
      'zh-TW': 'AMD、Intel Arc、PyTorch、ONNX 與 MLX 原始碼復現。',
    },
  },
];

export const CATEGORY_LABELS: Record<ProjectCategory, LocalizedText> = {
  realtime: {
    en: 'Real-Time Game & Video',
    'zh-CN': '实时游戏与视频框架',
    'zh-TW': '即時遊戲與影片框架',
  },
  inference: {
    en: 'Model Inference & Research',
    'zh-CN': '模型推理与跨卡研究',
    'zh-TW': '模型推論與跨卡研究',
  },
  tauri: {
    en: 'Tauri Desktop Source',
    'zh-CN': 'Tauri 桌面应用源码',
    'zh-TW': 'Tauri 桌面應用原始碼',
  },
  adapters: {
    en: 'Game Adapters & References',
    'zh-CN': '游戏适配与参考项目',
    'zh-TW': '遊戲適配與參考專案',
  },
  ours: {
    en: 'Team CLI & Datasets',
    'zh-CN': '本团队 CLI 与数据集',
    'zh-TW': '本團隊 CLI 與資料集',
  },
};

export const PACKAGE_STATUS_LABELS: Record<PackageStatus, LocalizedText> = {
  'upstream-releases': {
    en: 'GitHub Releases',
    'zh-CN': '上游 Releases',
    'zh-TW': '上游 Releases',
  },
  'source-build': {
    en: 'Source / Build',
    'zh-CN': '需源码构建',
    'zh-TW': '需原始碼建置',
  },
  'mac-release': {
    en: 'macOS Release',
    'zh-CN': 'macOS 发行版',
    'zh-TW': 'macOS 發行版',
  },
  'win-mac-release': {
    en: 'Win + macOS',
    'zh-CN': 'Win + macOS',
    'zh-TW': 'Win + macOS',
  },
  'partial-source': {
    en: 'Reference only',
    'zh-CN': '仅作参考',
    'zh-TW': '僅供參考',
  },
  'pending-verify': {
    en: 'Pending verify',
    'zh-CN': '仓库待复核',
    'zh-TW': '倉庫待複核',
  },
};

export const OPEN_SOURCE_PROJECTS: OpenSourceProject[] = [
  // 1. Real-time game & video frameworks
  {
    id: 'optiscaler',
    name: 'OptiScaler',
    category: 'realtime',
    scenarios: ['singleplayer-game'],
    guideSlug: 'optiscaler-dlss-5-guide',
    repoUrl: 'https://github.com/optiscaler/OptiScaler',
    releaseUrl: 'https://github.com/optiscaler/OptiScaler/releases',
    platforms: ['Windows', 'DX12 / DX11 / Vulkan'],
    licenseNote: { en: 'GPL-3.0 (14k+ stars)', 'zh-CN': 'GPL-3.0（1.4 万+ Stars）', 'zh-TW': 'GPL-3.0（1.4 萬+ Stars）' },
    packageStatus: 'upstream-releases',
    featured: true,
    summary: {
      en: 'Open-source upscaling and frame-generation proxy that hooks compatible games using native motion vectors and depth buffers to bridge DLSS, FSR and XeSS paths.',
      'zh-CN': '游戏内超分与补帧代理层，利用兼容游戏提供的运动向量与深度信息，桥接 DLSS / FSR / XeSS 等管线。',
      'zh-TW': '遊戲內超分與補幀代理層，利用相容遊戲提供的運動向量與深度資訊，橋接 DLSS / FSR / XeSS 等管線。',
    },
    caveat: {
      en: 'Single-player only. DLL wrappers can trigger anti-cheat bans in multiplayer games.',
      'zh-CN': '仅限单机游戏；在带反作弊的联机游戏中使用代理 DLL 可能导致封号。',
      'zh-TW': '僅限單機遊戲；在帶反作弊的連線遊戲中使用代理 DLL 可能導致封鎖。',
    },
  },
  {
    id: 'veyra-nrvideo',
    name: 'Veyra-NRVideo',
    category: 'realtime',
    scenarios: ['video-capture'],
    guideSlug: 'veyra-nrvideo-real-time-enhancement-guide',
    repoUrl: 'https://github.com/Likely7/Veyra-NRVideo',
    releaseUrl: 'https://github.com/Likely7/Veyra-NRVideo/releases',
    platforms: ['Windows', 'DX12'],
    licenseNote: { en: 'GPL-3.0 (7.4k+ stars)', 'zh-CN': 'GPL-3.0（7,400+ Stars）', 'zh-TW': 'GPL-3.0（7,400+ Stars）' },
    packageStatus: 'upstream-releases',
    featured: true,
    summary: {
      en: 'Windows video player and real-time capture enhancement pipeline for console capture cards (e.g. PS5), local videos and streams with AI super resolution, frame generation and neural rendering.',
      'zh-CN': '面向主机采集卡、本地视频与串流的 Windows 实时增强工具，整合 DX12 超分、插帧与神经渲染管线。',
      'zh-TW': '面向主機擷取卡、本機影片與串流的 Windows 即時增強工具，整合 DX12 超分、插幀與神經渲染管線。',
    },
    caveat: {
      en: 'Does not ship NVIDIA proprietary weights or DLLs.',
      'zh-CN': '不包含 NVIDIA 闭源模型权重或官方 DLL。',
      'zh-TW': '不包含 NVIDIA 閉源模型權重或官方 DLL。',
    },
  },
  {
    id: 'magpie',
    name: 'Magpie (Window Scaling)',
    category: 'realtime',
    scenarios: ['window-scaling', 'video-capture'],
    guideSlug: 'magpie-dlss-5-window-scaling-guide',
    repoUrl: 'https://github.com/Blinue/Magpie',
    releaseUrl: 'https://github.com/Blinue/Magpie/releases',
    platforms: ['Windows 10/11'],
    licenseNote: { en: 'GPL-3.0 (17.1k+ stars)', 'zh-CN': 'GPL-3.0（1.7 万+ Stars）', 'zh-TW': 'GPL-3.0（1.7 萬+ Stars）' },
    packageStatus: 'upstream-releases',
    featured: true,
    summary: {
      en: 'Lightweight Windows window upscaler. Community experimental forks explore DLSS-style neural rendering directly on game windows.',
      'zh-CN': '轻量级 Windows 窗口放大框架；社区实验分支正在探索面向任意游戏窗口的实时增强与补帧，直接对标 Lossless Scaling。',
      'zh-TW': '輕量級 Windows 視窗放大框架；社群實驗分支正探索針對任意遊戲視窗的即時增強與補幀，直接對標 Lossless Scaling。',
    },
  },
  {
    id: 'dlss5-video-player',
    name: 'DLSS5 Video Player',
    category: 'realtime',
    scenarios: ['video-capture'],
    repoUrl: 'https://github.com/2600th/dlss5-video-player',
    releaseUrl: 'https://github.com/2600th/dlss5-video-player/releases',
    platforms: ['Windows'],
    licenseNote: { en: 'Open source (check repo LICENSE)', 'zh-CN': '开源（以仓库 LICENSE 为准）', 'zh-TW': '開源（以倉庫 LICENSE 為準）' },
    packageStatus: 'source-build',
    summary: {
      en: 'Experimental standalone Windows player routing local videos and images through neural rendering, upscaling and frame-generation comparisons.',
      'zh-CN': '实验性 Windows 本地视频与图片播放器，用于测试神经渲染增强、超分、补帧并逐帧对比结果。',
      'zh-TW': '實驗性 Windows 本機影片與圖片播放器，用於測試神經渲染增強、超分、補幀並逐幀對比結果。',
    },
  },

  // 2. Standalone model inference & research
  {
    id: 'dlssnr-pytorch',
    name: 'DLSS5-Pytorch',
    category: 'inference',
    scenarios: ['research-crossgpu'],
    guideSlug: 'dlss5-pytorch-neural-rendering-guide',
    repoUrl: 'https://github.com/mauri870/dlssnr-pytorch',
    platforms: ['Python', 'PyTorch', 'CUDA / CPU'],
    licenseNote: { en: 'Code open; weights NOT open source', 'zh-CN': '代码开源；官方权重不开源', 'zh-TW': '程式碼開源；官方權重不開源' },
    packageStatus: 'source-build',
    featured: true,
    summary: {
      en: 'PyTorch reference implementation modeling NVIDIA DLSS Neural Rendering (DLSS-NR) behavior for network research, training experiments and custom architecture edits.',
      'zh-CN': '基于 PyTorch 的 DLSS-NR 网络复现实现，适合模型结构研究、二次开发与训练实验。',
      'zh-TW': '基於 PyTorch 的 DLSS-NR 網路復現實作，適合模型結構研究、二次開發與訓練實驗。',
    },
    caveat: {
      en: 'Open code does not grant commercial redistribution rights to NVIDIA weights.',
      'zh-CN': '代码开源不代表 NVIDIA 模型权重开源，商业分发必须单独核对授权。',
      'zh-TW': '程式碼開源不代表 NVIDIA 模型權重開源，商業散布必須單獨核對授權。',
    },
  },
  {
    id: 'dlssnr-amd',
    name: 'DLSSNR-AMD',
    category: 'inference',
    scenarios: ['research-crossgpu'],
    guideSlug: 'dlssnr-amd-vulkan-inference-guide',
    repoUrl: 'https://github.com/danielblnc/DLSS-NR-on-AMD',
    platforms: ['Windows', 'AMD RDNA2/3/4', 'Vulkan / DX12'],
    licenseNote: { en: 'Code open; user-supplied weights required', 'zh-CN': '代码开源；需自行准备合规权重', 'zh-TW': '程式碼開源；需自行準備合規權重' },
    packageStatus: 'source-build',
    featured: true,
    summary: {
      en: 'High-speed Vulkan/DX12 inference path bringing DLSS-NR execution to AMD Radeon GPUs. Author-reported figure: 3.27 ms at 1080p on RX 9070 XT (not our benchmark).',
      'zh-CN': '面向 AMD Radeon（RDNA2/3/4）的高速 Vulkan/DX12 推理方案。作者公开实测数据：RX 9070 XT 在 1080p 下模型耗时约 3.27ms（非本站实测）。',
      'zh-TW': '面向 AMD Radeon（RDNA2/3/4）的高速 Vulkan/DX12 推論方案。作者公開實測數據：RX 9070 XT 在 1080p 下模型耗時約 3.27ms（非本站實測）。',
    },
  },
  {
    id: 'dlss-nr-on-intel',
    name: 'dlss-nr-on-intel',
    category: 'inference',
    scenarios: ['research-crossgpu'],
    guideSlug: 'dlss-nr-on-intel-dlss-5-guide',
    repoUrl: 'https://github.com/Uzbekunknown/dlss-nr-on-intel',
    platforms: ['Windows / Linux', 'Intel Arc XMX', 'Vulkan'],
    licenseNote: { en: 'Apache-2.0 code; user-supplied weights required', 'zh-CN': 'Apache-2.0 代码开源；需自备合规权重', 'zh-TW': 'Apache-2.0 程式碼開源；需自備合規權重' },
    packageStatus: 'source-build',
    summary: {
      en: 'Vulkan cooperative-matrix implementation bringing DLSS-NR inference experiments to Intel Arc XMX GPUs (129+ GitHub stars, reviewed 2027-01-01).',
      'zh-CN': '基于 Vulkan 协作矩阵的 Intel Arc XMX 推理复现方案，让非 NVIDIA 显卡研究者也能复现 DLSS-NR 网络路径（Apache-2.0 协议）。',
      'zh-TW': '基於 Vulkan 協作矩陣的 Intel Arc XMX 推論復現方案，讓非 NVIDIA 顯示卡研究者也能驗證 DLSS-NR 網路路徑（Apache-2.0 授權）。',
    },
    caveat: {
      en: 'Experimental research project; does not include or redistribute NVIDIA weights.',
      'zh-CN': '实验性研究仓库，不包含也不分发任何 NVIDIA 闭源模型权重。',
      'zh-TW': '實驗性研究倉庫，不包含也不散布任何 NVIDIA 閉源模型權重。',
    },
  },
  {
    id: 'open-dlss',
    name: 'open-dlss',
    category: 'inference',
    scenarios: ['research-crossgpu'],
    repoUrl: 'https://github.com/aloshdenny/open-dlss',
    platforms: ['Vulkan', 'Cross-GPU', 'C++ / Compute'],
    licenseNote: { en: 'MIT code; weights NOT included', 'zh-CN': 'MIT 代码开源；不含闭源权重', 'zh-TW': 'MIT 程式碼開源；不含閉源權重' },
    packageStatus: 'source-build',
    summary: {
      en: 'MIT-licensed Vulkan compute reimplementation studying bit-exact DLSS 5 neural-rendering execution independently of CUDA.',
      'zh-CN': '采用 MIT 协议的 Vulkan 计算着色器复现项目，专注脱离 CUDA 生态研究 DLSS 5 神经渲染推理对齐。',
      'zh-TW': '採用 MIT 授權的 Vulkan 計算著色器復現專案，專注脫離 CUDA 生態研究 DLSS 5 神經渲染推論對齊。',
    },
  },
  {
    id: 'opendlss-nr',
    name: 'OpenDLSS-NR',
    category: 'inference',
    scenarios: ['research-crossgpu'],
    repoUrl: 'https://github.com/maanHimself/OpenDLSS-NR',
    platforms: ['Vulkan', 'WebGPU', 'Cross-platform'],
    licenseNote: { en: 'Clean-room code; user-supplied weights', 'zh-CN': '净室实现代码；需自备权重', 'zh-TW': '淨室實作程式碼；需自備權重' },
    packageStatus: 'source-build',
    summary: {
      en: 'From-scratch Vulkan/WebGPU reimplementation studying the DLSS 5 neural rendering network block by block for cross-platform inference.',
      'zh-CN': '从零编写的 Vulkan / WebGPU 推理复现项目，逐模块对齐网络行为，适合跨平台与浏览器端探索。',
      'zh-TW': '從零編寫的 Vulkan / WebGPU 推論復現專案，逐模組對齊網路行為，適合跨平台與瀏覽器端探索。',
    },
  },
  {
    id: 'dlss5-onnx',
    name: 'dlss5-onnx',
    category: 'inference',
    scenarios: ['research-crossgpu'],
    repoUrl: 'https://github.com/taowen/dlss5-onnx',
    platforms: ['ONNX Runtime', 'DirectML / CPU'],
    licenseNote: { en: 'Graph code open; verify weight license', 'zh-CN': '转换代码开源；请核对权重协议', 'zh-TW': '轉換程式碼開源；請核對權重協議' },
    packageStatus: 'source-build',
    summary: {
      en: 'ONNX graph reconstruction of the 71-block neural image-enhancement network for standalone single-image inference via ONNX Runtime without native CUDA bindings.',
      'zh-CN': '将 71-block 图像增强网络重建为标准 ONNX 计算图，支持脱离 CUDA 通过 ONNX Runtime（DirectML / CPU）做单图独立推理。',
      'zh-TW': '將 71-block 影像增強網路重建為標準 ONNX 計算圖，支援脫離 CUDA 透過 ONNX Runtime（DirectML / CPU）做單圖獨立推論。',
    },
  },
  {
    id: 'mlx-dlss',
    name: 'MLX-DLSS',
    category: 'inference',
    scenarios: ['research-crossgpu'],
    repoUrl: 'https://github.com/iamwavecut/MLX-DLSS',
    platforms: ['macOS', 'Apple Silicon', 'Metal / MLX'],
    licenseNote: { en: 'Code open; user-supplied weights', 'zh-CN': '代码开源；需自备权重', 'zh-TW': '程式碼開源；需自備權重' },
    packageStatus: 'source-build',
    summary: {
      en: 'Apple Silicon / Metal / MLX port mapping neural rendering tensor operations onto Mac unified memory.',
      'zh-CN': '面向 Apple Silicon 的 MLX / Metal / Core ML 方向移植，利用 Mac 统一内存探索本地神经渲染推理。',
      'zh-TW': '面向 Apple Silicon 的 MLX / Metal / Core ML 方向移植，利用 Mac 統一記憶體探索本機神經渲染推論。',
    },
  },

  // 3. Tauri standalone desktop apps
  {
    id: 'dlss-image-studio',
    name: 'DLSS Image Studio',
    category: 'tauri',
    scenarios: ['desktop-no-mod'],
    repoUrl: 'https://github.com/arkiental/dlss-image-studio',
    platforms: ['Windows', 'Tauri 2', 'Rust / D3D12'],
    licenseNote: { en: 'Open source (check repo LICENSE)', 'zh-CN': '开源（以仓库 LICENSE 为准）', 'zh-TW': '開源（以倉庫 LICENSE 為準）' },
    packageStatus: 'source-build',
    summary: {
      en: 'Standalone Tauri 2 + React + Rust desktop image workspace decoupled from games, combining HDR editing, LUTs, masks and a D3D12 neural-provider bridge.',
      'zh-CN': '基于 Tauri 2 + React + Rust + D3D12 的独立桌面图像处理工作台，完全脱离游戏环境，支持 HDR、LUT、蒙版与可选本地神经增强桥接。',
      'zh-TW': '基於 Tauri 2 + React + Rust + D3D12 的獨立桌面影像處理工作台，完全脫離遊戲環境，支援 HDR、LUT、遮罩與可選本機神經增強橋接。',
    },
  },
  {
    id: 'dlss5-aio-injector',
    name: 'DLSS5-AIO-Injector',
    category: 'tauri',
    scenarios: ['singleplayer-game', 'desktop-no-mod'],
    repoUrl: 'https://github.com/MewMeow36/DLSS5-AIO-Injector',
    releaseUrl: 'https://github.com/MewMeow36/DLSS5-AIO-Injector/releases',
    platforms: ['Windows', 'Tauri', 'React'],
    licenseNote: { en: 'GPL-3.0 (binary distribution requires source)', 'zh-CN': 'GPL-3.0（分发二进制须同步提供源码）', 'zh-TW': 'GPL-3.0（散布二進位須同步提供原始碼）' },
    packageStatus: 'upstream-releases',
    summary: {
      en: 'Lightweight Tauri desktop manager that detects installed games and streamlines OptiScaler, ReShade and neural rendering configuration.',
      'zh-CN': 'Tauri + React 编写的轻量 Windows 桌面管理工具，自动扫描游戏并管理 OptiScaler、ReShade 与神经渲染配置。',
      'zh-TW': 'Tauri + React 編寫的輕量 Windows 桌面管理工具，自動掃描遊戲並管理 OptiScaler、ReShade 與神經渲染設定。',
    },
  },
  {
    id: 'vodka',
    name: 'VODKA Launcher',
    category: 'tauri',
    scenarios: ['window-scaling', 'desktop-no-mod'],
    repoUrl: 'https://github.com/skuza-oss/vodka',
    platforms: ['Windows', 'Tauri', 'D3D12'],
    licenseNote: { en: 'Open source (check repo LICENSE)', 'zh-CN': '开源（以仓库 LICENSE 为准）', 'zh-TW': '開源（以倉庫 LICENSE 為準）' },
    packageStatus: 'source-build',
    summary: {
      en: 'Tauri-based Windows compatibility launcher focusing on D3D12 frame rates, VRAM stability and native DLSS Frame Generation / Reflex integration.',
      'zh-CN': '基于 Tauri 的 Windows 兼容层启动器，专注 D3D12 帧率、显存稳定性与帧生成 / Reflex 配置管理。',
      'zh-TW': '基於 Tauri 的 Windows 相容層啟動器，專注 D3D12 幀率、顯存穩定性與幀生成 / Reflex 設定管理。',
    },
  },

  // 4. Game adapters & product references
  {
    id: 'dlss5-autopilot',
    name: 'DLSS5-Autopilot',
    category: 'adapters',
    scenarios: ['singleplayer-game', 'desktop-no-mod'],
    guideSlug: 'dlss5-autopilot-dlss-5-guide',
    repoUrl: 'https://github.com/Kizzuwatnaa/DLSS5-Autopilot',
    releaseUrl: 'https://github.com/Kizzuwatnaa/DLSS5-Autopilot/releases',
    platforms: ['Windows 10/11', 'Rust binary'],
    licenseNote: { en: 'MIT (1,070+ stars verified 2027-01-01)', 'zh-CN': 'MIT 开源（1,070+ Stars）', 'zh-TW': 'MIT 開源（1,070+ Stars）' },
    packageStatus: 'upstream-releases',
    featured: true,
    summary: {
      en: 'MIT-licensed Rust desktop utility that scans installed single-player game libraries and automates OptiScaler/neural-rendering preset setup with one-click restore.',
      'zh-CN': 'MIT 协议 Rust 桌面工具，自动扫描本地单机游戏库并管理 OptiScaler / 神经渲染配置，支持一键回滚备份。',
      'zh-TW': 'MIT 授權 Rust 桌面工具，自動掃描本機單機遊戲庫並管理 OptiScaler / 神經渲染設定，支援一鍵還原備份。',
    },
  },
  {
    id: 'framegen-manager-next',
    name: 'FrameGen-Manager-Next',
    category: 'adapters',
    scenarios: ['singleplayer-game', 'desktop-no-mod'],
    guideSlug: 'framegen-manager-next-dlss-5-guide',
    repoUrl: 'https://github.com/XiaoQAQ10086/FrameGen-Manager-Next',
    releaseUrl: 'https://github.com/XiaoQAQ10086/FrameGen-Manager-Next/releases',
    platforms: ['Windows 10/11', 'Rust / Electron'],
    licenseNote: { en: 'MIT (216+ stars verified 2027-01-01)', 'zh-CN': 'MIT 开源（216+ Stars）', 'zh-TW': 'MIT 開源（216+ Stars）' },
    packageStatus: 'upstream-releases',
    featured: true,
    summary: {
      en: 'MIT-licensed Rust + Electron Windows manager coordinating multi-GPU frame generation, adaptive neural rendering presets and reversible per-game backups.',
      'zh-CN': 'MIT 协议的 Rust + Electron Windows 桌面管理器，统筹多显卡帧生成、自适应神经渲染预设与可逆游戏备份。',
      'zh-TW': 'MIT 授權的 Rust + Electron Windows 桌面管理器，統籌多顯示卡幀生成、自適應神經渲染預設與可逆遊戲備份。',
    },
  },
  {
    id: 'optiscaler-dlssnr',
    name: 'OptiScaler_DLSSNR',
    category: 'adapters',
    scenarios: ['singleplayer-game'],
    guideSlug: 'optiscaler-dlss-5-guide',
    repoUrl: 'https://github.com/Dagherbou/OptiScaler_DLSSNR',
    platforms: ['Windows', 'DX12'],
    licenseNote: { en: 'Open-source fork (check LICENSE)', 'zh-CN': '开源分支（以仓库 LICENSE 为准）', 'zh-TW': '開源分支（以倉庫 LICENSE 為準）' },
    packageStatus: 'upstream-releases',
    summary: {
      en: 'Dedicated OptiScaler fork adding experimental DLSS neural rendering hooks for DirectX 12 games.',
      'zh-CN': 'OptiScaler 的神经渲染分支，专门面向 DX12 游戏扩展神经渲染接入能力。',
      'zh-TW': 'OptiScaler 的神經渲染分支，專門面向 DX12 遊戲擴充神經渲染接入能力。',
    },
  },
  {
    id: 'dlss5-bridge',
    name: 'dlss5-bridge',
    category: 'adapters',
    scenarios: ['singleplayer-game'],
    repoUrl: 'https://github.com/NIGos/dlss5-bridge',
    platforms: ['Windows', 'DX11 / Vulkan → DX12'],
    licenseNote: { en: 'Open source (check repo LICENSE)', 'zh-CN': '开源（以仓库 LICENSE 为准）', 'zh-TW': '開源（以倉庫 LICENSE 為準）' },
    packageStatus: 'source-build',
    summary: {
      en: 'ReShade add-on bridging DirectX 11 and Vulkan titles into a private DX12 context for compatible neural rendering add-ons, with optical-flow fallback.',
      'zh-CN': 'ReShade 插件，将 DX11 / Vulkan 游戏画面桥接到私有 DX12 会话以对接神经渲染插件，并在无原生 DLSS 时提供光流回退。',
      'zh-TW': 'ReShade 插件，將 DX11 / Vulkan 遊戲畫面橋接到私有 DX12 工作階段以對接神經渲染插件，並在無原生 DLSS 時提供光流回退。',
    },
  },
  {
    id: 'amdlss5',
    name: 'AMDLSS5',
    category: 'adapters',
    scenarios: ['research-crossgpu', 'singleplayer-game'],
    repoUrl: 'https://github.com/Wehaveall/AMDLSS5',
    platforms: ['Windows', 'AMD Radeon'],
    licenseNote: { en: 'Experimental community code', 'zh-CN': '实验性社区代码', 'zh-TW': '實驗性社群程式碼' },
    packageStatus: 'source-build',
    summary: {
      en: 'Experimental community project adapting DLSS 5-style neural rendering and frame-generation paths for AMD Radeon hardware.',
      'zh-CN': '面向 AMD 显卡的实验性适配与补帧探索项目。',
      'zh-TW': '面向 AMD 顯示卡的實驗性適配與補幀探索專案。',
    },
  },
  {
    id: 'merserk-visual-enhancer',
    name: 'Merserk Visual Enhancer',
    category: 'adapters',
    scenarios: ['video-capture', 'desktop-no-mod'],
    platforms: ['Windows'],
    licenseNote: { en: 'Partially open source (reference only)', 'zh-CN': '仅部分源码公开（仅参考）', 'zh-TW': '僅部分原始碼公開（僅參考）' },
    packageStatus: 'partial-source',
    summary: {
      en: 'Commercial-style image and video enhancement product similar to Topaz; listed strictly as a product reference without redistribution.',
      'zh-CN': '类似 Topaz 的图片与视频增强产品，仅部分源码公开，本站仅作产品参考，不提供再分发下载。',
      'zh-TW': '類似 Topaz 的圖片與影片增強產品，僅部分原始碼公開，本站僅作產品參考，不提供再散布下載。',
    },
  },
  {
    id: 'dlss5-swapper',
    name: 'DLSS5-Swapper',
    category: 'adapters',
    scenarios: ['singleplayer-game'],
    platforms: ['Windows'],
    licenseNote: { en: 'Original repo unavailable during review', 'zh-CN': '复核时原仓库未能打开', 'zh-TW': '複核時原倉庫未能開啟' },
    packageStatus: 'pending-verify',
    summary: {
      en: 'Previously reviewed DLSS component manager. The original repository could not be verified on this review date, so no mirror or download link is listed.',
      'zh-CN': '此前研究过的组件切换工具，本轮复核未能打开原仓库，暂不提供未核实的镜像或下载链接。',
      'zh-TW': '先前研究過的元件切換工具，本輪複核未能開啟原倉庫，暫不提供未核實的鏡像或下載連結。',
    },
  },

  // 5. Our own open-source tools
  {
    id: 'our-compat-data',
    name: 'dlss5-compatibility-data',
    category: 'ours',
    scenarios: ['research-crossgpu'],
    repoUrl: 'https://github.com/wangsheng1991/dlss5-compatibility-data',
    platforms: ['Node 18+', 'JSON / CSV'],
    licenseNote: { en: 'CC BY 4.0 data / MIT code', 'zh-CN': 'CC BY 4.0 数据 / MIT 代码', 'zh-TW': 'CC BY 4.0 資料 / MIT 程式碼' },
    packageStatus: 'source-build',
    summary: {
      en: 'Machine-readable GPU compatibility dataset (gpus.json, gpus.csv, schema.json) with source URLs and check dates.',
      'zh-CN': '机器可读的 DLSS 5 GPU 兼容性数据集（JSON / CSV / Schema），每条记录带官方来源与复核日期。',
      'zh-TW': '機器可讀的 DLSS 5 GPU 相容性資料集（JSON / CSV / Schema），每筆紀錄附官方來源與複核日期。',
    },
  },
  {
    id: 'our-enhancer-cli',
    name: 'DLSS5 Enhance (dlss5-enhancer-cli)',
    category: 'ours',
    scenarios: ['desktop-no-mod', 'video-capture'],
    repoUrl: 'https://github.com/wangsheng1991/dlss5-enhancer-cli',
    releaseUrl: 'https://github.com/wangsheng1991/dlss5-enhancer-cli/releases/tag/v0.3.0',
    platforms: ['Windows x64 Tauri GUI (v0.3.0, 1.8 MB)', 'Windows Portable (4.5 MB)', 'Rust CLI Win/Mac/Linux'],
    licenseNote: { en: 'MIT open source (SHA256SUMS verified)', 'zh-CN': 'MIT 开源（附 SHA256SUMS 校验）', 'zh-TW': 'MIT 開源（附 SHA256SUMS 校驗）' },
    packageStatus: 'win-mac-release',
    summary: {
      en: 'Tauri 2 + pure-Rust v0.3.0 lightweight desktop GUI (1.8 MB Windows Setup / 4.5 MB portable, built-in Auto-resize >16 MP) plus 2.2 MB standalone Rust CLI.',
      'zh-CN': 'Tauri 2 + 纯 Rust v0.3.0 轻量桌面图形端（Windows 安装包仅 1.8 MB / 便携版 4.5 MB，内置超大原图自动压图）与 2.2 MB 纯 Rust 命令行核心。',
      'zh-TW': 'Tauri 2 + 純 Rust v0.3.0 輕量桌面圖形端（Windows 安裝包僅 1.8 MB / 攜帶版 4.5 MB，內建超大原圖自動縮圖）與 2.2 MB 純 Rust 命令列核心。',
    },
  },
  {
    id: 'our-visual-enhancer',
    name: 'dlss5-visual-enhancer',
    category: 'ours',
    scenarios: ['desktop-no-mod'],
    repoUrl: 'https://github.com/wangsheng1991/dlss5-visual-enhancer',
    platforms: ['Node 18+', 'Cross-platform'],
    licenseNote: { en: 'MIT zero-dependency CLI', 'zh-CN': 'MIT 零依赖开源脚本', 'zh-TW': 'MIT 零依賴開源腳本' },
    packageStatus: 'source-build',
    summary: {
      en: 'Account-free CLI helper that pulls cached before/after examples with SHA-256 hashes and builds a local compare.html.',
      'zh-CN': '免登录示例验证脚本，拉取缓存前后对比图并输出 SHA-256 与本地 compare.html。',
      'zh-TW': '免登入範例驗證腳本，拉取快取前後對比圖並輸出 SHA-256 與本機 compare.html。',
    },
  },
  {
    id: 'our-frame-redraw',
    name: 'frame-redraw',
    category: 'ours',
    scenarios: ['video-capture', 'research-crossgpu'],
    repoUrl: 'https://github.com/wangsheng1991/frame-redraw',
    platforms: ['Python', 'ONNX Runtime (planned)'],
    licenseNote: { en: 'Apache-2.0 (v0.0 scaffold)', 'zh-CN': 'Apache-2.0（v0.0 骨架）', 'zh-TW': 'Apache-2.0（v0.0 骨架）' },
    packageStatus: 'source-build',
    summary: {
      en: 'Cross-platform open image/video enhancer workbench (Real-ESRGAN ONNX CPU roadmap, permissive weights only).',
      'zh-CN': '跨平台开源图像/视频增强工作台（规划走 Real-ESRGAN ONNX CPU 路线，仅收录宽松授权权重）。',
      'zh-TW': '跨平台開源影像/影片增強工作台（規劃走 Real-ESRGAN ONNX CPU 路線，僅收錄寬鬆授權權重）。',
    },
  },
];

export const DEVELOPER_RESEARCH_PROJECTS = OPEN_SOURCE_PROJECTS.filter(p => !FLAGSHIP_APP_IDS.has(p.id));

export function getOpenSourceFaq(lang: 'en' | 'zh-CN' | 'zh-TW'): Array<[string, string]> {
  if (lang === 'zh-CN') {
    return [
      ['普通 Windows 玩家应该先装哪一款？', '如果你不想改动任何游戏文件、担心联机封号，首选 Magpie（9.6 MB 绿色版，窗口无损放大）；如果只玩离线单机想自动配置 DLSS 5 / OptiScaler，首选 DLSS5-Autopilot（20.7 MB Rust 单文件，带一键还原）；看本地视频或接主机采集卡选 Veyra-NRVideo。'],
      ['这些软件可以直接免费打包分发或自带 NVIDIA 闭源 DLL 吗？', '不能。代码开源不等于 NVIDIA 模型权重开源；本站绝不托管、打包或分发 nvngx_dlssnr.dll，也剔除了缺少明确开源协议（NOASSERTION）的仓库。所有下载按钮均直连上游官方 GitHub Releases。'],
      ['使用单机注入/代理工具会被封号吗？', '可能会。DLSS5-Autopilot、FrameGen-Manager-Next、OptiScaler 等游戏内代理工具仅限单机离线游戏；切勿在带 EAC、BattlEye、Vanguard 等反作弊的联机游戏中使用。'],
      ['不想下载任何本地软件，可以直接在线体验吗？', '可以。前往本站 DLSS 5 Visual Online 页面即可免安装体验 7 组前后对比滑块，并享每日 3 次免登录免费图片增强。'],
    ];
  }
  if (lang === 'zh-TW') {
    return [
      ['一般 Windows 玩家應該先裝哪一款？', '不想改動任何遊戲檔案、擔心連線封鎖，首選 Magpie（9.6 MB 免安裝版，視窗無損放大）；若只玩離線單機想自動配置 DLSS 5 / OptiScaler，首選 DLSS5-Autopilot（20.7 MB Rust 單檔，內建一鍵還原）；看本機影片或接主機擷取卡選 Veyra-NRVideo。'],
      ['這些軟體可以直接免費打包散布或自帶 NVIDIA 閉源 DLL 嗎？', '不行。程式碼開源不等於 NVIDIA 模型權重開源；本站絕不代管或散布 nvngx_dlssnr.dll，也排除缺少明確開源協議（NOASSERTION）的倉庫。所有下載按鈕均直連上游官方 GitHub Releases。'],
      ['使用單機注入/代理工具會被封鎖帳號嗎？', '可能會。DLSS5-Autopilot、FrameGen-Manager-Next、OptiScaler 等遊戲內代理工具僅限單機離線遊戲；切勿在帶 EAC、BattlEye、Vanguard 等反作弊的連線遊戲中使用。'],
      ['不想下載任何本機軟體，可以直接線上體驗嗎？', '可以。前往本站 DLSS 5 Visual Online 頁面即可免安裝體驗 7 組前後對比滑桿，並享每日 3 次免登入免費圖片增強。'],
    ];
  }
  return [
    ['Which Windows app should an everyday gamer install first?', 'If you want zero anti-cheat risk and zero game-file edits, start with Magpie (9.6 MB portable zip). For automated single-player setup with 1-click restore, start with DLSS5-Autopilot (20.7 MB native Rust binary). For PS5/Switch capture cards or local videos, pick Veyra-NRVideo.'],
    ['Does dlss5.app host nvngx_dlssnr.dll or bundle unlicensed repositories?', 'Never. Open-source implementation code does not make NVIDIA weights open source. We exclude NOASSERTION repositories without an explicit license, never host proprietary DLLs, and link directly to verified upstream GitHub Releases.'],
    ['Can game-hook tools trigger anti-cheat bans?', 'Yes. DLSS5-Autopilot, FrameGen-Manager-Next and OptiScaler are strictly for offline single-player games and must never be used in multiplayer titles with EAC, BattlEye or Vanguard anti-cheat.'],
    ['Can I test visual enhancement without installing anything on Windows?', 'Yes. Open DLSS 5 Visual Online to test 7 interactive before/after sliders and 3 free no-login browser runs per day.'],
  ];
}
