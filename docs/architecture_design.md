# 由莱集团 · 机会新品决策引擎技术架构设计 (v3.0.0)

> **架构原则**：零外部 CDN 依赖（内外网通吃）、白天/黑夜双主题 Token 驱动、数据编译与静态渲染解耦、严格自动化校验。

---

## 1. 系统分层架构

```mermaid
flowchart LR
  subgraph Raw["1. 原始数据层 (data/raw/)"]
    P["products_source.json\n(48款新品全维源数据)"]
    I["industry_intel_source.json\n(多期资讯 + 6大长周期赛道)"]
    A["assets/products/*\n(48张本地校验实拍图)"]
  end

  subgraph Pipeline["2. 编译与推送管道 (src/pipeline/)"]
    B["build_dataset.py\nSchema强校验 + 聚合统计 + 早报卡片编译"]
    F["feishu_push.py\n企业自建应用(群+个人) & Dry-Run质检"]
  end

  subgraph Bundle["3. 产物层 (data/processed/ & outputs/)"]
    J1["hub_bundle_v3.json"]
    J2["hub_bundle_v3.js"]
    O1["outputs/feishu_weekly_card_preview_*.json"]
  end

  subgraph WebApp["4. 双主题模块化前端 (index.html + src/)"]
    S["state.js\n主题切换 / 四阶立项持久化 / #snapshot分享"]
    V1["render-catalog.js\n5角色异构布局 + 11维冻结列表"]
    V2["render-intent.js\n买样BOM评分 + 淘汰避坑库"]
    V3["render-strategy.js\n交互SVG气泡图 + 空白热力图"]
    V4["render-intel.js\n周报归档 + 长周期Sparkline时间轴"]
    V5["render-feishu.js\n一页纸早报预览 + 5项自动质检"]
  end

  Raw --> B --> Bundle
  J1 --> F
  J2 --> WebApp
```

---

## 2. 前端工程化与内外网部署兼容性

1. **零外部运行时依赖（Zero External CDN）**：
   - 不加载任何 Google Fonts、外部图标库、第三方 JS CDN 或外链图片；所有 48 张参考标杆产品图均持久化在本地 `assets/products/`，所有图表（战略气泡图、长周期折线图）均采用原生内联矢量 SVG 渲染。
   - **收益**：当前托管于 GitHub Pages，后续平移至公司内网 Nginx / Node / Docker 静态服务器时，只需拷贝仓库目录即可 100% 离线秒开。
2. **白天 / 黑夜双主题设计系统（`src/styles/tokens.css`）**：
   - 采用语义化 CSS Custom Properties（`--bg`, `--surface`, `--fg`, `--primary`, `--photo-stage-bg`, `--chart-grid` 等），在 `[data-theme="light"]` 与 `[data-theme="dark"]` 下分别校准对比度。
   - 针对白底产品实拍图在黑夜模式下易刺眼的问题，设计独立 `--photo-stage-bg` 柔化画框，保证产品工业设计细节清晰且整体暗色界面和谐统一。
3. **跨成员免后端协同快照（`#snapshot=` URL Hash）**：
   - 纯静态页面下 `localStorage` 仅保存在单人浏览器；`state.js` 内置 `encodeShareSnapshot()` 与 `tryHydrateShareSnapshot()`，将当前勾选的意向立项池、工作区与角色视角压缩编码为 URL Hash，一键复制发入飞书群，同事点开即刻同步同一份选品清单。

---

## 3. 飞书每周一 09:10 定时推送架构

- **调度时间**：`CRON_TZ=Asia/Shanghai 10 9 * * 1`（UTC `10 1 * * 1`，每周一上午 09:10）。
- **认证与投递双模式**：
  1. **企业自建应用模式（主通道）**：读取 `FEISHU_APP_ID` 与 `FEISHU_APP_SECRET` 换取 `tenant_access_token`，调用 `POST /open-apis/im/v1/messages` 同时向多个飞书群 (`receive_id_type=chat_id`) 及指定个人 (`receive_id_type=email` 或 `open_id`) 投递 Interactive Card。
  2. **安全静默机制**：当 `FEISHU_APP_ID` / `FEISHU_APP_SECRET` 为空时（当前阶段），脚本自动执行本地内容精炼度、必填维度与 `<28KB` 接口载荷审计并安全退出，绝不误发或报错崩溃。
