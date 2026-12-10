/* ==========================================================================
   Ulike Hub v4.0 — Workspace 1: Opportunity Product Catalog
   - 4 Consolidated Business Categories (`MAIN` / `EXT` / `NEW_TRACK` / `RESERVE`)
   - Image-1 Style Compact Left-Aligned Unified Filter Card + Global Sticky Bar
   - Consistent Active Accent Background (Zero Black Pills!)
   - Preserved Classic 6-Element Cards + 100% Zero Truncation + 11-Col Table
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const {
    BUNDLE,
    PRODUCTS,
    TIER_META,
    state,
    esc,
    highlightMatch,
    isInIntentPool,
    marketLevelBadge,
    getActiveFilterBreadcrumbs
  } = App;

  const TIER_KEYS = ['MAIN', 'EXT', 'NEW_TRACK', 'RESERVE'];

  function matchesBrandFilter(item, brandFilterVal) {
    if (!brandFilterVal || brandFilterVal === 'ALL') return true;
    if (brandFilterVal === '新赛道孵化') {
      return item.tier === 'NEW_TRACK' || (item.brands || []).includes('新赛道孵化');
    }
    if (item.recommendedBrandLine === brandFilterVal) return true;
    return (item.brands || []).includes(brandFilterVal);
  }

  function filterCatalogProducts(items) {
    return (items || PRODUCTS).filter((item) => {
      if (state.period !== 'ALL' && item.periodId !== state.period) return false;
      if (state.tier !== 'ALL' && item.tier !== state.tier) return false;
      if (!matchesBrandFilter(item, state.brand)) return false;
      if (state.selectedOppTrackId !== 'ALL' && item.opportunityTrackId !== state.selectedOppTrackId) return false;
      if (state.categoryGroup !== 'ALL' && item.categoryGroup !== state.categoryGroup) return false;
      if (state.subCategory !== 'ALL' && item.subCategory !== state.subCategory) return false;
      if (state.techType !== 'ALL' && item.primaryTechType !== state.techType) return false;
      if (state.track !== 'ALL' && item.channelTrack !== state.track) return false;
      if (state.marketLevel !== 'ALL' && item.market?.level !== state.marketLevel) return false;
      if (state.onlySignalUpgrade && !item.signalUpgrade) return false;

      if (state.search) {
        const q = state.search.toLowerCase();
        const mem = item.visualHammer?.memoryAnchor || {};
        const hay = [
          item.name,
          item.category,
          item.categoryGroup,
          item.subCategory,
          item.opportunityTrackName,
          item.recommendedBrandLine,
          item.synergyAnchor,
          item.primaryTechType,
          (item.techStack || []).join(' '),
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
          mem.symbol,
          mem.sellingPoint,
          mem.vividAnalogy,
          item.targetAudience?.persona,
          item.targetAudience?.searchKeywords
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderTopStatStrip() {
    const basePool = state.period === 'ALL' ? PRODUCTS : PRODUCTS.filter((p) => p.periodId === state.period);
    const cnt = (t) => basePool.filter((p) => p.tier === t).length;

    const cards = [
      { key: 'ALL', title: '全部机会新品', num: basePool.length, desc: '现有四品牌 + 跨界新赛道全库', dot: '#9E1B5E' },
      { key: 'MAIN', title: '战略主推品', num: cnt('MAIN'), desc: '核心重投旗舰 · 单品破亿锚点', dot: '#9E1B5E' },
      { key: 'EXT', title: '引流与延展品', num: cnt('EXT'), desc: '为主推引流 · 补盲连带与耗材复购', dot: '#334155' },
      { key: 'NEW_TRACK', title: '新赛道孵化', num: cnt('NEW_TRACK'), desc: '口腔牙周 / 盆腔热脉 / 睡眠 / 轻康复', dot: '#5B21B6' },
      { key: 'RESERVE', title: '潜力与前沿储备', num: cnt('RESERVE'), desc: '原A/B级整合 · 买样验证与技术雷达', dot: '#64748B' }
    ];

    return `
      <div class="tier-strip-v4">
        ${cards.map((c) => `
          <button type="button" class="tier-card ${state.tier === c.key ? 'active' : ''}" data-tier="${esc(c.key)}">
            <div class="tier-card-top">
              <span class="tier-label"><span class="tier-dot" style="background:${c.dot};"></span>${esc(c.title)}</span>
              <span class="tier-num">${c.num}</span>
            </div>
            <div class="tier-desc">${esc(c.desc)}</div>
          </button>
        `).join('')}
        <button type="button" class="macro-toggle-btn ${state.macroExpanded ? 'active' : ''}" data-toggle-macro="1">
          <span>${state.macroExpanded ? '▴ 收起分布图' : '📊 赛道/技术分布 ▾'}</span>
        </button>
      </div>
    `;
  }

  function renderMacroOverview(filtered) {
    if (!state.macroExpanded) return '';
    const basePool = state.period === 'ALL' ? PRODUCTS : PRODUCTS.filter((p) => p.periodId === state.period);
    const oppTracks = BUNDLE.taxonomy?.opportunityTracks || [];
    const maxTrk = Math.max(1, ...oppTracks.map((t) => t.productCount || 1));

    const trkBars = oppTracks.map((trk) => {
      const cnt = basePool.filter((p) => p.opportunityTrackId === trk.id).length;
      const pct = Math.round((cnt / maxTrk) * 100);
      return `
        <div class="bar-row" data-select-opptrack="${esc(trk.id)}">
          <span class="bar-label">${esc(trk.shortName)}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;"></div></div>
          <span style="font-family:var(--font-mono);text-align:right;font-weight:700;">${cnt}</span>
        </div>
      `;
    }).join('');

    const techs = BUNDLE.taxonomy?.techTypes || [];
    const maxTech = Math.max(1, ...techs.map((t) => basePool.filter((p) => p.primaryTechType === t).length));
    const techBars = techs.map((t) => {
      const cnt = basePool.filter((p) => p.primaryTechType === t).length;
      const pct = Math.round((cnt / maxTech) * 100);
      return `
        <div class="bar-row" data-macro-tech="${esc(t)}">
          <span class="bar-label">${esc(t)}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:var(--fg-secondary);"></div></div>
          <span style="font-family:var(--font-mono);text-align:right;font-weight:700;">${cnt}</span>
        </div>
      `;
    }).join('');

    const stIntent = PRODUCTS.filter((p) => App.getStage(p.id) === 'intent').length;
    const stSample = PRODUCTS.filter((p) => App.getStage(p.id) === 'sample').length;
    const stApproved = PRODUCTS.filter((p) => App.getStage(p.id) === 'approved').length;

    return `
      <section class="macro-panel expanded" style="margin-bottom:12px;">
        <div class="macro-grid" style="display:grid;">
          <div class="macro-box">
            <h4><span>9 大机会赛道新品分布（点击筛选）</span><span>款数</span></h4>
            <div class="bar-list">${trkBars}</div>
          </div>
          <div class="macro-box">
            <h4><span>6 大核心技术底座分布（点击筛选）</span><span>款数</span></h4>
            <div class="bar-list">${techBars}</div>
          </div>
          <div class="macro-box">
            <h4><span>当前结果统计与意向漏斗</span><span>命中 ${filtered.length} 款</span></h4>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px;text-align:center;">
              <div class="info-tile" style="padding:10px 6px;"><div style="font-size:17px;font-weight:800;color:var(--intent-gold);">${stIntent}</div><div style="font-size:11px;color:var(--fg-muted);">待评估意向</div></div>
              <div class="info-tile" style="padding:10px 6px;"><div style="font-size:17px;font-weight:800;color:var(--primary);">${stSample}</div><div style="font-size:11px;color:var(--fg-muted);">买样实测中</div></div>
              <div class="info-tile" style="padding:10px 6px;"><div style="font-size:17px;font-weight:800;color:var(--ok);">${stApproved}</div><div style="font-size:11px;color:var(--fg-muted);">正式立项</div></div>
            </div>
            <div style="font-size:11.5px;color:var(--fg-muted);margin-top:10px;line-height:1.5;">
              月度赛道拓展进度：2026-12月已新拓 <strong style="color:var(--primary);">2 个</strong> 机会赛道（达标月度 ≥2 个目标）。
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderUnifiedFilterConsole(filtered, insideStickyPopover) {
    const periods = BUNDLE.taxonomy?.periods || [];
    const catGroups = BUNDLE.taxonomy?.categoryGroups || [];
    const oppTracks = BUNDLE.taxonomy?.opportunityTracks || [];
    const techs = BUNDLE.taxonomy?.techTypes || [];
    const channelTracks = BUNDLE.taxonomy?.channelTracks || [];

    const tierCnt = (t) => PRODUCTS.filter((p) => p.tier === t).length;
    const totalPoolRMB = filtered.reduce((acc, p) => acc + (Number(p.market?.numericRMB) || 0), 0).toFixed(1);

    // Determine L2 subcategories shown based on selected L1 category group
    const activeGroupObj = state.categoryGroup !== 'ALL'
      ? catGroups.find((g) => g.groupName === state.categoryGroup)
      : null;

    const l2Items = activeGroupObj
      ? activeGroupObj.subCategories
      : (BUNDLE.taxonomy?.subCategories || []);

    const l2AllCount = activeGroupObj ? activeGroupObj.count : PRODUCTS.length;
    const l2AllLabel = activeGroupObj ? `全部${activeGroupObj.groupName} (${l2AllCount})` : `全部二级细分 (${l2AllCount})`;

    return `
      <div class="uf-console" ${insideStickyPopover ? 'style="margin-bottom:0;"' : ''}>
        <!-- Row 1: Rounded Global Search + 4 Consolidated Tiers Directly Behind It -->
        ${insideStickyPopover ? '' : `
        <div class="uf-row uf-row-search">
          <div class="uf-search-pill">
            <span class="uf-search-icon">⌕</span>
            <input type="search" data-global-search-input="1" value="${esc(state.search)}"
              placeholder="全局搜索：输入品名 / 对标参考品 / 核心技术波长 (如 660nm、850nm) / 记忆点词…"
              aria-label="全局关键词检索" />
            <span class="uf-search-kbd">按 / 键直达</span>
          </div>

          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <button type="button" class="uf-pill ${state.tier === 'ALL' ? 'active' : ''}" data-tier="ALL">
              全部 ${PRODUCTS.length}
            </button>
            ${TIER_KEYS.map((tk) => {
              const tm = TIER_META[tk];
              return `
                <button type="button" class="uf-pill ${state.tier === tk ? 'active' : ''}" data-tier="${tk}">
                  <span class="uf-dot" style="background:${tm.color};"></span>${esc(tm.short)} ${tierCnt(tk)}
                </button>
              `;
            }).join('')}
          </div>
        </div>
        `}

        <!-- Row 2: Compact Left-Aligned Dropdown Filters + Reset + Hit Summary & Card/Table Toggle -->
        <div class="uf-row" style="align-items:center;">
          <span class="uf-label">精准过滤</span>
          <div class="uf-body">
            <select class="uf-select ${state.period !== 'ALL' ? 'is-filtered' : ''}" data-period-select="1" aria-label="期数筛选">
              <option value="ALL" ${state.period === 'ALL' ? 'selected' : ''}>期数：全部 (${PRODUCTS.length})</option>
              ${periods.map((pr) => {
                const c = PRODUCTS.filter((p) => p.periodId === pr.id).length;
                return `<option value="${esc(pr.id)}" ${state.period === pr.id ? 'selected' : ''}>期数：${esc(pr.shortLabel || pr.label)} (${c}款)</option>`;
              }).join('')}
            </select>

            <select class="uf-select ${state.brand !== 'ALL' ? 'is-filtered' : ''}" data-brand-select="1" aria-label="适配品牌筛选">
              <option value="ALL" ${state.brand === 'ALL' ? 'selected' : ''}>品牌：全部品牌</option>
              <option value="Ulike" ${state.brand === 'Ulike' ? 'selected' : ''}>品牌：Ulike (${PRODUCTS.filter((p) => matchesBrandFilter(p, 'Ulike')).length})</option>
              <option value="极萌" ${state.brand === '极萌' ? 'selected' : ''}>品牌：极萌 (${PRODUCTS.filter((p) => matchesBrandFilter(p, '极萌')).length})</option>
              <option value="金茉" ${state.brand === '金茉' ? 'selected' : ''}>品牌：金茉 (${PRODUCTS.filter((p) => matchesBrandFilter(p, '金茉')).length})</option>
              <option value="术原" ${state.brand === '术原' ? 'selected' : ''}>品牌：术原 (${PRODUCTS.filter((p) => matchesBrandFilter(p, '术原')).length})</option>
              <option value="新赛道孵化" ${state.brand === '新赛道孵化' ? 'selected' : ''}>品牌：新赛道孵化 (${PRODUCTS.filter((p) => matchesBrandFilter(p, '新赛道孵化')).length})</option>
            </select>

            <select class="uf-select ${state.selectedOppTrackId !== 'ALL' ? 'is-filtered' : ''}" data-opptrack-select="1" aria-label="机会赛道筛选">
              <option value="ALL" ${state.selectedOppTrackId === 'ALL' ? 'selected' : ''}>赛道：全部赛道 (${oppTracks.length})</option>
              ${oppTracks.map((ot) => `<option value="${esc(ot.id)}" ${state.selectedOppTrackId === ot.id ? 'selected' : ''}>赛道：${esc(ot.shortName)} (${ot.productCount}款)</option>`).join('')}
            </select>

            <select class="uf-select ${state.techType !== 'ALL' ? 'is-filtered' : ''}" data-tech-select="1" aria-label="6大技术底座筛选">
              <option value="ALL" ${state.techType === 'ALL' ? 'selected' : ''}>技术：全部6类</option>
              ${techs.map((tc) => {
                const c = PRODUCTS.filter((p) => p.primaryTechType === tc).length;
                return `<option value="${esc(tc)}" ${state.techType === tc ? 'selected' : ''}>技术：${esc(tc)} (${c})</option>`;
              }).join('')}
            </select>

            <select class="uf-select ${state.track !== 'ALL' ? 'is-filtered' : ''}" data-track-select="1" aria-label="寻源方向筛选">
              <option value="ALL" ${state.track === 'ALL' ? 'selected' : ''}>寻源：全部方向</option>
              ${channelTracks.map((ct) => `<option value="${esc(ct.name)}" ${state.track === ct.name ? 'selected' : ''}>寻源：${esc(ct.name)} (${ct.count})</option>`).join('')}
            </select>

            <select class="uf-select ${state.marketLevel !== 'ALL' ? 'is-filtered' : ''}" data-market-select="1" aria-label="规模口径筛选">
              <option value="ALL" ${state.marketLevel === 'ALL' ? 'selected' : ''}>口径：全部三级</option>
              <option value="国内精准细分" ${state.marketLevel === '国内精准细分' ? 'selected' : ''}>口径：国内精准细分</option>
              <option value="国内需求测算" ${state.marketLevel === '国内需求测算' ? 'selected' : ''}>口径：国内需求测算</option>
              <option value="全球研报兜底" ${state.marketLevel === '全球研报兜底' ? 'selected' : ''}>口径：全球研报兜底</option>
            </select>

            <select class="uf-select ${state.catalogLens !== 'opp_track' ? 'is-filtered' : ''}" data-lens-select="1" aria-label="分组看盘方式">
              <option value="opp_track" ${state.catalogLens === 'opp_track' ? 'selected' : ''}>分组：按机会赛道</option>
              <option value="brand_camp" ${state.catalogLens === 'brand_camp' ? 'selected' : ''}>分组：按适配品牌</option>
              <option value="flat" ${state.catalogLens === 'flat' ? 'selected' : ''}>分组：全量平铺</option>
            </select>

            <button type="button" class="uf-reset-link" id="btn-reset-filters">↺ 重置</button>

            <div class="uf-right-meta">
              <span style="font-size:12px;color:var(--fg-muted);white-space:nowrap;" data-catalog-hit-badge="1">
                命中 <strong style="color:var(--fg);">${filtered.length}</strong> 款 · 可切盘 <strong style="color:var(--primary);">≈${totalPoolRMB}亿¥</strong>
              </span>
              <div class="uf-seg">
                <button type="button" class="uf-seg-btn ${state.viewMode === 'grid' ? 'active' : ''}" data-view="grid">卡片视角</button>
                <button type="button" class="uf-seg-btn ${state.viewMode === 'table' ? 'active' : ''}" data-view="table">11维列表</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Row 3: Left-Aligned L1 / L2 Category Hierarchy (Consistent Active Background, Zero Black Pills!) -->
        <div class="uf-row">
          <span class="uf-label">所属品类</span>
          <div class="uf-cat-stack">
            <div class="uf-cat-l1-line">
              <button type="button" class="uf-pill ${state.categoryGroup === 'ALL' && state.subCategory === 'ALL' ? 'active' : ''}" data-clear-cats="1">
                全部品类 ${PRODUCTS.length}
              </button>
              ${catGroups.map((cg) => `
                <button type="button" class="uf-pill ${state.categoryGroup === cg.groupName ? 'active' : ''}" data-cat-group="${esc(cg.groupName)}">
                  ${esc(cg.groupName)} ${cg.count}
                </button>
              `).join('')}
            </div>

            <div class="uf-cat-l2-line">
              <span class="uf-l2-prefix">二级细分：</span>
              <button type="button" class="uf-pill uf-pill-sm ${state.subCategory === 'ALL' ? 'active' : ''}" data-subcat="ALL">
                ${esc(l2AllLabel)}
              </button>
              ${l2Items.map((sc) => `
                <button type="button" class="uf-pill uf-pill-sm ${state.subCategory === sc.name ? 'active' : ''}" data-subcat="${esc(sc.name)}">
                  ${esc(sc.name)} ${sc.count}
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderGlobalStickyBar(filtered) {
    const stickyEl = document.getElementById('global-sticky-bar');
    if (!stickyEl) return;

    const crumbs = getActiveFilterBreadcrumbs();
    const crumbsHtml = crumbs.length
      ? `<span style="font-size:11.5px;color:var(--fg-muted);font-weight:600;white-space:nowrap;">已选条件：</span>` +
        crumbs.map((c) => `<button type="button" class="sticky-crumb" data-clear-single="${esc(c.key)}" title="点击移除该筛选条件">${esc(c.label)} ×</button>`).join('') +
        `<button type="button" class="uf-reset-link" id="btn-sticky-reset" style="height:auto;padding:0 4px;">清空</button>`
      : `<span style="font-size:11.5px;color:var(--fg-muted);">当前展示全量 ${PRODUCTS.length} 款（无过滤条件）</span>`;

    stickyEl.innerHTML = `
      <div class="global-sticky-inner">
        <div style="display:flex;align-items:center;gap:8px;flex:1;min-width:0;flex-wrap:wrap;">
          <div class="uf-search-pill" style="flex:0 1 255px;min-width:190px;">
            <span class="uf-search-icon" style="font-size:12px;">⌕</span>
            <input type="search" data-sticky-search-input="1" value="${esc(state.search)}"
              placeholder="随时搜品名 / 参考品 / 技术 / 关键词…"
              aria-label="全局置顶搜索框" style="height:31px;padding:0 30px 0 28px;font-size:12px;" />
            <span class="uf-search-kbd" style="padding:1px 6px;">/</span>
          </div>
          <div data-sticky-crumbs="1" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">${crumbsHtml}</div>
        </div>

        <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
          <span data-sticky-hit-count="1" style="font-size:12px;font-weight:700;white-space:nowrap;">
            命中 <strong style="color:var(--primary);">${filtered.length}</strong> / ${PRODUCTS.length} 款
          </span>
          <button type="button" class="sticky-expand-btn ${state.stickyMatrixExpanded ? 'open' : ''}" data-toggle-sticky-matrix="1">
            ${state.stickyMatrixExpanded ? '▴ 收起筛选面板' : '展开完整筛选面板 ▾'}
          </button>
          <div class="uf-seg">
            <button type="button" class="uf-seg-btn ${state.viewMode === 'grid' ? 'active' : ''}" data-view="grid">卡片</button>
            <button type="button" class="uf-seg-btn ${state.viewMode === 'table' ? 'active' : ''}" data-view="table">列表</button>
          </div>
          <button type="button" class="btn-outline" data-scroll-top="1" style="padding:3px 8px;font-size:11.5px;" title="回到顶部">↑</button>
        </div>
      </div>
      ${state.stickyMatrixExpanded ? `
        <div class="sticky-matrix-popover">
          ${renderUnifiedFilterConsole(filtered, true)}
        </div>
      ` : ''}
    `;
  }

  function renderTrackOpportunityHeroCard(trk, itemsInTrack) {
    const isInd = trk.camp === 'independent';
    const intentInTrack = itemsInTrack.filter((p) => isInIntentPool(p.id)).length;
    return `
      <div class="track-hero-card ${isInd ? 'is-ind' : ''}">
        <div>
          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:5px;">
            <span class="tier-badge ${isInd ? 'tier-NEW_TRACK' : 'tier-MAIN'}">赛道机会盘抬头卡</span>
            <strong style="font-size:15.5px;font-weight:800;color:var(--fg);">${esc(trk.name)}</strong>
            ${trk.isNewMonth ? '<span class="rec-pill rec-重点推荐">本月新拓赛道</span>' : ''}
            <span class="tech-pill">建议落位：<strong>${esc(trk.suggestedBrand)}</strong></span>
          </div>
          <p style="font-size:12.5px;color:var(--fg-secondary);line-height:1.52;">
            <strong style="color:var(--fg);">与由莱集团战略定位契合逻辑：</strong>${esc(trk.groupFitLogic)}
          </p>
        </div>
        <div class="track-hero-stat">
          <div style="font-size:11px;color:var(--fg-muted);">该赛道国内去重总机会盘 / 增速</div>
          <div style="font-size:19px;font-weight:900;color:${isInd ? 'var(--newtrack)' : 'var(--primary)'};line-height:1.25;margin:2px 0;">
            ≈ ${esc(trk.motherPoolRMB)} <span style="font-size:12px;color:var(--ok);font-weight:800;">${esc(trk.cagr)}</span>
          </div>
          <div style="font-size:11px;color:var(--fg-secondary);">
            当前命中 <strong>${itemsInTrack.length}</strong> 款 · 已入意向 <strong style="color:var(--intent-gold);">${intentInTrack}</strong> 款
          </div>
        </div>
      </div>
    `;
  }

  function renderBrandOpportunityHeroCard(bp, itemsInBrand) {
    const isInd = bp.camp === 'independent';
    const sumRMB = itemsInBrand.reduce((s, p) => s + (Number(p.market?.numericRMB) || 0), 0).toFixed(1);
    return `
      <div class="track-hero-card ${isInd ? 'is-ind' : ''}">
        <div>
          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:5px;">
            <span class="tier-badge ${isInd ? 'tier-NEW_TRACK' : 'tier-MAIN'}">${isInd ? '跨界新赛道孵化档案' : '现有品牌矩阵机会盘'}</span>
            <strong style="font-size:15.5px;font-weight:800;color:var(--fg);">${esc(bp.name)}</strong>
            <span class="tech-pill">${esc(bp.positioning)}</span>
          </div>
          <p style="font-size:12.5px;color:var(--fg-secondary);line-height:1.52;">
            <strong style="color:var(--fg);">选品落位与主辅协同逻辑：</strong>${esc(bp.opportunityLogic)}
          </p>
        </div>
        <div class="track-hero-stat">
          <div style="font-size:11px;color:var(--fg-muted);">适配单品累计参考可切盘</div>
          <div style="font-size:19px;font-weight:900;color:${isInd ? 'var(--newtrack)' : 'var(--primary)'};line-height:1.25;margin:2px 0;">
            ≈ ${sumRMB} 亿¥
          </div>
          <div style="font-size:11px;color:var(--fg-secondary);">
            当前展示 <strong>${itemsInBrand.length}</strong> 款适配新品
          </div>
        </div>
      </div>
    `;
  }

  /* Classic Beloved 6-Element Product Card (Preserved Fig 3 Structure + Clean Palette + 100% Zero Truncation) */
  function renderProductCard(item) {
    const tMeta = TIER_META[item.tier] || TIER_META.MAIN;
    const inIntent = isInIntentPool(item.id);
    const inPk = state.pkList.includes(item.id);
    const shortPeriod = (item.periodLabel || '').replace('2026年', '');
    const mem = item.visualHammer?.memoryAnchor || {};
    const cb = item.categoryBreakthrough || {};

    const brandBadges = item.tier === 'NEW_TRACK'
      ? `<span class="b-tag b-新赛道孵化">${esc(item.recommendedBrandLine || '新赛道孵化')}</span>`
      : (item.brands || []).map((b) => `<span class="b-tag">${esc(b)}</span>`).join(' ');

    const synergyHtml = (item.tier === 'EXT' && item.synergyAnchor)
      ? `<span class="synergy-tag">🔗 ${esc(item.synergyAnchor)}</span>`
      : (item.tier === 'RESERVE' && item.reserveSubType)
        ? `<span class="synergy-tag">${esc(item.reserveSubType)}</span>`
        : '';

    const growthDisplay = item.market?.growthShort || (item.market?.growth || '').split('；')[0];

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
            <span class="ref-name">对标原品：${highlightMatch(item.refProduct.brandModel)}</span>
            <span class="ref-price">${esc(item.refProduct.priceDisplay.split('·')[0].trim())}</span>
          </div>
        </div>

        <div class="p-body">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
            <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
              ${brandBadges}
              ${synergyHtml}
            </div>
            <span style="font-size:11.5px;font-weight:800;color:var(--primary);">
              ${marketLevelBadge(item.market.level)} ${esc(item.market.headline)}
            </span>
          </div>

          <h3 class="p-title" data-open-detail="${esc(item.id)}">${highlightMatch(item.name)}</h3>

          <div class="breakthrough-box">
            <strong>💡 一句话机会切口：</strong>${highlightMatch(cb.newSpecies || item.definitionCard?.oneLiner)}
          </div>

          <div class="p-audience-box">
            <strong style="color:var(--fg);">🎯 目标人群：</strong>${highlightMatch(item.targetAudience?.persona)}
          </div>

          ${mem.symbol ? `
          <div class="metaphor-preview-strip">
            <strong style="color:var(--primary);">🎬 ${highlightMatch(mem.symbol)}</strong>
            <span style="color:var(--fg-secondary);margin-left:4px;">对应卖点：${highlightMatch(mem.sellingPoint)}</span>
          </div>
          ` : ''}

          <div class="p-footer">
            <label style="font-size:11.5px;color:var(--fg-muted);display:inline-flex;align-items:center;gap:5px;cursor:pointer;white-space:nowrap;flex-shrink:0;">
              <input type="checkbox" data-toggle-pk="${esc(item.id)}" ${inPk ? 'checked' : ''} style="accent-color:var(--primary);" />
              PK对比
            </label>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
              <span style="font-size:11px;color:var(--fg-muted);">${esc(growthDisplay)}</span>
              <button type="button" class="btn-detail" data-open-detail="${esc(item.id)}">定义卡 & 视觉锤 →</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderFullSpectrumTable(items) {
    const isCompact = state.tableColPreset === 'compact';

    const rows = items.map((item) => {
      const tMeta = TIER_META[item.tier] || TIER_META.MAIN;
      const inIntent = isInIntentPool(item.id);
      const ls = item.listSummary || {};
      const cb = item.categoryBreakthrough || {};
      const mem = item.visualHammer?.memoryAnchor || {};
      const brandTags = item.tier === 'NEW_TRACK'
        ? `<span class="b-tag b-新赛道孵化">${esc(item.recommendedBrandLine || '新赛道孵化')}</span>`
        : (item.brands || []).map((b) => `<span class="b-tag">${esc(b)}</span>`).join(' ');
      const platTags = (item.platforms || []).map((pl) => `<span class="plat-pill">${esc(pl)}</span>`).join('');
      const subTechs = (item.techStack || []).slice(0, 2).map((t) => `<span class="plat-pill">${esc(t)}</span>`).join('');
      const sellPts = (ls.sellingPoints || []).map((sp) => `<div style="font-size:12px;">• ${esc(sp)}</div>`).join('');

      return `
        <tr data-row-id="${esc(item.id)}">
          <td class="col-frozen">
            <div class="ft-prod-cell">
              <img class="ft-thumb" src="${esc(item.refProduct.image)}" alt="${esc(item.name)}" data-open-detail="${esc(item.id)}" loading="lazy" />
              <div style="min-width:0;flex:1;">
                <div style="font-weight:800;font-size:13px;line-height:1.35;cursor:pointer;margin-bottom:4px;" data-open-detail="${esc(item.id)}">
                  ${highlightMatch(item.name)}
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;">
                  <span class="tier-badge ${tMeta.cls}" style="font-size:10px;padding:1px 6px;">${esc(tMeta.short)}</span>
                  <span style="font-size:11px;color:var(--fg-muted);font-family:var(--font-mono);">${esc((item.periodLabel || '').replace('2026年', ''))}</span>
                  <button type="button" class="intent-btn ${inIntent ? 'active' : ''}" data-toggle-intent="${esc(item.id)}" style="font-size:10.5px;padding:1px 7px;">
                    ${inIntent ? '★ 意向' : '☆ 选入'}
                  </button>
                </div>
              </div>
            </div>
          </td>

          <td style="width:155px;">
            <div class="pill-stack" style="margin-bottom:5px;">${brandTags}</div>
            ${item.tier === 'EXT' && item.synergyAnchor ? `<div class="synergy-tag" style="margin-bottom:5px;">🔗 ${esc(item.synergyAnchor)}</div>` : ''}
            <div class="pill-stack">${platTags}</div>
          </td>

          <td style="width:138px;">
            <div style="font-weight:700;font-size:12px;margin-bottom:4px;">${esc(item.opportunityTrackName)}</div>
            <span class="tech-pill">${esc(item.subCategory)}</span>
          </td>

          <td style="width:155px;">
            <div style="font-weight:700;color:var(--primary);font-size:12px;margin-bottom:4px;">${esc(item.primaryTechType)}</div>
            <div class="pill-stack">${subTechs}</div>
          </td>

          <td style="width:165px;">
            <div style="font-weight:700;font-size:12px;">${highlightMatch(item.refProduct.brandModel)}</div>
            <div style="font-family:var(--font-mono);font-size:12px;color:var(--primary);font-weight:700;margin-top:2px;">
              ${esc(item.refProduct.priceDisplay.split('·')[0].trim())}
            </div>
          </td>

          <td style="width:205px;">
            <span class="rec-pill rec-${esc(ls.recommendDegree || item.recommendDegree)}" style="display:inline-block;margin-bottom:4px;">
              ${esc(ls.recommendDegree || item.recommendDegree)}
            </span>
            <div style="font-size:12px;color:var(--fg-secondary);">${esc(ls.recommendReason)}</div>
          </td>

          ${isCompact ? '' : `
          <td style="width:200px;font-size:12px;color:var(--fg-secondary);">
            <div style="font-weight:700;color:var(--fg);margin-bottom:2px;">${esc(ls.formFactor || item.formFactor)}</div>
            ${esc(ls.designAndUsage)}
          </td>
          <td style="width:170px;font-size:12px;color:var(--fg-secondary);">
            ${highlightMatch(ls.targetAudienceShort || item.targetAudience?.persona)}
          </td>
          `}

          <td style="width:175px;">${sellPts}</td>

          <td style="width:180px;">
            <div style="margin-bottom:3px;">${marketLevelBadge(item.market.level)}</div>
            <div style="font-weight:800;font-size:12.5px;">${esc(item.market.headline)}</div>
            <div style="font-size:11.5px;color:var(--ok);margin-top:2px;">${esc(ls.growthRate || item.market.growth)}</div>
          </td>

          ${isCompact ? '' : `
          <td style="width:185px;font-size:12px;color:var(--fg-secondary);">
            <strong style="color:var(--fg);">${esc(ls.userDemandLevel)}：</strong>${esc(ls.userDemandNote)}
          </td>
          `}

          <td style="width:270px;">
            <div style="font-size:12px;display:flex;flex-direction:column;gap:4px;">
              <div style="font-weight:800;color:var(--fg);">${highlightMatch(cb.newSpecies)}</div>
              ${mem.symbol ? `<div style="background:var(--primary-soft);border:1px solid var(--primary-border);border-radius:6px;padding:4px 7px;font-size:11.5px;"><strong style="color:var(--primary);">🎬 ${esc(mem.symbol)}</strong><div style="color:var(--fg-secondary);">${esc(mem.sellingPoint)}</div></div>` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="full-table-shell">
        <div class="table-col-toolbar">
          <div>
            <strong>全景列表对比总表（首列冻结 + 4大整合分类 + 主辅协同与完整无残句总结）</strong>
            <span style="color:var(--fg-muted);margin-left:8px;">左右滑动横向对比全部核心指标，点击任意品名查看定义卡与视觉锤</span>
          </div>
          <div class="uf-seg">
            <button type="button" class="uf-seg-btn ${!isCompact ? 'active' : ''}" data-col-preset="full">完整 11 维列</button>
            <button type="button" class="uf-seg-btn ${isCompact ? 'active' : ''}" data-col-preset="compact">核心 8 维精简列</button>
          </div>
        </div>
        <div class="full-table-scroll">
          <table class="full-table">
            <thead>
              <tr>
                <th class="col-frozen">机会新品（图 / 品名 / 期数 / 分层）</th>
                <th>适配品牌 & 主辅协同</th>
                <th>机会赛道 & 子类</th>
                <th>6大技术归类</th>
                <th>对标参考品 & 售价</th>
                <th>推荐程度 & 协同理由</th>
                ${isCompact ? '' : '<th>产品形态 & 使用说明</th><th>目标人群</th>'}
                <th>差异化卖点</th>
                <th>市场规模 & 增速</th>
                ${isCompact ? '' : '<th>真实用户需求痛点</th>'}
                <th>品类破界 & 记忆点可视化</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderMainContentByLens(filtered) {
    if (!filtered.length) {
      return `
        <div class="panel-card" style="text-align:center;padding:44px 20px;">
          <div style="font-size:16px;font-weight:800;margin-bottom:6px;">未找到符合当前筛选条件的机会新品</div>
          <p style="font-size:12.5px;color:var(--fg-muted);margin-bottom:14px;">请清除部分筛选条件或重置筛选器查看全量 48 款战略单品</p>
          <button type="button" class="btn-primary" id="btn-empty-reset">↺ 一键重置全部筛选</button>
        </div>
      `;
    }

    if (state.viewMode === 'table') {
      return renderFullSpectrumTable(filtered);
    }

    // Lens 1: By Scalable Opportunity Track (`opp_track`)
    if (state.catalogLens === 'opp_track') {
      const oppTracks = BUNDLE.taxonomy?.opportunityTracks || [];
      const tracksToShow = state.selectedOppTrackId === 'ALL'
        ? oppTracks
        : oppTracks.filter((t) => t.id === state.selectedOppTrackId);

      const sections = tracksToShow.map((trk) => {
        const itemsInTrack = filtered.filter((p) => p.opportunityTrackId === trk.id);
        if (!itemsInTrack.length) return '';
        return `
          <section class="role-group-section">
            ${renderTrackOpportunityHeroCard(trk, itemsInTrack)}
            <div class="product-grid">${itemsInTrack.map(renderProductCard).join('')}</div>
          </section>
        `;
      }).filter(Boolean).join('');

      return sections || `<div class="product-grid">${filtered.map(renderProductCard).join('')}</div>`;
    }

    // Lens 2: By Brand Placement (`brand_camp`)
    if (state.catalogLens === 'brand_camp') {
      const profiles = BUNDLE.taxonomy?.brandProfiles || [];
      const sections = profiles.map((bp) => {
        const itemsInBrand = filtered.filter((p) =>
          bp.camp === 'existing' ? (p.brands || []).includes(bp.id) : p.recommendedBrandLine === bp.id
        );
        if (!itemsInBrand.length) return '';
        return `
          <section class="role-group-section">
            ${renderBrandOpportunityHeroCard(bp, itemsInBrand)}
            <div class="product-grid">${itemsInBrand.map(renderProductCard).join('')}</div>
          </section>
        `;
      }).filter(Boolean).join('');

      return sections || `<div class="product-grid">${filtered.map(renderProductCard).join('')}</div>`;
    }

    // Lens 3: Flat Grid (`flat`)
    return `<div class="product-grid">${filtered.map(renderProductCard).join('')}</div>`;
  }

  function renderCatalogSearchResultsOnly() {
    const filtered = filterCatalogProducts(PRODUCTS);
    state.currentFilteredIds = filtered.map((i) => i.id);

    const resultsZone = document.getElementById('catalog-results-zone');
    if (resultsZone) {
      resultsZone.innerHTML = renderMainContentByLens(filtered);
    }

    const totalPoolRMB = filtered.reduce((acc, p) => acc + (Number(p.market?.numericRMB) || 0), 0).toFixed(1);
    document.querySelectorAll('[data-catalog-hit-badge]').forEach((el) => {
      el.innerHTML = `命中 <strong style="color:var(--fg);">${filtered.length}</strong> 款 · 可切盘 <strong style="color:var(--primary);">≈${totalPoolRMB}亿¥</strong>`;
    });
    const stickyHit = document.querySelector('[data-sticky-hit-count]');
    if (stickyHit) {
      stickyHit.innerHTML = `命中 <strong style="color:var(--primary);">${filtered.length}</strong> / ${PRODUCTS.length} 款`;
    }
    const stickyCrumbs = document.querySelector('[data-sticky-crumbs]');
    if (stickyCrumbs) {
      const crumbs = getActiveFilterBreadcrumbs();
      stickyCrumbs.innerHTML = crumbs.length
        ? `<span style="font-size:11.5px;color:var(--fg-muted);font-weight:600;white-space:nowrap;">已选条件：</span>` +
          crumbs.map((c) => `<button type="button" class="sticky-crumb" data-clear-single="${esc(c.key)}">${esc(c.label)} ×</button>`).join('') +
          `<button type="button" class="uf-reset-link" id="btn-sticky-reset" style="height:auto;padding:0 4px;">清空</button>`
        : `<span style="font-size:11.5px;color:var(--fg-muted);">当前展示全量 ${PRODUCTS.length} 款（无过滤条件）</span>`;
    }

    const activeEl = document.activeElement;
    document.querySelectorAll('input[data-global-search-input], input[data-sticky-search-input]').forEach((inp) => {
      if (inp !== activeEl && inp.value !== state.search) inp.value = state.search;
    });
  }

  function renderCatalogWorkspace() {
    const activeEl = document.activeElement;
    const focusAttr = activeEl && activeEl.getAttribute
      ? ['data-global-search-input', 'data-sticky-search-input'].find((a) => activeEl.hasAttribute(a))
      : null;
    const selStart = focusAttr ? activeEl.selectionStart : null;
    const selEnd = focusAttr ? activeEl.selectionEnd : null;

    const filtered = filterCatalogProducts(PRODUCTS);
    state.currentFilteredIds = filtered.map((i) => i.id);

    renderGlobalStickyBar(filtered);

    const root = document.getElementById('catalog-workspace-root');
    if (!root) return;

    root.innerHTML = `
      ${renderTopStatStrip()}
      ${renderMacroOverview(filtered)}
      ${renderUnifiedFilterConsole(filtered, false)}
      <div id="catalog-results-zone">
        ${renderMainContentByLens(filtered)}
      </div>
    `;

    if (focusAttr) {
      const nextInp = document.querySelector(`input[${focusAttr}]`);
      if (nextInp) {
        nextInp.focus({ preventScroll: true });
        try {
          if (selStart !== null && selEnd !== null) nextInp.setSelectionRange(selStart, selEnd);
        } catch (e) {}
      }
    }
  }

  App.filterCatalogProducts = filterCatalogProducts;
  App.renderProductCard = renderProductCard;
  App.renderFullSpectrumTable = renderFullSpectrumTable;
  App.renderCatalogSearchResultsOnly = renderCatalogSearchResultsOnly;
  App.renderCatalogWorkspace = renderCatalogWorkspace;
})(typeof window !== 'undefined' ? window : globalThis);
