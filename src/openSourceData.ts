export const OPEN_SOURCE_REVIEWED_DATE = '2027-01-01';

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

export type PackageStatus =
  | 'upstream-releases'
  | 'source-build'
  | 'mac-release'
  | 'win-mac-release'
  | 'partial-source'
  | 'pending-verify';

export interface OpenSourceProject {
  id: string;
  name: string;
  category: ProjectCategory;
  scenarios: WindowsScenarioId[];
  guideSlug?: string;
  repoUrl?: string;
  releaseUrl?: string;
  platforms: string[];
  licenseNote: { en: string; 'zh-CN': string; 'zh-TW': string };
  packageStatus: PackageStatus;
  featured?: boolean;
  summary: { en: string; 'zh-CN': string; 'zh-TW': string };
  caveat?: { en: string; 'zh-CN': string; 'zh-TW': string };
}

export interface WindowsScenarioCard {
  id: WindowsScenarioId;
  title: { en: string; 'zh-CN': string; 'zh-TW': string };
  desc: { en: string; 'zh-CN': string; 'zh-TW': string };
}

export const WINDOWS_SCENARIOS: WindowsScenarioCard[] = [
  {
    id: 'singleplayer-game',
    title: {
      en: 'Single-Player Game Hooks',
      'zh-CN': '单机游戏注入与补帧',
      'zh-TW': '單機遊戲注入與補幀',
    },
    desc: {
      en: 'OptiScaler, Autopilot & FrameGen managers for offline games.',
      'zh-CN': 'OptiScaler、Autopilot、FrameGen 管理器（仅限单机）。',
      'zh-TW': 'OptiScaler、Autopilot、FrameGen 管理器（僅限單機）。',
    },
  },
  {
    id: 'window-scaling',
    title: {
      en: 'Window Scaling (No Mod)',
      'zh-CN': '窗口无损放大（免改文件）',
      'zh-TW': '視窗無損放大（免改檔案）',
    },
    desc: {
      en: 'Scale windowed games & players without injecting DLLs.',
      'zh-CN': 'Magpie 等工具直接缩放任意窗口，不改动游戏目录。',
      'zh-TW': 'Magpie 等工具直接縮放任意視窗，不改動遊戲目錄。',
    },
  },
  {
    id: 'video-capture',
    title: {
      en: 'Local Video & Capture Cards',
      'zh-CN': '本地视频与采集卡增强',
      'zh-TW': '本機影片與擷取卡增強',
    },
    desc: {
      en: 'Veyra-NRVideo, DLSS5 Video Player & player scaling.',
      'zh-CN': '面向 PS5/Switch 采集卡、本地 MP4/MKV 与串流。',
      'zh-TW': '面向 PS5/Switch 擷取卡、本機 MP4/MKV 與串流。',
    },
  },
  {
    id: 'desktop-no-mod',
    title: {
      en: 'Standalone Desktop Apps',
      'zh-CN': '独立桌面工具（脱离游戏）',
      'zh-TW': '獨立桌面工具（脫離遊戲）',
    },
    desc: {
      en: 'Tauri & Electron apps for image/folder workflows on Windows.',
      'zh-CN': '脱离游戏运行的 Tauri / Electron 图片与配置桌面端。',
      'zh-TW': '脫離遊戲執行的 Tauri / Electron 圖片與設定桌面端。',
    },
  },
  {
    id: 'research-crossgpu',
    title: {
      en: 'AMD / Intel / PyTorch Research',
      'zh-CN': 'AMD / Intel / 开源推理研究',
      'zh-TW': 'AMD / Intel / 開源推論研究',
    },
    desc: {
      en: 'Vulkan, PyTorch, ONNX & MLX neural-rendering codebases.',
      'zh-CN': 'Vulkan、PyTorch、ONNX 与 MLX 跨硬件独立推理复现。',
      'zh-TW': 'Vulkan、PyTorch、ONNX 與 MLX 跨硬體獨立推論復現。',
    },
  },
];

export const CATEGORY_LABELS: Record<
  ProjectCategory,
  { en: string; 'zh-CN': string; 'zh-TW': string }
