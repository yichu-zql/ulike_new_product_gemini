# 由莱集团 · 机会新品战略选品与破界决策引擎 (`ulike_new_product_gemini` · v5.0.0)

> **战略母定位**：美丽与健康共融的全球消费医疗集团  
> **覆盖品牌矩阵**：`Ulike` · `极萌` · `金茉` · `术原` · `新赛道跨界孵化（口腔牙周光电 / 女性盆腔热脉 / 睡眠神经与轻康复）`  
> **线上发布地址**：https://yichu-zql.github.io/ulike_new_product_gemini/  
> **GitHub 仓库**：https://github.com/yichu-zql/ulike_new_product_gemini

---

## 1. 项目总览与核心升级（v5.0.0）

本项目围绕 12/14 集团机会新品评审会纪要、PPT「崔斯项目」消费者概念卡标准与 v1.0 极简下探工作流，完成五维重构跃迁：

1. **新品推荐质量系统性跃迁 + 100% 根治「图文不符」**
   - 淘汰 6 款越界/弱标杆款（如备孕传感、手动梳、吮吸丰唇器等），替换为 **6 款欧美 TOP 级大单品标杆**（`CurrentBody 颈胸红光膜`、`FOREO FAQ 202 8色近红外硅胶面罩`、`ZIIP HALO 纳米微电流仪`、`Therabody TheraFace PRO 多合一冷热微电流光疗仪`、`iRestore Elite 500灯激光生发头盔`、`LightStim 蓝红光祛痘仪`），保留全部 17 款初始意向基线（总库 **47 款 100% 未上市真机会新品**）。
   - 为全库 47 款产品补齐 **5 维战略匹配分 (`fitScore` 0–100，均值 88.1)**、**3 步透明市场规模测算口径 (`market.formula` + `tierBucket`)**、**3 档技术实现难度 (`replicate / tackle / institute`)** 与单一清晰主品牌归属 (`primaryBrand`)。
   - **彻底终结集团 11 款现有基线「图文不符」**：全部 11 款在售基线产品（含 12/10 上市 `Ulike 头皮光养吹风机 ¥1,299`）升级为 `assets/baselines/base-*.jpg` 专属独立产品棚拍图，零竞品图借用。
2. **工作台 1 (`机会新品总库`) — 融合 v1.0 暖白极简风格、3 大战略专区与平滑下探列表**
   - 引入暖米白舒缓画布（`#F6F5F2`）与顶部 3 张战略专区卡（`💧 术原·超导促渗护肤专区`、`🧬 跨界消费医疗新赛道专区`、`🔭 未上市前沿概念追踪清单` 弹窗每周核查）。
   - 默认视图升级为 **v1.0 融合 6 列极简下探列表**（点击任意行平滑展开 PPT `a~d` 概念卡速览 + 3 步市场测算口径 + 5 维匹配分拆解），一键切换 `卡片视角` / `11维全表`，并内置 **`🙈 仅看未入意向` 盲审模式** 与 **`📋 导出盲审表` CSV**（自动剔除已入选意向池的新品）。
3. **工作台 2 (`★ 意向深化库`) — 1:1 复刻 PPT「崔斯项目」消费者产品定义概念卡 (`a~j`)**
   - 左清单 + 右单品聚焦画布（`📋 标准产品定义概念卡 (a~j)` | `🎬 营销可视化画板` | `⚔️ TOP 竞品痛点拆解` 三子页签），严格对齐 `a 名称 / b 副标 / c 洞察痛点与解法 / d 核心宣称 / e 频率 / f 产品形态 / g·h·i 三大定量红字 RTB 支撑 / j 零负担承诺`，支持在线微调与离线 1:1 PPT HTML 提案卡导出。
4. **工作台 3 (`战略全景与产品地图`) — 落地 12/14 会议三大重构要求**
   - **Step 1**：单品牌独立产品线 × 价格带规划图（`Ulike / 极萌 / 金茉 / 术原 / 新赛道孵化`，支持单元格纵向迭代箭头与 `▲形象款 / ★主销主力 / ●前端引流 / ◆连带耗材` 角色标记），一键切换全集团 5 阵营总览。
   - **Step 2**：零框堆砌「真实人群 × 24H 生活时空横向泳道地图」（附人群定义待各品牌深化校准提示）。
   - **Step 3**：**技术实现难度 3 档 × 市场潜力 3 档「九宫格立项优先级矩阵」**，每个格内直接显示实拍头像与具体品名，右上角高亮锁定 `🏆 第一优先级立项区 (P0)`。
5. **工作台 4 (`📰 行业资讯与长周期`) — 权威行业情报 API 直连 + GitHub 开源桥接中心**
   - 已实测直连 **`openFDA 510(k)` 欧美光电美容/激光医疗器械获批 JSON API**（实时抓取 10 条一手获批动态，含竞品 `INIA`、`左点 Zdeer` 激光生发头盔获批预警）与 **MedTech Dive 医疗科技 RSS**，并预置 **`cooderl/wewe-rss`（微信公众号：青眼/聚美丽/美业颜究院）** 与 **`DIYgod/RSSHub`（雪球医美龙头 / 头豹艾瑞公开研报）** 开源桥接配置。

---

## 2. 标准项目目录结构与文件命名规范

```text
ulike_new_product_gemini/
├── README.md                       # 项目总说明、目录与命名规则、API 桥接与部署指南
├── CHANGELOG.md                    # 语义化版本变更日志（绑定 Git Tag 支持无损回退）
├── index.html                      # 静态前端主入口（支持 GitHub Pages 及公司内网 Nginx 直出）
├── assets/
│   ├── products/                   # 47 张经校验的机会新品棚拍/标杆实拍图（零孤儿）
│   └── baselines/                  # 11 张集团在售基线专属独立产品图（零竞品借图）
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
