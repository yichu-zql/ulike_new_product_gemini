/* ==========================================================================
   Ulike Hub v3.0 — Workspace 1: Catalog, Macro Charts, 5 Role Lenses & 11-Col Table
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { BUNDLE, PRODUCTS, TIER_META, state, esc, isInIntentPool, marketLevelBadge, extractSuggestedPrice } = App;

  const ROLE_CONFIGS = {
    all: {
      title: '标准全览视角 · 均衡审视 48 款战略单品与新赛道物种',
      desc: '按战略层级排序（S级主推 → 🌟新赛道孵化 → 延展品 → A级机会 → B级雷达），兼顾参考实拍价、市场规模、品类破界与视觉锤。',
      groupBy: null
    },
    strategy: {
      title: '高管 / 战略看盘视角 · 按「四大现有品牌 + 🌟第五增长极新赛道」分区看盘',
      desc: '聚焦赛道天花板、单品破 1 亿营收公式、推荐优先级及集团新品牌孵化边界，5 分钟拍板当期立项归属。',
      groupBy: (p) => p.roleGroupings?.strategyGroup || '集团机会池'
    },
    product: {
      title: '产品 / 新物种定义视角 · 按「品类破界范式 × 形态锁客模型」聚类推演',
      desc: '跳出参数微调：重点呈现【旧功能边界 ➔ 真实用户情绪与场景动机 ➔ 破界新物种定义】及硬件 ID + 耗材绑定闭环。',
      groupBy: (p) => p.roleGroupings?.productArchetype || '产品创新池'
    },
    marketing: {
      title: '品牌 / 营销视觉锤视角 · 按「真实消费触发时刻与种草场景」分流验爆款',
      desc: '前置检验抖音/小红书转化爆发力：置顶【黄金前3秒痛点钩子 + 直播间10秒肉眼可见极端实验 + 平台热搜词】。',
      groupBy: (p) => p.roleGroupings?.marketingMoment || '核心营销场景'
    },
    rd: {
      title: '研发 / 法规预审视角 · 按「合规准入通道 × 6大技术底座」评估落地周期',
      desc: '快速核查非三类射频现货优势、二类医疗器械/跨境 FDA 510(k) 双轨路径及集团现有供应链复用度。',
      groupBy: (p) => p.roleGroupings?.rdComplianceTrack || '技术合规通道'
    }
  };

  function filterCatalogProducts(items) {
    return (items || PRODUCTS).filter((item) => {
      if (state.period !== 'ALL' && item.periodId !== state.period) return false;
      if (state.tier !== 'ALL' && item.tier !== state.tier) return false;
      if (state.brand !== 'ALL' && !(item.brands || []).includes(state.brand)) return false;
      if (state.subCategory !== 'ALL' && item.subCategory !== state.subCategory) return false;
      if (state.techType !== 'ALL' && item.primaryTechType !== state.techType) return false;
      if (state.track !== 'ALL' && item.channelTrack !== state.track) return false;
      if (state.marketLevel !== 'ALL' && item.market?.level !== state.marketLevel) return false;
      if (state.onlySignalUpgrade && !item.signalUpgrade) return false;

      if (state.search) {
        const q = state.search.toLowerCase();
        const hay = [
          item.name,
          item.category,
          item.subCategory,
          item.primaryTechType,
          item.channelTrack,
          (item.brands || []).join(' '),
          item.refProduct?.brandModel,
          item.refProduct?.priceDisplay,
          item.definitionCard?.conceptName,
          item.definitionCard?.oneLiner,
          item.categoryBreakthrough?.oldBoundary,
          item.categoryBreakthrough?.newMotive,
          item.categoryBreakthrough?.newSpecies,
          item.visualHammer?.hookTitle,
          item.targetAudience?.persona,
          item.targetAudience?.searchKeywords
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderMacroOverview(filtered) {
    // Sub-category distribution across current library (or period)
    const basePool = state.period === 'ALL' ? PRODUCTS : PRODUCTS.filter((p) => p.periodId === state.period);
    const maxSub = Math.max(1, ...(BUNDLE.taxonomy?.subCategories || []).map((s) => s.count));

    const subBars = (BUNDLE.taxonomy?.subCategories || []).slice(0, 6).map((sc) => {
      const cnt = basePool.filter((p) => p.subCategory === sc.name).length;
      const pct = Math.min(100, Math.round((cnt / maxSub) * 100));
      return `
        <div class="bar-row" data-macro-subcat="${esc(sc.name)}" title="点击筛选：${esc(sc.name)}">
          <span class="bar-label" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(sc.name)}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
          <span style="font-family:var(--font-mono);text-align:right;font-weight:700;">${cnt}</span>
        </div>`;
    }).join('');

    const techTypes = BUNDLE.taxonomy?.techTypes || [];
    const maxTech = Math.max(1, ...techTypes.map((t) => basePool.filter((p) => p.primaryTechType === t).length));
    const techBars = techTypes.map((t) => {
      const cnt = basePool.filter((p) => p.primaryTechType === t).length;
      const pct = Math.min(100, Math.round((cnt / maxTech) * 100));
      return `
        <div class="bar-row" data-macro-tech="${esc(t)}" title="点击筛选技术大类：${esc(t)}">
          <span class="bar-label" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(t)}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:#3653C9;"></div></div>
          <span style="font-family:var(--font-mono);text-align:right;font-weight:700;">${cnt}</span>
        </div>`;
    }).join('');

    const stageCnt = { intent: 0, sample: 0, approved: 0, archived: 0 };
    PRODUCTS.forEach((p) => {
      const st = App.getStage(p.id);
      if (stageCnt[st] != null) stageCnt[st]++;
    });
    const signalCnt = PRODUCTS.filter((p) => p.signalUpgrade).length;

    return `
      <div class="macro-panel ${state.macroExpanded ? 'expanded' : ''}" id="macro-panel">
        <div class="macro-header" data-toggle-macro="1">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12.5px;">
            <strong>📊 总库多维家底概览（防多期淹没驾驶舱）</strong>
            <span style="color:var(--fg-muted);">当前范围 ${basePool.length} 款 · 覆盖 10 大二级品类 · 6 大技术底座 · 筛选命中 <strong>${filtered.length}</strong> 款</span>
            ${signalCnt ? `<button type="button" class="rec-pill rec-谨慎观察" data-toggle-signal="1" style="cursor:pointer;">🔥 历史雷达本期信号升级 (${signalCnt}) ${state.onlySignalUpgrade ? '✓已筛选' : ''}</button>` : ''}
          </div>
          <span style="font-size:12px;font-weight:700;color:var(--primary);white-space:nowrap;flex-shrink:0;">${state.macroExpanded ? '▲ 收起统计图表' : '▼ 展开赛道 / 技术 / 漏斗分布图'}</span>
        </div>
        <div class="macro-grid">
          <div class="macro-box">
            <h4><span>TOP 二级所属品类分布</span><span style="font-weight:400;color:var(--fg-muted);">点击柱条直接筛选</span></h4>
            <div class="bar-list">${subBars}</div>
          </div>
          <div class="macro-box">
            <h4><span>6 大核心技术类型统计</span><span style="font-weight:400;color:var(--fg-muted);">点击筛选技术</span></h4>
            <div class="bar-list">${techBars}</div>
          </div>
          <div class="macro-box">
            <h4><span>选品立项四阶漏斗 & 寻源结构</span></h4>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12px;">
              <div class="info-tile" style="padding:8px 10px;"><h5>★ 意向池</h5><strong style="font-size:16px;color:var(--intent-gold);">${stageCnt.intent}</strong> 款</div>
              <div class="info-tile" style="padding:8px 10px;"><h5>📦 买样拆机实测</h5><strong style="font-size:16px;color:var(--tier-ext);">${stageCnt.sample}</strong> 款</div>
              <div class="info-tile" style="padding:8px 10px;"><h5>✅ 正式立项推进</h5><strong style="font-size:16px;color:var(--ok);">${stageCnt.approved}</strong> 款</div>
              <div class="info-tile" style="padding:8px 10px;"><h5>🗄 淘汰避坑记忆</h5><strong style="font-size:16px;color:var(--fg-muted);">${stageCnt.archived}</strong> 款</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderSubCategoryStrip() {
    const basePool = state.period === 'ALL' ? PRODUCTS : PRODUCTS.filter((p) => p.periodId === state.period);
    const subCats = BUNDLE.taxonomy?.subCategories || [];

    const allChip = `
      <button type="button" class="subcat-chip ${state.subCategory === 'ALL' ? 'active' : ''}" data-subcat="ALL">
        全部所属品类 <span class="subcat-cnt">${basePool.length}</span>
      </button>`;

    const chips = subCats.map((sc) => {
      const cnt = basePool.filter((p) => p.subCategory === sc.name).length;
      return `
        <button type="button" class="subcat-chip ${state.subCategory === sc.name ? 'active' : ''}" data-subcat="${esc(sc.name)}">
          ${esc(sc.name)} <span class="subcat-cnt">${cnt}</span>
        </button>`;
    }).join('');

    return `<div class="subcat-strip">${allChip}${chips}</div>`;
  }

  function renderRoleBanner(filtered) {
    const cfg = ROLE_CONFIGS[state.roleLens] || ROLE_CONFIGS.all;
    const totalRMB = filtered.reduce((acc, p) => acc + (Number(p.market?.numericRMB) || 0), 0).toFixed(1);
    const consumableCnt = filtered.filter((p) => (p.formFactor || '').includes('耗材') || (p.definitionCard?.idAndConsumable || '').includes('耗材') || (p.definitionCard?.idAndConsumable || '').includes('复购')).length;
    const topRecCnt = filtered.filter((p) => p.recommendDegree === '重点推荐').length;

    return `
      <div class="role-banner">
        <div>
          <div style="font-size:14px;font-weight:800;color:var(--fg);margin-bottom:2px;">${esc(cfg.title)}</div>
          <div style="font-size:12px;color:var(--fg-secondary);">${esc(cfg.desc)}</div>
        </div>
        <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:12px;">
          <span>当前命中：<strong>${filtered.length} 款</strong></span>
          <span>重点推荐：<strong style="color:var(--ok);">${topRecCnt} 款</strong></span>
          <span>累计可切参考盘：<strong style="color:var(--primary);">≈${totalRMB} 亿¥</strong></span>
          <span>带耗材复购机制：<strong>${consumableCnt} 款</strong></span>
        </div>
      </div>
    `;
  }

  // Morph card body depending on Role Perspective!
  function renderCardBodyByRole(item) {
    const suggestedPrice = extractSuggestedPrice(item.definitionCard?.pricingAndChannel || '');
    const cb = item.categoryBreakthrough || {};

    if (state.roleLens === 'strategy') {
      return `
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="rec-pill rec-${esc(item.recommendDegree)}">${esc(item.recommendDegree)}</span>
          <span style="font-size:12px;color:var(--fg-secondary);font-weight:600;">${esc(item.listSummary?.recommendReason)}</span>
        </div>
        <div class="p-metrics">
          <div><div class="metric-k">市场规模 ${marketLevelBadge(item.market.level)}</div><div class="metric-v">${esc(item.market.headline)}</div></div>
          <div><div class="metric-k">增速 & 能力</div><div class="metric-v">${esc(item.market.capabilityFit.split('（')[0])} · ${esc(item.market.growth.slice(0, 14))}</div></div>
        </div>
        <div class="breakthrough-box" style="border-left-color:var(--ok);">
          <strong>💰 破亿营收模型：</strong>${esc(item.market.revenueTarget)}
        </div>
        ${item.newTrackMeta ? `<div style="font-size:11.5px;color:var(--newtrack);background:var(--newtrack-soft);padding:6px 9px;border-radius:7px;"><strong>🌟 新品牌孵化关系：</strong>${esc(item.newTrackMeta.whyIndependentBrand)}</div>` : ''}
      `;
    }

    if (state.roleLens === 'product') {
      return `
        <div class="breakthrough-box">
          <div style="font-size:11px;color:var(--fg-muted);margin-bottom:2px;">✕ 旧边界：${esc(cb.oldBoundary)}</div>
          <div style="color:var(--fg);font-weight:700;">✦ 破界物种：${esc(cb.newSpecies)}</div>
        </div>
        <div style="font-size:12px;color:var(--fg-secondary);background:var(--surface-subtle);padding:7px 9px;border-radius:8px;border:1px solid var(--border);">
          <strong>设计/使用说明：</strong>${esc(item.listSummary?.designAndUsage)}
        </div>
        <div class="pill-stack">
          ${(item.definitionCard?.uxIteration?.tags || []).map((t) => `<span class="tech-pill">✦ ${esc(t)}</span>`).join('')}
        </div>
      `;
    }

    if (state.roleLens === 'marketing') {
      return `
        <div class="breakthrough-box" style="border-left-color:var(--primary);background:var(--primary-soft);">
          <div style="font-weight:800;color:var(--primary);margin-bottom:3px;">🎬 ${esc(item.visualHammer?.hookTitle)}</div>
          <div style="font-size:11.5px;color:var(--fg-secondary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;"><strong>前3秒画面：</strong>${esc(item.visualHammer?.threeSecHook)}</div>
        </div>
        <div style="font-size:12px;background:var(--warn-bg);color:var(--warn-fg);padding:7px 9px;border-radius:8px;border:1px solid var(--warn-border);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
          <strong>🧪 10秒实验：</strong>${esc(item.visualHammer?.liveExperiment)}
        </div>
        <div style="font-size:11.5px;color:var(--fg-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          ${esc(item.targetAudience?.searchKeywords)}
        </div>
      `;
    }

    if (state.roleLens === 'rd') {
      return `
        <div style="display:flex;flex-wrap:wrap;gap:5px;">
          <span class="rec-pill rec-推荐">⚙ ${esc(item.primaryTechType)}</span>
          <span class="tech-pill">${esc(item.market.capabilityFit)}</span>
        </div>
        <div class="pill-stack">
          ${(item.techStack || []).map((t) => `<span class="plat-pill">${esc(t)}</span>`).join('')}
        </div>
        <div class="breakthrough-box" style="border-left-color:#0B7A5C;">
          <strong>⚖️ 双轨合规策略：</strong>${esc(item.dualCompliance)}
        </div>
      `;
    }

    // Default 'all' balanced view
    return `
      <p style="font-size:12.5px;color:var(--fg-secondary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
        ${esc(item.definitionCard?.oneLiner)}
      </p>
      <div class="p-metrics">
        <div><div class="metric-k">市场规模 ${marketLevelBadge(item.market.level)}</div><div class="metric-v">${esc(item.market.headline)}</div></div>
        <div><div class="metric-k">拟定定价</div><div class="metric-v">${esc(suggestedPrice)}</div></div>
      </div>
      <div class="breakthrough-box">
        <strong>✦ 品类破界：</strong>${esc(cb.newSpecies)}
      </div>
    `;
  }

  function renderProductCard(item) {
    const tMeta = TIER_META[item.tier] || TIER_META.S;
    const inIntent = isInIntentPool(item.id);
    const inPk = state.pkList.includes(item.id);
    const brandTags = (item.brands || []).map((b) => `<span class="b-tag b-${esc(b)}">${esc(b)}</span>`).join(' ');
    const shortPeriod = (item.periodLabel || '').replace('2026年', '');

    return `
      <article class="p-card ${item.tier === 'NEW_TRACK' ? 'is-newtrack' : ''}" data-id="${esc(item.id)}">
        ${item.signalUpgrade ? `<div class="signal-upgrade-strip">${esc(item.signalUpgrade)}</div>` : ''}
        <div class="p-media" data-open-detail="${esc(item.id)}">
          <div class="p-badges-top">
            <div class="p-badges-left">
              <span class="tier-badge ${tMeta.cls}">${esc(tMeta.short)}</span>
              <span class="period-chip">${esc(shortPeriod)}</span>
            </div>
            <button type="button" class="intent-btn ${inIntent ? 'active' : ''}" data-toggle-intent="${esc(item.id)}">
              ${inIntent ? '★ 已在意向库' : '☆ 加入意向库'}
            </button>
          </div>
          <img src="${esc(item.refProduct.image)}" alt="${esc(item.refProduct.brandModel)}" ${item.orderIndex <= 6 ? '' : 'loading="lazy"'} />
          <div class="ref-price-bar">
            <span class="ref-name">参考品：${esc(item.refProduct.brandModel)}</span>
            <span class="ref-price">${esc(item.refProduct.priceDisplay.split('·')[0].trim())}</span>
          </div>
        </div>

        <div class="p-body">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
            <div style="display:flex;gap:4px;flex-wrap:wrap;">${brandTags}</div>
            <span class="tech-pill">${esc(item.subCategory)}</span>
          </div>

          <h3 class="p-title" data-open-detail="${esc(item.id)}">${esc(item.name)}</h3>

          ${renderCardBodyByRole(item)}

          <div class="p-footer">
            <label style="font-size:12px;color:var(--fg-muted);display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
              <input type="checkbox" data-toggle-pk="${esc(item.id)}" ${inPk ? 'checked' : ''} style="accent-color:var(--primary);" />
              PK对比
            </label>
            <button type="button" class="btn-detail" data-open-detail="${esc(item.id)}">定义卡 & 视觉锤 →</button>
          </div>
        </div>
      </article>
    `;
  }

  // 11-Column Full-Spectrum List View (Matching & Upgrading User's Uploaded Screenshot!)
  function renderFullSpectrumTable(items) {
    const isCompact = state.tableColPreset === 'compact';

    const rows = items.map((item) => {
      const tMeta = TIER_META[item.tier] || TIER_META.S;
      const inIntent = isInIntentPool(item.id);
      const ls = item.listSummary || {};
      const cb = item.categoryBreakthrough || {};
      const brandTags = (item.brands || []).map((b) => `<span class="b-tag b-${esc(b)}">${esc(b)}</span>`).join(' ');
      const platTags = (item.platforms || []).map((pl) => `<span class="plat-pill">${esc(pl)}</span>`).join('');
      const subTechs = (item.techStack || []).slice(0, 2).map((t) => `<span class="plat-pill">${esc(t)}</span>`).join('');
      const sellPts = (ls.sellingPoints || []).map((sp) => `<div style="font-size:12px;">• ${esc(sp)}</div>`).join('');

      return `
        <tr>
          <!-- 1. Frozen First Column: Photo + Name + Date + Tier + Intent Star -->
          <td class="col-frozen">
            <div class="ft-prod-cell">
              <img class="ft-thumb" src="${esc(item.refProduct.image)}" alt="${esc(item.name)}" data-open-detail="${esc(item.id)}" loading="lazy" />
              <div style="min-width:0;">
                <div style="font-weight:800;color:var(--fg);cursor:pointer;line-height:1.35;margin-bottom:4px;" data-open-detail="${esc(item.id)}">${esc(item.name)}</div>
                <div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;">
                  <span style="font-size:11px;color:var(--fg-muted);font-family:var(--font-mono);">${esc((item.periodLabel || '').slice(5, 10))}</span>
                  <span class="tier-badge ${tMeta.cls}">${esc(tMeta.short)}</span>
                  <button type="button" class="intent-btn ${inIntent ? 'active' : ''}" style="padding:1px 7px;font-size:10.5px;" data-toggle-intent="${esc(item.id)}">
                    ${inIntent ? '★意向' : '☆选入'}
                  </button>
                </div>
              </div>
            </div>
          </td>

          <!-- 2. 适配品牌 / 新赛道 & 主销平台 -->
          <td style="width:130px;">
            <div class="pill-stack" style="margin-bottom:5px;">${brandTags}</div>
            <div class="pill-stack">${platTags}</div>
          </td>

          <!-- 3. 所属品类 & 寻源方向 -->
          <td style="width:140px;">
            <div style="margin-bottom:4px;"><span class="b-tag b-Ulike" style="font-weight:600;">${esc(item.subCategory)}</span></div>
            <span class="plat-pill">${esc(item.channelTrack)}</span>
          </td>

          <!-- 4. 6大技术类型 & 子技术 -->
          <td style="width:155px;">
            <div style="font-weight:700;font-size:12px;margin-bottom:4px;color:var(--tier-ext);">${esc(item.primaryTechType)}</div>
            <div class="pill-stack">${subTechs}</div>
          </td>

          <!-- 5. 产品形态 & 对标参考实价 -->
          <td style="width:165px;">
            <span class="tech-pill" style="display:inline-block;margin-bottom:4px;">${esc(item.formFactor)}</span>
            <div style="font-size:11.5px;color:var(--fg-secondary);">${esc(item.refProduct.brandModel)}</div>
            <div style="font-family:var(--font-mono);font-weight:700;color:var(--primary);font-size:12px;">${esc(item.refProduct.priceDisplay.split('·')[0])}</div>
          </td>

          <!-- 6. 推荐程度 & 推荐理由 -->
          <td style="width:190px;">
            <div style="margin-bottom:4px;"><span class="rec-pill rec-${esc(item.recommendDegree)}">${esc(item.recommendDegree)}</span></div>
            <div style="font-size:12px;color:var(--fg-secondary);">${esc(ls.recommendReason)}</div>
          </td>

          ${!isCompact ? `
          <!-- 7. 设计 / 使用说明 -->
          <td style="width:200px;font-size:12px;color:var(--fg-secondary);">
            ${esc(ls.designAndUsage)}
          </td>

          <!-- 8. 目标人群 -->
          <td style="width:175px;font-size:12px;color:var(--fg-secondary);">
            ${esc(ls.targetAudienceShort)}
          </td>

          <!-- 9. 产品核心卖点 -->
          <td style="width:180px;">
            ${sellPts}
          </td>
          ` : ''}

          <!-- 10. 市场规模 · 增速 · 用户需求 -->
          <td style="width:195px;">
            <div style="font-weight:700;">${marketLevelBadge(item.market.level)} ${esc(item.market.headline)}</div>
            <div style="font-size:11.5px;color:var(--fg-muted);margin:3px 0;"><strong>增速：</strong>${esc(ls.growthRate)}</div>
            <div style="font-size:11.5px;"><span class="rec-pill rec-重点推荐" style="padding:0 5px;font-size:10.5px;">${esc(ls.userDemandLevel)}</span> ${esc(ls.userDemandNote)}</div>
          </td>

          <!-- 11. ★ 可创新 / 品类破界升级方向 (First-Principles Species Redefinition) -->
          <td style="width:270px;">
            <div style="font-size:11.5px;color:var(--fg-muted);margin-bottom:3px;"><strong>旧边界：</strong>${esc(cb.oldBoundary)}</div>
            <div style="font-size:11.5px;color:var(--fg-secondary);margin-bottom:3px;"><strong>新动机：</strong>${esc(cb.newMotive)}</div>
            <div style="font-size:12px;font-weight:700;color:var(--newtrack);">✦ ${esc(cb.newSpecies)}</div>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="full-table-shell">
        <div class="table-col-toolbar">
          <div>
            <strong>📋 全景多维对比列表</strong>
            <span style="color:var(--fg-muted);margin-left:8px;">首列已冻结，左右滑动可横向审视每款新品的全部 11 项战略与破界创新维度（点击品名打开定义卡）</span>
          </div>
          <div class="view-toggle">
            <button type="button" class="view-btn ${!isCompact ? 'active' : ''}" data-col-preset="full">完整 11 维列</button>
            <button type="button" class="view-btn ${isCompact ? 'active' : ''}" data-col-preset="compact">决策精简 8 列</button>
          </div>
        </div>
        <div class="full-table-scroll">
          <table class="full-table" style="${isCompact ? 'min-width:1240px;' : ''}">
            <thead>
              <tr>
                <th class="col-frozen">机会新品（冻结首列）</th>
                <th>品牌 / 平台</th>
                <th>所属品类 & 寻源</th>
                <th>技术类型(≤6类)</th>
                <th>产品形态 & 对标实价</th>
                <th>推荐程度 & 推荐理由</th>
                ${!isCompact ? `
                <th>设计 / 使用说明</th>
                <th>目标人群</th>
                <th>产品卖点</th>
                ` : ''}
                <th>市场规模 · 增速 · 用户需求</th>
                <th>★ 可创新 / 品类破界升级方向</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderCatalogWorkspace() {
    const filtered = filterCatalogProducts(PRODUCTS);
    state.currentFilteredIds = filtered.map((p) => p.id);

    // Update top counts based on selected period
    const periodPool = state.period === 'ALL' ? PRODUCTS : PRODUCTS.filter((p) => p.periodId === state.period);
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setTxt('cnt-tier-all', periodPool.length);
    setTxt('cnt-tier-s', periodPool.filter((p) => p.tier === 'S').length);
    setTxt('cnt-tier-nt', periodPool.filter((p) => p.tier === 'NEW_TRACK').length);
    setTxt('cnt-tier-ext', periodPool.filter((p) => p.tier === 'EXT').length);
    setTxt('cnt-tier-a', periodPool.filter((p) => p.tier === 'A').length);
    setTxt('cnt-tier-b', periodPool.filter((p) => p.tier === 'B').length);
    setTxt('shown-count', filtered.length);

    document.getElementById('macro-mount').innerHTML = renderMacroOverview(filtered);
    document.getElementById('subcat-mount').innerHTML = renderSubCategoryStrip();
    document.getElementById('role-banner-mount').innerHTML = renderRoleBanner(filtered);

    const mount = document.getElementById('catalog-mount');
    if (!filtered.length) {
      mount.innerHTML = `
        <div class="panel-card" style="text-align:center;padding:52px 20px;">
          <div style="font-size:16px;font-weight:700;margin-bottom:6px;">未找到符合当前组合筛选条件的新品</div>
          <p style="color:var(--fg-muted);margin-bottom:14px;">请尝试放宽筛选条件，或点击「重置筛选」恢复全部 ${PRODUCTS.length} 款机会新品。</p>
          <button type="button" class="btn-primary" id="btn-empty-reset">一键重置筛选条件</button>
        </div>`;
      return;
    }

    const cfg = ROLE_CONFIGS[state.roleLens] || ROLE_CONFIGS.all;
    if (state.viewMode === 'table') {
      if (cfg.groupBy) {
        const groups = new Map();
        filtered.forEach((p) => {
          const g = cfg.groupBy(p);
          if (!groups.has(g)) groups.set(g, []);
          groups.get(g).push(p);
        });
        mount.innerHTML = Array.from(groups.entries()).map(([gName, gItems]) => `
          <div class="role-group-section">
            <div class="role-group-head">
              <h3>${esc(gName)} <span class="batch-pill">${gItems.length} 款</span></h3>
            </div>
            ${renderFullSpectrumTable(gItems)}
          </div>
        `).join('');
      } else {
        mount.innerHTML = renderFullSpectrumTable(filtered);
      }
      return;
    }

    // Studio Card Grid Mode (Grouped dynamically when a specific Role Perspective is selected!)
    if (cfg.groupBy) {
      const groups = new Map();
      filtered.forEach((p) => {
        const g = cfg.groupBy(p);
        if (!groups.has(g)) groups.set(g, []);
        groups.get(g).push(p);
      });
      mount.innerHTML = Array.from(groups.entries()).map(([gName, gItems]) => `
        <div class="role-group-section">
          <div class="role-group-head">
            <h3>${esc(gName)} <span class="batch-pill">${gItems.length} 款</span></h3>
            <span style="font-size:12px;color:var(--fg-muted);">合计参考可切规模 ≈${gItems.reduce((s, x) => s + (Number(x.market?.numericRMB) || 0), 0).toFixed(1)} 亿¥</span>
          </div>
          <div class="product-grid">${gItems.map(renderProductCard).join('')}</div>
        </div>
      `).join('');
    } else {
      mount.innerHTML = `<div class="product-grid">${filtered.map(renderProductCard).join('')}</div>`;
    }
  }

  App.filterCatalogProducts = filterCatalogProducts;
  App.renderProductCard = renderProductCard;
  App.renderCatalogWorkspace = renderCatalogWorkspace;
})(typeof window !== 'undefined' ? window : globalThis);
