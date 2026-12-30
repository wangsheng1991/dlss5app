# 双站上线严密验收方案（`dlss5.app` + `dlss5nvidia.com`）

- **制定日期**：2026-12-30
- **验收对象**：
  - `www.dlss5.app`：`e14e536`（3 篇新支柱文 + 6 篇老文外链补齐）→ `3b083bd`（Clarity `100p5ijchb7` + GA4 事件 + 上传自动缩放/重试）→ `5ddc524`（每日 3 次免费额度 + Pro 升级导流卡）
  - `www.dlss5nvidia.com`：`fe45cc2`（登录/注册精确报错 + 真实忘记密码 + `/download` 下载状态反馈与截图放大 + 上传自动缩放/重试）
- **核心原则**：**没有足够样本量不算定论，没有一手截图/接口/后台原文不算通过，功能验收、性能验收、数据验收三道门禁缺一不可。**

---

## 一、三阶段验收节奏（防小样本误判）

| 阶段 | 时间窗口 | 目标 | 最低样本门槛 | 产出 |
| --- | --- | --- | --- | --- |
| **T+1（即时烟雾 + 首日链路）** | 2026-12-30（已满 24h） | 确认线上代码真生效、埋点真触发、核心链路无 5xx/崩溃 | 自动化检查 100% 绿 + 后台看到新事件出现 | 本日自动化回执 + 首日观察记录 |
| **T+3（中期趋势门禁）** | 2027-01-01（满 72h） | 判断卡点是否持续收敛，筛查新暴露热力图问题 | 主站 Clarity ≥ 900 会话；副站 Clarity ≥ 300 会话；GA4 上传 ≥ 40 次 | T+3 复盘表 + 纠偏清单 |
| **T+7（最终 Go/No-Go 结案）** | 2027-01-05（满 7 天） | 正式判定本次改版 PASS / WATCH / FAIL，并决策下一轮投入 | 主站 Clarity ≥ 2,500 会话；副站 Clarity ≥ 800 会话；GA4 上传 ≥ 100 次 | T+7 终验结论 |

---

## 二、门禁 1：自动化线上功能与部署验收（每次复查必跑）

执行命令：
```bash
HTTPS_PROXY=http://127.0.0.1:1082 NODE_USE_ENV_PROXY=1 \
  node /Users/wangsheng/.gemini/antigravity/scratch/dlss5app/scripts/verify-live-acceptance.mjs
```

| 编号 | 验收项 | 通过标准（Hard Pass） | 失败即阻塞 |
| --- | --- | --- | --- |
| **F1** | `dlss5.app` 健康接口 | `GET /api/visual-enhance?action=health` 返回 `HTTP 200` 且 `ok=true, configured=true, dailyFreeLimit=3` | 是 |
| **F2** | `dlss5.app` 关键静态页与 SEO | `/en/visual-enhancer`、`/zh-CN/visual-enhancer`、`/en/open-source`、`/en/compare`、3 篇新支柱文、`/sitemap.xml`（181 URLs）、`/rss.xml`（15）、`/rss-zh.xml`（15）全部 `HTTP 200` | 是 |
| **F3** | `dlss5.app` 线上 JS 特征 | 线上主 bundle 含 `100p5ijchb7`（Clarity）、`visual_enhancer_upgrade_click`、`quota_gate`、`result_upsell` | 是 |
| **F4** | `dlss5nvidia.com` 关键页面 | `/zh/download`、`/download`、`/login`、`/register`、`/try`、`/pricing` 全部 `HTTP 200` | 是 |
| **F5** | `dlss5nvidia.com` 线上 JS 特征 | `Download` chunk 含 `已触发下载`、`点击查看大图`、`免登录传一张自己的图试用`；`Register`/`Login` chunk 含精确 Firebase 错误码映射与 `sendPasswordResetEmail` | 是 |
| **F6** | `dlss5nvidia.com` 隐私与安全红线 | `/api/visual-enhance` 与所有前端 bundle 不泄露任何 `ALPHANET_API_KEY` / 服务账号密钥；两站均无私自托管 `nvngx_dlssnr.dll` | 是 |

---

## 三、门禁 2：核心产品与转化指标验收（T+3 / T+7 硬门槛）

> **统计口径硬规矩**：
> 1. 所有对比必须用**同口径窗口**（Clarity T+3 对比上线前近 3 天基线；T+7 对比上线前 30 天基线）。
> 2. 任意指标若未达最低样本量（`n`），一律标 **`INSUFFICIENT_SAMPLE`（样本不足，不可判 PASS）**。
> 3. 测试/站主自测点击不计入转化（验证完成后记录自测时间，避免污染单日数据）。

### A. 主站 `www.dlss5nvidia.com`（来源：Clarity `yuxqxwb4zb` + GA4 `G-2H65VD73K0`）

