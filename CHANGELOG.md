# CHANGELOG

所有针对「由莱集团 · 机会新品战略选品与破界决策引擎」的重要版本演进、功能调整与影响范围均记录于本文件。遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/) 语义化版本规范，每次发布均绑定对应 Git Tag 支持无损回退。

---

## [v5.0.0] - 2026-12-14

### 调整时间
- `2026-12-14 23:10 (Asia/Shanghai)`

### 变更内容
1. **新品推荐质量系统性跃迁 + 100% 根治集团基线「图文不符」**：
   - 淘汰 6 款越界/弱标杆单品（`new-kegg-pelvic-fertility`, `new-refa-ion-scalp-brush`, `new-pmd-kiss-lip`, `new-pmd-wave-spatula`, `new-niostem-bioelectric`, `new-pmd-clean-body`），替换为 6 款欧美 TOP 级验证单品（`CurrentBody 颈胸红光膜`、`FOREO FAQ 202 8色近红外硅胶面罩`、`ZIIP HALO 纳米微电流仪`、`Therabody TheraFace PRO 多合一冷热微电流光疗仪`、`iRestore Elite 500灯激光生发头盔`、`LightStim 蓝红光祛痘仪`），保留全部 17 款初始意向基线（总库 **47 款未上市真机会新品**）。
   - 为全库 47 款产品补齐 **5 维战略匹配分 (`fitScore` 均值 88.1)**、**3 步透明市场测算口径 (`market.formula` + `tierBucket`)**、**3 档技术实现难度 (`replicate / tackle / institute`)** 与单一清晰主品牌归属 (`primaryBrand`)，修复 5 处品牌归属冲突。
   - 新增 11 张集团在售基线专属棚拍产品图（`assets/baselines/base-*.jpg`），彻底终结 12/14 会议纪要指出的“图文不符”问题。
2. **工作台 1 (`机会新品总库`) 融合 v1.0 极简暖白画布、三大战略专区与平滑下探列表**：
   - 白天版画布升级为暖米白低噪色调（`#F6F5F2`），顶部新增 3 张战略专区快速入口卡（`术原·超导促渗护肤专区`、`跨界消费医疗新赛道专区`、`🔭 未上市前沿概念追踪清单` 弹窗）。
   - 默认切换为 **6 列极简下探列表 (`drill_list`)**：点击任意行平滑展开 PPT 消费者概念卡摘要 (`a~d`) + 3 步市场测算口径 + 5 维匹配分拆解；支持一键切换 `卡片视角` / `11维全表`，新增 **`🎯 高匹配≥85`**、**`🙈 仅看未入意向` 盲审模式** 与 **`📋 导出盲审表` CSV**（自动剔除已入选意向池的新品）。
3. **工作台 2 (`★ 意向深化库`) 1:1 落地 PPT「崔斯项目」消费者产品定义概念卡 (`a~j`)**：
   - 重构右栏聚焦工作台为三子页签（`📋 标准产品定义概念卡 (a~j)` | `🎬 营销可视化画板` | `⚔️ TOP 竞品痛点拆解`），完整呈现 `a~j` 十要素、3 组定量红字 RTB 证据与零负担承诺，全库 47 款概念卡零截断，支持在线微调与离线 PPT HTML 一页纸导出。
4. **工作台 3 (`战略全景与产品地图`) 落地 12/14 会议三大重构要求**：
   - Step 1 升级为 **单品牌独立产品线 × 价格带规划图**（`Ulike / 极萌 / 金茉 / 术原 / 新赛道孵化`，支持单元格纵向迭代箭头与产品角色图标），一键切换全集团 5 阵营总览。
   - Step 3 重构为 **技术实现难度 3 档 × 市场潜力 3 档「九宫格优先级矩阵」**，每个胶囊直接显示实拍图与具体品名，右上角高亮锁定 `🏆 第一优先级（P0 必打立项）`（9 款）。
5. **工作台 4 (`📰 行业资讯与长周期`) 接入权威一手情报 API 与 GitHub 开源桥接配置**：
   - 新增 `configs/intel_sources.json` 与 `src/pipeline/fetch_intel_feeds.py`，实测直连 **`openFDA 510(k)` 医美光电器械获批 JSON API（10 条实时获批记录，含竞品 INIA / 左点 Zdeer 激光生发头盔获批预警）** 与 **MedTech Dive 医疗科技 RSS**，并预置 **`cooderl/wewe-rss`（公众号）** 与 **`DIYgod/RSSHub`（雪球/头豹）** 开源桥接器。

