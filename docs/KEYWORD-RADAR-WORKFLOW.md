# 新词 / 热词雷达与防垃圾站上站 SOP（`dlss5.app`）

目标：**只做紧扣主题、有真实来源、对读者有用的高质量页面**；严禁无人工审核的批量铺页与垃圾站做法。

## 日常闭环（5 步）

1. **运行雷达（只读，不改站、不自动发布）**
   ```bash
   npm run radar
   ```
   自动扫描：
   - **GitHub API**：最新/活跃的 `dlss5`、`dlss 5`、`dlssnr` 仓库（带 stars、最近更新、LICENSE、官方 URL）
   - **Hugging Face API**：最新 `dlss` 相关模型（检查是否有显式 license）
   - **本地 GSC 周报**：读取 `dlss5main/docs/keyword-weekly/raw-*/queries-7d.json`（存在则纳入）

   产物落在：`docs/keyword-radar/YYYY-MM-DD.md` 和 `.json`，自动分成 3 类：
   - **`BUILD_NEW`**（≥70 分、紧扣主题、有可核验来源、不撞两站已有页面）
   - **`UPDATE_EXISTING`**（已有对应页面 → **更新旧页，禁止新建重复页**）
   - **`HOLD_VERIFY`**（来源/授权/热度不足 → 先人工核实再决定）

2. **人工放行**
   - 审阅 Top 5 候选（核对一手链接与 LICENSE），明确挑选编号（如「做 1、3」）。

3. **编写三语深度内容**
   - 写入 `src/content/<slug>.md`（`en` + `zh-CN`，`zh-TW` 自动由 OpenCC 生成），注册进 `src/pages/BlogList.tsx`。
   - 必须挂上：一手官方来源链接、边界声明（`代码开源 ≠ 权重开源` / 作者实测 ≠ 本站实测）、以及返回主入口页（`/visual-enhancer`、`/open-source`、`/supported-cards`、`/games`、`/compare`）的内链。

4. **过两道硬门禁**
   ```bash
   npm run check:quality   # 反薄内容 / 反盗版 / 反重复 / 必须有外链与内链
   npm run build           # Vite + 三语预渲染 + RSS + sitemap + check-seo-head.mjs
   ```

5. **上线与分发**
   ```bash
   git push origin main    # Vercel 自动部署并刷新 /rss.xml 与 /rss-zh.xml
   npm run indexnow:submit # 秒推 Bing / Yandex / Naver
   ```
   - GSC 提交 `https://www.dlss5.app/sitemap.xml`（单页请求编入索引仍需人工过 reCAPTCHA）。
   - Postiz / MultiPost 从 `/rss.xml` 与 `/rss-zh.xml` 拉进待审队列。

## 五条反垃圾站红线

1. **主题锚点**：偏离 DLSS 5 / 神经渲染 / 游戏画面与角色 / 实时视频与窗口增强 / 显卡与游戏兼容性证据 / 开源工具生态的词直接丢弃。
2. **禁止盗版与外挂词**：绝不做破解、免签 DLL 打包下载（`nvngx_dlssnr.dll`）、绕过反作弊相关页面。
3. **禁止同质重复页**：雷达命中 `UPDATE_EXISTING` 时只更新老页，绝不为变体词再建空壳页。
4. **禁止无来源薄页**：`check:quality` 强制校验中英文字数下限、一手 `https://` 来源与站内主题簇内链。
5. **保持人工放行**：脚本永远只出候选清单和门禁结论，不擅自无人值守批发文章。
