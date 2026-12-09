/* ==========================================================================
   Ulike Hub v3.0 — Main Controller, Event Delegation, Hash Routing & Hydrator
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { BUNDLE, PRODUCTS, PRODUCT_MAP, state, esc } = App;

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

  function syncFilterControlsUI() {
    document.querySelectorAll('.nav-tab[data-workspace]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-workspace') === state.workspace);
    });
    document.querySelectorAll('.workspace-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `ws-${state.workspace}`);
    });

    document.querySelectorAll('.role-tab[data-role]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-role') === state.roleLens);
    });
    document.querySelectorAll('.tier-card[data-tier]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tier') === state.tier);
    });
    document.querySelectorAll('.brand-pill[data-brand]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-brand') === state.brand);
    });
    document.querySelectorAll('.view-btn[data-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-view') === state.viewMode);
    });

    const syncSelect = (id, val) => {
      const el = document.getElementById(id);
      if (el && el.value !== val) el.value = val;
    };
    syncSelect('f-period', state.period);
    syncSelect('f-tech', state.techType);
    syncSelect('f-track', state.track);
    syncSelect('f-market', state.marketLevel);
    const searchEl = document.getElementById('f-search');
    if (searchEl && searchEl.value !== state.search) searchEl.value = state.search;
  }

  function renderActiveWorkspace() {
    syncTopNavCounts();
    syncFilterControlsUI();

    if (state.workspace === 'catalog') {
      App.renderCatalogWorkspace();
    } else if (state.workspace === 'intent') {
      App.renderIntentWorkspace();
    } else if (state.workspace === 'strategy') {
      App.renderStrategyWorkspace();
    } else if (state.workspace === 'intel') {
      App.renderIntelWorkspace();
    }
  }

  function populateCatalogDropdowns() {
    const periodEl = document.getElementById('f-period');
    if (periodEl) {
      const periods = BUNDLE.taxonomy?.periods || [];
      periodEl.innerHTML =
        `<option value="ALL">全部期数 (${PRODUCTS.length}款)</option>` +
        periods.map((pr) => {
          const cnt = PRODUCTS.filter((p) => p.periodId === pr.id).length;
          return `<option value="${esc(pr.id)}">${esc(pr.label)} (${cnt}款)</option>`;
        }).join('');
    }

    const techEl = document.getElementById('f-tech');
    if (techEl) {
      const techs = BUNDLE.taxonomy?.techTypes || [];
      techEl.innerHTML =
        `<option value="ALL">6大技术类型：全部</option>` +
        techs.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('');
    }

    const trackEl = document.getElementById('f-track');
    if (trackEl) {
      const tracks = (BUNDLE.taxonomy?.channelTracks || []).map((t) => t.name);
      trackEl.innerHTML =
        `<option value="ALL">寻源方向：全部</option>` +
        tracks.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('');
    }
  }

  function resetCatalogFilters() {
    state.period = 'ALL';
    state.tier = 'ALL';
    state.brand = 'ALL';
    state.subCategory = 'ALL';
    state.techType = 'ALL';
    state.track = 'ALL';
    state.marketLevel = 'ALL';
    state.onlySignalUpgrade = false;
    state.search = '';
    renderActiveWorkspace();
  }

  function parseInitialHash() {
    const h = global.location ? global.location.hash : '';
    if (!h) return;
    if (h.startsWith('#snapshot=')) {
      if (App.tryHydrateShareSnapshot(h)) {
        setTimeout(() => App.showToast('已从团队分享链接同步意向库快照'), 280);
      }
      return;
    }
    if (h.startsWith('#workspace=')) {
      const ws = h.replace('#workspace=', '').trim();
      if (['catalog', 'intent', 'strategy', 'intel'].includes(ws)) {
        state.workspace = ws;
      }
    } else if (h === '#feishu') {
      setTimeout(() => App.openFeishuModal(), 150);
    }
  }

  function bindEvents() {
    // Direct select & search listeners
    const bindSelect = (id, key) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('change', (e) => {
          state[key] = e.target.value;
          renderActiveWorkspace();
        });
      }
    };
    bindSelect('f-period', 'period');
    bindSelect('f-tech', 'techType');
    bindSelect('f-track', 'track');
    bindSelect('f-market', 'marketLevel');

    const searchEl = document.getElementById('f-search');
    if (searchEl) {
      searchEl.addEventListener('input', (e) => {
        state.search = e.target.value.trim();
        renderActiveWorkspace();
      });
    }

    // Delegated click handling across entire app
    document.addEventListener('click', (e) => {
      const target = e.target;

      // 1. Intent star toggle (intercept BEFORE open-detail!)
      const intentBtn = target.closest('[data-toggle-intent]');
      if (intentBtn) {
        e.stopPropagation();
        const pid = intentBtn.getAttribute('data-toggle-intent');
        const added = App.toggleIntentQuick(pid);
        const prod = PRODUCT_MAP.get(pid);
        App.showToast(added
          ? `★ 已加入意向立项库：${prod ? prod.name.slice(0, 18) : pid}`
          : `已从意向立项库移出：${prod ? prod.name.slice(0, 18) : pid}`
        );
        renderActiveWorkspace();
        if (state.activeDrawerId === pid) App.openDrawer(pid);
        return;
      }

      // 2. Signal upgrade quick filter inside macro header (intercept BEFORE toggle-macro!)
      const sigBtn = target.closest('[data-toggle-signal]');
      if (sigBtn) {
        e.stopPropagation();
        state.onlySignalUpgrade = !state.onlySignalUpgrade;
        renderActiveWorkspace();
        return;
      }

      // 3. Macro overview expand/collapse
      const macroToggle = target.closest('[data-toggle-macro]');
      if (macroToggle) {
        state.macroExpanded = !state.macroExpanded;
        renderActiveWorkspace();
        return;
      }

      // 4. Macro bar quick filter clicks
      const macroSub = target.closest('[data-macro-subcat]');
      if (macroSub) {
        const sc = macroSub.getAttribute('data-macro-subcat');
        state.subCategory = state.subCategory === sc ? 'ALL' : sc;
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

      // 5. Open product detail drawer
      const detailTrigger = target.closest('[data-open-detail]');
      if (detailTrigger) {
        const pid = detailTrigger.getAttribute('data-open-detail');
        App.openDrawer(pid);
        return;
      }

      // 6. Feishu modal mini-product click -> open detail drawer
      const feishuProd = target.closest('[data-feishu-open-prod]');
      if (feishuProd) {
        const pid = feishuProd.getAttribute('data-feishu-open-prod');
        App.closeFeishuModal();
        App.openDrawer(pid);
        return;
      }

      // 7. Feishu modal CTA workspace jump
      const feishuJump = target.closest('[data-feishu-jump]');
      if (feishuJump) {
        const ws = feishuJump.getAttribute('data-feishu-jump');
        App.closeFeishuModal();
        state.workspace = ws;
        renderActiveWorkspace();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // 8. Feishu modal period switch
      const feishuPeriodBtn = target.closest('[data-feishu-period]');
      if (feishuPeriodBtn) {
        state.feishuPeriod = feishuPeriodBtn.getAttribute('data-feishu-period');
        App.renderFeishuModalContent();
        return;
      }

      // 9. Workspace top tabs
      const wsTab = target.closest('[data-workspace]');
      if (wsTab) {
        state.workspace = wsTab.getAttribute('data-workspace');
        renderActiveWorkspace();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // 10. Role perspective tabs
      const roleTab = target.closest('[data-role]');
      if (roleTab) {
        state.roleLens = roleTab.getAttribute('data-role');
        renderActiveWorkspace();
        return;
      }

      // 11. Tier strip cards
      const tierBtn = target.closest('[data-tier]');
      if (tierBtn) {
        const nextTier = tierBtn.getAttribute('data-tier');
        state.tier = (state.tier === nextTier && nextTier !== 'ALL') ? 'ALL' : nextTier;
        renderActiveWorkspace();
        return;
      }

      // 12. Sub-category counter chips
      const subBtn = target.closest('[data-subcat]');
      if (subBtn) {
        state.subCategory = subBtn.getAttribute('data-subcat');
        renderActiveWorkspace();
        return;
      }

      // 13. Catalog brand filter pills
      const brandBtn = target.closest('[data-brand]');
      if (brandBtn) {
        state.brand = brandBtn.getAttribute('data-brand');
        renderActiveWorkspace();
        return;
      }

      // 14. Grid vs 11-Col Table view toggle
      const viewBtn = target.closest('[data-view]');
      if (viewBtn) {
        state.viewMode = viewBtn.getAttribute('data-view');
        renderActiveWorkspace();
        return;
      }

      // 15. Table 11-col vs 8-col preset toggle
      const colPresetBtn = target.closest('[data-col-preset]');
      if (colPresetBtn) {
        state.tableColPreset = colPresetBtn.getAttribute('data-col-preset');
        renderActiveWorkspace();
        return;
      }

      // 16. Intent workspace stage & brand filters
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

      // 17. Strategy workspace bubble selection, brand filter & heatmap jump
      const bubbleNode = target.closest('[data-select-bubble]');
      if (bubbleNode) {
        const pid = bubbleNode.getAttribute('data-select-bubble');
        state.selectedBubbleId = pid;
        App.renderStrategyWorkspace();
        return;
      }
      const stratBrandBtn = target.closest('[data-strat-brand]');
      if (stratBrandBtn) {
        state.stratBrand = stratBrandBtn.getAttribute('data-strat-brand');
        App.renderStrategyWorkspace();
        return;
      }
      const heatCell = target.closest('[data-heat-subcat]');
      if (heatCell) {
        const sc = heatCell.getAttribute('data-heat-subcat');
        const br = heatCell.getAttribute('data-heat-brand');
        resetCatalogFilters();
        state.subCategory = sc;
        state.brand = br;
        state.workspace = 'catalog';
        renderActiveWorkspace();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        App.showToast(`已切换至总库筛选：${br} × ${sc}`);
        return;
      }

      // 18. Industry Intel workspace controls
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

      // 19. Named action buttons
      if (target.closest('#btn-reset-filters') || target.closest('#btn-empty-reset')) {
        resetCatalogFilters();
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
          App.showToast(added ? '★ 已加入意向立项库' : '已移出意向立项库');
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

    // Delegated change handling (PK checkbox, Pipeline stage select, Archive reason)
    document.addEventListener('change', (e) => {
      const t = e.target;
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
        App.showToast(`已更新立项流转阶段：${App.STAGE_META[t.value]?.label || '已移出'}`);
        return;
      }

      if (t.matches('[data-archive-reason]')) {
        const pid = t.getAttribute('data-archive-reason');
        App.updateSampleMeta(pid, { archiveReason: t.value });
        App.showToast('已保存淘汰避坑原因');
        return;
      }
    });

    // Delegated input handling for BOM, sample score, and collaborative notes (persisted smoothly)
    document.addEventListener('input', (e) => {
      const t = e.target;
      if (t.matches('[data-sample-bom]')) {
        App.updateSampleMeta(t.getAttribute('data-sample-bom'), { bom: t.value });
      } else if (t.matches('[data-sample-score]')) {
        App.updateSampleMeta(t.getAttribute('data-sample-score'), { score: t.value });
      } else if (t.matches('[data-note-id]')) {
        App.setNote(t.getAttribute('data-note-id'), t.value);
      }
    });

    // Keyboard accessibility (Esc / Left / Right)
    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        const feishuOpen = document.getElementById('feishu-modal-backdrop')?.classList.contains('open');
        const pkOpen = document.getElementById('pk-modal-backdrop')?.classList.contains('open');
        if (feishuOpen) App.closeFeishuModal();
        else if (pkOpen) document.getElementById('pk-modal-backdrop').classList.remove('open');
        else if (state.activeDrawerId) App.closeDrawer();
      } else if (state.activeDrawerId && e.key === 'ArrowLeft') {
        App.stepDrawer(-1);
      } else if (state.activeDrawerId && e.key === 'ArrowRight') {
        App.stepDrawer(1);
      }
    });
  }

  function bootstrap() {
    App.applyTheme(state.theme);
    parseInitialHash();
    populateCatalogDropdowns();
    bindEvents();
    renderActiveWorkspace();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(typeof window !== 'undefined' ? window : globalThis);