### 影响范围
- 新增情报抓取管道与基线资产（`configs/intel_sources.json`, `configs/.env.example`, `src/pipeline/fetch_intel_feeds.py`, `data/raw/live_intel_feed_cache.json`, `assets/baselines/base-*.jpg`, `assets/products/new-*.jpg`）
- 源数据与编译/飞书管道（`data/raw/products_source.json`, `data/raw/industry_intel_source.json`, `src/pipeline/build_dataset.py`, `data/processed/hub_bundle_v3.*`, `outputs/*_20261214_v5.0.0.*`）
- 前端入口、样式与核心模块（`index.html`, `src/styles/tokens.css`, `src/styles/components.css`, `src/js/state.js`, `src/js/render-catalog.js`, `src/js/render-intent.js`, `src/js/render-strategy.js`, `src/js/render-intel.js`, `src/js/render-drawer.js`, `src/js/main.js`）
- 自动化测试与工程文档（`tests/test_data_integrity.py`, `tests/test_frontend_logic.js`, `README.md`, `CHANGELOG.md`, `docs/prd_v3.0.md`, `docs/architecture_design.md`）

---

## [v4.4.0] - 2026-12-13

### 调整时间
- `2026-12-13 23:55 (Asia/Shanghai)`

### 变更内容
1. **彻底移出已上市老品 `Ulike 头皮光养吹风机`，仅归入集团「● 现有品」基线**：
   - 将 `new-loreal-airlight-dryer` 从机会新品总库移出（总库精简为 **47 款 100% 未上市真机会新品**：`16 MAIN + 17 EXT + 6 NEW_TRACK + 8 RESERVE`，保留全部 17 款初始意向品基线），同步更新首排 3 款精选为 `术原 卡匣精华导入笔`、`极萌 免凝胶微电流仪`、`口腔 贴龈光疗牙托`。
   - `Ulike 头皮光养吹风机 (¥1,299)` 完整保留在集团 **11 款 `● 现有品` 基线**中，在产品地图与人群 24H 泳道地图中作为现有坐标锚点呈现，并清除全站硬编码的 `48` 计数改为动态 `${PRODUCTS.length}`。
2. **全站 47 款对标参考品升级为可点击直达的具体商品页链接**：
   - 为全部 47 款产品校验并补齐直达官方/零售商品详情页的 `refProduct.productUrl` 字段，并在卡片深色参考条（点击新标签页打开且不误触详情抽屉）、11 维全景列表、5 问详情抽屉与意向深化库四处统一支持一键跳转。
3. **「比原来省哪一步」全面升级为多维「推荐理由」**：
   - 为 47 款产品补齐多维度 `recommendReasonTag` 与 `recommendReason`（涵盖耗材锁客、合规替代、真剂量蓝海、低费引流等真实商业逻辑），同步更新卡片、11 维列表表头、详情抽屉、PK 对比与飞书周一早报。
4. **`★ 意向深化库` 彻底减负重构（取消空置流程阶段条 · 左清单右聚焦）**：
   - 取消原顶部 5 个空置流程阶段标签（`待评估 / 已买样 / 正式立项 / 淘汰`）与厚重 6 格品牌大卡片，收拢为单行紧凑工具条。
   - 重构为 **「左 335px 意向清单栏（含检索与文档标） · 右单品聚焦画布（单屏文字直降 85%）」**，并支持 1 键切换 **「极简总览表」** 供周会快速过品。
5. **战略全景第二步重构为《真实人群 × 24H 生活时空横向联通泳道地图（零框堆砌）》**：
   - 彻底废弃旧版 24 格独立棋盘框与品类伪场景卡，顶部改用连续 24H 彩色时间轴标尺串联 5 大真实物理时空（`洗漱台·晨起 → 办公通勤 → 浴室·沐浴 → 梳妆台·晚间 → 卧室床头·睡前`），下方以 4 条横向联通的人群泳道（`1px` 灰线 + 交替微底色分隔，零格子外框）同屏展示 `● 现有品`、`◎ 机会品`、`◆ 新赛道` 与 `＋ 空白机会`；点击任意人群行，底部实时联动展开该人群的 24H 单客扩品路径。

### 影响范围
- 源数据与编译/飞书管道（`data/raw/products_source.json`, `data/raw/industry_intel_source.json`, `src/pipeline/build_dataset.py`, `src/pipeline/feishu_push.py`, `data/processed/hub_bundle_v3.*`, `outputs/*_20261213_v4.4.0.*`）
- 前端入口、样式与核心模块（`index.html`, `src/styles/components.css`, `src/js/state.js`, `src/js/render-catalog.js`, `src/js/render-intent.js`, `src/js/render-strategy.js`, `src/js/render-drawer.js`, `src/js/render-feishu.js`, `src/js/main.js`）
- 自动化测试与工程文档（`tests/test_data_integrity.py`, `tests/test_frontend_logic.js`, `README.md`, `CHANGELOG.md`, `docs/prd_v3.0.md`, `docs/architecture_design.md`）

