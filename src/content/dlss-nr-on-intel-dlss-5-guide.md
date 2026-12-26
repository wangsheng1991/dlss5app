---
title: "dlss-nr-on-intel Guide: Running DLSS-NR on Intel Arc XMX via Vulkan"
title_cn: "dlss-nr-on-intel 指南：在 Intel Arc XMX 上通过 Vulkan 运行 DLSS-NR 实验"
description: "How Uzbekunknown/dlss-nr-on-intel reimplements DLSS Neural Rendering on Intel Arc GPUs using Vulkan cooperative matrix instructions, plus honest performance and license limits."
description_cn: "详解 Apache-2.0 项目 Uzbekunknown/dlss-nr-on-intel 如何通过 Vulkan cooperative matrix 在 Intel Arc XMX 上复现 DLSS-NR 推理，以及性能开销与授权边界。"
date: "2026-12-25"
reviewed: "2026-12-25"
og_image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&q=80&w=1600"
counterpart: "https://www.dlss5.app/en/open-source"
tags: "dlss-nr-on-intel, intel arc, xmx, vulkan cooperative matrix, neural rendering research"
---

<!-- ============================================================
     ENGLISH VERSION
     ============================================================ -->

# What dlss-nr-on-intel Proves — and What It Doesn't

[Uzbekunknown/dlss-nr-on-intel](https://github.com/Uzbekunknown/dlss-nr-on-intel) is an Apache-2.0 research project (recorded at 121 GitHub stars on 2026-12-23) that runs a reimplemented DLSS Neural Rendering (NR) inference pass directly on **Intel Arc** GPUs without CUDA or NVIDIA's NGX runtime. Instead of calling proprietary NVIDIA libraries, it targets Intel XMX matrix engines via Vulkan (`VK_KHR_cooperative_matrix`, FP16 compute with FP32 accumulation) and hooks `vkQueuePresentKHR` to intercept compatible Vulkan frames.

The repository explicitly ships **code only — no NVIDIA binaries and no model weights**. Users studying the project must supply weights from software they are legally entitled to use.

## Honest Performance Expectations

This project is a **technical proof of concept**, not a free FPS boost:

- **Compute tax, not speedup:** As the repository notes, running a heavy neural rendering network adds GPU cost instead of increasing frame rate.
- **Integrated Arc / handheld figures (author & community reported):** On Intel Core Ultra integrated graphics such as Arc 140V (Xe2), community tests report roughly 3–5 FPS at 720p in titles like *Tekken 7* and *Dead or Alive 5 Last Round*, climbing near ~10 FPS only at heavily downscaled resolutions (such as 640×360). Treat these as community-reported experiments, not `dlss5.app` local benchmarks.
- **Desktop Battlemage vs. Alchemist:** Xe2-based Battlemage cards (such as Arc B580/B570) map more naturally to cooperative matrix instructions than older Alchemist (A-series) GPUs, which rely on ongoing compatibility/fallback work.

## Critical Licensing & Hardware Boundaries

- **Code open source ≠ weights open source:** Apache-2.0 covers only the project's Vulkan/shader source code. `dlss5.app` never hosts, mirrors or distributes `nvngx_dlssnr.dll` or extracted model weights.
- **Compare cross-vendor research paths:** Read our [DLSSNR-AMD Vulkan Inference Guide](/en/blog/dlssnr-amd-vulkan-inference-guide) for Radeon experiments and [DLSS5-Pytorch Guide](/en/blog/dlss5-pytorch-neural-rendering-guide) for Python architecture study, or browse the full [DLSS 5 Open-Source Windows Hub](/en/open-source).
- **Check official GPU scope:** Cross-vendor community projects do not alter official NVIDIA hardware confirmation. Check your card in the [supported cards checker](/en/supported-cards) or test static visual comparisons immediately in [DLSS 5 Visual Online](/en/visual-enhancer).

<!-- ============================================================
     CHINESE VERSION (中文版)
     ============================================================ -->

# dlss-nr-on-intel 证明了什么，又没做到什么

[Uzbekunknown/dlss-nr-on-intel](https://github.com/Uzbekunknown/dlss-nr-on-intel) 是一个 Apache-2.0 协议的实验性开源项目（2026-12-23 雷达快照为 121 stars），目标是在不依赖 CUDA 或 NVIDIA NGX 运行时的前提下，直接在 **Intel Arc** 显卡上执行复现的 DLSS 神经渲染（NR）推理 pass。它通过 Vulkan 的 `VK_KHR_cooperative_matrix` 扩展调用 Intel XMX 矩阵引擎（FP16 计算 + FP32 累加），并挂钩 `vkQueuePresentKHR` 处理兼容的 Vulkan 帧。

该仓库明确声明**仅包含源代码，不包含任何 NVIDIA 二进制文件与模型权重**。

## 真实性能预期：这是研究验证，不是免费提帧

- **增加算力开销而非提帧**：仓库作者明确指出，运行重型神经渲染网络会消耗额外 GPU 算力，降低而非提高帧率。
- **核显 / 掌机实测口径（作者与社区报告，非本站实测）**：在 Intel Core Ultra 集成显卡 Arc 140V（Xe2）上，社区反馈《Tekken 7》《Dead or Alive 5 Last Round》在 720p 下约 3–5 FPS，大幅降分辨率至 640×360 左右才接近 10 FPS。
- **Battlemage 与 Alchemist 差异**：基于 Xe2 架构的 Battlemage（如 Arc B580/B570）对 cooperative matrix 指令映射更直接；早期 Alchemist（A 系列）仍依赖兼容与回退路径的持续完善。

## 授权与硬件边界

- **代码开源 ≠ 权重开源**：Apache-2.0 仅覆盖该项目的 Vulkan 与着色器源码。本站（`dlss5.app`）不托管、不镜像、也不分发 `nvngx_dlssnr.dll` 或提取的模型权重。
- **跨平台研究对照**：想看 AMD 路线可阅读 [DLSSNR-AMD 指南](/zh-CN/blog/dlssnr-amd-vulkan-inference-guide)，想看网络结构复现可阅读 [DLSS5-Pytorch 指南](/zh-CN/blog/dlss5-pytorch-neural-rendering-guide)，完整索引见 [DLSS 5 开源生态与 Windows 资源下载中心](/zh-CN/open-source)。
- **官方硬件范围与免安装体验**：社区跨厂商实验不改变 NVIDIA 官方确认范围。请到 [支持显卡检测器](/zh-CN/supported-cards) 核对型号，或打开 [DLSS 5 Visual Online](/zh-CN/visual-enhancer) 在浏览器直接体验对比滑块与图片增强。
