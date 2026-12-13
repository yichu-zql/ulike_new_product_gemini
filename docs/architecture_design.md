# 由莱集团 · 机会新品决策引擎技术架构设计 (v4.3.0)

> **架构原则**：零外部 CDN 依赖（内外网通吃）、白天/黑夜双主题克制高定 Token、双轴视口锁定列表表头、全商品实拍图战略地图、全链路零省略号强契约校验与飞书深链接双栏推送。

---

## 1. 系统分层架构

```mermaid
flowchart LR
  subgraph Raw["1. 原始数据层 (data/raw/)"]
    P["products_source.json\n(48款新品 · shortName/规划价/白话亮点/同场景关联款)"]
    I["industry_intel_source.json\n(11款在售基线含¥1299光养吹风机 · 9赛道 · 6场景 · 资讯体例拆分)"]
    A["assets/products/*\n(48张本地校验白底/实拍图)"]
  end

  subgraph Pipeline["2. 编译与质检管道 (src/pipeline/)"]
    B["build_dataset.py\n零截断强校验 + 11基线图校验 + 飞书column_set深链接编译"]
    F["feishu_push.py\n零省略号审计 + 企业自建应用(群+个人) & Dry-Run"]
  end

  subgraph Bundle["3. 产物层 (data/processed/ & outputs/)"]
    J1["hub_bundle_v3.json"]
    J2["hub_bundle_v3.js"]
    O1["outputs/feishu_weekly_card_preview_20261213_v4.3.0.json"]
    O2["outputs/ulike_hub_weekly_brief_audit_20261213_v4.3.0.md"]
  end

  subgraph WebApp["4. 双主题模块化前端 (index.html + src/)"]
    S["state.js\n极简筛选 / 列表排序 / 意向理由与文档URL持久化 / #product&#period深链接"]
    V1["render-catalog.js\n<=22%紧凑控制台 + 首排3款精选 + 双轴锁头11维排序表"]
    V2["render-intent.js\n四位一体深化工作台 + 看中理由/文档URL同步 + 单品离线提案导出"]
    V3["render-strategy.js\n三步走叙事: 实拍图产品地图(5品牌/9赛道) + 6场景配对 + 头像四象限"]
    V4["render-intel.js\n每期编号精要 + 选品观察/客观新闻体例拆分 + 十年历史演进雷达"]
    V5["render-drawer.js\n零重复5问定义卡表 + 同场景关联款秒切 + 意向看中理由区"]
    V6["render-feishu.js\n双栏早报预览 + 深链接直达 + 6项质检 + Base64 HTML + 2x双栏PNG"]
  end

  Raw --> B --> Bundle
  J1 --> F
  J2 --> WebApp
```

---

## 2. 核心工程机制（v4.3 升级）

1. **双轴视口锁定列表表头（`syncListStickyHeader`）**：
   - 在 11 维列表模式下，监听全局垂直滚动与 `#catalog-table-scroll` 横向滚动，计算 `lockTop = Math.floor(topbar.bottom + stickyBar.offsetHeight)`（免疫 CSS 过渡位偏移），将 `#list-sticky-thead-dock` 精确固定于全局吸顶栏正下方 `0px` 零缝隙处，同时渲染左侧固定首列浮层 `.sticky-thead-frozen` 并对右侧表头应用 `translateX(-scrollLeft)` 实时同步。
2. **全链路零省略号与图像完整度门禁**：
   - `build_dataset.py` 与 `tests/test_data_integrity.py` 强制校验 48 款新品实拍图、11 款集团在售基线实拍图（含 12/10 上市的 `base-ulike-hairdryer`）、全库 `shortName / crispPitch / recommendedPriceRMB / siblingProductId` 及 `observation / news` 资讯体例字段完整性；`feishu_push.py` 严格拦截任何 `…` / `...` 截断符。
3. **URL Hash 深链接路由（`main.js#parseInitialHash`）**：
   - 支持 `#product=<id>`（打开页面直接定位并展开该新品 5 问定义卡抽屉）、`#period=<id>`（直接筛至指定周度期数）、`#workspace=<id>`、`#feishu` 与 `#snapshot=<base64>` 团队协作快照同步。
4. **飞书原生 `column_set` 双栏卡片安全推送**：
   - 单卡体积稳定在 `8.5–9.5 KB`（远低于 `28 KB` 上限）；`FEISHU_APP_ID` / `FEISHU_APP_SECRET` 留空时默认执行本地审计并安全跳过网络请求。
