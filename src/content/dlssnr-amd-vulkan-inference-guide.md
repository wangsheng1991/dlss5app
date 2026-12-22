---
title: "DLSSNR-AMD Guide: Vulkan Inference on Radeon GPUs & Evidence"
title_cn: "DLSSNR-AMD 指南：AMD Radeon Vulkan 高速推理与实测口径"
description: "Overview of danielblnc/DLSS-NR-on-AMD bringing DLSS-NR inference to RDNA2/3/4 GPUs, clearly labeling the author's 3.27 ms RX 9070 XT report and license boundaries."
description_cn: "介绍开源项目 danielblnc/DLSS-NR-on-AMD 如何在 AMD RDNA2/3/4 上运行高速 Vulkan 推理，明确标注作者实测 RX 9070 XT 3.27ms 口径与授权边界。"
date: "2026-12-22"
reviewed: "2026-12-22"
og_image: "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&q=80&w=1600"
counterpart: "https://www.dlss5.app/en/open-source"
tags: "dlssnr amd, dlss 5 amd, rx 9070 xt, vulkan neural rendering, rdna4"
---

<!-- ============================================================
     ENGLISH VERSION
     ============================================================ -->

# Running DLSS-NR Inference on AMD Radeon GPUs

Officially, NVIDIA lists DLSS 5 Neural Rendering for GeForce RTX 50 Series hardware only (see our [supported cards checker](/en/supported-cards)). In the open-source community, [danielblnc/DLSS-NR-on-AMD](https://github.com/danielblnc/DLSS-NR-on-AMD) explores executing the neural rendering network on AMD Radeon RDNA2, RDNA3 and RDNA4 GPUs using Vulkan / DirectX 12 compute paths alongside wrappers such as OptiScaler.

## Evidence Note on the 3.27 ms Figure

The project author publicly reports **3.27 ms** model runtime at **1080p** on an **RX 9070 XT**. We record this strictly as an **author-reported figure**, not an independent benchmark run by `dlss5.app`. Real-world game frame times also include driver overhead, memory transfers, upscaling and frame generation.

## How It Fits in the Open-Source Ecosystem

- **High-speed non-NVIDIA inference:** Demonstrates how neural rendering graphs can be compiled outside CUDA/Tensor Cores.
- **Pair with other projects:** Read our guides on [OptiScaler](/en/blog/optiscaler-dlss-5-guide) for in-game hook architecture and [DLSS5-Pytorch](/en/blog/dlss5-pytorch-neural-rendering-guide) for network research.
- **Weight & licensing caution:** User-supplied weights are required; open-source runner code does not make proprietary NVIDIA weights open source or redistributable.

Browse all 21 projects in the [DLSS 5 Open-Source Windows Hub](/en/open-source).

## Try Browser-Based Visual Enhancement on Any GPU

On AMD, Intel or Mac without local GPU compute setup? Use [DLSS 5 Visual Online](/en/visual-enhancer) to test interactive style-conversion and enhancement comparisons right in your browser.

<!-- ============================================================
     CHINESE VERSION (中文版)
     ============================================================ -->

# 在 AMD Radeon 显卡上运行 DLSS-NR 推理

在 NVIDIA 官方口径中，DLSS 5 神经渲染目前仅确认支持 GeForce RTX 50 系列（详见 [支持显卡检测器](/zh-CN/supported-cards)）。而在开源社区里，[danielblnc/DLSS-NR-on-AMD](https://github.com/danielblnc/DLSS-NR-on-AMD) 探索了通过 Vulkan / DirectX 12 计算管线在 AMD RDNA2 / RDNA3 / RDNA4 显卡上运行高速推理，并配合 OptiScaler 等代理层接入画面。

## 关于 3.27ms 数据的口径说明

该项目作者公开实测：**RX 9070 XT 在 1080p 下模型耗时约 3.27ms**。本站在此严格标注为**「作者实测数据」**，并非本站硬件实测；真实游戏帧耗还会叠加驱动开销、显存搬运、超分与补帧时间。

## 它在开源生态中的位置

- **脱离 CUDA 的高速推理验证**：证明相关神经渲染计算图能够在非 NVIDIA 架构上实现低延迟推理。
- **配合阅读**：可结合 [OptiScaler 指南](/zh-CN/blog/optiscaler-dlss-5-guide)（游戏内接入层）与 [DLSS5-Pytorch 指南](/zh-CN/blog/dlss5-pytorch-neural-rendering-guide)（网络研究层）一起评估。
- **授权与权重边界**：需用户自行准备合规权重；推理代码开源不代表 NVIDIA 模型权重开源，商业分发需单独核对授权。

查看完整项目列表：[DLSS 5 开源生态与 Windows 资源下载中心](/zh-CN/open-source)。

## AMD / Intel / Mac 用户也能免显卡直接体验

不折腾本地 Vulkan 环境：打开 [DLSS 5 Visual Online](/zh-CN/visual-enhancer)，在任何浏览器上都能流畅体验 7 组前后对比滑块和在线图片增强。
