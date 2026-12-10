# 由莱集团 · 机会新品决策引擎技术架构设计 (v4.0.0)

> **架构原则**：零外部 CDN 依赖（内外网通吃）、白天/黑夜双主题高定克制配色 Token、全链路零省略号强契约校验、集团产品地图与场景三维矩阵驱动、离线 Base64 + 2x 双栏 Canvas 零裂图导出。

---

## 1. 系统分层架构

```mermaid
flowchart LR
  subgraph Raw["1. 原始数据层 (data/raw/)"]
    P["products_source.json\n(48款新品 · 4大业务分类 · 主辅协同锚点 · 价格带)"]
    I["industry_intel_source.json\n(9大赛道 · 10款在售基线 · 6大场景矩阵 · 十年历史脉络)"]
    A["assets/products/*\n(48张本地校验白底/实拍图)"]
  end

  subgraph Pipeline["2. 编译与质检管道 (src/pipeline/)"]
    B["build_dataset.py\n零截断强校验 + 赛道/价格带聚合 + 飞书column_set双栏编译"]
    F["feishu_push.py\n零省略号审计 + 企业自建应用(群+个人) & Dry-Run"]
  end

  subgraph Bundle["3. 产物层 (data/processed/ & outputs/)"]
    J1["hub_bundle_v3.json"]
    J2["hub_bundle_v3.js"]
    O1["outputs/feishu_weekly_card_preview_20261210_v4.0.0.json"]
    O2["outputs/ulike_hub_weekly_brief_audit_20261210_v4.0.0.md"]
  end

  subgraph WebApp["4. 双主题模块化前端 (index.html + src/)"]
    S["state.js\n4大分类 / 产品地图状态 / PRD微调持久化 / #snapshot分享"]
    V1["render-catalog.js\n左对齐紧凑筛选 + 全局吸顶条 + 经典零截断卡片 + 11维表"]
    V2["render-intent.js\n四位一体深化工作台 + 单品Base64离线提案卡导出"]
    V3["render-strategy.js\n等高气泡矩阵 + 9赛道×4价格带产品地图 + 6场景三维矩阵"]
    V4["render-intel.js\n每期关键信息编号精要 + 十年四代际历史大事件与近期动态"]
    V5["render-drawer.js\n详情抽屉 + 主辅协同角色 + 记忆点视觉锤画板"]
    V6["render-feishu.js\n左右双栏早报预览 + 6项质检 + Base64 HTML + 2x双栏PNG"]
  end

  Raw --> B --> Bundle
  J1 --> F
  J2 --> WebApp
```

---

## 2. 核心工程机制（v4.0 升级）

1. **全链路零省略号与括号闭合强契约门禁**：
   - `src/pipeline/build_dataset.py` 与 `src/pipeline/feishu_push.py` 在编译与审计阶段强制拦截任何包含 `…`、`...` 或残留 Markdown 符号的字段；前端卡片移除 `-webkit-line-clamp` 与 `.slice()` 硬截断，确保 Web 卡片、11 维表、飞书 JSON、离线 HTML 与 2x PNG 全链路 100% 完整成句。
2. **统一激活色 Token 与左对齐响应式筛选网格**：
   - `src/styles/tokens.css` 统一定义 `--active-pill-bg`（白天 `#9E1B5E` / 黑夜 `#BE185D`），确保所有筛选项（含 `全部`）选中底色一致。
   - `.uf-console` 在桌面端保持 `64px` 维度标签同轴左对齐（误差 `0.0px`）与单行紧凑下拉排布；在 `≤ 760px` 移动端自动切换为 `flex: 0 0 auto; width: 100%` 垂直流式布局，配合 `grid-template-columns: minmax(0, 1fr)` 彻底消除窄屏横向撑开与纵向空白。
3. **2x Retina 左右双栏自适应折行 Canvas 海报引擎**：
   - `render-feishu.js` 的 `exportFeishuPosterPng` 采用 `1120px × 2`（物理像素 `2240px`）双栏画布，对左栏（关键信息精要 + 资讯启示 + 长周期异动）与右栏（主推旗舰 + 引流延展 + 新赛道物种及实拍图）全量采用 `wrapLines()` 逐字测量折行并按 `Math.max(leftEndY, rightEndY)` 动态封底，实现零截断高清双栏海报直出。
4. **飞书每周一 09:10 原生 `column_set` 双栏卡片安全推送**：
   - 采用飞书 Interactive Card `column_set` (`weight: 46 : 54`) 原生双栏组件，单卡体积稳定在 `7.8–8.6 KB`（远低于 `28 KB` 上限）；`FEISHU_APP_ID` / `FEISHU_APP_SECRET` 留空时默认执行本地审计并安全跳过网络请求。
