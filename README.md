# 由莱集团 · 机会新品战略选品与破界决策引擎 (`ulike_new_product_gemini` · v3.0.0)

> **战略母定位**：美丽与健康共融的全球消费医疗集团  
> **覆盖品牌矩阵**：`Ulike` · `极萌` · `金茉` · `术原` · `🌟 新赛道孵化（第五增长极）`  
> **线上发布地址**：https://yichu-zql.github.io/ulike_new_product_gemini/  
> **GitHub 仓库**：https://github.com/yichu-zql/ulike_new_product_gemini

---

## 1. 项目总览与核心能力

本项目是由莱集团周度滚动更新的机会新品挖掘、品类破界定义、跨角色立项评审、长周期行业情报追踪与**飞书每周一 09:10 定时早报推送**一体化系统：

1. **48 款高密度战略机会新品库（零外部 CDN 依赖，100% 本地实拍图）**
   - **四大现有品牌矩阵（42 款）**：`16 款 S级战略主推` + `16 款 延展品（非主推）` + `5 款 A级赛道机会` + `5 款 B级前沿雷达`（完整收录并补齐原看板 17 款已选意向品）。
   - **🌟 第五增长极 · 新赛道孵化（6 款，最新周度 ≥3 款）**：摒弃纯男士窄赛道，聚焦**高频大众刚需个护 × 光电科技升维**（650nm 红光护发直卷造型梳、全光谱 AI 光疗美妆镜、水力发电红光净氯淋浴花洒、光纤导光红光护龈冲牙器）、**科技睡眠与情绪疗愈**及**家庭模块化深层激光轻康复**。
2. **双视图 + 双主题（☀️ 白天版 / 🌙 黑夜版）+ 5 大角色异构视角**
   - **卡片画廊视角 ↔ 11 维冻结首列全景列表视角**：首列冻结（缩略图+品名+日期+层级+意向星标），横向一屏统览品牌/平台、所属品类、6大技术归类、对标实价、推荐理由、设计使用说明、目标人群、核心卖点、三级市场规模/增速及**品类破界新物种升级方向**（遵循“洗发护发→头疗”还原真实用户情绪与场景动机的破界范式）。
   - **5 大角色决策视角**：`标准全览`、`高管/战略看盘`、`产品/新物种定义`、`品牌/营销视觉锤`、`研发/法规预审`，切换后自动重组分区标题、KPI 横幅与卡片核心指标。
3. **★ 意向立项四阶漏斗与避坑记忆库**
   - 支持 `★ 待评估意向品 → 📦 已买样拆机实测（填预估 BOM 与体感分） → ✅ 正式立项推进 → 🗄 淘汰避坑记忆库` 四阶流转、一键生成 `#snapshot=` 团队协同分享链接，以及导出 `.csv` / `.md` 立项评审表。
4. **战略全景交互气泡矩阵 & 品牌×品类空白热力图**
   - 支持按期数（`YYYY年MM月DD日（第N周）`）、品牌、赛道、寻源方向、6大技术类型多维筛选；点击气泡右侧即时渲染对应新品卡片；点击热力图单元格一键下钻至总库。
5. **📰 行业资讯周报与 6 大常驻赛道长周期演变雷达**
   - 覆盖市场大盘、新技术成分（PDRN/外泌体）、新锐跨界、法规械字号（三类射频新规）、AI/情绪护肤及巨头高管架构变动（欧莱雅/资生堂/雅诗兰黛等），支持切换**按期周报视图**与**长周期 Sparkline 趋势时间轴视图**。
6. **📤 飞书每周一 09:10 定时早报预览舱与推送管道**
   - 前端内置 1:1 一页纸早报卡片可视化预览与 5 项内容质量自动校验（字数精炼度、阅读耗时、核心维度完备性、`<28KB` 载荷校验）；后端提供 `src/pipeline/feishu_push.py` 企业自建应用双通道脚本（支持同时推飞书群 `chat_id` 与个人 `email`/`open_id`）。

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
│   ├── prd_v3.0.md              # 产品需求文档（战略对齐、品类破界模型、功能矩阵）
│   └── architecture_design.md   # 技术架构设计（编译流水线、双主题 Token、飞书推送架构）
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
- **产出物文件（`outputs/` 下）**：统一采用 `<项目或模块简称>_<内容描述>_<YYYYMMDD>_<版本号>.<扩展名>` 格式（例如 `feishu_weekly_card_preview_20261209_v3.0.0.json`、`ulike_hub_weekly_brief_audit_20261209_v3.0.0.md`），确保按时间与版本天然有序。
- **临时文件隔离**：调试用的临时脚本或测试数据禁止留在根目录或 `src/` 中，完成后必须清理。

---

## 3. 快速启动、公司内网迁移与周度更新流程

### 3.1 本地预览或公司内网服务器部署
本项目前端与数据层 **100% 静态化、零外部 CDN 依赖**，不依赖外网即可在内网流畅访问：
```bash
# 本地启动预览
python3 -m http.server 8765
# 浏览器访问 http://localhost:8765/
```
迁移至公司内网服务器时，只需将仓库目录挂载至 Nginx / Apache / Docker 静态站点根目录即可，并将 `configs/.env` 中的 `DASHBOARD_PUBLIC_URL` 改为公司内网域名。

### 3.2 每周新增一期机会新品与行业资讯（AI 交接指南）
后续由人工或 AI Agent 执行周度滚动更新时，按以下 4 步闭环操作：
1. **更新原始数据**：
   - 在 `data/raw/products_source.json` 追加当期机会新品（含 ≥3 款 `tier: "NEW_TRACK"` 新赛道新品），并将新增标杆参考图放入 `assets/products/`（小写 `kebab-case` 命名）。
   - 在 `data/raw/industry_intel_source.json` 的 `periods` 顶部插入新期数（格式 `YYYY年MM月DD日（第N周）`，并将上一期 `isLatest` 设为 `false`），追加当期资讯并更新 6 大常驻赛道的 `metricSeries` 最新点位。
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
1. 复制 `configs/.env.example` 为 `configs/.env`（已被 `.gitignore` 保护，不会泄露密钥）。
2. 填入飞书开放平台企业自建应用的 `FEISHU_APP_ID`、`FEISHU_APP_SECRET`（需开启机器人能力与“以应用的身份发消息”权限），并填入目标飞书群 `FEISHU_TARGET_CHAT_IDS` 或指定个人邮箱 `FEISHU_TARGET_USER_EMAILS`。
3. 先执行 `python3 src/pipeline/feishu_push.py --dry-run` 校验无误后，执行 `python3 src/pipeline/feishu_push.py --send` 测试真机投递。
4. 服务器定时任务配置（北京时间每周一上午 09:10）：
   ```cron
   CRON_TZ=Asia/Shanghai
   10 9 * * 1 cd /path/to/ulike_new_product_gemini && /usr/bin/python3 src/pipeline/feishu_push.py --send >> /var/log/ulike_feishu_brief.log 2>&1
   ```
   （若使用 GitHub Actions，直接在仓库 `Settings → Secrets and variables → Actions` 配置同名 Secrets 即可，`.github/workflows/feishu_monday_push.yml` 已内置每周一 09:10 自动触发。）
