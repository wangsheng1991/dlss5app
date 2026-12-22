---
title: "Veyra-NRVideo Guide: Real-Time Capture & Video Enhancement"
title_cn: "Veyra-NRVideo 指南：主机采集卡、视频与串流实时画质增强"
description: "Overview of Veyra-NRVideo (Likely7/Veyra-NRVideo), its DirectX 12 video and console capture enhancement pipeline, honest license limits and browser alternatives."
description_cn: "介绍开源项目 Veyra-NRVideo（Likely7/Veyra-NRVideo）的 DirectX 12 视频、主机采集卡与串流实时增强管线，以及授权边界与在线替代入口。"
date: "2026-12-22"
reviewed: "2026-12-22"
og_image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1600"
counterpart: "https://www.dlss5.app/en/open-source"
tags: "veyra nrvideo, dlss 5 video, capture card upscaling, real-time video enhancement"
---

<!-- ============================================================
     ENGLISH VERSION
     ============================================================ -->

# Why Veyra-NRVideo Stands Out

Unlike in-game DLL proxies, [Veyra-NRVideo](https://github.com/Likely7/Veyra-NRVideo) operates outside the game process. It is a Windows DirectX 12 video player and real-time capture enhancement pipeline built for three practical scenarios:

1. **Console capture feeds** (such as PS5 HDMI capture cards)
2. **Local video playback and image viewing**
3. **Live streaming and screen sources**

By combining AI super resolution, frame generation and neural rendering stages inside its own D3D12 pipeline, it provides a clean blueprint for building real-time video enhancement apps without hooking game executables.

## Key Advantages Over Game Injectors

- **No anti-cheat conflicts:** Because it enhances video or capture output rather than modifying a game binary, it avoids direct DLL injection into multiplayer titles.
- **Reproducible pipeline:** Useful for developers studying how to wire super resolution and frame generation around live video buffers on Windows.

## Important License & Binary Boundaries

Veyra-NRVideo's source code does **not** grant open-source rights to NVIDIA proprietary model weights or DLLs. Always review the upstream repository license and check the official [Veyra-NRVideo Releases](https://github.com/Likely7/Veyra-NRVideo/releases) page rather than downloading repacked mirrors from unknown sites.

Compare this real-time path against offline Studio requirements on our [Studio requirements page](/en/studio), or explore all 21 indexed projects in the [DLSS 5 Open-Source Windows Hub](/en/open-source).

## Prefer Instant Browser Enhancement for Still Frames?

If you want to preview lighting, material and edge enhancement on still game frames or photos right now without installing Windows capture software, try [DLSS 5 Visual Online](/en/visual-enhancer) directly in your browser.

<!-- ============================================================
     CHINESE VERSION (中文版)
     ============================================================ -->

# 为什么 Veyra-NRVideo 值得重点关注

与直接钩子注入游戏进程的工具不同，[Veyra-NRVideo](https://github.com/Likely7/Veyra-NRVideo) 运行在游戏进程之外。它是一个面向 Windows 的 DirectX 12 视频播放器与实时采集增强管线，主要覆盖三类实用场景：

1. **主机采集卡画面**（例如 PS5 等 HDMI 采集输入）
2. **本地视频播放与图片预览**
3. **实时串流与屏幕画面增强**

它把 AI 超分、插帧与神经渲染串联在独立的 D3D12 管线里，非常适合想研究“不修改游戏本体也能做实时画质增强”的开发者。

## 相比游戏内注入工具的优势

- **不触发游戏文件修改风险**：处理的是视频流或采集卡画面，不往联机游戏目录塞代理 DLL。
- **清晰的管线参考价值**：非常适合作为视频/采集卡类桌面产品架构的参考实现。

## 授权与闭源组件边界

Veyra-NRVideo 仓库代码开源，**不代表** NVIDIA 闭源模型权重或官方 DLL 开源。下载前请核对仓库协议，并优先使用上游 [Veyra-NRVideo Releases](https://github.com/Likely7/Veyra-NRVideo/releases)，避免下载来源不明的二次打包镜像。

如需对照离线桌面处理门槛，可查看 [Studio 运行要求](/zh-CN/studio)；完整项目列表见 [DLSS 5 开源生态与 Windows 资源下载中心](/zh-CN/open-source)。

## 只想先在浏览器处理静态图片或游戏截图？

不需要搭建 D3D12 视频管线：直接打开 [DLSS 5 Visual Online](/zh-CN/visual-enhancer)，即可体验 7 组前后对比滑块并上传图片处理下载。
