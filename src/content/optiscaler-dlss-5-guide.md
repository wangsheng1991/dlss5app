---
title: "OptiScaler & DLSS 5 Guide: Upscaling Proxy, Motion Vectors & Limits"
title_cn: "OptiScaler 与 DLSS 5 指南：超分代理、运动向量与使用边界"
description: "How OptiScaler and its OptiScaler_DLSSNR fork bridge DLSS, FSR and XeSS in compatible games, plus anti-cheat rules, license boundaries and browser alternatives."
description_cn: "详解 OptiScaler 及 OptiScaler_DLSSNR 分支如何利用游戏运动向量与深度信息桥接超分与补帧，并明确联机反作弊与授权边界。"
date: "2026-12-22"
reviewed: "2026-12-22"
og_image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=1600"
counterpart: "https://www.dlss5.app/en/open-source"
tags: "optiscaler, optiscaler dlssnr, dlss 5, upscaling proxy, frame generation"
---

<!-- ============================================================
     ENGLISH VERSION
     ============================================================ -->

# What OptiScaler Actually Does

[OptiScaler](https://github.com/optiscaler/OptiScaler) is an open-source upscaling and frame-generation proxy for Windows PC games. Instead of rewriting a game engine, it intercepts compatible upscaler calls (such as DLSS, FSR or XeSS) and routes them using the motion vectors and depth buffers the game already provides.

A dedicated community fork, [OptiScaler_DLSSNR](https://github.com/Dagherbou/OptiScaler_DLSSNR), extends this proxy architecture with experimental hooks for DirectX 12 neural rendering workflows.

## What OptiScaler Is — and Is Not

- **What it is:** An open-source bridge layer maintained by the community on GitHub, best suited for single-player PC games that already expose compatible upscaling inputs.
- **What it is not:** An official NVIDIA runtime, a universal enabler for unsupported games, or a distribution channel for proprietary NVIDIA binaries. `dlss5.app` does not host or bundle `nvngx_dlssnr.dll` or any closed-source DLL.

## Key Requirements & Risks

1. **Single-player only:** Proxy DLL hooks modify how a game loads graphics libraries. Never use OptiScaler or similar wrappers in multiplayer games protected by anti-cheat systems.
2. **Game compatibility matters:** Motion vectors and depth buffers determine output stability. Check our [DLSS 5 Games Compatibility Tracker](/en/games) to separate official native integrations from community workarounds.
3. **Hardware boundaries:** Official in-game DLSS 5 support remains scoped to RTX 50 Series Blackwell hardware; check your exact model in the [supported cards checker](/en/supported-cards).

## Where to Download Safely

Always grab builds from the verified upstream [OptiScaler Releases](https://github.com/optiscaler/OptiScaler/releases) page, check the repository's `LICENSE`, and browse our full index inside the [DLSS 5 Open-Source Windows Hub](/en/open-source).

## Want Zero Setup? Try It in Your Browser

If you only want to test visual enhancement or DLSS 5-inspired lighting and material redraws without touching game files, open [DLSS 5 Visual Online](/en/visual-enhancer) to drag 7 interactive before/after comparisons or enhance your own image directly in the browser.

<!-- ============================================================
     CHINESE VERSION (中文版)
     ============================================================ -->

# OptiScaler 究竟解决什么问题

[OptiScaler](https://github.com/optiscaler/OptiScaler) 是面向 Windows PC 游戏的开源超分与补帧代理框架。它不需要重写游戏引擎，而是拦截兼容游戏已有的超分接口调用，再利用游戏自身提供的运动向量与深度信息，将调用桥接到 DLSS、FSR 或 XeSS 等管线。

社区分支 [OptiScaler_DLSSNR](https://github.com/Dagherbou/OptiScaler_DLSSNR) 则在此基础上增加了面向 DirectX 12 神经渲染工作流的实验性接入。

## 它是什么，不是什么

- **它是**：由 GitHub 社区维护的开源桥接层，适合本身已暴露超分输入的单机 PC 游戏。
- **它不是**：NVIDIA 官方运行时，也不是适用于所有游戏的万能开关。本站（`dlss5.app`）不托管、也不打包分发 `nvngx_dlssnr.dll` 或任何闭源二进制文件。

## 使用前必须注意的 3 条边界

1. **仅限单机游戏**：代理 DLL 会干预图形库加载流程，切勿在带反作弊的多人联机游戏中使用，以免触发封号。
2. **依赖游戏原生数据**：画面稳定性取决于游戏提供的运动向量与深度信息。你可以先在 [DLSS 5 游戏兼容性追踪表](/zh-CN/games) 区分哪些是官方原生上线、哪些仅是社区折腾。
3. **显卡支持边界**：官方游戏内 DLSS 5 目前仍以 RTX 50 系列（Blackwell）为已确认范围，请到 [支持显卡检测器](/zh-CN/supported-cards) 核对你的具体型号。

## 安全下载与资源索引

请始终前往上游 [OptiScaler Releases](https://github.com/optiscaler/OptiScaler/releases) 获取版本并核对仓库 `LICENSE`。更多实时框架、独立推理与桌面工具已统一收录在 [DLSS 5 开源生态与 Windows 资源下载中心](/zh-CN/open-source)。

## 不想折腾游戏文件？直接在线体验

如果你只是想体验画质增强或光影材质重绘效果，不想修改任何游戏目录，可以直接打开 [DLSS 5 Visual Online](/zh-CN/visual-enhancer)，免安装拖动 7 组前后对比滑块或处理自己的图片。
