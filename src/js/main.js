/* ==========================================================================
   Ulike Hub v4.0 — Main Controller, Event Delegation, Scroll-Sticky & Routing
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { BUNDLE, PRODUCTS, PRODUCT_MAP, state } = App;

  let isImeComposing = false;

  function syncTopNavCounts() {
    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    setTxt('nav-cnt-catalog', PRODUCTS.length);
    setTxt('nav-cnt-intent', App.getIntentPoolCount());
    setTxt('nav-cnt-intel', (BUNDLE.industryIntel?.items || []).length);

    const themeBtn = document.getElementById('btn-theme-toggle');
    if (themeBtn) {
      const isDark = state.theme === 'dark';
      themeBtn.innerHTML = isDark ? '☀️' : '🌙';
      themeBtn.setAttribute('title', isDark ? '切换为白天版主题' : '切换为黑夜版主题');
      themeBtn.setAttribute('aria-label', isDark ? '切换为白天版主题' : '切换为黑夜版主题');
    }

    const pkBar = document.getElementById('pk-bar');
    const pkCount = document.getElementById('pk-count');
    if (pkCount) pkCount.textContent = state.pkList.length;
    if (pkBar) pkBar.classList.toggle('show', state.pkList.length > 0);
  }

  function syncWorkspacePanelsUI() {
    document.querySelectorAll('.nav-tab[data-workspace]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-workspace') === state.workspace);
    });
    document.querySelectorAll('.workspace-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `ws-${state.workspace}`);
    });
    updateStickyBarVisibility();
  }

  function syncTopbarHeightVar() {
    const tb = document.querySelector('.topbar');
    const stickyEl = document.getElementById('global-sticky-bar');
    if (tb && document.documentElement) {
      const tbH = tb.offsetHeight || 58;
      const stickyVis = Boolean(stickyEl && stickyEl.classList.contains('visible'));
      const stH = stickyVis ? (stickyEl.offsetHeight || 40) : 0;
      document.documentElement.style.setProperty('--topbar-h', tbH + 'px');
      document.documentElement.style.setProperty('--catalog-thead-top', (tbH + stH) + 'px');
    }
  }

  function updateStickyBarVisibility() {
    const stickyEl = document.getElementById('global-sticky-bar');
    if (stickyEl) {
      const shouldShow =
        state.workspace === 'catalog' &&
        (global.scrollY || global.pageYOffset || 0) > 110;
      stickyEl.classList.toggle('visible', shouldShow);
      if (!shouldShow) {
        if (state.stickyMatrixExpanded) {
          state.stickyMatrixExpanded = false;
        }
        const pop = stickyEl.querySelector('.sticky-matrix-popover');
        if (pop) pop.remove();
      }
    }
    syncTopbarHeightVar();
    if (App.syncListStickyHeader) App.syncListStickyHeader();
  }

  function resetScrollToTableAnchorIfDeep() {
    const curY = global.scrollY || global.pageYOffset || 0;
    if (state.workspace === 'catalog' && curY > 155 && typeof global.scrollTo === 'function') {
      global.scrollTo({ top: 116, behavior: 'auto' });
      updateStickyBarVisibility();
    }
  }

  function renderActiveWorkspace() {
    syncTopNavCounts();
    syncWorkspacePanelsUI();

    if (state.workspace === 'catalog') {
      App.renderCatalogWorkspace();
    } else if (state.workspace === 'intent') {
      App.renderIntentWorkspace();
    } else if (state.workspace === 'strategy') {
      App.renderStrategyWorkspace();
    } else if (state.workspace === 'intel') {
      App.renderIntelWorkspace();
    }
    updateStickyBarVisibility();
  }

  function parseInitialHash() {
    const h = global.location ? global.location.hash : '';
    if (!h) return;
    if (h.startsWith('#snapshot=')) {
      if (App.tryHydrateShareSnapshot(h)) {
        setTimeout(() => App.showToast('已从团队分享链接同步意向库与视图状态'), 280);
      }
      return;
    }
    if (h.startsWith('#workspace=')) {
      const ws = h.replace('#workspace=', '').trim();
      if (['catalog', 'intent', 'strategy', 'intel'].includes(ws)) {
        state.workspace = ws;
      }
    } else if (h.startsWith('#product=') || h.startsWith('#concept=')) {
      const pid = decodeURIComponent(h.replace(/^#(product|concept)=/, '').trim());
      if (PRODUCT_MAP.has(pid)) {
        setTimeout(() => App.openDrawer(pid), 120);
      }
    } else if (h.startsWith('#period=')) {
      const perId = decodeURIComponent(h.replace('#period=', '').trim());
      state.workspace = 'catalog';
      state.period = perId;
    } else if (h === '#feishu') {
      setTimeout(() => App.openFeishuModal(), 150);
    }
  }

  function bindEvents() {
    global.addEventListener('scroll', updateStickyBarVisibility, { passive: true });
    global.addEventListener('resize', () => {
      syncTopbarHeightVar();
      if (App.syncListStickyHeader) App.syncListStickyHeader();
    }, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
      const tb = document.querySelector('.topbar');
      if (tb) new ResizeObserver(syncTopbarHeightVar).observe(tb);
    }

    document.addEventListener('compositionstart', () => { isImeComposing = true; });
    document.addEventListener('compositionend', (e) => {
      isImeComposing = false;
      handleDynamicInput(e.target);
    });

    function handleDynamicInput(t) {
      if (!t || !t.matches) return;
      if (t.matches('[data-global-search-input], [data-sticky-search-input]')) {
        state.search = t.value;
        App.renderCatalogSearchResultsOnly();
        return;
      }
      if (t.matches('[data-opptrack-search]')) {
        state.oppTrackQuery = t.value;
        App.renderCatalogSearchResultsOnly();
        return;
      }
      if (t.matches('[data-radar-search]')) {
        state.radarQuery = t.value;
        App.renderIntelWorkspace();
        return;
      }
      if (t.matches('[data-intent-search]')) {
        state.intentSearch = t.value;
        App.renderIntentWorkspace();
        return;
      }
      if (t.matches('[data-custom-iter-input]')) {
        state.customIterInput = t.value;
        return;
      }
      if (t.matches('[data-sample-bom]')) {
        App.updateSampleMeta(t.getAttribute('data-sample-bom'), { bom: t.value });
      } else if (t.matches('[data-sample-score]')) {
        App.updateSampleMeta(t.getAttribute('data-sample-score'), { score: t.value });
      } else if (t.matches('[data-note-id]')) {
        App.setNote(t.getAttribute('data-note-id'), t.value);
      } else if (t.matches('[data-prd-field]')) {
        const pid = t.getAttribute('data-prd-id');
        const field = t.getAttribute('data-prd-field');
        App.updatePrdEdit(pid, { [field]: t.value });
      } else if (t.matches('[data-intent-recommender]')) {
        App.updateIntentMeta(t.getAttribute('data-intent-recommender'), { recommender: t.value });
      } else if (t.matches('[data-intent-reason]')) {
        App.updateIntentMeta(t.getAttribute('data-intent-reason'), { reason: t.value });
      } else if (t.matches('[data-intent-docurl]')) {
        App.updateIntentMeta(t.getAttribute('data-intent-docurl'), { docUrl: t.value });
      }
    }

    document.addEventListener('input', (e) => {
      if (isImeComposing) return;
      handleDynamicInput(e.target);
    });

    // Delegated Click Handling
    document.addEventListener('click', (e) => {
      const target = e.target;

      // 0. Clickable external benchmark product link inside cards/tables — open new tab without triggering drawer!
      if (target.closest('[data-ref-link]')) {
        e.stopPropagation();
        return;
      }

      // 0b. Click-outside dismissal for open SKU TOC popover or More Filters drawer
      if (state.cardTocOpen && !target.closest('[data-toggle-card-toc]') && !target.closest('.sku-toc-popover')) {
        state.cardTocOpen = false;
        App.renderCatalogSearchResultsOnly();
      }
      if (state.moreFiltersOpen && !target.closest('[data-toggle-more-filters]') && !target.closest('.uf-v6-more-pop')) {
        state.moreFiltersOpen = false;
        renderActiveWorkspace();
      }

      // 1. Intent star toggle (intercept BEFORE open-detail!)
      const intentBtn = target.closest('[data-toggle-intent]');
      if (intentBtn) {
        e.stopPropagation();
        const pid = intentBtn.getAttribute('data-toggle-intent');
        const added = App.toggleIntentQuick(pid);
        const prod = PRODUCT_MAP.get(pid);
        App.showToast(added
          ? `★ 已加入意向深化库：${prod ? prod.name : pid}`
          : `已移出意向深化库：${prod ? prod.name : pid}`
        );
        renderActiveWorkspace();
        if (state.activeDrawerId === pid) App.openDrawer(pid);
        return;
      }

      // 2. Single-product One-Pager PRD & Visual Hammer Export
      const expPrdBtn = target.closest('[data-export-single-prd]');
      if (expPrdBtn) {
        const pid = expPrdBtn.getAttribute('data-export-single-prd');
        App.exportSinglePrdProposalHtml(pid);
        return;
      }

      // 2b. Jump directly to Intent Workbench PPT Concept Card for a given SKU
      const jumpIntentBtn = target.closest('[data-jump-intent-concept]');
      if (jumpIntentBtn) {
        e.stopPropagation();
        const pid = jumpIntentBtn.getAttribute('data-jump-intent-concept');
        if (!App.isInIntentPool(pid)) {
          App.setStage(pid, 'intent');
        }
        App.closeDrawer();
        state.intentSelectedId = pid;
        state.intentViewMode = 'focus';
        state.intentSubTab = 'concept';
        state.workspace = 'intent';
        renderActiveWorkspace();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        App.showToast('已打开该品的标准《产品概念卡》');
        return;
      }

      // v6.1 Option A 1-Screen-1-Product SKU Navigator, TOC & Iteration Dedicated Concept Card
      if (target.closest('[data-toggle-card-toc]')) {
        state.cardTocOpen = !state.cardTocOpen;
        App.renderCatalogSearchResultsOnly();
        return;
      }
      const pickCardBtn = target.closest('[data-pick-card-id]');
      if (pickCardBtn) {
        state.activeCardId = pickCardBtn.getAttribute('data-pick-card-id');
        state.cardTocOpen = false;
        App.renderCatalogSearchResultsOnly();
        if (typeof window !== 'undefined' && window.scrollTo) {
          window.scrollTo(0, 0);
        }
        updateStickyBarVisibility();
        return;
      }
      const openOptABtn = target.closest('[data-open-optA]');
      if (openOptABtn) {
        e.stopPropagation();
        const pid = openOptABtn.getAttribute('data-open-optA');
        if (state.workspace === 'catalog' && state.viewMode === 'drill_list') {
          state.lastListScrollY = (global.scrollY || global.pageYOffset || 0);
          state.returnHighlightId = pid;
        }
        if (App.closeDrawer) App.closeDrawer();
        state.workspace = 'catalog';
        state.activeCardId = pid;
        state.viewMode = 'grid';
        state.cardTocOpen = false;
        renderActiveWorkspace();
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      if (target.closest('[data-back-to-list]')) {
        state.viewMode = 'drill_list';
        state.returnHighlightId = state.activeCardId || state.returnHighlightId;
        state.cardTocOpen = false;
        renderActiveWorkspace();
        const savedY = Number(state.lastListScrollY || 0);
        window.scrollTo({ top: savedY, behavior: 'auto' });
        updateStickyBarVisibility();
        return;
      }
      if (target.closest('[data-scroll-to-concept]')) {
        const anc = document.getElementById('optA-concept-anchor');
        if (anc && anc.scrollIntoView) anc.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const iterConceptBtn = target.closest('[data-open-iter-concept]');
      if (iterConceptBtn) {
        const parts = String(iterConceptBtn.getAttribute('data-open-iter-concept') || '').split('::');
        const treeId = parts[0];
        const dirIdx = Number(parts[1] || 0);
        const trees = BUNDLE.iterationTrees || BUNDLE.industryIntel?.iterationTrees || [];
        const tr = trees.find((x) => x.id === treeId);
        const dir = tr && tr.directions && tr.directions[dirIdx];
        if (dir && dir.directionConceptCard && App.openStandaloneConceptModal) {
          App.openStandaloneConceptModal(dir.directionConceptCard);
        }
        return;
      }

      // v6.1 1-Row Filter More Popover, Product Iteration Tree & Custom Simulator
      if (target.closest('[data-toggle-more-filters]')) {
        state.moreFiltersOpen = !state.moreFiltersOpen;
        renderActiveWorkspace();
        return;
      }
      const flipBtn = target.closest('[data-flip-card]');
      if (flipBtn) {
        e.stopPropagation();
        const cid = flipBtn.getAttribute('data-flip-card');
        state.flippedCardIds[cid] = !state.flippedCardIds[cid];
        const wrap = document.querySelector(`.flip-card-wrap[data-card-id="${cid}"]`);
        if (wrap) wrap.classList.toggle('is-flipped', Boolean(state.flippedCardIds[cid]));
        else App.renderCatalogSearchResultsOnly();
        return;
      }
      const iterBrandBtn = target.closest('[data-iter-brand]');
      if (iterBrandBtn) {
        state.iterBrand = iterBrandBtn.getAttribute('data-iter-brand');
        const trees = BUNDLE.iterationTrees || BUNDLE.industryIntel?.iterationTrees || [];
        const firstForBrand = trees.find((x) => x.brand === state.iterBrand);
        if (firstForBrand) state.iterTreeId = firstForBrand.id;
        state.customIterResult = null;
        App.renderStrategyWorkspace();
        return;
      }
      const iterTreeBtn = target.closest('[data-iter-tree]');
      if (iterTreeBtn) {
        state.iterTreeId = iterTreeBtn.getAttribute('data-iter-tree');
        state.customIterResult = null;
        App.renderStrategyWorkspace();
        return;
      }
      const fillCustomBtn = target.closest('[data-fill-custom-iter]');
      if (fillCustomBtn) {
        state.customIterInput = fillCustomBtn.getAttribute('data-fill-custom-iter') || '';
        const trees = BUNDLE.iterationTrees || BUNDLE.industryIntel?.iterationTrees || [];
        const activeTree = trees.find((x) => x.id === state.iterTreeId) || trees[0];
        if (activeTree && App.generateCustomIterationSuggestion) {
          state.customIterResult = { treeId: activeTree.id, data: App.generateCustomIterationSuggestion(activeTree, state.customIterInput) };
        }
        App.renderStrategyWorkspace();
        return;
      }
      if (target.closest('[data-run-custom-iter]')) {
        const inp = document.querySelector('[data-custom-iter-input="1"]');
        const val = (inp ? inp.value : state.customIterInput || '').trim();
        state.customIterInput = val;
        if (!val) {
          App.showToast('请先输入自定义升级方向构想，或点击右侧“填入示例构想”');
          return;
        }
        const trees = BUNDLE.iterationTrees || BUNDLE.industryIntel?.iterationTrees || [];
        const activeTree = trees.find((x) => x.id === state.iterTreeId) || trees[0];
        if (activeTree && App.generateCustomIterationSuggestion) {
          state.customIterResult = { treeId: activeTree.id, data: App.generateCustomIterationSuggestion(activeTree, val) };
          App.renderStrategyWorkspace();
          App.showToast('已生成自定义升级方向参考方案');
        }
        return;
      }
      if (target.closest('[data-open-feishu-modal]')) {
        App.openFeishuModal();
        return;
      }

      // 2c. v5.0 Strategic Zones, Prelaunch Modal, High-Fit, Blind Review & Export
      const zoneBtn = target.closest('[data-zone-filter]');
      if (zoneBtn) {
        const z = zoneBtn.getAttribute('data-zone-filter');
        state.activeZone = state.activeZone === z ? 'ALL' : z;
        renderActiveWorkspace();
        return;
      }
      if (target.closest('[data-open-prelaunch]')) {
        if (App.openPrelaunchModal) App.openPrelaunchModal();
        return;
      }
      if (target.closest('#prelaunch-modal-close') || target.id === 'prelaunch-modal-backdrop') {
        if (App.closePrelaunchModal) App.closePrelaunchModal();
        return;
      }
      if (target.closest('[data-toggle-highfit]')) {
        state.onlyHighFit = !state.onlyHighFit;
        renderActiveWorkspace();
        return;
      }
      if (target.closest('[data-toggle-hide-intent]')) {
        state.hideIntentItems = !state.hideIntentItems;
        renderActiveWorkspace();
        return;
      }
      if (target.closest('[data-export-blind-review]')) {
        if (App.exportBlindReviewCSV) App.exportBlindReviewCSV();
        return;
      }

      // 3. Toggle Online PRD / Visual Hammer Editing in Intent Workbench
      const editPrdBtn = target.closest('[data-toggle-prd-edit]');
      if (editPrdBtn) {
        const pid = editPrdBtn.getAttribute('data-toggle-prd-edit');
        state.editingPrdId = state.editingPrdId === pid ? null : pid;
        App.renderIntentWorkspace();
        if (!state.editingPrdId) App.showToast('已保存 PRD 与记忆点视觉锤微调内容');
        return;
      }

      // 4. Filter Layout Switch (back-compat)
      const flBtn = target.closest('[data-filter-layout]');
      if (flBtn) {
        const nextLayout = flBtn.getAttribute('data-filter-layout');
        App.setFilterLayout(nextLayout);
        renderActiveWorkspace();
        return;
      }

      // 5. Sticky Bar Popover Toggle, Scroll Top & Single Crumb Delete
      if (target.closest('[data-toggle-sticky-matrix]')) {
        state.stickyMatrixExpanded = !state.stickyMatrixExpanded;
        App.renderCatalogWorkspace();
        return;
      }
      if (target.closest('[data-scroll-top]')) {
        if (state.stickyMatrixExpanded) {
          state.stickyMatrixExpanded = false;
          App.renderCatalogWorkspace();
        }
        const stickyEl = document.getElementById('global-sticky-bar');
        if (stickyEl) stickyEl.classList.remove('visible');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const clearSingle = target.closest('[data-clear-single]');
      if (clearSingle) {
        App.clearSingleFilter(clearSingle.getAttribute('data-clear-single'));
        renderActiveWorkspace();
        return;
      }

      // 6. Hot Search Keyword Pill
      const hotKw = target.closest('[data-hot-kw]');
      if (hotKw) {
        const q = hotKw.getAttribute('data-hot-kw');
        state.search = state.search === q ? '' : q;
        renderActiveWorkspace();
        return;
      }

      // 7. Catalog Primary Lens (`opp_track` | `brand_camp` | `flat`)
      const lensBtn = target.closest('[data-catalog-lens]');
      if (lensBtn) {
        App.setCatalogLens(lensBtn.getAttribute('data-catalog-lens'));
        renderActiveWorkspace();
        return;
      }

      // 8. Opportunity Track & Brand Selection
      const campBtn = target.closest('[data-opptrack-camp]');
      if (campBtn) {
        const nextCamp = campBtn.getAttribute('data-opptrack-camp');
        state.oppTrackCamp = nextCamp;
        if (nextCamp === 'ALL') state.selectedOppTrackId = 'ALL';
        renderActiveWorkspace();
        return;
      }
      const oppTrkBtn = target.closest('[data-select-opptrack]');
      if (oppTrkBtn) {
        const trkId = oppTrkBtn.getAttribute('data-select-opptrack');
        state.selectedOppTrackId = (state.selectedOppTrackId === trkId && trkId !== 'ALL') ? 'ALL' : trkId;
        state.catalogLens = 'opp_track';
        renderActiveWorkspace();
        return;
      }
      const bpBtn = target.closest('[data-select-brandprof]');
      if (bpBtn) {
        state.selectedBrandProfileId = bpBtn.getAttribute('data-select-brandprof');
        renderActiveWorkspace();
        return;
      }

      // 9. Multi-Facet Filter Pills (Period, 4 Consolidated Tiers, Brand, L1/L2 Categories, Tech, Sourcing Track)
      const periodBtn = target.closest('[data-period]');
      if (periodBtn) {
        const v = periodBtn.getAttribute('data-period');
        state.period = (state.period === v && v !== 'ALL') ? 'ALL' : v;
        renderActiveWorkspace();
        return;
      }
      const tierBtn = target.closest('[data-tier]');
      if (tierBtn) {
        const v = tierBtn.getAttribute('data-tier');
        state.tier = (state.tier === v && v !== 'ALL') ? 'ALL' : v;
        if (tierBtn.getAttribute('data-clear-period-if-all') === '1') {
          state.period = 'ALL';
          state.activeZone = 'ALL';
        }
        renderActiveWorkspace();
        return;
      }
      if (target.closest('[data-latest-batch]')) {
        const latestPid = (BUNDLE.taxonomy?.periods?.[0]?.id) || '2026-12-08-w3';
        state.period = state.period === latestPid ? 'ALL' : latestPid;
        renderActiveWorkspace();
        return;
      }
      if (target.closest('[data-toggle-spotlight]')) {
        state.spotlightExpanded = !state.spotlightExpanded;
        renderActiveWorkspace();
        return;
      }
      const drillSortBtn = target.closest('[data-drill-sort]');
      if (drillSortBtn) {
        e.stopPropagation();
        const prefix = drillSortBtn.getAttribute('data-drill-sort');
        const cur = state.catalogSort || 'fit_desc';
        if (prefix === 'price') {
          state.catalogSort = cur === 'price_asc' ? 'price_desc' : 'price_asc';
        } else if (prefix === 'market') {
          state.catalogSort = cur === 'market_desc' ? 'market_asc' : 'market_desc';
        } else {
          state.catalogSort = cur === 'fit_desc' ? 'fit_asc' : 'fit_desc';
        }
        renderActiveWorkspace();
        return;
      }
      const sortBtn = target.closest('[data-table-sort]');
      if (sortBtn) {
        const key = sortBtn.getAttribute('data-table-sort');
        if (state.tableSortKey === key) {
          state.tableSortDir = state.tableSortDir === 'desc' ? 'asc' : 'desc';
        } else {
          state.tableSortKey = key;
          state.tableSortDir = 'desc';
        }
        renderActiveWorkspace();
        return;
      }
      const brandBtn = target.closest('[data-brand]');
      if (brandBtn) {
        const v = brandBtn.getAttribute('data-brand');
        state.brand = (state.brand === v && v !== 'ALL') ? 'ALL' : v;
        renderActiveWorkspace();
        return;
      }
      if (target.closest('[data-clear-cats]')) {
        state.categoryGroup = 'ALL';
        state.subCategory = 'ALL';
        renderActiveWorkspace();
        return;
      }
      const catGrpBtn = target.closest('[data-cat-group]');
      if (catGrpBtn) {
        const g = catGrpBtn.getAttribute('data-cat-group');
        state.subCategory = 'ALL';
        state.categoryGroup = state.categoryGroup === g ? 'ALL' : g;
        renderActiveWorkspace();
        return;
      }
      const subBtn = target.closest('[data-subcat]');
      if (subBtn) {
        const sc = subBtn.getAttribute('data-subcat');
        if (sc === 'ALL') {
          state.subCategory = 'ALL';
        } else {
          state.subCategory = state.subCategory === sc ? 'ALL' : sc;
          if (state.subCategory !== 'ALL' && state.categoryGroup !== 'ALL') {
            const activeGrp = (BUNDLE.taxonomy?.categoryGroups || []).find((g) => g.groupName === state.categoryGroup);
            const belongs = activeGrp && (activeGrp.subCategories || []).some((s) => s.name === sc);
            if (!belongs) state.categoryGroup = 'ALL';
          }
        }
        renderActiveWorkspace();
        return;
      }
      const techBtn = target.closest('[data-tech]');
      if (techBtn) {
        const tc = techBtn.getAttribute('data-tech');
        state.techType = (state.techType === tc && tc !== 'ALL') ? 'ALL' : tc;
        renderActiveWorkspace();
        return;
      }
      const trkFilterBtn = target.closest('[data-track-filter]');
      if (trkFilterBtn) {
        const tr = trkFilterBtn.getAttribute('data-track-filter');
        state.track = (state.track === tr && tr !== 'ALL') ? 'ALL' : tr;
        renderActiveWorkspace();
        return;
      }
      if (target.closest('[data-clear-track-market]')) {
        state.track = 'ALL';
        state.marketLevel = 'ALL';
        renderActiveWorkspace();
        return;
      }

      // 10. Signal Upgrade & Macro Overview
      if (target.closest('[data-toggle-signal]')) {
        e.stopPropagation();
        state.onlySignalUpgrade = !state.onlySignalUpgrade;
        renderActiveWorkspace();
        return;
      }
      if (target.closest('[data-toggle-macro]')) {
        state.macroExpanded = !state.macroExpanded;
        renderActiveWorkspace();
        return;
      }
      const macroTech = target.closest('[data-macro-tech]');
      if (macroTech) {
        const tc = macroTech.getAttribute('data-macro-tech');
        state.techType = state.techType === tc ? 'ALL' : tc;
        renderActiveWorkspace();
        return;
      }

      // 11. Open Detail Drawer & v5.0 Drill-Down Row Toggle
      const detailTrigger = target.closest('[data-open-detail]');
      if (detailTrigger) {
        e.stopPropagation();
        App.openDrawer(detailTrigger.getAttribute('data-open-detail'));
        return;
      }
      const drillTrigger = target.closest('[data-toggle-drill]');
      if (drillTrigger) {
        const pid = drillTrigger.getAttribute('data-toggle-drill');
        state.expandedDrillId = state.expandedDrillId === pid ? null : pid;
        App.renderCatalogSearchResultsOnly();
        return;
      }

      // 12. Feishu Modal Interactions
      const feishuProd = target.closest('[data-feishu-open-prod]');
      if (feishuProd) {
        App.closeFeishuModal();
        App.openDrawer(feishuProd.getAttribute('data-feishu-open-prod'));
        return;
      }
      const feishuJump = target.closest('[data-feishu-jump]');
      if (feishuJump) {
        App.closeFeishuModal();
        const nextWs = feishuJump.getAttribute('data-feishu-jump');
        state.workspace = nextWs;
        if (nextWs === 'strategy') state.stratSubView = 'iteration';
        if (nextWs === 'intel') state.intelMode = 'longcycle';
        renderActiveWorkspace();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const feishuPeriodBtn = target.closest('[data-feishu-period]');
      if (feishuPeriodBtn) {
        state.feishuPeriod = feishuPeriodBtn.getAttribute('data-feishu-period');
        App.renderFeishuModalContent();
        return;
      }

      // 13. Workspace Top Tabs & Grid/Table Toggle
      const wsTab = target.closest('[data-workspace]');
      if (wsTab) {
        state.workspace = wsTab.getAttribute('data-workspace');
        state.cardTocOpen = false;
        state.moreFiltersOpen = false;
        const stickyEl = document.getElementById('global-sticky-bar');
        if (stickyEl) stickyEl.classList.remove('visible');
        window.scrollTo(0, 0);
        renderActiveWorkspace();
        return;
      }
      const viewBtn = target.closest('[data-view]');
      if (viewBtn) {
        state.viewMode = viewBtn.getAttribute('data-view');
        renderActiveWorkspace();
        return;
      }
      const colPresetBtn = target.closest('[data-col-preset]');
      if (colPresetBtn) {
        state.tableColPreset = colPresetBtn.getAttribute('data-col-preset');
        renderActiveWorkspace();
        return;
      }

      // 14. Intent Workspace Controls
      const intentViewBtn = target.closest('[data-intent-view]');
      if (intentViewBtn) {
        state.intentViewMode = intentViewBtn.getAttribute('data-intent-view');
        App.renderIntentWorkspace();
        return;
      }
      const intentSubTabBtn = target.closest('[data-intent-subtab]');
      if (intentSubTabBtn) {
        state.intentSubTab = intentSubTabBtn.getAttribute('data-intent-subtab');
        App.renderIntentWorkspace();
        return;
      }
      const intentStageBtn = target.closest('[data-intent-stage]');
      if (intentStageBtn) {
        state.intentStageFilter = intentStageBtn.getAttribute('data-intent-stage');
        App.renderIntentWorkspace();
        return;
      }
      const intentBrandBtn = target.closest('[data-intent-brand]');
      if (intentBrandBtn) {
        state.intentBrandFilter = intentBrandBtn.getAttribute('data-intent-brand');
        App.renderIntentWorkspace();
        return;
      }
      const intentFocusBtn = target.closest('[data-select-intent-focus]');
      if (intentFocusBtn) {
        state.intentSelectedId = intentFocusBtn.getAttribute('data-select-intent-focus');
        state.intentViewMode = 'focus';
        App.renderIntentWorkspace();
        return;
      }
      const intentActionBtn = target.closest('[data-intent-action]');
      if (intentActionBtn) {
        const act = intentActionBtn.getAttribute('data-intent-action');
        if (act === 'export-csv') App.exportIntentCSV();
        else if (act === 'export-md') App.exportIntentMarkdown();
        else if (act === 'reset-intent') {
          App.resetIntentBaseline();
          renderActiveWorkspace();
          App.showToast('已恢复初始 17 款意向立项基线');
        }
        return;
      }

      // 15. Strategy Panorama, Track x Price Band Product Map & Persona 24H Swimlane Controls
      const stratSubBtn = target.closest('[data-strat-subview]');
      if (stratSubBtn) {
        state.stratSubView = stratSubBtn.getAttribute('data-strat-subview');
        App.renderStrategyWorkspace();
        return;
      }
      if (target.closest('[data-strat-reset]')) {
        state.stratPeriod = 'ALL';
        state.stratBrand = 'ALL';
        state.stratCategory = 'ALL';
        state.stratTrack = 'ALL';
        state.stratTech = 'ALL';
        App.renderStrategyWorkspace();
        App.showToast('已重置战略气泡图筛选条件');
        return;
      }
      const bubbleNode = target.closest('[data-select-bubble]');
      if (bubbleNode) {
        state.selectedBubbleId = bubbleNode.getAttribute('data-select-bubble');
        App.renderStrategyWorkspace();
        return;
      }
      const stratBrandBtn = target.closest('[data-strat-brand]');
      if (stratBrandBtn) {
        state.stratBrand = stratBrandBtn.getAttribute('data-strat-brand');
        App.renderStrategyWorkspace();
        return;
      }
      const mapBrandBtn = target.closest('[data-map-brand]');
      if (mapBrandBtn) {
        state.mapBrandFilter = mapBrandBtn.getAttribute('data-map-brand');
        App.renderStrategyWorkspace();
        return;
      }
      const mapAxisBtn = target.closest('[data-map-axis]');
      if (mapAxisBtn) {
        state.mapAxisMode = mapAxisBtn.getAttribute('data-map-axis');
        App.renderStrategyWorkspace();
        return;
      }
      const roadmapBrandBtn = target.closest('[data-roadmap-brand]');
      if (roadmapBrandBtn) {
        state.roadmapBrand = roadmapBrandBtn.getAttribute('data-roadmap-brand');
        state.mapAxisMode = 'single_brand';
        App.renderStrategyWorkspace();
        return;
      }
      const jumpBrandBtn = target.closest('[data-jump-brand]');
      if (jumpBrandBtn) {
        const br = jumpBrandBtn.getAttribute('data-jump-brand');
        App.resetAllCatalogFilters();
        state.brand = br;
        state.workspace = 'catalog';
        renderActiveWorkspace();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        App.showToast(`已切换至总库查看 ${br} 规划新品`);
        return;
      }
      const mapStatusBtn = target.closest('[data-map-status]');
      if (mapStatusBtn) {
        state.mapStatusFilter = mapStatusBtn.getAttribute('data-map-status');
        App.renderStrategyWorkspace();
        return;
      }
      const mapNodeBtn = target.closest('[data-select-mapnode]');
      if (mapNodeBtn) {
        const key = mapNodeBtn.getAttribute('data-select-mapnode');
        state.selectedMapNodeKey = state.selectedMapNodeKey === key ? null : key;
        App.renderStrategyWorkspace();
        return;
      }
      if (target.closest('[data-clear-mapnode]')) {
        state.selectedMapNodeKey = null;
        App.renderStrategyWorkspace();
        return;
      }
      const jumpIterTreeBtn = target.closest('[data-jump-iter-tree]');
      if (jumpIterTreeBtn) {
        const tid = jumpIterTreeBtn.getAttribute('data-jump-iter-tree');
        const trees = BUNDLE.iterationTrees || BUNDLE.industryIntel?.iterationTrees || [];
        const tr = trees.find((x) => x.id === tid);
        if (tr) {
          state.iterBrand = tr.brand;
          state.iterTreeId = tr.id;
          state.customIterResult = null;
        }
        state.stratSubView = 'iteration';
        App.renderStrategyWorkspace();
        window.scrollTo(0, 0);
        return;
      }
      const scnTrackBtn = target.closest('[data-scn-track]');
      if (scnTrackBtn) {
        state.scenarioTrackFilter = scnTrackBtn.getAttribute('data-scn-track');
        App.renderStrategyWorkspace();
        return;
      }
      const jumpBaseMapBtn = target.closest('[data-jump-base-map]');
      if (jumpBaseMapBtn) {
        e.stopPropagation();
        const bid = jumpBaseMapBtn.getAttribute('data-jump-base-map');
        const baselines = BUNDLE.groupBaselineProducts || [];
        const bObj = baselines.find((x) => x.id === bid);
        if (bObj && bObj.brand) {
          state.roadmapBrand = bObj.brand;
          state.mapAxisMode = 'single_brand';
        }
        state.stratSubView = 'product_map';
        state.selectedMapNodeKey = `base:${bid}`;
        App.renderStrategyWorkspace();
        window.scrollTo(0, 0);
        App.showToast(`已定位至 ${bObj ? bObj.brand : ''} 现有品价格带卡位`);
        return;
      }
      const personaFilterBtn = target.closest('[data-persona-filter]');
      if (personaFilterBtn) {
        state.personaLaneFilter = personaFilterBtn.getAttribute('data-persona-filter');
        App.renderStrategyWorkspace();
        return;
      }
      const personaLaneEl = target.closest('[data-select-persona-lane]');
      if (personaLaneEl && !target.closest('[data-open-detail]') && !target.closest('[data-jump-base-map]')) {
        state.selectedPersonaLaneId = personaLaneEl.getAttribute('data-select-persona-lane');
        App.renderStrategyWorkspace();
        return;
      }
      const heatCell = target.closest('[data-heat-subcat]');
      if (heatCell) {
        const sc = heatCell.getAttribute('data-heat-subcat');
        const br = heatCell.getAttribute('data-heat-brand');
        App.resetAllCatalogFilters();
        state.subCategory = sc;
        state.brand = br;
        App.setCatalogLens('flat');
        state.workspace = 'catalog';
        renderActiveWorkspace();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        App.showToast(`已切换至总库筛选：${br} × ${sc}`);
        return;
      }

      // 16. Industry Intel & 10-Year Historical Long-Cycle Radar Controls
      const intelModeBtn = target.closest('[data-intel-mode]');
      if (intelModeBtn) {
        state.intelMode = intelModeBtn.getAttribute('data-intel-mode');
        App.renderIntelWorkspace();
        return;
      }
      const intelPeriodBtn = target.closest('[data-intel-period]');
      if (intelPeriodBtn) {
        state.intelPeriod = intelPeriodBtn.getAttribute('data-intel-period');
        App.renderIntelWorkspace();
        return;
      }
      const intelCatBtn = target.closest('[data-intel-cat]');
      if (intelCatBtn) {
        state.intelCategory = intelCatBtn.getAttribute('data-intel-cat');
        App.renderIntelWorkspace();
        return;
      }
      const intelTypeBtn = target.closest('[data-intel-type]');
      if (intelTypeBtn) {
        state.intelTypeFilter = intelTypeBtn.getAttribute('data-intel-type');
        App.renderIntelWorkspace();
        return;
      }
      const radarCatBtn = target.closest('[data-radar-cat]');
      if (radarCatBtn) {
        state.radarCategory = radarCatBtn.getAttribute('data-radar-cat');
        state.selectedRadarPointPeriodId = null;
        App.renderIntelWorkspace();
        return;
      }
      const radarTrkBtn = target.closest('[data-select-radartrack]');
      if (radarTrkBtn) {
        state.selectedRadarTrackId = radarTrkBtn.getAttribute('data-select-radartrack');
        state.selectedRadarPointPeriodId = null;
        App.renderIntelWorkspace();
        return;
      }

      // 17. Global Named Buttons
      if (
        target.closest('#btn-reset-filters') ||
        target.closest('#btn-empty-reset') ||
        target.closest('#btn-sticky-reset') ||
        target.closest('#btn-tree-reset')
      ) {
        App.resetAllCatalogFilters();
        renderActiveWorkspace();
        resetScrollToTableAnchorIfDeep();
        App.showToast('已重置全部筛选条件');
        return;
      }
      if (target.closest('#btn-theme-toggle')) {
        const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
        App.applyTheme(nextTheme);
        syncTopNavCounts();
        App.showToast(nextTheme === 'dark' ? '🌙 已切换至黑夜版深色护眼主题' : '☀️ 已切换至白天版高对比主题');
        return;
      }
      if (target.closest('#btn-open-feishu')) {
        App.openFeishuModal();
        return;
      }
      if (target.closest('#feishu-modal-close') || target.id === 'feishu-modal-backdrop') {
        App.closeFeishuModal();
        return;
      }
      if (target.closest('#btn-copy-snapshot')) {
        const snapHash = App.encodeShareSnapshot();
        const url = `${window.location.origin}${window.location.pathname}${snapHash}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(() => {
            App.showToast(`🔗 已复制含 ${App.getIntentPoolCount()} 款意向品的团队协同分享链接`);
          }).catch(() => App.showToast('复制链接失败，请检查浏览器权限'));
        }
        return;
      }
      if (target.closest('#btn-export-csv')) {
        App.exportIntentCSV();
        return;
      }
      if (target.closest('#btn-export-md')) {
        App.exportIntentMarkdown();
        return;
      }
      if (target.closest('#btn-reset-intent')) {
        App.resetPipelineDefault();
        state.intentStageFilter = 'ALL_POOL';
        state.intentBrandFilter = 'ALL';
        renderActiveWorkspace();
        App.showToast('已恢复初始 17 款已选意向新品基线');
        return;
      }
      if (target.closest('#drawer-close') || target.id === 'drawer-backdrop') {
        App.closeDrawer();
        return;
      }
      if (target.closest('#drawer-prev')) {
        App.stepDrawer(-1);
        return;
      }
      if (target.closest('#drawer-next')) {
        App.stepDrawer(1);
        return;
      }
      if (target.closest('#drawer-intent-btn')) {
        if (state.activeDrawerId) {
          const added = App.toggleIntentQuick(state.activeDrawerId);
          App.openDrawer(state.activeDrawerId);
          renderActiveWorkspace();
          App.showToast(added ? '★ 已加入意向立项深化库' : '已移出意向立项深化库');
        }
        return;
      }
      if (target.closest('#btn-open-pk')) {
        App.openPkModal();
        return;
      }
      if (target.closest('#btn-clear-pk')) {
        state.pkList = [];
        renderActiveWorkspace();
        return;
      }
      if (target.closest('#pk-modal-close') || target.id === 'pk-modal-backdrop') {
        document.getElementById('pk-modal-backdrop').classList.remove('open');
        return;
      }
    });

    // Delegated Change Handling (Unified Dropdowns + Strategy Matrix + Intent Stages + PK)
    document.addEventListener('change', (e) => {
      const t = e.target;
      if (!t || !t.matches) return;

      if (t.matches('[data-period-select], [data-select-period]')) {
        state.period = t.value;
        renderActiveWorkspace();
        resetScrollToTableAnchorIfDeep();
        return;
      }
      if (t.matches('[data-brand-select], [data-select-brand]')) {
        state.brand = t.value;
        renderActiveWorkspace();
        resetScrollToTableAnchorIfDeep();
        return;
      }
      if (t.matches('[data-select-tier]')) {
        state.tier = t.value;
        renderActiveWorkspace();
        resetScrollToTableAnchorIfDeep();
        return;
      }
      if (t.matches('[data-select-category-combo]')) {
        const val = t.value;
        if (val === 'ALL') {
          state.categoryGroup = 'ALL';
          state.subCategory = 'ALL';
        } else if (val.startsWith('grp:')) {
          state.categoryGroup = val.slice(4);
          state.subCategory = 'ALL';
        } else if (val.startsWith('sub:')) {
          state.categoryGroup = 'ALL';
          state.subCategory = val.slice(4);
        }
        renderActiveWorkspace();
        resetScrollToTableAnchorIfDeep();
        return;
      }
      if (t.matches('[data-opptrack-select], [data-select-opptrack-dd]')) {
        state.selectedOppTrackId = t.value;
        renderActiveWorkspace();
        resetScrollToTableAnchorIfDeep();
        return;
      }
      if (t.matches('[data-tech-select], [data-select-tech]')) {
        state.techType = t.value;
        renderActiveWorkspace();
        resetScrollToTableAnchorIfDeep();
        return;
      }
      if (t.matches('[data-track-select], [data-select-track]')) {
        state.track = t.value;
        renderActiveWorkspace();
        resetScrollToTableAnchorIfDeep();
        return;
      }
      if (t.matches('[data-market-select]')) {
        state.marketLevel = t.value;
        renderActiveWorkspace();
        return;
      }
      if (t.matches('[data-lens-select]')) {
        App.setCatalogLens(t.value);
        renderActiveWorkspace();
        return;
      }
      if (t.matches('[data-techdiff-select], [data-select-techdiff]')) {
        state.techDiffFilter = t.value;
        renderActiveWorkspace();
        return;
      }
      if (t.matches('[data-bucket-select], [data-select-tierbucket]')) {
        state.tierBucketFilter = t.value;
        renderActiveWorkspace();
        return;
      }
      if (t.matches('[data-catalog-sort], [data-select-sort]')) {
        state.catalogSort = t.value;
        renderActiveWorkspace();
        return;
      }

      // Strategy Panorama Dropdowns
      if (t.matches('[data-strat-period]')) {
        state.stratPeriod = t.value;
        App.renderStrategyWorkspace();
        return;
      }
      if (t.matches('[data-strat-cat]')) {
        state.stratCategory = t.value;
        App.renderStrategyWorkspace();
        return;
      }
      if (t.matches('[data-strat-track]')) {
        state.stratTrack = t.value;
        App.renderStrategyWorkspace();
        return;
      }
      if (t.matches('[data-strat-tech]')) {
        state.stratTech = t.value;
        App.renderStrategyWorkspace();
        return;
      }

      if (t.matches('[data-toggle-pk]')) {
        const pid = t.getAttribute('data-toggle-pk');
        if (t.checked) {
          if (state.pkList.length >= 4) {
            t.checked = false;
            App.showToast('最多支持同时并排 PK 4 款机会新品');
            return;
          }
          if (!state.pkList.includes(pid)) state.pkList.push(pid);
        } else {
          state.pkList = state.pkList.filter((x) => x !== pid);
        }
        syncTopNavCounts();
        return;
      }
      if (t.matches('[data-stage-select]')) {
        const pid = t.getAttribute('data-stage-select');
        App.setStage(pid, t.value);
        renderActiveWorkspace();
        App.showToast(`已更新立项阶段：${App.STAGE_META[t.value]?.label || '已移出'}`);
        return;
      }
      if (t.matches('[data-archive-reason]')) {
        const pid = t.getAttribute('data-archive-reason');
        App.updateSampleMeta(pid, { archiveReason: t.value });
        App.showToast('已保存淘汰避坑原因');
        return;
      }
    });

    // Keyboard Shortcuts ('/' focuses global search, Esc closes modals/drawer, Left/Right navigates drawer)
    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        if (e.key === 'Escape') e.target.blur();
        return;
      }

      if (e.key === '/' && state.workspace === 'catalog' && !state.activeDrawerId) {
        e.preventDefault();
        const stickyVis = document.getElementById('global-sticky-bar')?.classList.contains('visible');
        const inp = document.querySelector(stickyVis ? 'input[data-sticky-search-input="1"]' : 'input[data-global-search-input="1"]');
        if (inp) inp.focus();
        return;
      }

      if (e.key === 'Escape') {
        const lbOpen = document.getElementById('vh-lightbox-backdrop')?.classList.contains('open');
        const scOpen = document.getElementById('standalone-concept-backdrop')?.classList.contains('open');
        const prelaunchOpen = document.getElementById('prelaunch-modal-backdrop')?.classList.contains('open');
        const feishuOpen = document.getElementById('feishu-modal-backdrop')?.classList.contains('open');
        const pkOpen = document.getElementById('pk-modal-backdrop')?.classList.contains('open');
        if (lbOpen && App.closeLightboxImage) App.closeLightboxImage();
        else if (scOpen && App.closeStandaloneConceptModal) App.closeStandaloneConceptModal();
        else if (prelaunchOpen && App.closePrelaunchModal) App.closePrelaunchModal();
        else if (feishuOpen) App.closeFeishuModal();
        else if (pkOpen) document.getElementById('pk-modal-backdrop').classList.remove('open');
        else if (state.activeDrawerId) App.closeDrawer();
        else if (state.cardTocOpen) {
          state.cardTocOpen = false;
          App.renderCatalogSearchResultsOnly();
        } else if (state.stickyMatrixExpanded) {
          state.stickyMatrixExpanded = false;
          App.renderCatalogWorkspace();
        }
      } else if (state.activeDrawerId && e.key === 'ArrowLeft') {
        App.stepDrawer(-1);
      } else if (state.activeDrawerId && e.key === 'ArrowRight') {
        App.stepDrawer(1);
      } else if (state.workspace === 'catalog' && state.viewMode === 'grid' && !state.activeDrawerId && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        const ids = state.currentFilteredIds || [];
        if (ids.length > 1) {
          const cur = Math.max(0, ids.indexOf(state.activeCardId));
          const delta = e.key === 'ArrowRight' ? 1 : -1;
          state.activeCardId = ids[(cur + delta + ids.length) % ids.length];
          state.cardTocOpen = false;
          App.renderCatalogSearchResultsOnly();
        }
      }
    });
  }

  function bootstrap() {
    App.applyTheme(state.theme);
    parseInitialHash();
    bindEvents();
    renderActiveWorkspace();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(typeof window !== 'undefined' ? window : globalThis);