---

## [v4.3.0] - 2026-12-13

### 调整时间
- `2026-12-13 16:40 (Asia/Shanghai)`

### 变更内容
1. **真实业务基线同步：新增已上市 `Ulike 头皮光养吹风机 (¥1,299)` 并重构毛发三阶阵型**：
   - 核实并收录 12 月 10 日正式上市的 **`Ulike 头皮光养吹风机`（`¥1,299`，专利红光头皮光疗 + 跑道风道 + 汝窑粉/星辉紫）** 为集团在售基线（全库升级至 **11 款在售基线**，均配本地实拍图）。
   - 将吹风机机会品迭代升级为 **`Ulike 光养吹风机 Pro`（`¥1,999`，近红外低温速干不烤发丝 + 磁吸角蛋白精华风嘴）**，与 **`Ulike 红光蓬松造型梳`（`¥799`）** 组成 `¥799 晨起引流 → ¥1,299 已上市一代 → ¥1,999 Pro 旗舰+耗材` 三阶协同打法。
2. **极简首屏导航（Topbar + 筛选控制台 `≤ 22%` 屏占比）+ 首排 3 款精选 + 11 维双轴锁头排序表**：
   - 移除顶部冗余 5 格分层条，合并 4 大业务分类与 **`🔥 仅看本期新上 22`** 快筛至搜索首行；二级类目默认隐藏、点选一级类目按需展开；保留严格左对齐 7 下拉精准过滤行。
   - 默认首排置顶可折叠的 **`🔥 第3周首排精选 · 先看这 3 款不同角度的新做法`**；全部 48 张新品卡片升级为 **`shortName` + 经过主辅校准的我方规划价 `¥X,XXX`** + 白话一句话亮点（“比原来省哪一步”）+ 底部可点击 **`🔗 顺手看关联款`**（同步保留完整对标实价、机会盘与记忆点视觉锤）。
   - 11 维列表视图新增**双轴视口锁定表头 `#list-sticky-thead-dock`**（垂直滚动紧贴吸顶条 `0px` 零缝隙锁定，横向滚动同步冻结左侧商品图首列）及 **`规划价 ⇅` / `可切规模 ⇅`** 一键点击排序；顶栏升级为纯不透明基底彻底消除滚动文字透视。
3. **彻底重构《战略全景与产品地图》为三步走全商品实拍图可视化视图**：
   - **Step 1（默认）**：顶部 3 句话核心结论条 + `按 5 大品牌阵营看全景（默认零横向滚动）` ↔ `按 9 大细分机会赛道看` 双横轴切换 + **可视化商品图产品地图（`.vmap-table`）**，11 款在售基线与 48 款规划品均带 `40×40px` 实拍图与价格/角色说明。
   - **Step 2**：`2×3` **6 大人群生活场景主辅配对故事板（`.scn-combo-card`）**，用实拍图配对呈现主推旗舰与引流件联动路径，下方保留品牌 × 10 二级品类空白热力图。
   - **Step 3**：**商品头像气泡四象限图（`.quad-photo-stage`，10 款代表品圆形实拍头像胶囊，零重叠排布）** + 右侧等高 **3 句话精简立项决策卡**。
4. **重构零重复 5 问详情抽屉 + 意向看中理由与外部文档链接双向同步**：
   - 详情抽屉改为一眼通览的 5 问表格（`怎么用 / 哪里新 / 参考谁 / 由莱怎么做 / 🎬 怎么展示`，零折叠、零与卡片重复文案），新增 `🔗 顺手看同场景关联款` 一键切换，并支持持久化填写 **推荐人 / 一句话看中理由 / 外部飞书专项文档链接**（与 `★ 意向深化库` 双向实时同步）。
5. **行业资讯拆分《编辑选品观察》vs《客观行业新闻》& 飞书早报深链接直达**：
   - 保留顶部 `1..N` 编号式《本期关键信息精要汇总》与十年历史演进长周期模块；下方清晰拆分 `🔎 编辑选品横向观察`（带可点击新品缩略图）与 `📰 客观行业新闻`（法规/巨头高管纯客观归档，零强行硬绑单品）。
   - 飞书双栏早报新增 `shortName + 规划价 + 白话亮点` 与 **`#product=<id>` / `#period=<id>` 直达深链接**，三期全部通过 6/6 零省略号自动门禁校验。