> = {
  realtime: {
    en: 'Real-Time Game & Video Frameworks',
    'zh-CN': '实时游戏与视频增强框架',
    'zh-TW': '即時遊戲與影片增強框架',
  },
  inference: {
    en: 'Standalone Model Inference & Research',
    'zh-CN': 'DLSS 5 模型独立推理与二次开发',
    'zh-TW': 'DLSS 5 模型獨立推論與二次開發',
  },
  tauri: {
    en: 'Tauri Standalone Desktop Apps',
    'zh-CN': 'Tauri 独立桌面应用',
    'zh-TW': 'Tauri 獨立桌面應用',
  },
  adapters: {
    en: 'Game Adapters & Product References',
    'zh-CN': '游戏适配分支与产品参考',
    'zh-TW': '遊戲適配分支與產品參考',
  },
  ours: {
    en: 'Our Open-Source Tools',
    'zh-CN': '本团队开源工具',
    'zh-TW': '本團隊開源工具',
  },
};

export const PACKAGE_STATUS_LABELS: Record<
  PackageStatus,
  { en: string; 'zh-CN': string; 'zh-TW': string }
> = {
  'upstream-releases': {
    en: 'Upstream GitHub Releases',
    'zh-CN': '上游 GitHub Releases',
    'zh-TW': '上游 GitHub Releases',
  },
  'source-build': {
    en: 'Source / CI Windows build',
    'zh-CN': '源码 / Windows CI 构建',
    'zh-TW': '原始碼 / Windows CI 建置',
  },
  'mac-release': {
    en: 'Release available (macOS)',
    'zh-CN': '已有 Release（macOS）',
    'zh-TW': '已有 Release（macOS）',
  },
  'win-mac-release': {
    en: 'Release available (Windows + macOS)',
    'zh-CN': '已有 Release（Windows + macOS）',
    'zh-TW': '已有 Release（Windows + macOS）',
  },
  'partial-source': {
    en: 'Partial source only',
    'zh-CN': '仅部分源码公开',
    'zh-TW': '僅部分原始碼公開',
  },
  'pending-verify': {
    en: 'Repo URL pending verification',
    'zh-CN': '原仓库待复核',
    'zh-TW': '原倉庫待複核',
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
    licenseNote: { en: 'Open source (check repo LICENSE)', 'zh-CN': '开源（以仓库 LICENSE 为准）', 'zh-TW': '開源（以倉庫 LICENSE 為準）' },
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
    licenseNote: { en: 'Open source (check repo LICENSE)', 'zh-CN': '开源（以仓库 LICENSE 为准）', 'zh-TW': '開源（以倉庫 LICENSE 為準）' },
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
    licenseNote: { en: 'Open source (upstream Blinue/Magpie)', 'zh-CN': '开源（上游 Blinue/Magpie）', 'zh-TW': '開源（上游 Blinue/Magpie）' },
    packageStatus: 'upstream-releases',
    featured: true,
    summary: {
      en: 'Lightweight Windows window upscaler. Community experimental forks (such as Shangyuwang11/DLSS5-AnyWindow and A-ENTROPY/magpie-dlss5-amd) explore DLSS-style neural rendering directly on game windows.',
      'zh-CN': '轻量级 Windows 窗口放大框架；社区实验分支（如 Shangyuwang11/DLSS5-AnyWindow）正在探索面向任意游戏窗口的实时增强与补帧，直接对标 Lossless Scaling。',
      'zh-TW': '輕量級 Windows 視窗放大框架；社群實驗分支（如 Shangyuwang11/DLSS5-AnyWindow）正探索針對任意遊戲視窗的即時增強與補幀，直接對標 Lossless Scaling。',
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
    name: 'DLSS5-Pytorch (dlssnr-pytorch)',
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
    name: 'DLSSNR-AMD (DLSS-NR-on-AMD)',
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
    platforms: ['Windows 10/11', 'Steam / Epic / GOG scan'],
    licenseNote: { en: 'MIT open source (1,070+ stars verified 2027-01-01)', 'zh-CN': 'MIT 开源（2027-01-01 核验 1,070+ Stars）', 'zh-TW': 'MIT 開源（2027-01-01 核驗 1,070+ Stars）' },
    packageStatus: 'upstream-releases',
    featured: true,
    summary: {
      en: 'MIT-licensed Windows desktop utility that scans installed single-player game libraries and automates OptiScaler/neural-rendering preset setup with one-click restore.',
      'zh-CN': 'MIT 协议 Windows 桌面工具，自动扫描本地单机游戏库并管理 OptiScaler / 神经渲染配置，支持一键回滚备份。',
      'zh-TW': 'MIT 授權 Windows 桌面工具，自動掃描本機單機遊戲庫並管理 OptiScaler / 神經渲染設定，支援一鍵還原備份。',
    },
    caveat: {
      en: 'Single-player only. Never enable injection hooks on anti-cheat multiplayer titles; does not bundle NVIDIA DLLs.',
      'zh-CN': '仅限单机游戏；切勿对带反作弊的联机游戏启用注入，工具本身不捆绑 NVIDIA 官方闭源 DLL。',
      'zh-TW': '僅限單機遊戲；切勿對帶反作弊的連線遊戲啟用注入，工具本身不捆綁 NVIDIA 官方閉源 DLL。',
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
    licenseNote: { en: 'MIT open source (216+ stars verified 2027-01-01)', 'zh-CN': 'MIT 开源（2027-01-01 核验 216+ Stars）', 'zh-TW': 'MIT 開源（2027-01-01 核驗 216+ Stars）' },
    packageStatus: 'upstream-releases',
    featured: true,
    summary: {
      en: 'MIT-licensed Rust + Electron Windows manager coordinating multi-GPU frame generation, adaptive neural rendering presets and reversible per-game backups.',
      'zh-CN': 'MIT 协议的 Rust + Electron Windows 桌面管理器，统筹多显卡帧生成、自适应神经渲染预设与可逆游戏备份。',
      'zh-TW': 'MIT 授權的 Rust + Electron Windows 桌面管理器，統籌多顯示卡幀生成、自適應神經渲染預設與可逆遊戲備份。',
    },
    caveat: {
      en: 'Use only with offline single-player games and verify SHA-256 checksums on upstream Releases.',
      'zh-CN': '仅用于离线单机游戏，下载上游 Releases 时建议核对 SHA-256 校验值。',
      'zh-TW': '僅用於離線單機遊戲，下載上游 Releases 時建議核對 SHA-256 校驗值。',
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
    name: 'dlss5-enhancer-cli',
    category: 'ours',
    scenarios: ['desktop-no-mod', 'video-capture'],
    repoUrl: 'https://github.com/wangsheng1991/dlss5-enhancer-cli',
    releaseUrl: 'https://github.com/wangsheng1991/dlss5-enhancer-cli/releases/tag/v0.1.1',
    platforms: ['Windows x64 .exe (v0.1.1)', 'macOS .dmg (v0.1.0)', 'Node 18+'],
    licenseNote: { en: 'Open source CLI + Electron desktop (unsigned previews)', 'zh-CN': '开源 CLI + Electron 桌面版（未签名预览）', 'zh-TW': '開源 CLI + Electron 桌面版（未簽章預覽）' },
    packageStatus: 'win-mac-release',
    summary: {
      en: 'Batch folder CLI and Electron desktop client with verified Windows x64 NSIS installer (v0.1.1, SHA-256 checksum & automated smoke check) and macOS Intel DMG (v0.1.0).',
      'zh-CN': '支持文件夹批量增强与前后对比 HTML 导出的命令行与 Electron 桌面版：已发布 Windows x64 安装包（v0.1.1，附 SHA-256 与 CI 冒烟校验）与 macOS Intel DMG（v0.1.0）。',
      'zh-TW': '支援資料夾批次增強與前後對比 HTML 匯出的命令列與 Electron 桌面版：已發布 Windows x64 安裝包（v0.1.1，附 SHA-256 與 CI 冒煙校驗）與 macOS Intel DMG（v0.1.0）。',
    },
    caveat: {
      en: 'Unsigned previews may trigger OS SmartScreen warnings; cloud processing uses the website API and credits (not offline RTX inference).',
      'zh-CN': '未签名预览版可能触发系统安全提示；云端处理复用网站 API 与额度（非离线 RTX 推理）。',
      'zh-TW': '未簽章預覽版可能觸發系統安全提示；雲端處理複用網站 API 與額度（非離線 RTX 推論）。',
    },
  },
  {
    id: 'our-visual-enhancer',
    name: 'dlss5-visual-enhancer',
    category: 'ours',
    scenarios: ['desktop-no-mod'],
    repoUrl: 'https://github.com/wangsheng1991/dlss5-visual-enhancer',
    platforms: ['Node 18+', 'Cross-platform'],
    licenseNote: { en: 'Open source (no dependencies)', 'zh-CN': '零依赖开源脚本', 'zh-TW': '零依賴開源腳本' },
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

export function getOpenSourceFaq(lang: 'en' | 'zh-CN' | 'zh-TW'): Array<[string, string]> {
  if (lang === 'zh-CN') {
    return [
      ['这些项目都是开源且可以直接免费打包给 Windows 用户下载吗？', '不是所有项目都允许随意再分发。开源实现代码 ≠ NVIDIA 模型权重开源；部分项目使用 GPL-3.0（分发二进制须同步提供源码），还有部分仅部分源码公开或缺少明确开源协议（本站不收录无协议仓库作为下载推荐）。我们只链接上游官方 GitHub Releases，或为授权清晰且不含闭源 DLL 的项目构建透明包。'],
      ['这个资源集合站会托管或分发 nvngx_dlssnr.dll 吗？', '不会。本站绝不托管、打包或分发任何 NVIDIA 闭源二进制文件或未授权权重。'],
      ['使用游戏内注入/代理工具会被封号吗？', '可能会。OptiScaler、DLSS5-Autopilot、FrameGen-Manager-Next 与 ReShade 桥接等代理工具仅限单机游戏；请勿在带内核级或在线反作弊的多人联机游戏中使用。'],
      ['不想折腾本地环境和显卡，可以直接在线体验吗？', '可以。前往本站的 DLSS 5 Visual Online 或视频增强页即可免安装直接在浏览器体验前后对比和每日免费在线增强。'],
    ];
  }
  if (lang === 'zh-TW') {
    return [
      ['這些專案都是開源且可以直接免費打包給 Windows 使用者下載嗎？', '並非所有專案都允許隨意再散布。開源程式碼 ≠ NVIDIA 模型權重開源；部分專案採用 GPL-3.0（散布二進位須同步提供原始碼），另有部分僅部分原始碼公開或缺少明確開源協議（本站不收錄無協議倉庫作為下載推薦）。我們只連結上游官方 GitHub Releases，或為授權清晰且不含閉源 DLL 的專案提供透明打包。'],
      ['這個資源集合站會代管或散布 nvngx_dlssnr.dll 嗎？', '不會。本站絕不代管、打包或散布任何 NVIDIA 閉源二進位檔或未授權權重。'],
      ['使用遊戲內注入/代理工具會被封鎖帳號嗎？', '可能會。OptiScaler、DLSS5-Autopilot、FrameGen-Manager-Next 與 ReShade 橋接等代理工具僅限單機遊戲；請勿在帶反作弊的多人連線遊戲中使用。'],
      ['不想折騰本機環境和顯示卡，可以直接線上體驗嗎？', '可以。前往本站的 DLSS 5 Visual Online 或影片增強頁即可免安裝直接在瀏覽器體驗前後對比與每日免費線上增強。'],
    ];
  }
  return [
    ['Can every project here be freely bundled as a Windows installer?', 'No. Open-source implementation code does not mean NVIDIA model weights are open source. GPL-3.0 binaries require corresponding source code, and repositories without an explicit license (NOASSERTION) are excluded from download recommendations. We link verified upstream GitHub Releases and only bundle permissively licensed tools without proprietary DLLs.'],
    ['Does dlss5.app host or redistribute nvngx_dlssnr.dll?', 'No. We never host, bundle or redistribute proprietary NVIDIA DLLs or unlicensed model weights.'],
    ['Can game-hook tools trigger anti-cheat bans?', 'Yes. Proxy DLL and manager tools such as OptiScaler, DLSS5-Autopilot, FrameGen-Manager-Next and ReShade bridges are for single-player games only and must not be used in multiplayer titles with anti-cheat.'],
    ['Can I try visual or video keyframe enhancement online without installing anything?', 'Yes. Open our DLSS 5 Visual Online or DLSS 5 Video Enhancer pages to test built-in sliders and browser processing immediately.'],
  ];
}
