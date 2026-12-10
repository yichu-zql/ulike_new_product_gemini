# 由莱集团 · 机会新品战略选品与破界决策引擎 (`ulike_new_product_gemini` · v3.1.0)

> **战略母定位**：美丽与健康共融的全球消费医疗集团  
> **覆盖品牌矩阵**：`Ulike` · `极萌` · `金茉` · `术原` · `🌟 建议独立孵化新品牌（光学生活个护 / 身心睡眠与轻康复）`  
> **线上发布地址**：https://yichu-zql.github.io/ulike_new_product_gemini/  
> **GitHub 仓库**：https://github.com/yichu-zql/ulike_new_product_gemini

---

## 1. 项目总览与核心能力（v3.1）

本项目是由莱集团周度滚动更新的机会新品挖掘、可扩展机会赛道看盘、意向品 PRD 与「给桃子剃毛」式记忆点视觉锤深化、四分类长周期行业雷达与**飞书每周一 09:10 定时早报**一体化决策引擎：

1. **48 款高密度战略机会新品库（零外部 CDN 依赖，100% 本地实拍图）**
   - **四大现有品牌矩阵（42 款）**：`16 款 S级战略主推` + `16 款 延展品（非主推）` + `5 款 A级赛道机会` + `5 款 B级前沿雷达`（完整收录并补齐原看板 17 款已选意向品）。
   - **🌟 第五增长极 · 建议独立孵化新品牌（6 款，最新周度 ≥3 款）**：聚焦**高频大众刚需个护 × 光电科技升维**（650nm 红光护发直卷造型梳、CRI98 日光级美妆镜+隐形光疗舱、水力自发电红光除氯牛奶泡花洒、导光硅胶红光护龈冲牙器）、**科技睡眠与情绪光疗**及**家庭模块化深层激光轻康复**。
2. **双态融合统一筛选控制台（`C+A ↔ D` 一键切换）**
   - **模式一（`▤ 顶栏矩阵 (C)` + `A` 下滑全局吸顶精简栏）**：首行独立全局搜索框（支持 `/` 快捷键与热词快筛）、高对比度突出 `✓ 全部...` 胶囊、4 大一级品类组同行紧凑归类，下滑自动浮现全局置顶精简栏（含面包屑条件单删与一键展开完整矩阵）。
   - **模式二（`◧ 左栏导航树 (D)`）**：保留顶部全局搜索框，左侧 `274px` 多维导航树配备每个维度独立全宽 `✓ 全部...` 切换横幅与缩进品类占比树。
3. **可扩展双主轴看盘（`🌐 按机会赛道看盘` / `🏷 按适配品牌看盘` / `📋 全量平铺与 11 维对比表`）**
   - 支持机会赛道随周度/月度持续扩容（内置 **月度新拓 ≥2 个机会赛道** 进度追踪）；点击任一赛道或品牌即刻展示 **《赛道/品牌机会盘抬头卡》**（国内去重母盘规模、CAGR 增速、与集团定位契合逻辑），下方配套 **6 要素厚实新品卡片**（实拍图、对标品及售价、机会盘规模、一句话机会切口、目标人群、记忆点可视化预览条）。
4. **★ 意向深化库（四位一体打磨工作台）&「给桃子剃毛」式记忆点视觉锤**
   - 全库 48 款新品 100% 配备具象道具奇观与产品真实功效强绑定的 **记忆点可视化方案**（如 `「给水蜜桃抛光剃绒」`、`「隔冰晶纸抚平起球羊绒」`）。
   - 意向深化库整合 **① 产品定义卡/轻量 PRD · ② 差异化卖点 · ③ 记忆点营销可视化 & 视觉锤 · ④ 待攻克技术点 & 买样 BOM 评分**，支持在线编辑保存及一键导出**单品离线不裂图一页纸提案卡**。
5. **📰 四分类重构版「长周期行业风向雷达」**
   - 按 `⚖️ 法规政策与洗牌`、`🧬 核心技术与成分演进`、`🌊 跨界新场景与情绪心智`、`🏢 巨头战略与竞争格局` 4 大逻辑分类组织，采用左目录（柔和淡色跨期进度横杠，支持扩展至 20+ 主题）+ 右画布（3 张一句话结论卡 + 带横纵坐标与生命周期分区的可交互拐点演进图 + 4 列精炼拐点表）。
6. **📤 飞书每周一 09:10 定时早报预览舱与零裂图双模导出**
   - 支持 **🖨 导出离线不裂图 HTML**（100% 产品实拍图转 Base64 内联嵌入）与 **🖼 导出 2x 高清早报长图 PNG**，并内置 5 项早报质量自动校验与 `src/pipeline/feishu_push.py` 双通道推送脚本。

---

## 2. 标准项目目录结构与文件命名规范

所有开发文件、配置与产出物严格遵循项目工程规范存放，严禁在根目录或 `src/` 遗留临时文件：

