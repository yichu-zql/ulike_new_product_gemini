# 由莱集团 · 机会新品决策引擎技术架构设计 (v4.4.0)

> **架构原则**：零外部 CDN 依赖（内外网通吃）、白天/黑夜双主题、全链路强契约校验（47 未上市新品 + 11 现有品基线 + 47/47 有效商品外链 + 4×5 人群 24H 泳道）、双轴锁头列表与零框堆砌横向泳道渲染。

---

## 1. 核心数据与渲染升级（v4.4.0）

1. **强契约编译门禁（`src/pipeline/build_dataset.py`）**：
   - 强制校验全部 47 款未上市新品的 `refProduct.productUrl`（`https://` 开头）、`recommendReason`、`recommendReasonTag`、`shortName` 与 `drawerQA` 5 问完整性。
   - 强制校验 `timeSpaces24h`（5 大物理生活时空）与 `persona24hLanes`（4 大人群泳道）中的所有 `liveIds` 合法映射至 `groupBaselineProducts`（含 `base-ulike-hairdryer`）、所有 `oppIds` 合法映射至 47 款机会新品。
   - 资产零孤儿门禁同时覆盖 47 款机会新品图与 11 款现有品基线图。
2. **外链点击隔离机制（`src/js/main.js`）**：
   - 为全站卡片内 `.ref-link-bar` 绑定 `data-ref-link="1"`，在事件委托链最前端调用 `e.stopPropagation()`，确保新标签页直达对标商品页时绝不误触卡片详情抽屉。
3. **左清单右聚焦意向台（`src/js/render-intent.js`）**：
   - 独立维护 `state.intentSelectedId`、`state.intentSearch` 与 `state.intentViewMode ('focus' | 'table')`，切换左侧清单仅重绘聚焦画布与选中态，实现低噪流畅的 PRD / 视觉锤在线打磨与离线提案卡导出。
4. **零框堆砌横向联通泳道地图（`src/js/render-strategy.js` & `src/styles/components.css`）**：
   - `.p24-sheet` 内部取消所有独立单元格边框，通过顶部 `.p24-ruler-track::before` 连续渐变时间轴、`border-bottom: 1px solid var(--border)` 行分隔线及 `.is-plain / .is-alt / .is-selected` 交替底色建立清晰的横向阅读动线，支持一键高亮空白时空与底部 24H LTV 动线实时联动。
