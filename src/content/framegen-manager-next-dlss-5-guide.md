---
title: "FrameGen-Manager-Next Guide: Multi-GPU Deployment, Backups & Limits"
title_cn: "FrameGen-Manager-Next 指南：多卡帧生成与 DLSS 5 部署、备份回滚与边界"
description: "Overview of XiaoQAQ10086/FrameGen-Manager-Next, a Rust and Electron rewrite for managing frame-generation and DLSS 5 components with backup/rollback and anti-cheat rules."
description_cn: "解析 MIT 开源项目 XiaoQAQ10086/FrameGen-Manager-Next（Rust + Electron 重写）如何管理多卡帧生成、ANR 与 DLSS 5 组件部署及备份回滚，并明确边界。"
date: "2026-12-25"
reviewed: "2026-12-25"
og_image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=1600"
counterpart: "https://www.dlss5.app/en/open-source"
tags: "framegen-manager-next, frame generation, anr, dlss 5 manager, windows utility"
---

<!-- ============================================================
     ENGLISH VERSION
     ============================================================ -->

# What FrameGen-Manager-Next Is Built For

[XiaoQAQ10086/FrameGen-Manager-Next](https://github.com/XiaoQAQ10086/FrameGen-Manager-Next) is an MIT-licensed Windows desktop manager (recorded at 193 GitHub stars on 2026-12-23), rewritten from scratch in **Rust and Electron** as the successor to the older `FrameGen-Manager`. Rather than acting as a renderer itself, it focuses on **safe deployment, configuration, backup and rollback** of frame-generation and rendering add-on components inside local game folders.

## Core Capabilities Listed Upstream

- **Multi-vendor deployment profiles:** Organizes workflows covering RTX 20–50 Series frame-generation and DLSS 5 options, alongside ANR frame-generation profiles targeting GTX 16, RTX 20–50, AMD RX 5000–9000 and Intel Arc GPUs.
- **Component management:** Coordinates deployment of community components such as Frayxel, Smooth Motion, DLSS 5, ANR and REFramework into scanned or manually added game directories.
- **Checksum-backed rollback & cleanup:** Backs up original game files before changes so users can restore across modules and remove deployed artifacts without leftover clutter.

## Essential Boundaries & Safety Rules

1. **Manager ≠ renderer:** FrameGen-Manager-Next manages files and configs; actual rendering behavior and stability still depend on each game, GPU driver and underlying component.
2. **Single-player only:** Modifying game directories or graphics DLLs can trip multiplayer anti-cheat systems and cause account bans. Always verify single-player scope first.
3. **Separate licenses for third-party components:** The repository's MIT license covers the manager app itself. Do not treat it as a license to redistribute proprietary NVIDIA DLLs or third-party binaries. `dlss5.app` never hosts closed-source DLL files.
4. **Verify official hardware support separately:** Check official model status inside the [supported cards checker](/en/supported-cards), compare specs in [GPU Compare](/en/compare), and track game confirmations in the [DLSS 5 Games Compatibility Tracker](/en/games).

## Explore More Tools or Try Online

See our full curated directory in the [DLSS 5 Open-Source Windows Hub](/en/open-source) — including [DLSS5-Autopilot](/en/blog/dlss5-autopilot-dlss-5-guide) and [OptiScaler](/en/blog/optiscaler-dlss-5-guide) — or open [DLSS 5 Visual Online](/en/visual-enhancer) to test visual enhancement directly in the browser with zero local setup.

<!-- ============================================================
     CHINESE VERSION (中文版)
     ============================================================ -->

# FrameGen-Manager-Next 的定位是什么

[XiaoQAQ10086/FrameGen-Manager-Next](https://github.com/XiaoQAQ10086/FrameGen-Manager-Next) 是采用 MIT 协议的开源 Windows 桌面管理工具（2026-12-23 雷达快照为 193 stars），基于 **Rust + Electron** 从零重写，用于取代早期的 `FrameGen-Manager`。它本身并不是帧生成渲染器，而是专注于本地游戏目录中各类帧生成与神经渲染组件的**安全部署、参数配置、备份与回滚清理**。

## 上游列出的核心能力

- **跨厂商多代显卡部署**：涵盖 RTX 20–50 系列帧生成与 DLSS 5 部署配置，同时提供面向 GTX 16、RTX 20–50、AMD RX 5000–9000 与 Intel Arc 全系的 ANR 帧生成配置。
- **统一组件管理**：支持扫描游戏库或手动添加目录，管理 Frayxel、Smooth Motion、DLSS 5、ANR、REFramework 等社区组件的部署。
- **备份回滚与无残留清理**：部署前基于校验与备份保留原始文件，支持跨模块一键还原与彻底清理。

## 必须注意的 4 条使用边界

1. **管理器 ≠ 渲染器**：实际画质、帧率与稳定性仍取决于目标游戏、显卡驱动与底层注入组件本身。
2. **仅限单机游戏**：改动游戏目录或图形库可能触发联机反作弊导致封号，切勿用于受保护的多人网游。
3. **第三方组件协议独立**：仓库 MIT 协议仅覆盖管理器本身，不代表可以打包分发 NVIDIA 闭源 DLL 或第三方组件。本站（`dlss5.app`）不托管任何闭源 DLL。
4. **区分官方支持与社区扩展**：请先在 [支持显卡检测器](/zh-CN/supported-cards) 核对官方型号状态、在 [显卡对比工具](/zh-CN/compare) 查看规格差异，并在 [DLSS 5 游戏兼容性追踪表](/zh-CN/games) 追踪确认游戏名单。

## 更多工具与在线免安装入口

完整项目索引见 [DLSS 5 开源生态与 Windows 资源下载中心](/zh-CN/open-source)（可配合阅读 [DLSS5-Autopilot 指南](/zh-CN/blog/dlss5-autopilot-dlss-5-guide) 与 [OptiScaler 指南](/zh-CN/blog/optiscaler-dlss-5-guide)）。不想折腾本地游戏目录，直接打开 [DLSS 5 Visual Online](/zh-CN/visual-enhancer) 即可在浏览器体验前后对比与图片增强。
