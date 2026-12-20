/* ==========================================================================
   Ulike Hub v6.1 — Workspace 1: Zero-Clutter 1-Row Filter Console,
   58px Compact Drill-Down List, Option-A 1-Screen-1-Product Editorial Dossier
   + Floating Collectible 《产品概念卡》 (Zero 3D Flip!), & 11-Col Sticky Table
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { BUNDLE, PRODUCTS, PRODUCT_MAP, TIER_META, state, esc, highlightMatch, isInIntentPool, marketLevelBadge } = App;

  const TIER_KEYS = ['MAIN', 'EXT', 'NEW_TRACK', 'RESERVE'];
  const BRAND_OPTIONS = ['Ulike', '极萌', '金茉', '术原', '新赛道孵化'];
  const TECH_DIFF_META = {
    replicate: { label: '产线直复', full: '现有产线直接复刻', cls: 'td-rep' },
    tackle: { label: '局部攻坚', full: '需局部技术攻坚', cls: 'td-tac' },
    institute: { label: '研究院预研', full: '需新建研究院长期研发', cls: 'td-ins' }
  };

  function getLatestPeriodId() {
    const periods = BUNDLE.taxonomy?.periods || BUNDLE.industryIntel?.periods || [];
    return (periods[0] && periods[0].id) || '2026-12-19-w4';
  }

  function getRefUrl(item) {
    return (item.refProduct && (item.refProduct.productUrl || (item.refProduct.links && item.refProduct.links[0] && item.refProduct.links[0].url))) || '';
  }

  function matchesBrandFilter(item, brandVal) {
    if (brandVal === 'ALL') return true;
    if (brandVal === '新赛道孵化') return item.tier === 'NEW_TRACK' || item.primaryBrand === '新赛道孵化' || (item.brands || []).includes('新赛道孵化');
    return item.primaryBrand === brandVal || (item.brands || []).includes(brandVal) || item.recommendedBrandLine === brandVal;
  }

  function sortCatalogItems(items) {
    const copy = items.slice();
    const mode = state.catalogSort || 'fit_desc';
    if (mode === 'fit_desc') {
      copy.sort((a, b) => (Number(b.fitScore || 0) - Number(a.fitScore || 0)) || (Number(b.market?.numericRMB || 0) - Number(a.market?.numericRMB || 0)));
    } else if (mode === 'market_desc') {
      copy.sort((a, b) => (Number(b.market?.numericRMB || 0) - Number(a.market?.numericRMB || 0)) || (Number(b.fitScore || 0) - Number(a.fitScore || 0)));
    } else if (mode === 'price_asc') {
      copy.sort((a, b) => (Number(a.recommendedPriceRMB || 0) - Number(b.recommendedPriceRMB || 0)));
    }
    return copy;
  }

  function filterCatalogProducts() {
    const q = String(state.search || '').trim().toLowerCase();
    const matched = PRODUCTS.filter((item) => {
      if (state.period !== 'ALL' && item.periodId !== state.period) return false;
      if (state.tier !== 'ALL' && item.tier !== state.tier) return false;
      if (!matchesBrandFilter(item, state.brand)) return false;
      if (state.categoryGroup !== 'ALL' && item.categoryGroup !== state.categoryGroup) return false;
      if (state.subCategory !== 'ALL' && item.subCategory !== state.subCategory) return false;
      if (state.techType !== 'ALL' && item.primaryTechType !== state.techType) return false;
      if (state.track !== 'ALL' && item.channelTrack !== state.track) return false;
      if (state.marketLevel !== 'ALL' && item.market?.level !== state.marketLevel) return false;
      if (state.techDiffFilter && state.techDiffFilter !== 'ALL' && item.techDifficulty !== state.techDiffFilter) return false;
      if (state.tierBucketFilter && state.tierBucketFilter !== 'ALL' && item.market?.tierBucket !== state.tierBucketFilter) return false;
      if (state.onlyHighFit && Number(item.fitScore || 0) < 85) return false;
      if (state.hideIntentItems && isInIntentPool(item.id)) return false;
      if (state.onlySignalUpgrade && !item.signalUpgrade) return false;
      if (state.selectedOppTrackId !== 'ALL' && item.opportunityTrackId !== state.selectedOppTrackId) return false;
      if (q) {
        const hay = [
          item.shortName, item.name, item.painPointTag, item.briefReason, item.primaryBrand,
          item.subCategory, item.categoryGroup, item.opportunityTrackName,
          item.primaryTechType, item.channelTrack, item.recommendedBrandLine, item.synergyAnchor,
          (item.brands || []).join(' '), item.refProduct?.brandModel, item.market?.headline,
          item.conceptCard?.b_slogan, item.conceptCard?.d_coreClaim,
          item.visualHammer?.memoryAnchor?.symbol, item.targetAudience?.persona
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return sortCatalogItems(matched);
  }

  function hasAnyActiveFilter() {
    return (
      state.period !== 'ALL' ||
      state.tier !== 'ALL' ||
      state.brand !== 'ALL' ||
      state.categoryGroup !== 'ALL' ||
      state.subCategory !== 'ALL' ||
      state.techType !== 'ALL' ||
      state.track !== 'ALL' ||
      state.marketLevel !== 'ALL' ||
      state.techDiffFilter !== 'ALL' ||
      state.tierBucketFilter !== 'ALL' ||
      state.onlyHighFit ||
      state.hideIntentItems ||
      state.selectedOppTrackId !== 'ALL' ||
      Boolean(String(state.search || '').trim())
    );
  }

  function renderFitBadge(score) {
    const s = Number(score || 85);
    const cls = s >= 90 ? 'is-s' : s >= 85 ? 'is-a' : 'is-b';
    return `<span class="fit-score-pill ${cls}" title="5维战略匹配分">匹配 ${s}</span>`;
  }

  function renderTechDiffBadge(diff) {
    const m = TECH_DIFF_META[diff] || TECH_DIFF_META.tackle;
    return `<span class="td-pill ${m.cls}" title="${esc(m.full)}">${esc(m.label)}</span>`;
  }

  function renderMacroOverview(filtered) {
    if (!state.macroExpanded) return '';
    const basePool = state.period === 'ALL' ? PRODUCTS : PRODUCTS.filter((p) => p.periodId === state.period);
    const oppTracks = BUNDLE.taxonomy?.opportunityTracks || [];
    const maxTrk = Math.max(1, ...oppTracks.map((t) => basePool.filter((p) => p.opportunityTrackId === t.id).length));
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

    const sourcingList = BUNDLE.taxonomy?.sourcingTracks || [];
    const maxSrc = Math.max(1, ...sourcingList.map((s) => basePool.filter((p) => p.channelTrack === s).length));
    const srcBars = sourcingList.map((s) => {
      const cnt = basePool.filter((p) => p.channelTrack === s).length;
      const pct = Math.round((cnt / maxSrc) * 100);
      return `
        <div class="bar-row" data-track-filter="${esc(s)}">
          <span class="bar-label">${esc(s)}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:var(--fg-secondary);"></div></div>
          <span style="font-family:var(--font-mono);text-align:right;font-weight:700;">${cnt}</span>
        </div>
      `;
    }).join('');

    const avgFit = filtered.length
      ? (filtered.reduce((a, p) => a + Number(p.fitScore || 85), 0) / filtered.length).toFixed(1)
      : '0.0';
    const iterCnt = filtered.filter((p) => p.isIteration).length;
    const p0Cnt = filtered.filter((p) => p.isP0Priority).length;

    return `
      <section class="macro-panel expanded" style="margin-bottom:10px;">
        <div class="macro-grid" style="display:grid;">
          <div class="macro-box">
            <h4><span>9 大机会赛道分布（点击筛选）</span><span>款数</span></h4>
            <div class="bar-list">${trkBars}</div>
          </div>
          <div class="macro-box">
            <h4><span>6 大寻源方向分布（点击筛选）</span><span>款数</span></h4>
            <div class="bar-list">${srcBars}</div>
          </div>
          <div class="macro-box">
            <h4><span>v6.1 质量与迭代概览</span><span>命中 ${filtered.length} 款</span></h4>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px;text-align:center;">
              <div class="info-tile" style="padding:10px 6px;"><div style="font-size:17px;font-weight:800;color:var(--primary);">${avgFit}</div><div style="font-size:11px;color:var(--fg-muted);">平均匹配分</div></div>
              <div class="info-tile" style="padding:10px 6px;"><div style="font-size:17px;font-weight:800;color:var(--ok);">${iterCnt}</div><div style="font-size:11px;color:var(--fg-muted);">已有品迭代</div></div>
              <div class="info-tile" style="padding:10px 6px;"><div style="font-size:17px;font-weight:800;color:var(--intent-gold);">${p0Cnt}</div><div style="font-size:11px;color:var(--fg-muted);">P0 优先立项</div></div>
            </div>
            <div style="font-size:11.5px;color:var(--fg-muted);margin-top:9px;line-height:1.5;">
              第 4 周对齐 12/19 四品牌最新定位，全量配齐 <strong>25 款高契合新品</strong>（每品牌 5 款 + 新赛道 5 款，含 8 款在售品迭代）。
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* Single-Row 48px Filter Bar (Zero Top Zone Banners!) */
  function renderSingleRowFilterBar(filtered) {
    const periods = BUNDLE.taxonomy?.periods || [];
    const sourcingTracks = BUNDLE.taxonomy?.sourcingTracks || [];
    const catGroups = BUNDLE.taxonomy?.categoryGroups || [];
    const oppTracks = BUNDLE.taxonomy?.opportunityTracks || [];
    const techs = BUNDLE.taxonomy?.techTypes || [];
    const prelaunch = BUNDLE.prelaunchWatchlist || BUNDLE.industryIntel?.prelaunchWatchlist || [];

    const catValue = state.subCategory !== 'ALL'
      ? `sub:${state.subCategory}`
      : (state.categoryGroup !== 'ALL' ? `grp:${state.categoryGroup}` : 'ALL');

    const moreActiveCnt = [
      state.selectedOppTrackId !== 'ALL',
      state.techType !== 'ALL',
      state.techDiffFilter !== 'ALL',
      state.tierBucketFilter !== 'ALL',
      state.onlyHighFit,
      state.hideIntentItems
    ].filter(Boolean).length;

    const totalPoolRMB = filtered.reduce((acc, p) => acc + (Number(p.market?.numericRMB) || 0), 0).toFixed(1);
    const crumbs = App.getActiveFilterBreadcrumbs();

    return `
      <section class="uf-v6-bar" aria-label="一行精简筛选栏">
        <div class="uf-v6-search">
          <span class="uf-v6-search-ic">⌕</span>
          <input type="search" data-global-search-input="1" value="${esc(state.search)}"
            placeholder="搜品名 / 波长 / 痛点词…" aria-label="全局关键词检索" />
        </div>

        <select class="uf-v6-sel ${state.brand !== 'ALL' ? 'is-on' : ''}" data-select-brand="1" aria-label="按品牌筛选">
          <option value="ALL">品牌：全部</option>
          ${BRAND_OPTIONS.map((b) => `<option value="${esc(b)}" ${state.brand === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}
        </select>

        <select class="uf-v6-sel ${state.track !== 'ALL' ? 'is-on' : ''}" data-select-track="1" aria-label="按寻源方向筛选">
          <option value="ALL">寻源：全部</option>
          ${sourcingTracks.map((tr) => `<option value="${esc(tr)}" ${state.track === tr ? 'selected' : ''}>${esc(tr)}</option>`).join('')}
        </select>

        <select class="uf-v6-sel ${catValue !== 'ALL' ? 'is-on' : ''}" data-select-category-combo="1" aria-label="按品类筛选">
          <option value="ALL">品类：全部</option>
          ${catGroups.map((cg) => `
            <optgroup label="${esc(cg.groupName)} (${cg.count})">
              <option value="grp:${esc(cg.groupName)}" ${catValue === `grp:${cg.groupName}` ? 'selected' : ''}>全部·${esc(cg.groupName)}</option>
              ${(cg.subCategories || []).map((sc) => `<option value="sub:${esc(sc.name)}" ${catValue === `sub:${sc.name}` ? 'selected' : ''}>└ ${esc(sc.name)} (${sc.count})</option>`).join('')}
            </optgroup>
          `).join('')}
        </select>

        <select class="uf-v6-sel ${state.tier !== 'ALL' ? 'is-on' : ''}" data-select-tier="1" aria-label="按业务定位筛选">
          <option value="ALL">定位：全部</option>
          ${TIER_KEYS.map((tk) => `<option value="${tk}" ${state.tier === tk ? 'selected' : ''}>${esc(TIER_META[tk].short)}</option>`).join('')}
        </select>

        <select class="uf-v6-sel ${state.period !== 'ALL' ? 'is-on' : ''}" data-select-period="1" aria-label="按期数筛选">
          <option value="ALL">期数：全部</option>
          ${periods.map((pr) => {
            const cnt = PRODUCTS.filter((p) => p.periodId === pr.id).length;
            return `<option value="${esc(pr.id)}" ${state.period === pr.id ? 'selected' : ''}>${pr.isLatest ? '🔥 ' : ''}${esc(pr.shortLabel || pr.label)} (${cnt})</option>`;
          }).join('')}
        </select>

        <button type="button" class="uf-v6-btn ${state.moreFiltersOpen || moreActiveCnt ? 'active' : ''}" data-toggle-more-filters="1">
          更多${moreActiveCnt ? ` (${moreActiveCnt})` : ''} ${state.moreFiltersOpen ? '▴' : '▾'}
        </button>

        <button type="button" class="uf-v6-btn ${state.macroExpanded ? 'active' : ''}" data-toggle-macro="1">
          分布概览 ${state.macroExpanded ? '▴' : '▾'}
        </button>

        <div class="uf-seg" style="margin-left:auto;">
          <button type="button" class="uf-seg-btn ${state.viewMode === 'drill_list' ? 'active' : ''}" data-view="drill_list">精简下探</button>
          <button type="button" class="uf-seg-btn ${state.viewMode === 'grid' ? 'active' : ''}" data-view="grid">一屏一品</button>
          <button type="button" class="uf-seg-btn ${state.viewMode === 'table' ? 'active' : ''}" data-view="table">11维全表</button>
        </div>
      </section>

      ${state.moreFiltersOpen ? `
        <div class="uf-v6-more-pop" aria-label="高级筛选抽屉">
          <select class="uf-v6-sel ${state.selectedOppTrackId !== 'ALL' ? 'is-on' : ''}" data-select-opptrack-dd="1" aria-label="机会赛道">
            <option value="ALL">赛道：全部9类</option>
            ${oppTracks.map((t) => `<option value="${esc(t.id)}" ${state.selectedOppTrackId === t.id ? 'selected' : ''}>${esc(t.shortName)}</option>`).join('')}
          </select>
          <select class="uf-v6-sel ${state.techType !== 'ALL' ? 'is-on' : ''}" data-select-tech="1" aria-label="技术底座">
            <option value="ALL">技术：全部6类</option>
            ${techs.map((t) => `<option value="${esc(t)}" ${state.techType === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
          </select>
          <select class="uf-v6-sel ${state.techDiffFilter !== 'ALL' ? 'is-on' : ''}" data-select-techdiff="1" aria-label="技术难度">
            <option value="ALL">难度：全部</option>
            <option value="replicate" ${state.techDiffFilter === 'replicate' ? 'selected' : ''}>产线直复</option>
            <option value="tackle" ${state.techDiffFilter === 'tackle' ? 'selected' : ''}>局部攻坚</option>
            <option value="institute" ${state.techDiffFilter === 'institute' ? 'selected' : ''}>研究院预研</option>
          </select>
          <select class="uf-v6-sel ${state.tierBucketFilter !== 'ALL' ? 'is-on' : ''}" data-select-tierbucket="1" aria-label="机会盘梯队">
            <option value="ALL">梯队：全部</option>
            <option value="第一梯队 (≥20亿)" ${state.tierBucketFilter === '第一梯队 (≥20亿)' ? 'selected' : ''}>第一梯队 (≥20亿)</option>
            <option value="第二梯队 (10–20亿)" ${state.tierBucketFilter === '第二梯队 (10–20亿)' ? 'selected' : ''}>第二梯队 (10–20亿)</option>
            <option value="第三梯队 (<10亿)" ${state.tierBucketFilter === '第三梯队 (<10亿)' ? 'selected' : ''}>第三梯队 (&lt;10亿)</option>
          </select>
          <select class="uf-v6-sel" data-select-sort="1" aria-label="排序方式">
            <option value="fit_desc" ${state.catalogSort === 'fit_desc' ? 'selected' : ''}>排序：匹配分降序</option>
            <option value="market_desc" ${state.catalogSort === 'market_desc' ? 'selected' : ''}>排序：机会盘降序</option>
            <option value="price_asc" ${state.catalogSort === 'price_asc' ? 'selected' : ''}>排序：规划价升序</option>
          </select>
          <button type="button" class="uf-v6-btn ${state.onlyHighFit ? 'active' : ''}" data-toggle-highfit="1">🎯 高匹配≥85</button>
          <button type="button" class="uf-v6-btn ${state.hideIntentItems ? 'active' : ''}" data-toggle-hide-intent="1">🙈 仅看未入意向</button>
          <button type="button" class="uf-v6-btn" data-export-blind-review="1">⬇ 导出盲审表</button>
          <button type="button" class="uf-v6-btn" data-open-prelaunch="1">🔭 未上市追踪 (${prelaunch.length})</button>
        </div>
      ` : ''}

      <div class="uf-v6-hitstrip">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span data-catalog-hit-badge="1">命中 <strong style="color:var(--fg);">${filtered.length}</strong> / ${PRODUCTS.length} 款 · 可切盘 <strong style="color:var(--primary);">≈${totalPoolRMB}亿¥</strong></span>
          ${crumbs.map((c) => `<span class="sticky-crumb">${esc(c.label)}<button type="button" data-clear-single="${esc(c.key)}" title="移除">✕</button></span>`).join('')}
          ${crumbs.length ? '<button type="button" class="uf-reset-link" id="btn-reset-filters" style="height:22px;font-size:11px;">↺ 清空筛选</button>' : ''}
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <button type="button" class="uf-v6-btn ${state.period === getLatestPeriodId() ? 'active' : ''}" data-latest-batch="1" style="height:24px;font-size:11px;">🔥 只看第4周上新 (25)</button>
          <button type="button" class="uf-v6-btn ${state.track === '已有品代际迭代' ? 'active' : ''}" data-track-filter="已有品代际迭代" style="height:24px;font-size:11px;">🧬 只看已有品迭代 (8)</button>
        </div>
      </div>
    `;
  }

  function renderGlobalStickyBar(filtered) {
    const el = document.getElementById('global-sticky-bar');
    if (!el) return;
    const crumbs = App.getActiveFilterBreadcrumbs();
    const crumbsHtml = crumbs.length
      ? crumbs.map((c) => `<span class="sticky-crumb">${esc(c.label)}<button type="button" data-clear-single="${esc(c.key)}" title="移除该筛选">✕</button></span>`).join('')
        + '<button type="button" class="uf-reset-link" id="btn-sticky-reset" style="height:22px;font-size:11px;">清空</button>'
      : `<span style="font-size:11.5px;color:var(--fg-muted);">全部 ${PRODUCTS.length} 款机会新品</span>`;

    let gridMiniNav = '';
    if (state.viewMode === 'grid' && filtered.length > 1) {
      const idx = Math.max(0, filtered.findIndex((p) => p.id === state.activeCardId));
      const prevId = filtered[(idx - 1 + filtered.length) % filtered.length].id;
      const nextId = filtered[(idx + 1) % filtered.length].id;
      gridMiniNav = `
        <div class="sticky-sku-mini" aria-label="快捷切款">
          <button type="button" data-pick-card-id="${esc(prevId)}" title="上一款 (←)">←</button>
          <span style="font-family:var(--font-mono);font-size:11px;font-weight:800;color:var(--primary);padding:0 2px;">${idx + 1}/${filtered.length}</span>
          <button type="button" data-pick-card-id="${esc(nextId)}" title="下一款 (→)">→</button>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="sticky-inner">
        <div class="uf-search-pill sticky-search-wrap">
          <span class="uf-search-icon" style="left:10px;font-size:12px;">⌕</span>
          <input type="search" data-sticky-search-input="1" value="${esc(state.search)}"
            placeholder="全局检索品名 / 痛点 / 技术…" aria-label="置顶快捷检索" />
        </div>
        <div class="sticky-crumbs" data-sticky-crumbs="1">${crumbsHtml}</div>
        <div class="sticky-right">
          ${gridMiniNav}
          <span style="font-size:12px;color:var(--fg-muted);white-space:nowrap;" data-sticky-hit-count="1">
            命中 <strong style="color:var(--primary);">${filtered.length}</strong> / ${PRODUCTS.length} 款
          </span>
          <div class="uf-seg">
            <button type="button" class="uf-seg-btn ${state.viewMode === 'drill_list' ? 'active' : ''}" data-view="drill_list">精简下探</button>
            <button type="button" class="uf-seg-btn ${state.viewMode === 'grid' ? 'active' : ''}" data-view="grid">一屏一品</button>
            <button type="button" class="uf-seg-btn ${state.viewMode === 'table' ? 'active' : ''}" data-view="table">11维</button>
          </div>
          <button type="button" class="sticky-top-btn" data-scroll-top="1" title="回到顶部">↑ 顶</button>
        </div>
      </div>
    `;
  }

  /* Compact 58px Drill-Down List View */
  function renderDrillListView(filtered) {
    const rowsHtml = filtered.map((p) => {
      const tm = TIER_META[p.tier] || TIER_META.MAIN;
      const inIntent = isInIntentPool(p.id);
      const isOpen = state.expandedDrillId === p.id;
      const cc = p.conceptCard || {};
      const exp = p.explodedDiagram || {};

      const expandedRow = isOpen ? `
        <tr class="drill-expand-row">
          <td colspan="6" style="padding:0 !important;">
            <div class="drill-box">
              <div style="display:grid;grid-template-columns:1.1fr 0.9fr;gap:14px;align-items:start;">
                <div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                    <span class="tier-badge ${tm.cls}">${esc(tm.short)}</span>
                    <strong style="font-size:14.5px;color:var(--fg);">${esc(cc.a_name || p.shortName)}</strong>
                    <span style="font-size:12px;font-weight:700;color:var(--primary);">「${esc(cc.b_slogan || '')}」</span>
                  </div>
                  <div style="font-size:12.2px;color:var(--fg-secondary);line-height:1.55;margin-bottom:8px;">
                    <strong style="color:var(--danger);">✕ 旧痛点：</strong>${esc(cc.c_oldPain)}<br/>
                    <strong style="color:var(--ok);">✓ 新方案：</strong>${esc(cc.c_solution)}
                  </div>
                  <div style="font-size:11.8px;color:var(--fg-secondary);background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:7px 10px;line-height:1.5;">
                    <strong>📊 测算公式：</strong>${esc(p.market?.formula)}<br/>
                    <strong>✅ 品牌契合自检：</strong>${esc(p.brandFitSelfCheck || p.brandReason)}
                  </div>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                    <div style="background:#fff;border:1px solid var(--border);border-radius:8px;padding:6px;text-align:center;">
                      <img src="${esc(p.refProduct.image)}" alt="${esc(p.shortName)}" style="height:84px;max-width:100%;object-fit:contain;" />
                      <div style="font-size:10.5px;color:var(--fg-muted);margin-top:3px;">产品实拍图</div>
                    </div>
                    <div style="background:#FAF9F7;border:1px solid var(--border);border-radius:8px;padding:6px;text-align:center;">
                      <img src="${esc(exp.image || p.refProduct.image)}" alt="结构拆解图" style="height:84px;max-width:100%;object-fit:contain;" />
                      <div style="font-size:10.5px;color:var(--primary);font-weight:700;margin-top:3px;">工业结构拆解图</div>
                    </div>
                  </div>
                  <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">
                    <button type="button" class="btn-primary" data-open-optA="${esc(p.id)}" style="padding:5px 12px;font-size:12px;">▤ 一屏一品看全档与概念卡 →</button>
                    <button type="button" class="btn-outline" data-open-detail="${esc(p.id)}" style="padding:5px 10px;font-size:12px;">侧滑抽屉</button>
                    <button type="button" class="btn-outline" data-jump-intent-concept="${esc(p.id)}" style="padding:5px 10px;font-size:12px;">★ 进意向台</button>
                  </div>
                </div>
              </div>
            </div>
          </td>
        </tr>
      ` : '';

      return `
        <tr class="drill-row ${isOpen ? 'is-open' : ''}" data-toggle-drill="${esc(p.id)}">
          <td>
            <div class="drill-v6-prod">
              <img src="${esc(p.refProduct.image)}" alt="${esc(p.shortName)}" loading="lazy" />
              <div style="min-width:0;">
                <div class="drill-v6-titleline">
                  <strong style="font-size:13px;color:var(--fg);">${highlightMatch(p.shortName || p.name)}</strong>
                  <span class="tier-badge ${tm.cls}" style="font-size:10px;padding:1px 6px;">${esc(tm.short)}</span>
                  ${p.isIteration ? '<span class="iter-pill-v6">已有迭代</span>' : ''}
                  <span class="pain-pill-v6">${esc(p.painPointTag || p.recommendReasonTag)}</span>
                </div>
                <div class="drill-v6-sub">${highlightMatch(p.briefReason || p.crispPitch)}</div>
              </div>
            </div>
          </td>
          <td style="white-space:nowrap;">
            <strong style="font-size:12px;color:var(--fg);">${esc(p.primaryBrand)}</strong>
            <div style="font-size:11px;color:var(--fg-muted);margin-top:1px;">${esc(p.channelTrack)}</div>
          </td>
          <td style="white-space:normal;">
            <strong style="font-family:var(--font-mono);font-size:12.5px;color:var(--primary);">¥${Number(p.recommendedPriceRMB || 0).toLocaleString()}</strong>
            <div style="font-size:10.8px;color:var(--fg-muted);margin-top:2px;line-height:1.35;word-break:break-word;">
              ${(() => {
                const rUrl = getRefUrl(p);
                const lbl = String(p.refProduct?.brandModel || '').split(/[（(/]/)[0].trim();
                return rUrl
                  ? `<a href="${esc(rUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link" data-ref-link="1">对标 ${esc(lbl)} ↗</a>`
                  : esc(lbl);
              })()}
            </div>
          </td>
          <td style="white-space:normal;">
            <strong style="font-size:12px;color:var(--fg);line-height:1.35;display:block;">${esc(p.market?.headline)}</strong>
            <div style="font-size:10.8px;color:var(--ok);font-weight:700;margin-top:2px;line-height:1.35;">${esc(p.market?.growthShort || '')}</div>
          </td>
          <td style="white-space:nowrap;">
            <div style="display:flex;align-items:center;gap:5px;">
              ${renderFitBadge(p.fitScore)}
              ${renderTechDiffBadge(p.techDifficulty)}
            </div>
          </td>
          <td style="white-space:nowrap;text-align:right;">
            <div style="display:inline-flex;gap:5px;align-items:center;">
              <button type="button" class="intent-btn ${inIntent ? 'active' : ''}" data-toggle-intent="${esc(p.id)}" style="padding:3px 8px;font-size:11px;">
                ${inIntent ? '★ 已选' : '☆ 意向'}
              </button>
              <button type="button" class="btn-outline" data-open-detail="${esc(p.id)}" style="padding:3px 8px;font-size:11px;color:var(--primary);border-color:var(--primary-border);">
                概念卡
              </button>
            </div>
          </td>
        </tr>
        ${expandedRow}
      `;
    }).join('');

    return `
      <div class="drill-shell">
        <table class="drill-table drill-v6-table">
          <thead>
            <tr>
              <th>机会新品 · 痛点切口与一句话理由（点击行展开预览）</th>
              <th style="width:128px;">品牌与寻源</th>
              <th style="width:158px;">规划价 / 对标原品</th>
              <th style="width:150px;">国内机会盘与增速</th>
              <th style="width:138px;">匹配分 / 难度</th>
              <th style="width:132px;text-align:right;">操作</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;
  }

  /* Option A (v6.1): 1-Screen-1-Product Editorial Dossier (Image 3 Layout) + Floating Collectible Concept Card */
  function renderSingleProductDossier(item, filtered, curIdx) {
    const tm = TIER_META[item.tier] || TIER_META.MAIN;
    const inIntent = isInIntentPool(item.id);
    const refUrl = getRefUrl(item);
    const ls = item.listSummary || {};
    const cb = item.categoryBreakthrough || {};
    const dc = item.definitionCard || {};
    const qa = item.drawerQA || {};
    const steps = (dc.steps || []).map((st, i) => `${i + 1}. ${typeof st === 'string' ? st.replace(/^\d+\.\s*/, '') : (st.detail || '')}`).join(' &nbsp;→&nbsp; ');
    const linksList = (item.refProduct?.links && item.refProduct.links.length)
      ? item.refProduct.links
      : (refUrl ? [{ title: item.refProduct.productLinkTitle || item.refProduct.brandModel, url: refUrl }] : []);
    const otherBrands = (item.brands || []).filter((b) => b !== item.primaryBrand);
    const painTags = Array.from(new Set([item.painPointTag, item.recommendReasonTag, item.channelTrack].filter(Boolean)));
    const platforms = item.platforms || ['天猫旗舰店', '抖音自播'];
    const total = filtered.length;
    const prevId = filtered[(curIdx - 1 + total) % total]?.id || item.id;
    const nextId = filtered[(curIdx + 1) % total]?.id || item.id;

    const tocItemsHtml = state.cardTocOpen ? `
      <div class="sku-toc-popover" role="listbox" aria-label="快速跳选目录">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-bottom:1px solid var(--border);font-size:11.5px;color:var(--fg-muted);">
          <strong>快速定位（当前筛选共 ${total} 款）</strong>
          <button type="button" class="btn-outline" data-toggle-card-toc="1" style="padding:2px 7px;font-size:11px;">收起 ✕</button>
        </div>
        <div class="sku-toc-list">
          ${filtered.map((p, i) => `
            <button type="button" class="sku-toc-item ${p.id === item.id ? 'active' : ''}" data-pick-card-id="${esc(p.id)}">
              <span class="sku-toc-num">${String(i + 1).padStart(2, '0')}</span>
              <img src="${esc(p.refProduct.image)}" alt="" loading="lazy" />
              <span style="flex:1;min-width:0;text-align:left;">
                <strong style="display:block;font-size:12px;color:var(--fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(p.shortName || p.name)}</strong>
                <span style="font-size:10.5px;color:var(--fg-muted);">${esc(p.primaryBrand)} · ¥${Number(p.recommendedPriceRMB || 0).toLocaleString()} · ${esc(p.painPointTag || '')}</span>
              </span>
              <span style="font-size:11px;font-weight:800;color:var(--primary);">${esc(p.fitScore)}分</span>
            </button>
          `).join('')}
        </div>
      </div>
    ` : '';

    return `
      <div class="optA-shell" id="optA-dossier-top">
        <!-- Sticky SKU Navigator Bar (Zero Lost Context across 51 SKUs) -->
        <nav class="sku-nav-bar" aria-label="一屏一品切换导航">
          <div class="sku-nav-left">
            <span class="tier-badge tier-MAIN" style="border-radius:99px;padding:3px 10px;">一屏一品 · 选品档案</span>
            <button type="button" class="btn-outline sku-step-btn" data-pick-card-id="${esc(prevId)}" title="上一款 (键盘 ←)">← 上一款</button>
            <div style="position:relative;">
              <button type="button" class="btn-outline sku-toc-trigger ${state.cardTocOpen ? 'is-active' : ''}" data-toggle-card-toc="1">
                ☰ ${curIdx + 1} / ${total} · ${esc(item.shortName || item.name)} ${state.cardTocOpen ? '▴' : '▾'}
              </button>
              ${tocItemsHtml}
            </div>
            <button type="button" class="btn-outline sku-step-btn" data-pick-card-id="${esc(nextId)}" title="下一款 (键盘 →)">下一款 →</button>
            <span class="sku-kbd-hint">支持键盘 ← / → 秒切</span>
          </div>
          <div class="sku-nav-right">
            <button type="button" class="btn-outline" data-scroll-to-concept="1" style="padding:5px 10px;font-size:12px;">↓ 直达产品概念卡</button>
            <button type="button" class="intent-btn ${inIntent ? 'active' : ''}" data-toggle-intent="${esc(item.id)}" style="padding:5px 12px;font-size:12px;">
              ${inIntent ? '★ 已在意向深化库' : '☆ 加入意向深化库'}
            </button>
          </div>
        </nav>

        <!-- MODULE 01: Clean Image-3-Style Full Decision Dossier -->
        <div class="v61-mod-hdr">
          <div class="v61-mod-hdr-l">
            <span class="v61-mod-num">01</span>
            <strong class="v61-mod-title">选品决策档案（内部评审口径 · 高清晰规格表）</strong>
            <span class="v61-mod-summary">把“为什么推、给谁用、卖点、步骤、可视化实景、规模与竞品链接”一次摊开，0 折叠 0 截断。</span>
          </div>
          <span class="period-chip">${esc(item.periodLabel)}</span>
        </div>

        <section class="dossier-v61-card" aria-label="单品选品决策档案">
          <div class="dossier-v61-grid">
            <aside class="dossier-photo-col">
              <button type="button" class="dossier-photo-box"
                data-lightbox-src="${esc(item.refProduct.image)}"
                data-lightbox-title="${esc(item.shortName || item.name)} · 产品实拍参考图"
                data-lightbox-cap="对标标杆：${esc(item.refProduct.brandModel)}（${esc(item.refProduct.priceDisplay)}）">
                <img src="${esc(item.refProduct.image)}" alt="${esc(item.shortName || item.name)}" />
              </button>
              <div style="font-size:11px;color:var(--fg-muted);font-weight:600;">点击放大参考图 · ${esc(item.subCategory)}</div>
              <div class="dossier-meta-box">
                <div><span>我方规划价</span><strong style="color:var(--primary);font-family:var(--font-mono);">¥${Number(item.recommendedPriceRMB || 0).toLocaleString()}</strong></div>
                <div><span>战略匹配分</span><strong style="color:var(--ok);">${esc(item.fitScore)} / 100</strong></div>
                <div><span>寻源方向</span><strong>${esc(item.channelTrack)}</strong></div>
                <div><span>技术归类</span><strong>${esc(item.primaryTechType)}</strong></div>
                <div><span>研发难度</span>${renderTechDiffBadge(item.techDifficulty)}</div>
              </div>
              <button type="button" class="btn-outline" data-open-detail="${esc(item.id)}" style="width:100%;justify-content:center;font-size:11.5px;padding:6px 10px;">
                侧滑速览 / 意向备忘 →
              </button>
            </aside>

            <div class="dossier-spec-col">
              <div class="dossier-spec-head">
                <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                  <h2 style="font-size:20px;font-weight:900;color:var(--fg);line-height:1.25;">${highlightMatch(item.name || item.shortName)}</h2>
                  <span class="tier-badge ${tm.cls}">${esc(tm.label)}</span>
                  ${item.isIteration ? '<span class="iter-pill-v6">已有迭代</span>' : ''}
                  ${item.isP0Priority ? '<span class="rec-pill rec-重点推荐">🏆 P0 立项优推</span>' : ''}
                  <span class="b-tag">${esc(item.primaryBrand)}</span>
                  <span class="tech-pill">${esc(item.opportunityTrackName || item.categoryGroup)}</span>
                </div>
                <span style="font-size:11.5px;color:var(--fg-muted);white-space:nowrap;">所属类目：${esc(item.categoryGroup)} / ${esc(item.subCategory)}</span>
              </div>

              <table class="dossier-kv-table">
                <tbody>
                  <tr>
                    <th>推荐原因</th>
                    <td>${highlightMatch(item.recommendReason || item.briefReason || '')}</td>
                  </tr>
                  <tr>
                    <th>目标人群</th>
                    <td>${esc(item.targetAudience?.persona || ls.targetAudienceShort || '')}</td>
                  </tr>
                  <tr>
                    <th>核心卖点</th>
                    <td>${esc(ls.coreSellingPoints || item.briefReason || '')}</td>
                  </tr>
                  <tr>
                    <th>适配品牌</th>
                    <td>
                      <span class="b-tag" style="background:var(--primary-soft);color:var(--primary);border-color:var(--primary-border);">${esc(item.primaryBrand)} · ${esc(item.brandProductLine || '')}</span>
                      ${otherBrands.length ? `<span style="font-size:11.5px;color:var(--fg-muted);margin-left:6px;">同集团可延伸：${otherBrands.map((b) => esc(b)).join(' / ')}</span>` : ''}
                    </td>
                  </tr>
                  <tr>
                    <th>创新概念</th>
                    <td>
                      <div class="dossier-concept-box">
                        <strong style="color:var(--fg);">${esc(cb.newSpecies || item.shortName)}</strong>
                        <div style="font-size:12px;color:var(--fg-secondary);margin-top:3px;line-height:1.52;">
                          <strong>旧边界：</strong>${esc(cb.oldBoundary || '')} ｜ <strong>新动机：</strong>${esc(cb.newMotive || '')}
                        </div>
                        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;">
                          <span class="tier-badge tier-MAIN" style="font-size:10.5px;">${esc(item.productRole || '核心破局形态')}</span>
                          <span class="tech-pill">${esc(item.synergyAnchor || '主力协同')}</span>
                          <span class="tech-pill">攻克点：${esc(item.techToCrack)}</span>
                        </div>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <th>操作使用步骤</th>
                    <td>${steps || esc(qa.howToUse || ls.designAndUsage || '')}</td>
                  </tr>
                  <tr>
                    <th>产品创新点</th>
                    <td>${esc(dc.idAndConsumable || qa.ulikePlay || '')}</td>
                  </tr>
                  <tr>
                    <th>解决痛点</th>
                    <td>${painTags.map((t) => `<span class="pain-pill-v6" style="margin-right:5px;">${esc(t)}</span>`).join('')}</td>
                  </tr>
                  <tr>
                    <th>主销售平台</th>
                    <td>${platforms.map((pl) => `<span class="plat-pill" style="margin-right:5px;">${esc(pl)}</span>`).join('')}</td>
                  </tr>
                  <tr>
                    <th>宣传可视化方向</th>
                    <td>
                      ${App.renderVisualHammerWidget ? App.renderVisualHammerWidget(item, { context: 'dossier', compact: false }) : ''}
                    </td>
                  </tr>
                  <tr>
                    <th>市场规模 & 增速</th>
                    <td>
                      ${marketLevelBadge(item.market?.level)} <strong style="color:var(--fg);margin-left:4px;">${esc(item.market?.headline)}</strong>
                      <span style="color:var(--ok);font-weight:800;margin-left:8px;">${esc(item.market?.growthShort || item.market?.growth || '')}</span>
                      ${item.market?.formula ? `<div style="font-size:11.5px;color:var(--fg-muted);margin-top:3px;">测算口径：${esc(item.market.formula)}</div>` : ''}
                    </td>
                  </tr>
                  <tr>
                    <th>竞品参考链接</th>
                    <td>
                      <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;">
                        ${linksList.map((lk) => `
                          <a href="${esc(lk.url)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link" data-ref-link="1">🔗 ${esc(lk.title || item.refProduct.brandModel)} ↗</a>
                        `).join('')}
                        <span style="font-family:var(--font-mono);font-size:12px;color:var(--primary);font-weight:700;">海外/标杆价：${esc(item.refProduct?.priceDisplay || '')}</span>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <th>综合推荐理由</th>
                    <td>
                      <span class="fit-score-pill ${Number(item.fitScore) >= 90 ? 'is-s' : 'is-a'}" style="margin-right:6px;">${esc(tm.short)} · ${esc(item.fitScore)}分</span>
                      ${esc(item.brandFitSelfCheck || item.brandReason || item.recommendReason)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- MODULE 02: Floating Collectible PPT-Faithful Product Concept Card (100% Shared with Workspace 2!) -->
        <div class="v61-mod-hdr" id="optA-concept-anchor" style="margin-top:18px;">
          <div class="v61-mod-hdr-l">
            <span class="v61-mod-num">02</span>
            <strong class="v61-mod-title">消费者《产品概念卡》（悬浮卡片 · 与意向深化库 100% 同源复用）</strong>
            <span class="v61-mod-summary">严格对标标准化用研 PPT 格式，100% 纯消费者口吻 + 实拍/结构拆解双图，直接检验能不能卖动用户。</span>
          </div>
          <div style="display:flex;gap:7px;">
            <button type="button" class="btn-outline" data-jump-intent-concept="${esc(item.id)}" style="padding:4px 10px;font-size:11.5px;">✎ 进入意向深化台编辑</button>
            <button type="button" class="btn-primary" data-export-single-prd="${esc(item.id)}" style="padding:4px 11px;font-size:11.5px;">⬇ 导出本品概念卡 HTML</button>
          </div>
        </div>

        ${App.renderFloatingConceptCard ? App.renderFloatingConceptCard(item, { cornerBadge: '✨ 悬浮收藏级 · 产品概念卡' }) : ''}

        <!-- Bottom Quick Prev/Next Footer -->
        <div class="sku-bottom-pager">
          <button type="button" class="btn-outline" data-pick-card-id="${esc(prevId)}">← 上一款：${esc(filtered[(curIdx - 1 + total) % total]?.shortName || '')}</button>
          <span style="font-size:12px;color:var(--fg-muted);font-family:var(--font-mono);">${curIdx + 1} / ${total}</span>
          <button type="button" class="btn-primary" data-pick-card-id="${esc(nextId)}">下一款：${esc(filtered[(curIdx + 1) % total]?.shortName || '')} →</button>
        </div>
      </div>
    `;
  }

  /* Kept as named export for backward-compat tests */
  function renderProductCard(item) {
    return renderSingleProductDossier(item, [item], 0);
  }

  function sortTableItems(items) {
    if (state.tableSortKey === 'default') return items;
    const copy = items.slice();
    const dir = state.tableSortDir === 'asc' ? 1 : -1;
    copy.sort((a, b) => {
      if (state.tableSortKey === 'market') return ((Number(a.market?.numericRMB) || 0) - (Number(b.market?.numericRMB) || 0)) * dir;
      if (state.tableSortKey === 'price') return ((Number(a.recommendedPriceRMB) || 0) - (Number(b.recommendedPriceRMB) || 0)) * dir;
      return 0;
    });
    return copy;
  }

  function render11ColTable(filtered) {
    const isCompact = state.tableColPreset === 'compact';
    const sorted = sortTableItems(filtered);
    const sortInd = (key) => {
      if (state.tableSortKey !== key) return '<span class="sort-pill">⇅</span>';
      return `<span class="sort-pill">${state.tableSortDir === 'desc' ? '↓降序' : '↑升序'}</span>`;
    };

    const rows = sorted.map((it) => {
      const tMeta = TIER_META[it.tier] || TIER_META.MAIN;
      const inIntent = isInIntentPool(it.id);
      const ls = it.listSummary || {};
      const cb = it.categoryBreakthrough || {};
      const mem = it.visualHammer?.memoryAnchor || {};
      const rUrl = getRefUrl(it);

      return `
        <tr>
          <td class="col-frozen">
            <div style="display:flex;gap:8px;align-items:flex-start;">
              <img src="${esc(it.refProduct.image)}" alt="${esc(it.shortName)}" data-open-detail="${esc(it.id)}"
                   style="width:38px;height:38px;object-fit:contain;background:#fff;border:1px solid var(--border);border-radius:7px;padding:2px;cursor:pointer;flex-shrink:0;" />
              <div style="min-width:0;">
                <div style="font-weight:800;color:var(--fg);cursor:pointer;line-height:1.3;margin-bottom:2px;" data-open-detail="${esc(it.id)}">
                  ${highlightMatch(it.shortName || it.name)}
                </div>
                <div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;">
                  <span class="tier-badge ${tMeta.cls}" style="font-size:10px;padding:1px 5px;">${esc(tMeta.short)}</span>
                  ${it.isIteration ? '<span class="iter-pill-v6">迭代</span>' : ''}
                  ${renderFitBadge(it.fitScore)}
                  <button type="button" class="intent-btn ${inIntent ? 'active' : ''}" data-toggle-intent="${esc(it.id)}" style="font-size:10px;padding:1px 6px;">
                    ${inIntent ? '★意向' : '☆加入'}
                  </button>
                </div>
              </div>
            </div>
          </td>
          <td>
            <div style="font-weight:700;color:var(--fg);">${esc(it.primaryBrand)} ${renderTechDiffBadge(it.techDifficulty)}</div>
            <div style="font-family:var(--font-mono);font-size:12px;font-weight:800;color:var(--primary);margin-top:2px;">规划价 ¥${Number(it.recommendedPriceRMB || 0).toLocaleString()}</div>
            <div style="font-size:11px;color:var(--fg-muted);">${esc(it.channelTrack)}</div>
          </td>
          <td>
            ${rUrl
              ? `<a href="${esc(rUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link" data-ref-link="1">🔗 ${esc(it.refProduct.brandModel)} ↗</a>`
              : `<div style="font-weight:700;">${esc(it.refProduct.brandModel)}</div>`}
            <div style="font-family:var(--font-mono);font-size:11.5px;color:var(--primary);font-weight:700;margin-top:2px;">${esc(it.refProduct.priceDisplay)}</div>
          </td>
          <td>
            <div style="margin-bottom:3px;"><span class="pain-pill-v6">${esc(it.painPointTag || it.recommendReasonTag)}</span></div>
            <div>${highlightMatch(it.recommendReason || it.briefReason)}</div>
          </td>
          ${isCompact ? '' : `<td><span class="tech-pill">${esc(it.primaryTechType)}</span><div style="margin-top:3px;font-size:11px;">${esc(it.subCategory)}</div></td>`}
          ${isCompact ? '' : `<td>${esc(ls.designAndUsage)}</td>`}
          <td>${esc(ls.targetAudienceShort)}</td>
          <td>
            <div style="font-weight:700;color:var(--primary);">🎬 ${esc(mem.symbol)}</div>
            <div style="font-size:11px;color:var(--fg-secondary);margin-top:2px;">${esc(mem.sellingPoint)}</div>
          </td>
          <td>
            <div style="font-weight:800;color:var(--ok);">${esc(ls.growthRate)}</div>
            <div style="font-size:11px;color:var(--fg-muted);margin-top:2px;">可切 ≈${esc(it.market.numericRMB)} 亿¥</div>
          </td>
          ${isCompact ? '' : `<td><span class="rec-pill rec-协同推荐">${esc(ls.userDemandLevel)}</span><div style="margin-top:3px;font-size:11px;">${esc(ls.userDemandNote)}</div></td>`}
          <td>
            <div style="font-weight:700;color:var(--primary);">新物种：${esc(cb.newSpecies)}</div>
            <div style="font-size:11px;color:var(--fg-muted);margin-top:2px;">攻克：${esc(it.techToCrack)}</div>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="full-table-shell" id="catalog-list-shell">
        <div style="padding:8px 14px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;background:var(--surface-subtle);">
          <span style="font-size:12px;color:var(--fg-secondary);">
            <strong>11 维全景比品总表（下滑表头置顶 + 首列冻结）</strong>
          </span>
          <div class="uf-seg">
            <button type="button" class="uf-seg-btn ${!isCompact ? 'active' : ''}" data-col-preset="full">11列全维</button>
            <button type="button" class="uf-seg-btn ${isCompact ? 'active' : ''}" data-col-preset="compact">8列精简</button>
          </div>
        </div>
        <div class="full-table-scroll" id="catalog-table-scroll">
          <table class="full-table" id="catalog-full-table">
            <thead>
              <tr>
                <th class="col-frozen" style="min-width:255px;">📌 冻结首列：机会新品 (${sorted.length}款)</th>
                <th style="min-width:165px;"><button type="button" class="sort-th-btn" data-table-sort="price">品牌 & 规划价 ${sortInd('price')}</button></th>
                <th style="min-width:180px;">对标标杆原品</th>
                <th style="min-width:230px;">痛点与推荐理由</th>
                ${isCompact ? '' : '<th style="min-width:135px;">技术与品类</th>'}
                ${isCompact ? '' : '<th style="min-width:195px;">形态与使用</th>'}
                <th style="min-width:175px;">目标人群</th>
                <th style="min-width:190px;">🎬 营销可视化</th>
                <th style="min-width:135px;"><button type="button" class="sort-th-btn" data-table-sort="market">增速与规模 ${sortInd('market')}</button></th>
                ${isCompact ? '' : '<th style="min-width:150px;">需求强弱</th>'}
                <th style="min-width:230px;">品类破界与攻克点</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
      <div id="list-sticky-thead-dock" class="sticky-thead-dock"></div>
    `;
  }

  function syncListStickyHeader() {
    if (typeof document === 'undefined') return;
    const dock = document.getElementById('list-sticky-thead-dock');
    const scrollWrap = document.getElementById('catalog-table-scroll');
    const table = document.getElementById('catalog-full-table');
    if (!dock || !scrollWrap || !table || !table.querySelector || state.workspace !== 'catalog' || state.viewMode !== 'table') {
      if (dock && dock.classList) dock.classList.remove('visible');
      return;
    }
    const thead = table.querySelector('thead');
    const tbody = table.querySelector('tbody');
    if (!thead || !tbody) return;
    const topbar = document.querySelector('.topbar');
    const stickyBar = document.getElementById('global-sticky-bar');
    const topbarBottom = topbar ? topbar.getBoundingClientRect().bottom : 60;
    const stickyVisible = Boolean(stickyBar && stickyBar.classList.contains('visible'));
    const stickyBarH = stickyVisible ? (stickyBar.offsetHeight || stickyBar.getBoundingClientRect().height || 0) : 0;
    const lockTop = Math.max(0, Math.floor(topbarBottom + stickyBarH) - 2);
    const theadRect = thead.getBoundingClientRect();
    const tbodyRect = tbody.getBoundingClientRect();
    const wrapRect = scrollWrap.getBoundingClientRect();
    if (!(theadRect.top < lockTop && tbodyRect.bottom > lockTop + 48)) {
      dock.classList.remove('visible');
      return;
    }
    const origThs = Array.from(thead.querySelectorAll('th'));
    const totalW = Math.round(table.getBoundingClientRect().width);
    const firstTh = origThs[0];
    const firstW = firstTh ? Math.round(firstTh.getBoundingClientRect().width) : 255;
    const thHtml = origThs.map((th) => {
      const w = Math.round(th.getBoundingClientRect().width);
      const cls = th.classList.contains('col-frozen') ? ' class="col-frozen"' : '';
      return `<th${cls} style="width:${w}px;min-width:${w}px;max-width:${w}px;">${th.innerHTML}</th>`;
    }).join('');
    dock.style.top = `${lockTop}px`;
    dock.style.left = `${Math.round(wrapRect.left)}px`;
    dock.style.width = `${Math.round(wrapRect.width)}px`;
    const sig = `${origThs.length}|${state.tableSortKey}|${state.tableSortDir}|${totalW}|${firstW}`;
    if (dock.getAttribute('data-sig') !== sig) {
      dock.setAttribute('data-sig', sig);
      const frozenHtml = firstTh ? `<div class="sticky-thead-frozen" style="width:${firstW}px;">${firstTh.innerHTML}</div>` : '';
      dock.innerHTML = `${frozenHtml}<div class="sticky-thead-inner" style="width:${totalW}px;"><table><thead><tr>${thHtml}</tr></thead></table></div>`;
    }
    const inner = dock.querySelector('.sticky-thead-inner');
    if (inner) inner.style.transform = `translateX(${-scrollWrap.scrollLeft}px)`;
    dock.classList.add('visible');
  }

  function exportBlindReviewCSV() {
    const candidates = filterCatalogProducts().filter((p) => !isInIntentPool(p.id));
    if (!candidates.length) {
      App.showToast('当前筛选下没有待盲审候选品');
      return;
    }
    const headers = ['品名', '归属品牌', '业务定位', '寻源方向', '规划价(RMB)', '国内可切盘(亿)', '匹配分', '痛点短标', '一句话推荐理由', '对标原品'];
    const escCsv = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const lines = [headers.map(escCsv).join(',')].concat(
      candidates.map((p) => [
        p.shortName || p.name, p.primaryBrand, TIER_META[p.tier]?.short || p.tier, p.channelTrack,
        p.recommendedPriceRMB, p.market?.numericRMB, p.fitScore, p.painPointTag, p.briefReason, p.refProduct?.brandModel
      ].map(escCsv).join(','))
    );
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' }));
    a.download = `ulike_blind_review_${candidates.length}_v6.0.csv`;
    a.click();
    App.showToast(`已导出 ${candidates.length} 款待盲审 CSV 表`);
  }

  function openPrelaunchModal() {
    const backdrop = document.getElementById('prelaunch-modal-backdrop');
    const mount = document.getElementById('prelaunch-modal-mount');
    if (!backdrop || !mount) return;
    const list = BUNDLE.prelaunchWatchlist || BUNDLE.industryIntel?.prelaunchWatchlist || [];
    mount.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:10px;">
        ${list.map((it, idx) => `
          <div class="panel-card" style="padding:12px 15px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px;">
              <div><span class="tier-badge tier-NEW_TRACK" style="margin-right:6px;">追踪 0${idx + 1}</span><strong>${esc(it.name)}</strong></div>
              <span class="period-chip">最近核查：${esc(it.lastChecked || '2026-12-19')}</span>
            </div>
            <div style="font-size:12.5px;color:var(--fg-secondary);line-height:1.5;margin-bottom:6px;">${esc(it.reason)}</div>
            <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--fg-muted);flex-wrap:wrap;gap:6px;">
              <span>预计上市：<strong style="color:var(--primary);">${esc(it.expectedLaunch)}</strong> · ${esc(it.verifyStatus)}</span>
              ${it.sourceUrl ? `<a href="${esc(it.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link">🔗 ${esc(it.sourceName || '信源')} ↗</a>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    `;
    backdrop.classList.add('open');
  }

  function closePrelaunchModal() {
    document.getElementById('prelaunch-modal-backdrop')?.classList.remove('open');
  }

  function renderResultsBodyHtml(filtered) {
    if (!filtered.length) {
      return `
        <div class="panel-card" style="text-align:center;padding:48px 20px;">
          <div style="font-size:16px;font-weight:800;margin-bottom:6px;">当前筛选条件下暂无匹配新品</div>
          <p style="color:var(--fg-muted);margin-bottom:14px;">请调整条件，或一键恢复全部 ${PRODUCTS.length} 款机会新品。</p>
          <button type="button" class="btn-primary" id="btn-empty-reset">↺ 重置全部筛选</button>
        </div>
      `;
    }
    if (state.viewMode === 'drill_list') return renderDrillListView(filtered);
    if (state.viewMode === 'table') return render11ColTable(filtered);
    let curIdx = filtered.findIndex((p) => p.id === state.activeCardId);
    if (curIdx < 0) curIdx = 0;
    const curItem = filtered[curIdx];
    state.activeCardId = curItem.id;
    return renderSingleProductDossier(curItem, filtered, curIdx);
  }

  function bindTableHorizontalScrollSync() {
    const scrollWrap = document.getElementById('catalog-table-scroll');
    if (scrollWrap && scrollWrap.dataset && !scrollWrap.dataset.syncBound) {
      scrollWrap.dataset.syncBound = '1';
      scrollWrap.addEventListener('scroll', syncListStickyHeader, { passive: true });
    }
  }

  function renderCatalogSearchResultsOnly() {
    const filtered = filterCatalogProducts();
    state.currentFilteredIds = filtered.map((p) => p.id);
    const activeEl = document.activeElement;
    const isTypingStickySearch = Boolean(activeEl && activeEl.getAttribute && activeEl.getAttribute('data-sticky-search-input') === '1');
    const resultsSlot = document.getElementById('catalog-results-mount');
    if (resultsSlot) {
      resultsSlot.innerHTML = renderResultsBodyHtml(filtered);
      bindTableHorizontalScrollSync();
    }
    if (!isTypingStickySearch) {
      renderGlobalStickyBar(filtered);
    }
    const totalPoolRMB = filtered.reduce((acc, p) => acc + (Number(p.market?.numericRMB) || 0), 0).toFixed(1);
    document.querySelectorAll('[data-catalog-hit-badge]').forEach((el) => {
      el.innerHTML = `命中 <strong style="color:var(--fg);">${filtered.length}</strong> / ${PRODUCTS.length} 款 · 可切盘 <strong style="color:var(--primary);">≈${totalPoolRMB}亿¥</strong>`;
    });
    document.querySelectorAll('[data-sticky-hit-count]').forEach((el) => {
      el.innerHTML = `命中 <strong style="color:var(--primary);">${filtered.length}</strong> / ${PRODUCTS.length} 款`;
    });
    document.querySelectorAll('input[data-global-search-input], input[data-sticky-search-input]').forEach((inp) => {
      if (inp !== activeEl && inp.value !== state.search) inp.value = state.search;
    });
    syncListStickyHeader();
  }

  function renderCatalogWorkspace() {
    const activeEl = document.activeElement;
    const focusRole = activeEl && activeEl.getAttribute
      ? (activeEl.getAttribute('data-global-search-input') ? 'global-search'
        : activeEl.getAttribute('data-sticky-search-input') ? 'sticky-search' : null)
      : null;
    const selStart = focusRole ? activeEl.selectionStart : null;
    const selEnd = focusRole ? activeEl.selectionEnd : null;

    const filtered = filterCatalogProducts();
    state.currentFilteredIds = filtered.map((p) => p.id);
    renderGlobalStickyBar(filtered);

    const root = document.getElementById('catalog-workspace-root');
    if (!root) return;
    root.innerHTML = `
      ${renderSingleRowFilterBar(filtered)}
      ${renderMacroOverview(filtered)}
      <div id="catalog-results-mount">${renderResultsBodyHtml(filtered)}</div>
    `;
    bindTableHorizontalScrollSync();
    syncListStickyHeader();

    if (focusRole) {
      const selector = focusRole === 'sticky-search' ? 'input[data-sticky-search-input="1"]' : 'input[data-global-search-input="1"]';
      const nextInp = document.querySelector(selector);
      if (nextInp) {
        nextInp.focus({ preventScroll: true });
        try { if (selStart != null) nextInp.setSelectionRange(selStart, selEnd); } catch (e) {}
      }
    }
  }

  App.filterCatalogProducts = filterCatalogProducts;
  App.renderProductCard = renderProductCard;
  App.renderCatalogSearchResultsOnly = renderCatalogSearchResultsOnly;
  App.renderCatalogWorkspace = renderCatalogWorkspace;
  App.syncListStickyHeader = syncListStickyHeader;
  App.openPrelaunchModal = openPrelaunchModal;
  App.closePrelaunchModal = closePrelaunchModal;
  App.exportBlindReviewCSV = exportBlindReviewCSV;
})(typeof window !== 'undefined' ? window : globalThis);
