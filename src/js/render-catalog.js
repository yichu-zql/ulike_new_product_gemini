/* ==========================================================================
   Ulike Hub v3.1 — Workspace 1: Dual-Mode Filter Console (C+A <-> D),
   Scalable Opportunity Track & Brand Perspectives, Rich 6-Element Cards & 11-Col Table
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

  const HOT_KEYWORDS = [
    { label: '⚡ 刚需×光电', query: '红光' },
    { label: '🛡 免凝胶抗衰', query: '免凝胶' },
    { label: '💧 PDRN/卡匣水光', query: '水光' },
    { label: '🍑 铲皮/毛孔抛光', query: '毛孔' },
    { label: '😴 助眠与情绪', query: '助眠' }
  ];

  function matchesBrandFilter(item, brandFilterVal) {
    if (!brandFilterVal || brandFilterVal === 'ALL') return true;
    if (brandFilterVal === '新赛道孵化') {
      return item.tier === 'NEW_TRACK' || (item.brands || []).includes('新赛道孵化');
    }
    if (brandFilterVal.startsWith('🌟')) {
      return item.recommendedBrandLine === brandFilterVal;
    }
    return (item.brands || []).includes(brandFilterVal);
  }

  function filterCatalogProducts(items) {
    return (items || PRODUCTS).filter((item) => {
      if (state.period !== 'ALL' && item.periodId !== state.period) return false;
      if (state.tier !== 'ALL' && item.tier !== state.tier) return false;
      if (!matchesBrandFilter(item, state.brand)) return false;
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

  function renderMacroOverview(filtered) {
    if (!state.macroExpanded) return '';
    const basePool = state.period === 'ALL' ? PRODUCTS : PRODUCTS.filter((p) => p.periodId === state.period);
    const oppTracks = BUNDLE.taxonomy?.opportunityTracks || [];
    const maxTrk = Math.max(1, ...oppTracks.map((t) => t.productCount || 1));

    const trkBars = oppTracks.slice(0, 6).map((trk) => {
      const cnt = basePool.filter((p) => p.opportunityTrackId === trk.id).length;
      const pct = Math.min(100, Math.round((cnt / maxTrk) * 100));
      return `
        <div class="bar-row" data-select-opptrack="${esc(trk.id)}" title="点击聚焦赛道：${esc(trk.shortName)}">
          <span class="bar-label" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(trk.shortName)}</span>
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

    return `
      <div class="macro-panel expanded" style="margin-bottom:14px;">
        <div class="macro-header" data-toggle-macro="1">
          <strong style="font-size:12.5px;">📊 总库多维家底概览（当前命中 ${filtered.length} / ${basePool.length} 款）</strong>
          <span style="font-size:12px;font-weight:700;color:var(--primary);">▲ 收起分布图</span>
        </div>
        <div class="macro-grid">
          <div class="macro-box">
            <h4><span>TOP 机会赛道分布</span><span style="font-weight:400;color:var(--fg-muted);">点击直接聚焦</span></h4>
            <div class="bar-list">${trkBars}</div>
          </div>
          <div class="macro-box">
            <h4><span>6 大核心技术底座统计</span><span style="font-weight:400;color:var(--fg-muted);">点击筛选技术</span></h4>
            <div class="bar-list">${techBars}</div>
          </div>
          <div class="macro-box">
            <h4><span>选品立项四阶漏斗状态</span></h4>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12px;">
              <div class="info-tile" style="padding:8px 10px;"><h5>★ 待评估意向</h5><strong style="font-size:16px;color:var(--intent-gold);">${stageCnt.intent}</strong> 款</div>
              <div class="info-tile" style="padding:8px 10px;"><h5>📦 买样拆机实测</h5><strong style="font-size:16px;color:var(--tier-ext);">${stageCnt.sample}</strong> 款</div>
              <div class="info-tile" style="padding:8px 10px;"><h5>✅ 正式立项推进</h5><strong style="font-size:16px;color:var(--ok);">${stageCnt.approved}</strong> 款</div>
              <div class="info-tile" style="padding:8px 10px;"><h5>🗄 淘汰避坑记忆</h5><strong style="font-size:16px;color:var(--fg-muted);">${stageCnt.archived}</strong> 款</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // Render Compressed Scheme C Matrix Table (Used at Top of Page AND inside Sticky Popover)
  function renderCompressedCMatrix(filteredCount, includeSearchRow) {
    const basePool = state.period === 'ALL' ? PRODUCTS : PRODUCTS.filter((p) => p.periodId === state.period);
    const periods = BUNDLE.taxonomy?.periods || [];
    const catGroups = BUNDLE.taxonomy?.categoryGroups || [];
    const techs = BUNDLE.taxonomy?.techTypes || [];
    const chTracks = BUNDLE.taxonomy?.channelTracks || [];
    const signalCnt = PRODUCTS.filter((p) => p.signalUpgrade).length;

    const grpMap = new Map(catGroups.map((g) => [g.groupName, g]));
    const renderGrpLine = (gName, accentColor) => {
      const g = grpMap.get(gName);
      if (!g) return '';
      const gCnt = basePool.filter((p) => p.categoryGroup === gName).length;
      const isGrpActive = state.categoryGroup === gName && state.subCategory === 'ALL';
      const subBtns = (g.subCategories || []).map((sc) => {
        const scCnt = basePool.filter((p) => p.subCategory === sc.name).length;
        const isScActive = state.subCategory === sc.name;
        return `<button type="button" class="f-chip ${gName.includes('新物种') ? 'is-nt' : ''} ${isScActive ? 'active' : ''}" data-subcat="${esc(sc.name)}">${esc(sc.name)} (${scCnt})</button>`;
      }).join('');

      return `
        <button type="button" class="cat-group-btn ${isGrpActive ? 'active' : ''}" style="border-left-color:${accentColor};" data-cat-group="${esc(gName)}" title="点击全选『${esc(gName)}』整组">
          <span>${esc(gName)}</span><b>${gCnt}</b>
        </button>
        ${subBtns}
      `;
    };

    const isAllCats = state.categoryGroup === 'ALL' && state.subCategory === 'ALL';

    return `
      <div class="c-filter-console">
        <table class="c-matrix-table">
          ${includeSearchRow ? `
          <!-- Row 1: Standalone Dedicated Global Search Row -->
          <tr class="c-search-tr">
            <td class="c-matrix-th">⌕ 全局搜索</td>
            <td>
              <div class="global-search-row-wrap">
                <div class="global-search-input-box">
                  <span class="gs-icon">⌕</span>
                  <input type="search" data-global-search-input="1" value="${esc(state.search)}" placeholder="全局搜索：品名 / 参考标杆原品 (如 Medicube、TYMO) / 技术波长 (如 650nm红光) / 记忆点与痛点词…" aria-label="全局搜索机会新品" />
                  <span class="gs-kbd">按 / 直达</span>
                </div>
                <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                  ${HOT_KEYWORDS.map((hk) => `
                    <button type="button" class="f-chip ${state.search === hk.query ? 'active' : ''}" data-hot-kw="${esc(hk.query)}">${esc(hk.label)}</button>
                  `).join('')}
                </div>
                <div class="view-toggle" role="group" aria-label="切换筛选区布局模式">
                  <button type="button" class="view-btn ${state.filterLayout === 'top' ? 'active' : ''}" data-filter-layout="top">▤ 顶栏矩阵 (C)</button>
                  <button type="button" class="view-btn ${state.filterLayout === 'left' ? 'active' : ''}" data-filter-layout="left">◧ 切左栏树 (D)</button>
                </div>
              </div>
            </td>
          </tr>
          ` : ''}

          <!-- Row 2: Period + Strategic Tier -->
          <tr>
            <td class="c-matrix-th">期数与分层</td>
            <td>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                  <button type="button" class="pill-all-prominent ${state.period === 'ALL' ? 'active' : ''}" data-period="ALL">✓ 全部期数 (${PRODUCTS.length})</button>
                  ${periods.map((pr) => {
                    const cnt = PRODUCTS.filter((p) => p.periodId === pr.id).length;
                    return `<button type="button" class="f-chip ${state.period === pr.id ? 'active' : ''}" data-period="${esc(pr.id)}">${esc(pr.shortLabel || pr.label)} (${cnt})</button>`;
                  }).join('')}
                  <span style="color:var(--border-strong);margin:0 2px;">｜</span>
                  <button type="button" class="pill-all-prominent ${state.tier === 'ALL' ? 'active' : ''}" data-tier="ALL">✓ 全部分层 (${basePool.length})</button>
                  <button type="button" class="f-chip ${state.tier === 'S' ? 'active' : ''}" data-tier="S"><b style="color:#9E1B5E;">●</b> S级主推 (${basePool.filter((p) => p.tier === 'S').length})</button>
                  <button type="button" class="f-chip is-nt ${state.tier === 'NEW_TRACK' ? 'active' : ''}" data-tier="NEW_TRACK">🌟 新赛道孵化 (${basePool.filter((p) => p.tier === 'NEW_TRACK').length})</button>
                  <button type="button" class="f-chip ${state.tier === 'EXT' ? 'active' : ''}" data-tier="EXT"><b style="color:#2B4ACB;">●</b> 延展品 (${basePool.filter((p) => p.tier === 'EXT').length})</button>
                  <button type="button" class="f-chip ${state.tier === 'A' ? 'active' : ''}" data-tier="A"><b style="color:#0B7A5C;">●</b> A级 (${basePool.filter((p) => p.tier === 'A').length})</button>
                  <button type="button" class="f-chip ${state.tier === 'B' ? 'active' : ''}" data-tier="B"><b style="color:#B45309;">●</b> B级 (${basePool.filter((p) => p.tier === 'B').length})</button>
                </div>
                ${signalCnt ? `<button type="button" class="rec-pill rec-谨慎观察" data-toggle-signal="1" style="cursor:pointer;">🔥 信号升级 (${signalCnt}) ${state.onlySignalUpgrade ? '✓' : ''}</button>` : ''}
              </div>
            </td>
          </tr>

          <!-- Row 3: Brand + Sourcing Track -->
          <tr>
            <td class="c-matrix-th">品牌与寻源</td>
            <td>
              <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                <button type="button" class="pill-all-prominent ${state.brand === 'ALL' ? 'active' : ''}" data-brand="ALL">✓ 全部品牌 (${basePool.length})</button>
                ${['Ulike', '极萌', '金茉', '术原'].map((b) => {
                  const cnt = basePool.filter((p) => (p.brands || []).includes(b)).length;
                  return `<button type="button" class="f-chip ${state.brand === b ? 'active' : ''}" data-brand="${esc(b)}">${esc(b)} (${cnt})</button>`;
                }).join('')}
                <button type="button" class="f-chip is-nt ${state.brand === '新赛道孵化' ? 'active' : ''}" data-brand="新赛道孵化">🌟 建议独立新品牌 (${basePool.filter((p) => p.tier === 'NEW_TRACK').length})</button>
                <span style="color:var(--border-strong);margin:0 2px;">｜</span>
                <button type="button" class="pill-all-prominent ${state.track === 'ALL' ? 'active' : ''}" data-track-filter="ALL">✓ 全部寻源</button>
                ${chTracks.map((ct) => `<button type="button" class="f-chip ${state.track === ct.name ? 'active' : ''}" data-track-filter="${esc(ct.name)}">${esc(ct.name)}</button>`).join('')}
              </div>
            </td>
          </tr>

          <!-- Row 4: Grouped Categories (Same major category on one compact line!) -->
          <tr>
            <td class="c-matrix-th">所属品类<br><span style="font-size:10px;font-weight:500;color:var(--fg-muted);">(按4大类分行)</span></td>
            <td>
              <div class="cat-group-lines">
                <div class="cat-group-line">
                  <button type="button" class="pill-all-prominent ${isAllCats ? 'active' : ''}" data-clear-cats="1">✓ 全部所属品类 (${basePool.length})</button>
                  <span style="font-size:11px;color:var(--fg-muted);">点击左侧大类框整组过滤，点击右侧子类精准定位</span>
                </div>
                <div class="cat-group-line">
                  ${renderGrpLine('面部抗衰与促渗', '#9E1B5E')}
                </div>
                <div class="cat-group-line">
                  ${renderGrpLine('头皮与身体护理', '#2B4ACB')}
                  <span style="color:var(--border-strong);margin:0 2px;">｜</span>
                  ${renderGrpLine('轻医疗与睡眠情绪', '#0B7A5C')}
                </div>
                <div class="cat-group-line">
                  ${renderGrpLine('🌟 刚需光电新物种', '#6D28D9')}
                </div>
              </div>
            </td>
          </tr>

          <!-- Row 5: 6 Tech Types + Market Level + Stats & Actions -->
          <tr>
            <td class="c-matrix-th">6大技术底座</td>
            <td>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                  <button type="button" class="pill-all-prominent ${state.techType === 'ALL' ? 'active' : ''}" data-tech="ALL">✓ 全部6大技术 (${basePool.length})</button>
                  ${techs.map((t) => {
                    const cnt = basePool.filter((p) => p.primaryTechType === t).length;
                    return `<button type="button" class="f-chip ${state.techType === t ? 'active' : ''}" data-tech="${esc(t)}">${esc(t)} (${cnt})</button>`;
                  }).join('')}
                </div>
                <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                  <select class="f-select" data-market-select="1" aria-label="市场规模数据口径" style="padding:3.5px 8px;font-size:11.5px;">
                    <option value="ALL" ${state.marketLevel === 'ALL' ? 'selected' : ''}>规模口径：全部三级</option>
                    <option value="国内精准细分" ${state.marketLevel === '国内精准细分' ? 'selected' : ''}>国内精准细分</option>
                    <option value="国内需求测算" ${state.marketLevel === '国内需求测算' ? 'selected' : ''}>国内需求测算</option>
                    <option value="全球研报兜底" ${state.marketLevel === '全球研报兜底' ? 'selected' : ''}>全球研报兜底</option>
                  </select>
                  <button type="button" class="f-chip" data-toggle-macro="1">${state.macroExpanded ? '▲ 收起统计' : '📊 分布统计'}</button>
                  <button type="button" class="f-chip" id="btn-reset-filters" style="color:var(--primary);font-weight:700;">↺ 重置</button>
                  <span style="font-size:12px;color:var(--fg-muted);">命中 <strong id="catalog-hit-count" style="color:var(--primary);font-size:13.5px;">${filteredCount}</strong> 款</span>
                  <div class="view-toggle" role="group" aria-label="切换卡片或11维列表">
                    <button type="button" class="view-btn ${state.viewMode === 'grid' ? 'active' : ''}" data-view="grid">🗂 卡片</button>
                    <button type="button" class="view-btn ${state.viewMode === 'table' ? 'active' : ''}" data-view="table">📋 11维表</button>
                  </div>
                </div>
              </div>
            </td>
          </tr>
        </table>
      </div>
    `;
  }

  // Render Scheme A Global Sticky Bar (Appears when scrolling down in 'top' filter mode)
  function renderGlobalStickyBar(filteredCount) {
    const crumbs = getActiveFilterBreadcrumbs();
    const crumbsHtml = crumbs.length
      ? crumbs.map((c) => `<button type="button" class="sticky-crumb" data-clear-single="${esc(c.key)}" title="点击移除此筛选条件">${esc(c.label)} ✕</button>`).join('') +
        `<button type="button" class="f-chip" id="btn-sticky-reset" style="color:var(--primary);font-weight:700;">清空</button>`
      : `<span style="font-size:11.5px;color:var(--fg-muted);">当前展示全量 48 款（无过滤条件）</span>`;

    return `
      <div class="global-sticky-inner">
        <div style="display:flex;align-items:center;gap:8px;flex:1;min-width:0;flex-wrap:wrap;">
          <div class="global-search-input-box" style="flex:0 1 285px;min-width:210px;">
            <span class="gs-icon">⌕</span>
            <input type="search" data-sticky-search-input="1" value="${esc(state.search)}" placeholder="随时搜品名 / 参考品 / 技术 / 记忆点…" aria-label="吸顶全局搜索" style="padding:5px 30px 5px 28px;font-size:12px;" />
            <span class="gs-kbd">/</span>
          </div>
          <div id="sticky-crumbs-zone" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
            ${crumbsHtml}
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:7px;flex-shrink:0;">
          <span style="font-size:12px;font-weight:700;white-space:nowrap;">命中 <strong id="sticky-hit-count" style="color:var(--primary);font-size:13.5px;">${filteredCount}</strong> / ${PRODUCTS.length} 款</span>
          <button type="button" class="pill-all-prominent active" data-toggle-sticky-matrix="1">
            ${state.stickyMatrixExpanded ? '▲ 收起筛选面板' : '▾ 展开筛选矩阵'}
          </button>
          <button type="button" class="f-chip" data-filter-layout="left" title="将部分筛选移至左侧常驻导航树">◧ 切左栏树</button>
          <div class="view-toggle">
            <button type="button" class="view-btn ${state.viewMode === 'grid' ? 'active' : ''}" data-view="grid">🗂</button>
            <button type="button" class="view-btn ${state.viewMode === 'table' ? 'active' : ''}" data-view="table">📋</button>
          </div>
          <button type="button" class="f-chip" data-scroll-top="1" title="回到顶部">↑</button>
        </div>
      </div>
      ${state.stickyMatrixExpanded ? `<div class="sticky-matrix-popover">${renderCompressedCMatrix(filteredCount, false)}</div>` : ''}
    `;
  }

  // Render Mode 2: Redesigned Scheme D Left Multi-Facet Navigation Tree (Prominent ALL on every facet)
  function renderSchemeDTopSearchBar(filteredCount) {
    const periods = BUNDLE.taxonomy?.periods || [];
    const crumbs = getActiveFilterBreadcrumbs();

    return `
      <div class="d-top-search-sticky">
        <div class="global-search-row-wrap">
          <div class="global-search-input-box">
            <span class="gs-icon">⌕</span>
            <input type="search" data-global-search-input="1" value="${esc(state.search)}" placeholder="独立置顶全局搜索行：输入品名 / 参考标杆原品 / 技术波长 / 记忆点与痛点词…" aria-label="全局搜索机会新品" />
            <span class="gs-kbd">按 / 直达</span>
          </div>
          <select class="f-select" data-period-select="1" aria-label="期数筛选" style="font-weight:700;">
            <option value="ALL" ${state.period === 'ALL' ? 'selected' : ''}>📅 全部期数 (${PRODUCTS.length}款)</option>
            ${periods.map((pr) => {
              const cnt = PRODUCTS.filter((p) => p.periodId === pr.id).length;
              return `<option value="${esc(pr.id)}" ${state.period === pr.id ? 'selected' : ''}>${esc(pr.label)} (${cnt}款)</option>`;
            }).join('')}
          </select>
          <div class="view-toggle">
            <button type="button" class="view-btn ${state.viewMode === 'grid' ? 'active' : ''}" data-view="grid">🗂 卡片</button>
            <button type="button" class="view-btn ${state.viewMode === 'table' ? 'active' : ''}" data-view="table">📋 11维表</button>
          </div>
          <div class="view-toggle" role="group" aria-label="切换筛选区布局模式">
            <button type="button" class="view-btn" data-filter-layout="top">▤ 切顶栏矩阵 (C)</button>
            <button type="button" class="view-btn active" data-filter-layout="left">◧ 左栏树 (D)</button>
          </div>
        </div>
        ${crumbs.length ? `
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:8px;padding-top:7px;border-top:1px dashed var(--border);">
          <span style="font-size:11.5px;font-weight:700;color:var(--fg-muted);">当前激活筛选 (${filteredCount}款)：</span>
          ${crumbs.map((c) => `<button type="button" class="sticky-crumb" data-clear-single="${esc(c.key)}">${esc(c.label)} ✕</button>`).join('')}
          <button type="button" class="f-chip" id="btn-reset-filters" style="color:var(--primary);font-weight:700;">↺ 重置全部</button>
        </div>
        ` : ''}
      </div>
    `;
  }

  function renderSchemeDLeftTree() {
    const basePool = state.period === 'ALL' ? PRODUCTS : PRODUCTS.filter((p) => p.periodId === state.period);
    const catGroups = BUNDLE.taxonomy?.categoryGroups || [];
    const techs = BUNDLE.taxonomy?.techTypes || [];
    const chTracks = BUNDLE.taxonomy?.channelTracks || [];
    const isAllCats = state.categoryGroup === 'ALL' && state.subCategory === 'ALL';
    const maxSubCnt = Math.max(1, ...(BUNDLE.taxonomy?.subCategories || []).map((s) => s.count));

    const grpColors = {
      '面部抗衰与促渗': '#9E1B5E',
      '头皮与身体护理': '#2B4ACB',
      '轻医疗与睡眠情绪': '#0B7A5C',
      '🌟 刚需光电新物种': '#6D28D9'
    };

    return `
      <aside class="d-nav-tree" aria-label="多维筛选导航树">
        <div class="d-tree-header">
          <span>🧭 多维筛选导航树</span>
          <button type="button" id="btn-tree-reset" style="border:none;background:rgba(255,255,255,0.16);color:#fff;font-size:11px;font-weight:700;padding:2px 8px;border-radius:99px;cursor:pointer;">全重置 ↺</button>
        </div>

        <!-- 01. Strategic Tier with Prominent Full-Width ALL Banner -->
        <div class="d-facet-block">
          <div class="d-facet-title"><span>01 · 战略优先级分层</span><span>单选</span></div>
          <button type="button" class="d-all-banner ${state.tier === 'ALL' ? 'active' : ''}" data-tier="ALL">
            <span>${state.tier === 'ALL' ? '✓ 全部战略分层（当前全选）' : '○ 切回：全部战略分层'}</span>
            <span>${basePool.length} 款</span>
          </button>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
            <button type="button" class="f-chip ${state.tier === 'S' ? 'active' : ''}" style="justify-content:space-between;" data-tier="S"><span>● S级主推</span><b>${basePool.filter((p) => p.tier === 'S').length}</b></button>
            <button type="button" class="f-chip is-nt ${state.tier === 'NEW_TRACK' ? 'active' : ''}" style="justify-content:space-between;" data-tier="NEW_TRACK"><span>🌟 新赛道</span><b>${basePool.filter((p) => p.tier === 'NEW_TRACK').length}</b></button>
            <button type="button" class="f-chip ${state.tier === 'EXT' ? 'active' : ''}" style="justify-content:space-between;" data-tier="EXT"><span>● 延展品</span><b>${basePool.filter((p) => p.tier === 'EXT').length}</b></button>
            <button type="button" class="f-chip ${state.tier === 'A' ? 'active' : ''}" style="justify-content:space-between;" data-tier="A"><span>● A级机会</span><b>${basePool.filter((p) => p.tier === 'A').length}</b></button>
            <button type="button" class="f-chip ${state.tier === 'B' ? 'active' : ''}" style="grid-column:span 2;justify-content:space-between;" data-tier="B"><span>● B级前沿雷达</span><b>${basePool.filter((p) => p.tier === 'B').length}</b></button>
          </div>
        </div>

        <!-- 02. Brand & Independent New Brand with Prominent Full-Width ALL Banner -->
        <div class="d-facet-block">
          <div class="d-facet-title"><span>02 · 适配品牌与新品牌</span><span>单选</span></div>
          <button type="button" class="d-all-banner ${state.brand === 'ALL' ? 'active' : ''}" data-brand="ALL">
            <span>${state.brand === 'ALL' ? '✓ 全部品牌与赛道（当前全选）' : '○ 切回：全部品牌与赛道'}</span>
            <span>${basePool.length} 款</span>
          </button>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
            ${['Ulike', '极萌', '金茉', '术原'].map((b) => {
              const cnt = basePool.filter((p) => (p.brands || []).includes(b)).length;
              return `<button type="button" class="f-chip ${state.brand === b ? 'active' : ''}" style="justify-content:space-between;" data-brand="${esc(b)}"><span>${esc(b)}</span><b>${cnt}</b></button>`;
            }).join('')}
            <button type="button" class="f-chip is-nt ${state.brand === '新赛道孵化' ? 'active' : ''}" style="grid-column:span 2;justify-content:space-between;" data-brand="新赛道孵化">
              <span>🌟 建议独立新品牌孵化</span><b>${basePool.filter((p) => p.tier === 'NEW_TRACK').length}</b>
            </button>
          </div>
        </div>

        <!-- 03. Grouped Category Tree with Prominent Full-Width ALL Banner & Micro Bars -->
        <div class="d-facet-block">
          <div class="d-facet-title"><span>03 · 二级品类分级树</span><span>4大组·10子类</span></div>
          <button type="button" class="d-all-banner ${isAllCats ? 'active' : ''}" data-clear-cats="1">
            <span>${isAllCats ? '✓ 全部所属品类（当前全选）' : '○ 切回：全部所属品类'}</span>
            <span>${basePool.length} 款</span>
          </button>
          ${catGroups.map((grp) => {
            const gCnt = basePool.filter((p) => p.categoryGroup === grp.groupName).length;
            const barCol = grpColors[grp.groupName] || 'var(--primary)';
            const isGrpAct = state.categoryGroup === grp.groupName && state.subCategory === 'ALL';
            const rows = (grp.subCategories || []).map((sc) => {
              const cnt = basePool.filter((p) => p.subCategory === sc.name).length;
              const pct = Math.min(100, Math.round((cnt / maxSubCnt) * 100));
              const isRowAct = state.subCategory === sc.name;
              return `
                <button type="button" class="d-tree-row ${isRowAct ? 'active' : ''}" data-subcat="${esc(sc.name)}">
                  <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(sc.name)}</span>
                  <span class="d-mini-bar"><i style="width:${pct}%;background:${barCol};"></i></span>
                  <b style="text-align:right;font-family:var(--font-mono);">${cnt}</b>
                </button>
              `;
            }).join('');
            return `
              <button type="button" class="d-tree-group-hdr ${isGrpAct ? 'active' : ''}" data-cat-group="${esc(grp.groupName)}" title="点击筛选整组">
                <span>▾ ${esc(grp.groupName)}</span><span>${gCnt}</span>
              </button>
              ${rows}
            `;
          }).join('')}
        </div>

        <!-- 04. 6 Core Tech Types with Prominent Full-Width ALL Banner -->
        <div class="d-facet-block">
          <div class="d-facet-title"><span>04 · 6大核心技术底座</span><span>≤6类</span></div>
          <button type="button" class="d-all-banner ${state.techType === 'ALL' ? 'active' : ''}" data-tech="ALL">
            <span>${state.techType === 'ALL' ? '✓ 全部 6 大技术类型' : '○ 切回：全部 6 大技术'}</span>
            <span>${basePool.length} 款</span>
          </button>
          <div style="display:flex;flex-direction:column;gap:4px;">
            ${techs.map((t) => {
              const cnt = basePool.filter((p) => p.primaryTechType === t).length;
              return `<button type="button" class="f-chip ${state.techType === t ? 'active' : ''}" style="justify-content:space-between;width:100%;" data-tech="${esc(t)}"><span>${esc(t)}</span><b>${cnt}</b></button>`;
            }).join('')}
          </div>
        </div>

        <!-- 05. Sourcing & Market Sizing Level -->
        <div class="d-facet-block">
          <div class="d-facet-title"><span>05 · 寻源方向与口径</span><span>精选</span></div>
          <button type="button" class="d-all-banner ${state.track === 'ALL' && state.marketLevel === 'ALL' ? 'active' : ''}" data-clear-track-market="1">
            <span>${state.track === 'ALL' && state.marketLevel === 'ALL' ? '✓ 全部寻源与规模口径' : '○ 切回：全部寻源与口径'}</span>
            <span>${basePool.length}</span>
          </button>
          <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px;">
            ${chTracks.map((ct) => `<button type="button" class="f-chip ${state.track === ct.name ? 'active' : ''}" data-track-filter="${esc(ct.name)}">${esc(ct.name)}</button>`).join('')}
          </div>
          <select class="f-select" data-market-select="1" style="width:100%;font-size:11.5px;">
            <option value="ALL" ${state.marketLevel === 'ALL' ? 'selected' : ''}>规模口径：全部三级</option>
            <option value="国内精准细分" ${state.marketLevel === '国内精准细分' ? 'selected' : ''}>国内精准细分</option>
            <option value="国内需求测算" ${state.marketLevel === '国内需求测算' ? 'selected' : ''}>国内需求测算</option>
            <option value="全球研报兜底" ${state.marketLevel === '全球研报兜底' ? 'selected' : ''}>全球研报兜底</option>
          </select>
        </div>
      </aside>
    `;
  }

  // Rich 6-Element Opportunity Product Card (Photo + Ref Price + Opportunity Pool + 1-Liner Cutpoint + Target Audience + Peach Visual Metaphor!)
  function renderProductCard(item) {
    const tMeta = TIER_META[item.tier] || TIER_META.S;
    const inIntent = isInIntentPool(item.id);
    const inPk = state.pkList.includes(item.id);
    const shortPeriod = (item.periodLabel || '').replace('2026年', '');
    const mem = item.visualHammer?.memoryAnchor || {};
    const cb = item.categoryBreakthrough || {};

    const brandBadges = item.tier === 'NEW_TRACK'
      ? `<span class="b-tag b-新赛道孵化">${esc(item.recommendedBrandLine || '🌟 建议独立新品牌')}</span>`
      : (item.brands || []).map((b) => `<span class="b-tag b-${esc(b)}">${esc(b)}</span>`).join(' ');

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
          <!-- Element 1 & 2: Brand Placement + Single-Product Opportunity Pool & Growth -->
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
            <div style="display:flex;gap:4px;flex-wrap:wrap;">${brandBadges}</div>
            <span style="font-size:11.5px;font-weight:800;color:var(--primary);">
              ${marketLevelBadge(item.market.level)} ${esc(item.market.headline)}
            </span>
          </div>

          <h3 class="p-title" data-open-detail="${esc(item.id)}">${highlightMatch(item.name)}</h3>

          <!-- Element 3: One-Liner Opportunity Cutpoint (破界切口) -->
          <div class="breakthrough-box">
            <strong>💡 一句话机会切口：</strong>${highlightMatch(cb.newSpecies || item.definitionCard?.oneLiner)}
          </div>

          <!-- Element 4: Concrete Target Audience -->
          <div style="font-size:11.5px;color:var(--fg-secondary);background:var(--surface-subtle);border:1px solid var(--border);border-radius:8px;padding:6px 9px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
            <strong style="color:var(--fg);">🎯 目标人群：</strong>${highlightMatch(item.targetAudience?.persona)}
          </div>

          <!-- Element 5: "给桃子剃毛" Style Visual Metaphor Preview -->
          ${mem.symbol ? `
          <div class="metaphor-preview-strip">
            <strong style="color:var(--primary);">🎬 ${highlightMatch(mem.symbol)}</strong>
            <span style="color:var(--fg-secondary);margin-left:4px;">对应卖点：${highlightMatch(mem.sellingPoint)}</span>
          </div>
          ` : ''}

          <div class="p-footer">
            <label style="font-size:11.5px;color:var(--fg-muted);display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
              <input type="checkbox" data-toggle-pk="${esc(item.id)}" ${inPk ? 'checked' : ''} style="accent-color:var(--primary);" />
              PK对比
            </label>
            <div style="display:flex;align-items:center;gap:6px;">
              <span style="font-size:11px;color:var(--fg-muted);">${esc((item.market?.growth || '').split('；')[0].slice(0, 15))}</span>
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
      const tMeta = TIER_META[item.tier] || TIER_META.S;
      const inIntent = isInIntentPool(item.id);
      const ls = item.listSummary || {};
      const cb = item.categoryBreakthrough || {};
      const mem = item.visualHammer?.memoryAnchor || {};
      const brandTags = item.tier === 'NEW_TRACK'
        ? `<span class="b-tag b-新赛道孵化">${esc(item.recommendedBrandLine || '新赛道孵化')}</span>`
        : (item.brands || []).map((b) => `<span class="b-tag b-${esc(b)}">${esc(b)}</span>`).join(' ');
      const platTags = (item.platforms || []).map((pl) => `<span class="plat-pill">${esc(pl)}</span>`).join('');
      const subTechs = (item.techStack || []).slice(0, 2).map((t) => `<span class="plat-pill">${esc(t)}</span>`).join('');
      const sellPts = (ls.sellingPoints || []).map((sp) => `<div style="font-size:12px;">• ${esc(sp)}</div>`).join('');

      return `
        <tr>
          <td class="col-frozen">
            <div class="ft-prod-cell">
              <img class="ft-thumb" src="${esc(item.refProduct.image)}" alt="${esc(item.name)}" data-open-detail="${esc(item.id)}" loading="lazy" />
              <div style="min-width:0;">
                <div style="font-weight:800;color:var(--fg);cursor:pointer;line-height:1.35;margin-bottom:4px;" data-open-detail="${esc(item.id)}">${highlightMatch(item.name)}</div>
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
          <td style="width:140px;">
            <div class="pill-stack" style="margin-bottom:5px;">${brandTags}</div>
            <div class="pill-stack">${platTags}</div>
          </td>
          <td style="width:150px;">
            <div style="font-size:11px;font-weight:700;color:var(--primary);margin-bottom:3px;">${esc(item.opportunityTrackName || item.categoryGroup)}</div>
            <span class="plat-pill">${esc(item.subCategory)}</span>
          </td>
          <td style="width:150px;">
            <div style="font-weight:700;font-size:12px;margin-bottom:4px;color:var(--tier-ext);">${esc(item.primaryTechType)}</div>
            <div class="pill-stack">${subTechs}</div>
          </td>
          <td style="width:165px;">
            <span class="tech-pill" style="display:inline-block;margin-bottom:4px;">${esc(item.formFactor)}</span>
            <div style="font-size:11.5px;color:var(--fg-secondary);">${esc(item.refProduct.brandModel)}</div>
            <div style="font-family:var(--font-mono);font-weight:700;color:var(--primary);font-size:12px;">${esc(item.refProduct.priceDisplay.split('·')[0])}</div>
          </td>
          <td style="width:185px;">
            <div style="margin-bottom:4px;"><span class="rec-pill rec-${esc(item.recommendDegree)}">${esc(item.recommendDegree)}</span></div>
            <div style="font-size:12px;color:var(--fg-secondary);">${esc(ls.recommendReason)}</div>
          </td>
          ${!isCompact ? `
          <td style="width:190px;font-size:12px;color:var(--fg-secondary);">${esc(ls.designAndUsage)}</td>
          <td style="width:175px;font-size:12px;color:var(--fg-secondary);">${esc(ls.targetAudienceShort)}</td>
          <td style="width:210px;">
            ${sellPts}
            ${mem.symbol ? `<div style="margin-top:4px;padding:3px 6px;border-radius:5px;background:var(--primary-soft);color:var(--primary);font-size:11px;font-weight:700;">🎬 ${esc(mem.symbol)}</div>` : ''}
          </td>
          ` : ''}
          <td style="width:195px;">
            <div style="font-weight:700;">${marketLevelBadge(item.market.level)} ${esc(item.market.headline)}</div>
            <div style="font-size:11.5px;color:var(--fg-muted);margin:3px 0;"><strong>增速：</strong>${esc(ls.growthRate)}</div>
            <div style="font-size:11.5px;"><span class="rec-pill rec-重点推荐" style="padding:0 5px;font-size:10.5px;">${esc(ls.userDemandLevel)}</span> ${esc(ls.userDemandNote)}</div>
          </td>
          <td style="width:265px;">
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
            <strong>📋 全景多维对比列表（${items.length} 款）</strong>
            <span style="color:var(--fg-muted);margin-left:8px;">首列冻结，左右滑动审视全部 11 项机会盘、对标实价、记忆点可视化与品类破界维度</span>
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
                <th>适配品牌 / 平台</th>
                <th>机会赛道 & 子类</th>
                <th>技术类型(≤6类)</th>
                <th>产品形态 & 对标实价</th>
                <th>推荐程度 & 推荐理由</th>
                ${!isCompact ? `
                <th>设计 / 使用说明</th>
                <th>目标人群</th>
                <th>卖点 & 记忆点可视化</th>
                ` : ''}
                <th>机会盘规模 · 增速 · 需求</th>
                <th>★ 可创新 / 品类破界方向</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Render Top Primary Lens Switcher (`按机会赛道看盘` | `按适配品牌看盘` | `全量平铺/11维表`)
  function renderPrimaryLensBar(filtered) {
    const oppTracks = BUNDLE.taxonomy?.opportunityTracks || [];
    const quota = BUNDLE.taxonomy?.monthlyTrackQuota || { currentMonth: '2026-12', targetMinNewTracks: 2, actualNewTracks: 2 };

    return `
      <div class="lens-switch-bar">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <strong style="font-size:12.5px;color:var(--fg);">🧭 看盘主维度：</strong>
          <button type="button" class="role-tab ${state.catalogLens === 'opp_track' ? 'active' : ''}" data-catalog-lens="opp_track">
            🌐 按机会赛道看盘 (${oppTracks.length}大赛道·持续扩容)
          </button>
          <button type="button" class="role-tab ${state.catalogLens === 'brand_camp' ? 'active' : ''}" data-catalog-lens="brand_camp">
            🏷 按适配品牌看盘（现有四品牌 vs 🌟建议独立新品牌）
          </button>
          <button type="button" class="role-tab ${state.catalogLens === 'flat' ? 'active' : ''}" data-catalog-lens="flat">
            📋 全量单品平铺 / 11维对比总表 (${filtered.length})
          </button>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11.5px;">
          <span class="rec-pill rec-重点推荐" title="${esc(quota.policyNote || '每周按需补充，月度至少新增2个新赛道')}">
            📅 ${esc(quota.currentMonth)}月新拓赛道：已拓 ${quota.actualNewTracks} / 目标 ≥${quota.targetMinNewTracks} 个 ✓
          </span>
        </div>
      </div>
    `;
  }

  // Lens 1: Scalable Opportunity Track Directory + 《赛道机会盘抬头卡》 + Rich 6-Element Cards
  function renderOpportunityTrackLens(filtered) {
    const allTracks = BUNDLE.taxonomy?.opportunityTracks || [];
    const filteredSet = new Set(filtered.map((p) => p.id));

    // Filter track directory by camp & track query (effortlessly scales to 30+ tracks!)
    const dirTracks = allTracks.filter((trk) => {
      if (state.oppTrackCamp === 'new_month' && !trk.isNewMonth) return false;
      if (state.oppTrackCamp === 'independent' && trk.camp !== 'independent') return false;
      if (state.oppTrackCamp === 'existing' && trk.camp !== 'existing') return false;
      if (state.oppTrackQuery) {
        const q = state.oppTrackQuery.toLowerCase();
        const hay = `${trk.name} ${trk.shortName} ${trk.suggestedBrand} ${trk.groupFitLogic}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const newMonthCnt = allTracks.filter((t) => t.isNewMonth).length;
    const indCnt = allTracks.filter((t) => t.camp === 'independent').length;
    const extCnt = allTracks.filter((t) => t.camp === 'existing').length;

    const dirToolbar = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:9px;">
        <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
          <button type="button" class="pill-all-prominent ${state.oppTrackCamp === 'ALL' && state.selectedOppTrackId === 'ALL' ? 'active' : ''}" data-opptrack-camp="ALL">
            ✓ 全部机会赛道 (${allTracks.length})
          </button>
          <button type="button" class="f-chip ${state.oppTrackCamp === 'new_month' ? 'active' : ''}" data-opptrack-camp="new_month">
            📅 本月新拓赛道 (${newMonthCnt})
          </button>
          <button type="button" class="f-chip is-nt ${state.oppTrackCamp === 'independent' ? 'active' : ''}" data-opptrack-camp="independent">
            🌟 建议独立新品牌赛道 (${indCnt})
          </button>
          <button type="button" class="f-chip ${state.oppTrackCamp === 'existing' ? 'active' : ''}" data-opptrack-camp="existing">
            🏰 现有四品牌主航道 (${extCnt})
          </button>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          ${state.selectedOppTrackId !== 'ALL' ? `<button type="button" class="f-chip" data-select-opptrack="ALL" style="color:var(--primary);font-weight:700;">↺ 展开全部赛道</button>` : ''}
          <input type="search" class="f-select" data-opptrack-search="1" value="${esc(state.oppTrackQuery)}" placeholder="⌕ 搜赛道名称 (支持月度持续扩容)…" aria-label="搜索机会赛道" style="width:225px;font-size:11.5px;" />
        </div>
      </div>
    `;

    const dirCardsHtml = `
      <div class="track-dir-grid">
        ${dirTracks.map((trk) => {
          const hitProds = PRODUCTS.filter((p) => p.opportunityTrackId === trk.id && filteredSet.has(p.id));
          const isSel = state.selectedOppTrackId === trk.id;
          return `
            <button type="button" class="track-dir-card ${trk.camp === 'independent' ? 'is-ind' : ''} ${isSel ? 'active' : ''}" data-select-opptrack="${esc(isSel ? 'ALL' : trk.id)}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;width:100%;">
                <span style="font-size:10.5px;font-weight:800;color:${trk.camp === 'independent' ? 'var(--newtrack)' : 'var(--primary)'};">${esc(trk.campLabel)}</span>
                ${trk.isNewMonth ? '<span class="new-month-badge">12月新拓</span>' : ''}
              </div>
              <div style="font-weight:800;font-size:12.5px;color:var(--fg);line-height:1.3;">${esc(trk.shortName)}</div>
              <div style="font-size:11px;color:var(--fg-muted);display:flex;justify-content:space-between;width:100%;">
                <span>母盘 <strong style="color:var(--fg);">${esc(trk.motherPoolRMB)}</strong></span>
                <span>命中 <strong>${hitProds.length}</strong> 款</span>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    `;

    const tracksToRender = state.selectedOppTrackId !== 'ALL'
      ? dirTracks.filter((t) => t.id === state.selectedOppTrackId)
      : dirTracks;

    const sectionsHtml = tracksToRender.map((trk) => {
      const trkItems = filtered.filter((p) => p.opportunityTrackId === trk.id);
      if (!trkItems.length) return '';
      const intentCnt = trkItems.filter((p) => isInIntentPool(p.id)).length;

      return `
        <section style="margin-bottom:26px;">
          <!-- 《赛道机会盘抬头卡》 -->
          <div class="track-hero-card ${trk.camp === 'independent' ? 'is-ind' : ''}">
            <div>
              <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:5px;">
                <span class="tier-badge ${trk.camp === 'independent' ? 'tier-NEW_TRACK' : 'tier-S'}">《赛道机会盘抬头卡》</span>
                <h3 style="font-size:16px;font-weight:900;color:var(--fg);">${esc(trk.name)}</h3>
                ${trk.isNewMonth ? '<span class="new-month-badge">本月新拓赛道</span>' : ''}
                <span class="rec-pill rec-重点推荐">落位：${esc(trk.suggestedBrand)}</span>
                <span style="font-size:11px;color:var(--fg-muted);">${esc(trk.createdPeriodLabel)}</span>
              </div>
              <p style="font-size:12.5px;color:var(--fg-secondary);line-height:1.55;">
                <strong style="color:var(--fg);">与由莱集团战略定位契合逻辑：</strong>${esc(trk.groupFitLogic)}
              </p>
            </div>
            <div class="track-hero-stat">
              <div style="font-size:11px;color:var(--fg-muted);">该赛道国内总机会盘 / 复合增速</div>
              <div style="font-size:19px;font-weight:900;color:${trk.camp === 'independent' ? 'var(--newtrack)' : 'var(--primary)'};margin:2px 0;">
                ≈ ${esc(trk.motherPoolRMB)} <span style="font-size:12px;color:var(--ok);">${esc(trk.cagr)}</span>
              </div>
              <div style="font-size:11.5px;color:var(--fg-secondary);">
                当前展示 <strong>${trkItems.length} 款</strong> · 已入意向 <strong style="color:var(--intent-gold);">${intentCnt} 款</strong>
              </div>
            </div>
          </div>

          ${state.viewMode === 'table'
            ? renderFullSpectrumTable(trkItems)
            : `<div class="product-grid">${trkItems.map(renderProductCard).join('')}</div>`}
        </section>
      `;
    }).filter(Boolean).join('');

    return `
      ${dirToolbar}
      ${dirCardsHtml}
      ${sectionsHtml || `
        <div class="panel-card" style="text-align:center;padding:44px 20px;">
          <div style="font-size:15px;font-weight:800;margin-bottom:6px;">当前筛选条件下该赛道暂无匹配单品</div>
          <button type="button" class="btn-primary" id="btn-empty-reset">一键重置筛选条件</button>
        </div>
      `}
    `;
  }

  // Lens 2: Brand Placement View (`现有四大品牌` vs `🌟 建议孵化独立新品牌`)
  function renderBrandCampLens(filtered) {
    const profiles = BUNDLE.taxonomy?.brandProfiles || [];

    const getBrandProducts = (bp) => {
      if (bp.camp === 'existing') {
        return filtered.filter((p) => (p.brands || []).includes(bp.id));
      }
      return filtered.filter((p) => p.recommendedBrandLine === bp.id);
    };

    const selectorHtml = `
      <div class="track-dir-grid" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr));">
        <button type="button" class="track-dir-card ${state.selectedBrandProfileId === 'ALL' ? 'active' : ''}" data-select-brandprof="ALL">
          <span style="font-size:10.5px;font-weight:800;color:var(--primary);">全阵营总览</span>
          <div style="font-weight:800;font-size:13px;">✓ 全部品牌阵营</div>
          <div style="font-size:11px;color:var(--fg-muted);">4现有 + 2准新品牌</div>
        </button>
        ${profiles.map((bp) => {
          const cnt = getBrandProducts(bp).length;
          const isSel = state.selectedBrandProfileId === bp.id;
          return `
            <button type="button" class="track-dir-card ${bp.camp === 'independent' ? 'is-ind' : ''} ${isSel ? 'active' : ''}" data-select-brandprof="${esc(isSel ? 'ALL' : bp.id)}">
              <span style="font-size:10px;font-weight:800;color:${bp.camp === 'independent' ? 'var(--newtrack)' : 'var(--primary)'};">${esc(bp.campLabel)}</span>
              <div style="font-weight:800;font-size:12.5px;line-height:1.32;width:100%;">${esc(bp.name)}</div>
              <div style="font-size:11px;color:var(--fg-muted);">适配 <strong>${cnt}</strong> 款</div>
            </button>
          `;
        }).join('')}
      </div>
    `;

    const profilesToRender = state.selectedBrandProfileId === 'ALL'
      ? profiles
      : profiles.filter((b) => b.id === state.selectedBrandProfileId);

    const sectionsHtml = profilesToRender.map((bp) => {
      const bItems = getBrandProducts(bp);
      if (!bItems.length) return '';
      const sumRMB = bItems.reduce((acc, p) => acc + (Number(p.market?.numericRMB) || 0), 0).toFixed(1);
      const intentCnt = bItems.filter((p) => isInIntentPool(p.id)).length;

      return `
        <section style="margin-bottom:26px;">
          <div class="track-hero-card ${bp.camp === 'independent' ? 'is-ind' : ''}">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px;">
                <span class="tier-badge ${bp.camp === 'independent' ? 'tier-NEW_TRACK' : 'tier-S'}">${esc(bp.campLabel)}</span>
                <h3 style="font-size:16.5px;font-weight:900;">${esc(bp.name)} · 机会新品盘</h3>
              </div>
              <div style="font-size:12px;font-weight:700;color:var(--fg);margin-bottom:3px;">品牌心智定位：${esc(bp.positioning)}</div>
              <p style="font-size:12px;color:var(--fg-secondary);line-height:1.5;">${esc(bp.opportunityLogic)}</p>
            </div>
            <div class="track-hero-stat">
              <div style="font-size:11px;color:var(--fg-muted);">适配单品可切参考盘合计</div>
              <div style="font-size:19px;font-weight:900;color:${bp.camp === 'independent' ? 'var(--newtrack)' : 'var(--primary)'};margin:2px 0;">≈ ${sumRMB} 亿¥</div>
              <div style="font-size:11.5px;color:var(--fg-secondary);">候选 <strong>${bItems.length} 款</strong> · 已入意向 <strong style="color:var(--intent-gold);">${intentCnt} 款</strong></div>
            </div>
          </div>

          ${state.viewMode === 'table'
            ? renderFullSpectrumTable(bItems)
            : `<div class="product-grid">${bItems.map(renderProductCard).join('')}</div>`}
        </section>
      `;
    }).filter(Boolean).join('');

    return selectorHtml + (sectionsHtml || `<div class="panel-card" style="text-align:center;padding:44px;">当前筛选下无匹配品牌新品</div>`);
  }

  function renderCatalogResultsBody(filtered) {
    if (!filtered.length) {
      return `
        <div class="panel-card" style="text-align:center;padding:52px 20px;">
          <div style="font-size:16px;font-weight:700;margin-bottom:6px;">未找到符合当前组合筛选条件的新品</div>
          <p style="color:var(--fg-muted);margin-bottom:14px;">请尝试放宽筛选条件，或点击下方按钮一键恢复全部 ${PRODUCTS.length} 款机会新品。</p>
          <button type="button" class="btn-primary" id="btn-empty-reset">一键重置全部筛选条件</button>
        </div>`;
    }

    if (state.catalogLens === 'opp_track' && state.viewMode !== 'table') {
      return renderOpportunityTrackLens(filtered);
    }
    if (state.catalogLens === 'opp_track' && state.viewMode === 'table') {
      return renderOpportunityTrackLens(filtered);
    }
    if (state.catalogLens === 'brand_camp') {
      return renderBrandCampLens(filtered);
    }
    // 'flat' mode
    if (state.viewMode === 'table') {
      return renderFullSpectrumTable(filtered);
    }
    return `<div class="product-grid">${filtered.map(renderProductCard).join('')}</div>`;
  }

  function renderCatalogWorkspace() {
    // Capture active input focus & cursor selection before DOM update so typing never drops focus
    const activeEl = document.activeElement;
    const activeAttr = activeEl && activeEl.tagName === 'INPUT'
      ? (activeEl.getAttribute('data-global-search-input') ? 'data-global-search-input'
        : activeEl.getAttribute('data-sticky-search-input') ? 'data-sticky-search-input'
        : activeEl.getAttribute('data-opptrack-search') ? 'data-opptrack-search' : null)
      : null;
    const selStart = activeAttr ? activeEl.selectionStart : null;
    const selEnd = activeAttr ? activeEl.selectionEnd : null;

    const filtered = filterCatalogProducts(PRODUCTS);
    state.currentFilteredIds = filtered.map((p) => p.id);

    const stickyMount = document.getElementById('global-sticky-bar');
    if (stickyMount) {
      stickyMount.innerHTML = renderGlobalStickyBar(filtered.length);
      if (state.workspace !== 'catalog' || state.filterLayout !== 'top') {
        stickyMount.classList.remove('visible');
      }
    }

    const wsMount = document.getElementById('catalog-workspace-root');
    if (!wsMount) return;

    if (state.filterLayout === 'left') {
      wsMount.innerHTML = `
        ${renderSchemeDTopSearchBar(filtered.length)}
        ${renderMacroOverview(filtered)}
        <div class="catalog-split-d">
          ${renderSchemeDLeftTree()}
          <div style="min-width:0;" id="catalog-results-zone">
            ${renderPrimaryLensBar(filtered)}
            ${renderCatalogResultsBody(filtered)}
          </div>
        </div>
      `;
    } else {
      wsMount.innerHTML = `
        ${renderCompressedCMatrix(filtered.length, true)}
        ${renderMacroOverview(filtered)}
        <div id="catalog-results-zone">
          ${renderPrimaryLensBar(filtered)}
          ${renderCatalogResultsBody(filtered)}
        </div>
      `;
    }

    // Restore focus and cursor position seamlessly if user was typing in a search box
    if (activeAttr) {
      const nextInput = document.querySelector(`input[${activeAttr}="1"]`);
      if (nextInput) {
        nextInput.focus({ preventScroll: true });
        try {
          if (selStart != null) nextInput.setSelectionRange(selStart, selEnd);
        } catch (e) {}
      }
    }
  }

  // Partial update when typing in search box so input & reset buttons are NEVER replaced mid-interaction!
  function renderCatalogSearchResultsOnly() {
    const resZone = document.getElementById('catalog-results-zone');
    if (!resZone) {
      renderCatalogWorkspace();
      return;
    }
    const filtered = filterCatalogProducts(PRODUCTS);
    state.currentFilteredIds = filtered.map((p) => p.id);

    const activeTrackInp = document.activeElement && document.activeElement.getAttribute('data-opptrack-search') === '1';
    const selStart = activeTrackInp ? document.activeElement.selectionStart : null;
    const selEnd = activeTrackInp ? document.activeElement.selectionEnd : null;

    resZone.innerHTML = renderPrimaryLensBar(filtered) + renderCatalogResultsBody(filtered);

    const hitEl = document.getElementById('catalog-hit-count');
    if (hitEl) hitEl.textContent = filtered.length;
    const stickyHitEl = document.getElementById('sticky-hit-count');
    if (stickyHitEl) stickyHitEl.textContent = filtered.length;

    // Sync the twin search input (top vs sticky) without touching the active one
    document.querySelectorAll('[data-global-search-input], [data-sticky-search-input]').forEach((inp) => {
      if (inp !== document.activeElement && inp.value !== state.search) {
        inp.value = state.search;
      }
    });

    const crumbsZone = document.getElementById('sticky-crumbs-zone');
    if (crumbsZone) {
      const crumbs = getActiveFilterBreadcrumbs();
      crumbsZone.innerHTML = crumbs.length
        ? crumbs.map((c) => `<button type="button" class="sticky-crumb" data-clear-single="${esc(c.key)}" title="点击移除此筛选条件">${esc(c.label)} ✕</button>`).join('') +
          `<button type="button" class="f-chip" id="btn-sticky-reset" style="color:var(--primary);font-weight:700;">清空</button>`
        : `<span style="font-size:11.5px;color:var(--fg-muted);">当前展示全量 48 款（无过滤条件）</span>`;
    }

    if (activeTrackInp) {
      const nextTrackInp = document.querySelector('input[data-opptrack-search="1"]');
      if (nextTrackInp) {
        nextTrackInp.focus({ preventScroll: true });
        try { if (selStart != null) nextTrackInp.setSelectionRange(selStart, selEnd); } catch (e) {}
      }
    }
  }

  App.filterCatalogProducts = filterCatalogProducts;
  App.renderProductCard = renderProductCard;
  App.renderCatalogWorkspace = renderCatalogWorkspace;
  App.renderCatalogSearchResultsOnly = renderCatalogSearchResultsOnly;
})(typeof window !== 'undefined' ? window : globalThis);
