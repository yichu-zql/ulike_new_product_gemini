# 由莱集团 · 机会新品决策引擎技术架构设计 (v3.1.0)

> **架构原则**：零外部 CDN 依赖（内外网通吃）、白天/黑夜双主题 Token 驱动、双态筛选与两段式深化工作流解耦、离线 Base64/Canvas 零裂图导出、严格自动化门禁校验。

---

## 1. 系统分层架构

```mermaid
flowchart LR
  subgraph Raw["1. 原始数据层 (data/raw/)"]
    P["products_source.json\n(48款新品 + 记忆点视觉锤 + 赛道/品牌归属)"]
    I["industry_intel_source.json\n(9大机会赛道 + 4分类长周期雷达 + 多期资讯)"]
    A["assets/products/*\n(48张本地校验实拍图)"]
  end

  subgraph Pipeline["2. 编译与推送管道 (src/pipeline/)"]
    B["build_dataset.py\nSchema强校验 + 赛道母盘聚合 + 早报卡片编译"]
    F["feishu_push.py\n企业自建应用(群+个人) & Dry-Run质检"]
  end

  subgraph Bundle["3. 产物层 (data/processed/ & outputs/)"]
    J1["hub_bundle_v3.json"]
    J2["hub_bundle_v3.js"]
    O1["outputs/feishu_weekly_card_preview_*.json"]
    O2["outputs/ulike_hub_weekly_brief_audit_*.md"]
  end

  subgraph WebApp["4. 双主题模块化前端 (index.html + src/)"]
    S["state.js\n双态筛选状态 / PRD在线微调持久化 / #snapshot分享"]
    V1["render-catalog.js\nC+A<->D双态筛选 + 赛道/品牌抬头卡 + 6要素卡片 + 11维表"]
    V2["render-intent.js\n四位一体深化工作台 + 单品Base64离线提案卡导出"]
    V3["render-strategy.js\n交互SVG气泡图 + 品牌×二级品类空白热力图"]
    V4["render-intel.js\n周报归档 + 4分类左目录右画布长周期坐标趋势图"]
    V5["render-drawer.js\n详情抽屉 + 「给桃子剃毛」式记忆点视觉锤画板"]
    V6["render-feishu.js\n早报预览校验 + Base64离线HTML导出 + 2x高清PNG海报导出"]
  end

  Raw --> B --> Bundle
  J1 --> F
  J2 --> WebApp
```

---

## 2. 核心工程机制

1. **零外部运行时依赖（Zero External CDN）与缓存指纹**：
   - 不加载任何第三方字体、图标或 JS CDN；48 张标杆产品实拍图均存于本地 `assets/products/`，所有气泡图与长周期坐标演进图均使用原生内联 SVG 绘制，`index.html` 静态资源统一携带 `?v=3.1.0` 版本指纹防止升级后样式缓存错位。
2. **双态筛选控制台与全视口无缝吸顶架构（`C+A ↔ D`）**：
   - 键盘搜索采用无损局部更新 `renderCatalogSearchResultsOnly()`，在毫秒级刷新命中结果、计数与置顶面包屑的同时保持 `<input>` 焦点与 IME 中文输入法组词零中断。
   - 全局置顶精简栏 `#global-sticky-bar` 内嵌锚定于 `header.topbar` 底部（`position: absolute; top: 100%`），在桌面宽屏与窄视口多行折叠顶栏下均保持 0px 重叠与零滚动抖动。
3. **离线零裂图双擎导出（Base64 Data URI + 2x Retina Canvas）**：
   - 针对飞书周一早报与单品一页纸立项提案卡，`render-feishu.js` 与 `render-intent.js` 在导出独立 `.html` 前自动并发读取本地产品实拍图并编码为 `data:image/...;base64,...` 内联 URI，彻底解决离线打开或跨设备转发时的相对路径图片加载失败问题。
   - 同时提供原生 HTML5 2D Canvas 2x 高清长图导出（`1280px` 渲染宽度 + `fitCanvasText` 动态防截断），一键生成可直发飞书/微信群的 `.png` 早报长图。
4. **飞书每周一 09:10 安全推送架构**：
   - `CRON_TZ=Asia/Shanghai 10 9 * * 1` 定时调度，支持企业自建应用同时推送群组 (`chat_id`) 与个人 (`email`/`open_id`)；当 `FEISHU_APP_ID` / `FEISHU_APP_SECRET` 留空时自动执行本地 5 项内容质量与 `<28KB` 载荷校验并安全静默退出。