### 影响范围
- 前端入口、双主题样式与全部渲染模块（`index.html`, `src/styles/layout.css`, `src/styles/components.css`, `src/js/state.js`, `src/js/render-catalog.js`, `src/js/render-strategy.js`, `src/js/render-drawer.js`, `src/js/render-intel.js`, `src/js/render-intent.js`, `src/js/render-feishu.js`, `src/js/main.js`）
- 源数据集与编译/飞书管道（`data/raw/products_source.json`, `data/raw/industry_intel_source.json`, `src/pipeline/build_dataset.py`, `src/pipeline/feishu_push.py`, `data/processed/hub_bundle_v3.*`, `outputs/*_20261213_v4.3.0.*`）
- 自动化测试与工程文档（`tests/test_data_integrity.py`, `tests/test_frontend_logic.js`, `README.md`, `CHANGELOG.md`, `docs/prd_v3.0.md`, `docs/architecture_design.md`）

---

## [v4.0.0] - 2026-12-10

### 调整时间
- `2026-12-10 23:59 (Asia/Shanghai)`

### 变更内容
1. **重构左对齐紧凑统一筛选控制台与全局置顶条，统一全站选中高亮色**：
   - 按定稿视觉重构 `.uf-console`：首行圆角胶囊全局搜索框紧接四大业务分类快筛胶囊；次行（`精准过滤`）将期数、品牌、赛道、6大技术、寻源方向、规模口径、分组方式收敛为严格左对齐的单行紧凑下拉框；第三行（`所属品类`）同轴左对齐展示「一级类目 → 二级细分」联动胶囊（修复点击二级子类时一级父类的同步高亮保持）。
   - **消除黑底与多色杂乱**：所有激活筛选胶囊（包括各维度的 `全部`）与视图切换按钮统一采用一致的品牌酒红高亮底色（`--active-pill-bg`），下滑超 `180px` 平滑吸顶浮现精简筛选栏（支持点击 `↑` 回顶自动收起展开面板）。
2. **整合四大业务分类（`≤ 5` 类）并落地「主推旗舰 vs 低费引流延展」协同逻辑**：
   - 将原重叠的 `S / 延展 / A / B / 新赛道` 整合为 `战略主推品 (MAIN, 17)`、`引流与延展品 (EXT, 17)`、`新赛道孵化 (NEW_TRACK, 6)`、`潜力与前沿储备 (RESERVE, 8)` 四大分类（保留 17 款初始意向品基线）。
   - 校准全站战略建议：确立 `近红外光能低温速干护发吹风机` 为刚需战略主推品，将 `650nm导光贴头皮养毛囊+近红外低温顺发蓬松造型梳` 调整为吹风机的前端低费引流延展品，并为全部延展品补齐 `🔗 主辅协同引流锚点`。
3. **剔除伪光疗家居品，替换为 2 款真贴合真剂量消费医疗新物种**：
   - 下线发光美妆镜与发光花洒，新增 **`贴龈0距离660/810nm医用硅胶牙周抗衰光疗牙托（配玻尿酸护龈凝露）`**（对标北美 FSA 认证 `dpl® Oral Care`）与 **`穿戴式850nm近红外深层热脉 + TENS双频痛经与盆腔养护光疗带`**（对标 `MyObi Apollo 2.0 / FlexBeam`），配齐本地白底官方实拍图与四步体验流程。
4. **保留经典卡片、详情抽屉与意向深化库结构，完成全站克制配色与 100% 零截断修复**：
   - 完整保留既有 6 要素新品卡片、产品定义卡 & 视觉锤侧滑详情抽屉与四位一体意向深化工作台结构。
   - 移除卡片 `目标人群` 的 `-webkit-line-clamp: 2` 腰斩裁切与对标品名省略号，修复全库 48 款 `listSummary`、`growthShort`、对标价格与括号闭合文本，实现卡片、11 维总表、详情抽屉全字段 100% 完整展示。
5. **战略全景新增《集团赛道 × 价格带产品地图》、《产品场景 × 人群三维矩阵》并修复气泡矩阵左右等高**：
   - 修复战略气泡矩阵左图与右侧选中卡片 `0.0px` 严格等高对齐；
   - 新增 **《集团 9 大赛道 × 4 大价格带 · 品牌与新赛道产品布局地图》**（同屏对比 10 款集团在售基线与 48 款建议规划新品，支持按品牌分区与在售/规划状态过滤及底部联动检视）；
   - 新增 **《产品场景 × 目标人群 × 赛道三维矩阵地图（6 大真实生活动线）》**。