```text
ulike_new_product_gemini/
├── README.md                    # 项目总说明、目录与命名规则、内网部署与 AI 交接指南
├── CHANGELOG.md                 # 语义化版本变更日志（时间、变更内容、影响范围、版本号）
├── index.html                   # 静态前端主入口（支持 GitHub Pages 及公司内网 Nginx 直出）
├── assets/
│   └── products/                # 48 张经校验的本地标杆产品实拍图（零外链依赖）
├── docs/
│   ├── prd_v3.0.md              # 产品需求文档（v3.1 双态筛选、两段式深化与雷达架构）
│   └── architecture_design.md   # 技术架构设计（编译流水线、Base64/Canvas导出、飞书推送）
├── src/
│   ├── styles/                  # CSS 设计系统（tokens.css, layout.css, components.css）
│   ├── js/                      # 模块化前端逻辑（state, render-catalog/intent/strategy/intel/drawer/feishu, main）
│   └── pipeline/                # Python 数据编译与飞书定时推送脚本（build_dataset.py, feishu_push.py）
├── tests/                       # 自动化单元、集成、异常边界与静态语法测试套件（与 src 对应）
├── configs/
│   ├── .env.example             # 飞书企业自建应用环境变量模板（APP_ID / APP_SECRET 默认留空）
│   └── feishu_schedule_config.json # 每周一 09:10 (Asia/Shanghai) 调度与内容预算配置
├── data/
│   ├── raw/                     # 原始结构化源数据（products_source.json, industry_intel_source.json）
│   └── processed/               # 编译生成的生产数据包（hub_bundle_v3.json, hub_bundle_v3.js）
└── outputs/                     # 最终交付产出物（早报卡片预览 JSON、周度推送内容审计报告等）
```

### 统一命名规则（强制执行，由 `tests/test_data_integrity.py` 自动门禁校验）
- **目录与代码文件**：统一使用小写英文字母与数字，单词间使用连字符（`kebab-case`，如 `render-catalog.js`）或下划线（`snake_case`，Python 模块如 `build_dataset.py`），**严禁包含空格与中文特殊符号**（标准根文档 `README.md`、`CHANGELOG.md` 除外）。
- **产出物文件（`outputs/` 下）**：统一采用 `<项目或模块简称>_<内容描述>_<YYYYMMDD>_<版本号>.<扩展名>` 格式（例如 `feishu_weekly_card_preview_20261210_v3.1.0.json`、`ulike_hub_weekly_brief_audit_20261210_v3.1.0.md`），确保按时间与版本天然有序。
- **临时文件隔离**：调试用的临时脚本或测试数据禁止留在根目录或 `src/` 中，完成后必须清理。

---

## 3. 快速启动、公司内网迁移与周度更新流程

### 3.1 本地预览或公司内网服务器部署
```bash
# 本地启动预览
python3 -m http.server 8765
# 浏览器访问 http://localhost:8765/
```
迁移至公司内网服务器时，只需将仓库目录挂载至 Nginx / Apache / Docker 静态站点根目录即可，并将 `configs/.env` 中的 `DASHBOARD_PUBLIC_URL` 改为公司内网域名。

### 3.2 每周新增一期机会新品与新赛道（AI 交接指南）
1. **更新原始数据**：
   - 在 `data/raw/products_source.json` 追加当期机会新品（含 ≥3 款 `tier: "NEW_TRACK"` 新赛道新品，配齐 `categoryGroup`、`opportunityTrackId`、`recommendedBrandLine` 与 `visualHammer.memoryAnchor`），并将新增标杆参考图放入 `assets/products/`（小写 `kebab-case` 命名）。
   - 若当周拓展了全新机会赛道（月度目标 ≥2 个），在 `data/raw/industry_intel_source.json` 的 `opportunityTracks` 追加新赛道定义并更新 `monthlyTrackQuota`；在 `periods` 顶部插入新期数，追加当期资讯并更新 `monitoredTracks` 最新节点。
2. **编译生产数据包与早报载荷**：
   ```bash
   python3 src/pipeline/build_dataset.py
   ```
3. **运行全量自动化测试与飞书早报 Dry-Run 质检（必须 100% 通过方可发布）**：
   ```bash
   python3 -m py_compile src/pipeline/*.py tests/*.py
   python3 -m unittest discover -s tests -p "test_*.py" -v
   python3 src/pipeline/feishu_push.py --dry-run
   ```
4. **更新 `CHANGELOG.md` 并打语义化 Git Tag 发布**（如 `v3.1.0`）。

### 3.3 开启飞书每周一 09:10 正式推送（待填入企业自建应用凭证）
1. 复制 `configs/.env.example` 为 `configs/.env`（已被 `.gitignore` 保护）。
2. 填入飞书开放平台企业自建应用的 `FEISHU_APP_ID`、`FEISHU_APP_SECRET`，以及目标飞书群 `FEISHU_TARGET_CHAT_IDS` 或指定个人邮箱 `FEISHU_TARGET_USER_EMAILS`。
3. 先执行 `python3 src/pipeline/feishu_push.py --dry-run` 校验无误后，执行 `python3 src/pipeline/feishu_push.py --send` 测试真机投递。
