# 由莱集团 · 机会新品战略选品与破界决策引擎 (`ulike_new_product_gemini` · v6.0.0)

> **战略母定位**：美丽与健康共融的全球消费医疗集团  
> **覆盖品牌矩阵**：`Ulike` · `极萌` · `金茉` · `术原` · `新赛道跨界孵化（口腔牙周光电 / 女性盆腔热脉 / 睡眠神经与轻康复）`  
> **线上发布地址**：https://yichu-zql.github.io/ulike_new_product_gemini/  
> **GitHub 仓库**：https://github.com/yichu-zql/ulike_new_product_gemini

---

## 1. 项目总览与核心升级（v6.0.0）

本项目在保留原版暖米白 + 勃艮第酒红（`#F6F5F2` + `#FFFFFF` + `#9E1B5E`）视觉体系与白天/黑夜双主题的前提下，全面对齐 **12/19 四品牌最新定位**（Ulike 家庭护理师 / 极萌 自己生活的掌控者 / 金茉 精致内敛的 AI 私人抗衰护理 / 术原 超导护肤 × 器械 ID 创新）及《Ulike 头皮光养吹风机 CFJ10 项目背景》，完成六维重构跃迁：

1. **第 4 周 25 款满配高质量新品库（总库 65 款 · 6 大寻源方向 · 保留 17 初始意向基线）**
   - 第 4 周（`2026年12月19日 第4周`）配齐 **Ulike 5 款 + 极萌 5 款 + 金茉 5 款 + 术原 5 款 + 新赛道孵化 5 款 = 25 款**（覆盖战略主推、延展引流与 **8 款现有爆品代际迭代**），新增第 6 大寻源方向 `已有品代际迭代`。
   - 替换集团官网实拍基线图（含极萌官方大熨斗/折叠大排灯 M8、金茉官网 4R 胶原机、黑金超光炮与极萌水光仪 Pro 共 **12 款专属基线图**），并新增 **4 张苹果/戴森风格工业级结构拆解图 (`assets/exploded/`)**。
2. **工作台 1 (`机会新品总库`) — 取消顶部 3 大专区，一行 48px 极简筛选 + 58px 紧凑下探 + 3D 翻转概念卡**
   - 彻底去除顶部 3 大专区占屏，压缩为 **单行 48px 统一筛选栏**（搜索、`品牌 ▾`、`寻源方向 (6类) ▾`、`品类 ▾`、`定位 ▾`、`期数 ▾`、`更多 ▾`、`分布概览 ▾`、`[精简下探 | 卡片视角 | 11维全表]`）。
   - 精简下探列表压缩至 **58px 紧凑行**，点击展开实拍+结构拆解图与测算口径；**卡片视角**支持丝滑 **3D 翻转**（正面极简画报 ↔ 背面浓缩 PPT 概念卡）。
3. **工作台 2 (`★ 意向深化库`) & 概念卡抽屉 — 收藏级 PPT 概念卡 (`a~j`) + 实拍/结构拆解双图**
   - 严格遵循崔斯 PPT 消费者语言（零 B2B 术语），左栏升级为 **`f1 产品实拍形态` + `f2 工业级结构拆解图（含 ①②③④ 部件标注）`** 双图并排，底部独立条附 `12/19 品牌定位契合自检`。
4. **工作台 3 (`战略全景与产品地图`) — 新增「第四步 · 现有产品迭代演化图解」**
   - 极简 **2 层选择（`选择品牌` + `选择产品`）**，左栏聚焦当前所选主力品卖点，中间 3 色 SVG 贝塞尔分叉线直连右侧 **3 条专属演进方向**（含卖点 1/2/3 一一对应升级解释与 **`查看 PPT 概念卡 →`** 直达按钮），底部内置交互式 **`+ 自定义升级方向推演`** 引擎。
5. **工作台 4 (`📰 行业资讯与长周期`) — 去文字墙 · 固定 4 大常设专栏（每周 14 条）**
   - 顶部 3 指标脉搏 + 永久固定的 **4 大行业专栏**（`01 监管法规与合规风向` / `02 大牌与竞品动态` / `03 核心技术与成分突破` / `04 消费趋势与爆品监测`），每条直接关联对应新品概念卡，openFDA 510(k) 实时抓取明细折叠收纳按需展开。
6. **宽幅等高《由莱选品周报》— 去定价与规模 · 0 截断 · 痛点与概念卡严格右对齐**
   - 左栏（第一版）2×2 品牌网格 + 跨界新赛道列出全量 25 款新品，拿掉定价与规模噪音，右侧统一 **`[痛点短标] [概念卡→]` 严格右对齐** + 零省略号完整推荐理由；右栏（第二/三版）固定 4 栏行业资讯 + 3 栏前沿追踪，支持 100% Base64 离线 HTML 与 2x 高清 PNG 导出。

---

## 2. 标准项目目录结构与文件命名规范

```text
ulike_new_product_gemini/
├── README.md                       # 项目总说明、目录与命名规则、API 桥接与部署指南
├── CHANGELOG.md                    # 语义化版本变更日志（绑定 Git Tag 支持无损回退）
├── index.html                      # 静态前端主入口（支持 GitHub Pages 及公司内网 Nginx 直出）
├── assets/
│   ├── products/                   # 65 张经校验的机会新品棚拍/标杆实拍图（零孤儿）
│   ├── baselines/                  # 12 张集团在售基线官方/校准产品图（零竞品借图）
│   └── exploded/                   # 4 张苹果/戴森风格工业结构拆解图（全站概念卡复用）
├── configs/
│   ├── .env.example                # 飞书企业自建应用与 WeWe-RSS/RSSHub 环境变量模板（密钥默认留空）
│   ├── feishu_schedule_config.json # 每周一 09:10 (Asia/Shanghai) 双栏早报调度配置
│   └── intel_sources.json          # 5 大权威行业情报源 API 与 GitHub 开源桥接器配置
├── data/
│   ├── raw/                        # 原始源数据 + live_intel_feed_cache.json 实时情报缓存
│   └── processed/                  # 编译生成的生产数据包（hub_bundle_v3.json, hub_bundle_v3.js）
├── docs/
│   ├── prd_v3.0.md                 # 产品需求文档（v5.0 质量跃迁、崔斯概念卡与九宫格矩阵规范）
│   └── architecture_design.md      # 技术架构设计（情报拉取管道、编译门禁与前端模块）
├── src/
│   ├── styles/                     # CSS 设计系统（tokens.css, layout.css, components.css）
│   ├── js/                         # 模块化前端逻辑（state, render-catalog/intent/strategy/intel/drawer/feishu, main）
│   └── pipeline/                   # Python 数据管道（fetch_intel_feeds.py, build_dataset.py, feishu_push.py）
├── tests/                          # 23 项自动化单元、集成、图像零孤儿、异常边界与命名规范测试套件
└── outputs/                        # 最终交付产出物（飞书双栏卡片预览 JSON、周度内容审计报告）
```

---

## 3. 快速启动、情报拉取与自动化自查

```bash
# 1. 拉取权威行业情报（openFDA 510(k) + MedTech Dive RSS + 可选 WeWe-RSS/RSSHub）
python3 src/pipeline/fetch_intel_feeds.py

# 2. 编译生产数据包与飞书双栏卡片载荷
python3 src/pipeline/build_dataset.py

# 3. 静态语法检查 + 全量 23 项 Python/JS 单元与边界测试 + 飞书早报 Dry-Run 质检
python3 -m py_compile src/pipeline/*.py tests/*.py
python3 -m unittest discover -s tests -p "test_*.py" -v
python3 src/pipeline/feishu_push.py --dry-run
```
