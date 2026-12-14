# 由莱集团 · 机会新品决策引擎技术架构设计 (v5.0.0)

> **架构原则**：零外部 CDN 依赖（GitHub Pages & 公司内网 Nginx 通吃）、白天（暖米白 `#F6F5F2`）/ 黑夜双主题、权威情报抓取管道与离线兜底缓存、强契约数据编译门禁（47 新品 + 11 独立基线图 + 23 项自动化单测）。

---

## 1. 核心数据管道与架构升级（v5.0.0）

1. **权威行业情报拉取管道（`configs/intel_sources.json` & `src/pipeline/fetch_intel_feeds.py`）**：
   - **无密钥直连源**：通过标准库 `urllib` 直连 `openFDA 510(k)` 公开 JSON API（筛选 `GEX / ILY / OLP` 医美激光与光疗器械获批记录，输出 10 条含官网验真直链的一手动态）与 `MedTech Dive` 官方 RSS。
   - **GitHub 开源桥接配置**：预留 `WEWE_RSS_BASE_URL`（对接 `cooderl/wewe-rss` 拉取青眼/聚美丽/美业颜究院公众号）与 `RSSHUB_BASE_URL`（对接 `DIYgod/RSSHub` 拉取雪球医美龙头与头豹艾瑞公开研报），未配置或网络异常时优雅降级至 `data/raw/live_intel_feed_cache.json`，绝不阻塞静态站点渲染。
2. **强契约编译与图片零孤儿门禁（`src/pipeline/build_dataset.py` & `tests/test_data_integrity.py`）**：
   - 强制校验全部 47 款未上市机会新品的 `fitScore` (70–100)、`fitBreakdown`、`market.formula`、`market.tierBucket`、`techDifficulty`、`primaryBrand`、`productRole` 与 `conceptCard` (`a~j` 完整句零截断)。
   - 图片目录强隔离校验：47 款机会新品图全部位于 `assets/products/`，11 款集团在售基线图全部位于 `assets/baselines/`，双向零缺失、零孤儿、零竞品图借用。
3. **模块化前端架构（`src/js/`）**：
   - `render-catalog.js`：三大战略专区卡 + `#prelaunch-modal-backdrop` 未上市前沿追踪弹窗 + 默认 `drill_list` 6 列平滑下探表（行内展开 PPT 概念卡与 3 步测算公式）+ 盲审过滤与 CSV 导出 + 卡片/11维表切换。
   - `render-intent.js`：1:1 PPT「崔斯项目」`a~j` 双栏概念卡 + 三子页签 + 在线编辑与离线 HTML 导出 + `exportBlindReviewCSV`。
   - `render-strategy.js`：单品牌产品线 × 价格带纵向迭代图 + 人群 24H 泳道 + 九宫格立项优先级矩阵（`g9-matrix`）。
   - `render-intel.js`：顶部 5 大权威情报连接器看板 + openFDA 510(k) 10 条实时获批表 + MedTech Dive RSS + 周度精要与十年长周期演进雷达。