| 指标 | 上线前基线 | 最低样本 `n` | PASS（通过） | WATCH（观察） | FAIL（需立刻返工） |
| --- | --- | --- | --- | --- | --- |
| **Clarity 无效点击率** | `37.79%`（3天）/ `34.09%`（30天） | ≥ 900 会话 | `≤ 26.0%` | `26.1% – 31.0%` | `> 31.0%` |
| **Clarity 强烈点击率** | `0.80%`（3天）/ `0.57%`（30天） | ≥ 900 会话 | `≤ 0.40%` | `0.41% – 0.60%` | `> 0.60%` |
| **Clarity 快速后退率** | `12.17%`（3天） | ≥ 900 会话 | `≤ 10.5%` | `10.6% – 12.0%` | `> 12.0%` |
| **GA4 上传失败率** (`upload_failure / upload_start`) | `28.2%`（333/1181） | `upload_start ≥ 40` | `≤ 10.0%` | `10.1% – 18.0%` | `> 18.0%` |
| **GA4 表单提交漏斗** (`form_submit / form_start` + 注册成功) | `1 / 157`（0.6%） | `form_start ≥ 30` | Clarity 录制不再出现“重复点开通访问权限只弹笼统失败”且完成率 `≥ 15%` | `5% – 14.9%` | `< 5%` 或继续大面积报错 |
| **下载页人均连点** (`download_click / 独立用户`) | `2.00` 次/人 | ≥ 500 用户 | `≤ 1.75` 次/人 | `1.76 – 1.90` | `> 1.90` |
| **Clarity JS 崩溃** | 237 次/30天（含 `insertBefore`、栈溢出） | ≥ 900 会话 | 业务崩溃率 `≤ 0.3%`（排除浏览器自带 `ResizeObserver`） | `0.31% – 0.8%` | `> 0.8%` 或出现新阻断异常 |

### B. 副站 `www.dlss5.app`（来源：Clarity `100p5ijchb7` + GA4 `G-2H65VD73K0`）

| 指标 | 上线前基线 | 最低样本 `n` | PASS（通过） | WATCH（观察） | FAIL（需立刻返工） |
| --- | --- | --- | --- | --- | --- |
| **Clarity 采集稳定性** | 新建项目 | ≥ 300 会话（T+3） | 持续入库、0 业务 JS 错误、性能分 `≥ 75` | `65 – 74` | 无数据或 JS 报错 `> 1%` |
| **上传→出图成功率** (`visual_enhancer_success / visual_enhancer_upload_success`) | 无历史埋点 | `upload_success ≥ 50` | `≥ 90%`（且 `upload_failure ≤ 8%`） | `80% – 89.9%` | `< 80%` 或 `upload_failure > 15%` |
| **出图→下载转化率** (`visual_enhancer_download / visual_enhancer_success`) | 无历史埋点 | `success ≥ 50` | `≥ 60%` | `40% – 59.9%` | `< 40%` |
| **免费体验→Pro 导流点击率** (`visual_enhancer_upgrade_click / visual_enhancer_success`) | 0（新闭环） | `success ≥ 50` | `≥ 5.0%` | `2.0% – 4.9%` | `< 2.0%` |
| **3次/日限额拦截生效** (`visual_enhancer_quota_reached`) | 0 | T+7 周期内 | 触发 ≥ 1 次且无异常刷爆 API 账单 | 仅客户端拦截、未见 429 | 出现单日异常高频刷量 |
| **副站 Clarity 无效点击率** | 首日 `29.32%` | ≥ 300 会话 | T+3 热力图定位前 3 死点击元素并在下一迭代压到 `≤ 20%` | `20.1% – 28%` | `> 30%` 且影响核心按钮 |

---

## 四、门禁 3：人工录制抽查（必查 5 条真实路径）

T+3 与 T+7 每次复查，必须在 Clarity 里实际抽检至少 **5 条录制**：
1. 主站 `/zh/download` 点「下载 Windows」的用户（验证是否看到新状态提示，不再狂点）。
2. 主站 `/zh/download` 点主截图或点「免登录传一张自己的图试用」的用户。
3. 主站 `/register` 或 `/login` 遇到报错或点击「忘记密码」的用户。
4. 副站 `/en/visual-enhancer` 产生「无效点击」的高互动用户（定位这 `29.32%` 到底点在哪）。
5. 副站触发 `visual_enhancer_upgrade_click` 跳往 `dlss5nvidia.com/pricing` 的用户（看落地主站价格页后停留多久、卡在哪一步没付钱）。

---

## 五、判定与纠偏动作树（不达标直接对应下一步）

- **若主站无效点击率在 T+3 仍 `> 26%` 或下载人均连点 `> 1.75`**：
  → 立刻把 `DLSS5.Enhance-0.1.1-win-x64-Setup.exe`（116 MB）镜像到 **Cloudflare R2 / 国内可直连 CDN**，不再让国内用户直连 GitHub Release。
- **若主站 `generation_request_error` 占比持续 `> 10%`**：
  → 拉取 Firestore `conversion_events` 里的 `error_reason` 分布（区分额度不足 vs 上游 422/429），针对性修前端提示或重试逻辑。
- **若主站 `LCP > 3.5s` / `CLS > 0.25` 持续偏红**：
  → 对 `/zh/download` 首屏图片与字体做尺寸锁定（`aspect-ratio` + 预加载 hero 图），消除布局抖动。
- **若副站导流 `pricing` 点击率 `≥ 5%` 但 T+7 依然 0 付费成单**：
  → 问题不在导流而在主站收银台/定价：在 Waffo 上线 **低门槛一次性小额体验包（如 $3–$5 / 20 次）** 替代单一月订阅做 A/B 测试。
- **若副站 `/fr/` 等非英语自然搜索流量持续增长**：
  → 检查 `dlss5.app` 路由兜底与 canonical/hreflang 策略，避免错误把法语流量掉进 404 或错误语种。