6. **行业资讯新增每期《关键信息精要汇总》，常驻长周期拉高至《十年历史发展演变大事件 + 近期新变化》**：
   - 按期周报视图顶部新增 `1..N` 编号式当期关键信息精要汇总（纯客观事实提炼）；
   - 常驻长周期模块移除短期三周折线，上部重构为 **《一、历史发展演变大事件脉络（十年四代际演进史）》**，下部承接 **《二、最近几期新变化追踪》**，并修复移动端 `390px` 目录容器 `minmax(0, 1fr)` 零溢出折行。
7. **重构飞书周一 09:10 左右双栏零省略号早报与高清双栏导出**：
   - 升级飞书原生 `column_set` 左右双栏卡片、Web 双栏预览舱、100% Base64 离线不裂图 HTML 与 `2240px`（2x Retina）自适应折行双栏 PNG 长图导出，内置 6/6 项质量与零省略号门禁校验。

### 影响范围
- 前端入口、双主题设计系统与渲染模块（`index.html`, `src/styles/tokens.css`, `src/styles/components.css`, `src/js/state.js`, `src/js/render-catalog.js`, `src/js/render-intent.js`, `src/js/render-strategy.js`, `src/js/render-intel.js`, `src/js/render-drawer.js`, `src/js/render-feishu.js`, `src/js/main.js`）
- 源数据集、实拍图资产与编译/飞书推送管道（`data/raw/*`, `assets/products/nt-periodontal-gum-tray.jpg`, `assets/products/nt-pelvic-nir-belt.jpg`, `src/pipeline/*`, `configs/feishu_schedule_config.json`, `data/processed/hub_bundle_v3.*`, `outputs/*_20261210_v4.0.0.*`）
- 自动化测试套件与工程文档（`tests/test_data_integrity.py`, `tests/test_feishu_payload.py`, `tests/test_frontend_logic.js`, `README.md`, `CHANGELOG.md`, `docs/*`）

---

## [v3.1.0] - 2026-12-10

### 调整时间
- `2026-12-10 20:55 (Asia/Shanghai)`

### 变更内容
1. **修复早报一页纸导出图片裂图 & 新增 2x 高清长图 PNG 导出**：
   - 修复离线导出的独立 HTML 因使用相对路径导致脱离站点目录后图片无法加载的问题：导出前将全部产品实拍图异步转换为内联 `data:image/...;base64` Data URI，确保在任意设备/目录离线打开 100% 零裂图。
   - 新增 **🖼 导出 2x 高清早报长图 PNG**（HTML5 2D Canvas `1280px` 高清渲染与动态防裁切排版），支持直接拖入飞书/微信群预览转发。
2. **重构双态融合统一筛选控制台（`C+A ↔ D` 一键切换）**：
   - **模式一（`▤ 顶栏矩阵 (C)` + `A` 下滑全局置顶精简栏）** 与 **模式二（`◧ 左栏导航树 (D)`）** 双态切换。
3. **重构业务看盘视角与两段式意向深化链路**：
   - 新增 **9 大机会赛道目录**（月度新拓 ≥2 个赛道进度追踪）、**《赛道/品牌机会盘抬头卡》** 及四位一体 **★ 意向深化库**。
4. **全库 48 款新品补齐「给桃子剃毛」式记忆点营销可视化方案**。
5. **重构四分类「长周期行业风向雷达」并柔化跨期节点横杠**。

### 影响范围
- 前端入口、样式与交互模块（`index.html`, `src/styles/*`, `src/js/*`）、源数据与编译流水线（`data/*`, `src/pipeline/*`）及自动化测试套件（`tests/*`）。

---

## [v3.0.0] - 2026-12-09

### 调整时间
- `2026-12-09 23:40 (Asia/Shanghai)`

### 变更内容
- 新增白天/黑夜双主题 UI 设计系统、11 维冻结首列全景对比表、6 大核心技术分类、第五增长极新赛道孵化板块、长周期行业资讯雷达、飞书周一 09:10 早报推送管道与标准化工程目录架构。

---

## [v2.0.0] - 2026-12-09

### 调整时间
- `2026-12-09 21:24 (Asia/Shanghai)`

### 变更内容
- 完成对齐《由莱集团-战略定位和产品规划》的 42 款新品矩阵与 17 款初始意向品迁移、三级市场规模测算口径、产品定义卡与宣传视觉锤画板及 GitHub Pages 发布。

---

## [v1.0.0] - 2026-10-28

### 调整时间
- `2026-10-28 (Asia/Shanghai)`

### 变更内容
- 初版机会新品卡片看板基线与基础意向勾选探索。
