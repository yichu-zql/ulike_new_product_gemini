/* ==========================================================================
   Ulike Hub v3.1 — Central State, Theme, Dual-Filter Layout, Share Snapshot
   ========================================================================== */
(function (global) {
  'use strict';

  const BUNDLE = global.ULIKE_HUB_V3 || {
    products: [],
    industryIntel: { periods: [], items: [], monitoredTracks: [], categories: [], radarCategories: [] },
    taxonomy: { techTypes: [], categoryGroups: [], subCategories: [], channelTracks: [], opportunityTracks: [], brandProfiles: [], periods: [] },
    feishuDigests: {}
  };
  const PRODUCTS = BUNDLE.products || [];
  const PRODUCT_MAP = new Map(PRODUCTS.map((p) => [p.id, p]));

  const KEY_THEME = 'ulike_v3_theme';
  const KEY_FILTER_LAYOUT = 'ulike_v3_filter_layout';
  const KEY_PIPELINE = 'ulike_v3_pipeline_stages';
  const KEY_NOTES = 'ulike_v3_product_notes';
  const KEY_SAMPLES = 'ulike_v3_sample_teardown';
  const KEY_PRD_EDITS = 'ulike_v3_prd_edits';
  const KEY_INTENT_META = 'ulike_v4_intent_reasons';

  const TIER_META = {
    MAIN: { label: '战略主推品', short: '战略主推', cls: 'tier-MAIN', color: '#9E1B5E', desc: '核心重投旗舰 · 单品破亿锚点' },
    EXT: { label: '引流与延展品', short: '引流延展', cls: 'tier-EXT', color: '#334155', desc: '为主推引流 · 补盲连带与耗材复购' },
    NEW_TRACK: { label: '新赛道孵化', short: '新赛道孵化', cls: 'tier-NEW_TRACK', color: '#5B21B6', desc: '口腔牙周 / 盆腔热脉 / 睡眠 / 轻康复' },
    RESERVE: { label: '潜力与前沿储备', short: '潜力储备', cls: 'tier-RESERVE', color: '#64748B', desc: '买样拆机验证与高壁垒技术雷达' },
    // Back-compat aliases
    S: { label: '战略主推品', short: '战略主推', cls: 'tier-MAIN', color: '#9E1B5E' },
    A: { label: '潜力与前沿储备', short: '潜力储备', cls: 'tier-RESERVE', color: '#64748B' },
    B: { label: '潜力与前沿储备', short: '潜力储备', cls: 'tier-RESERVE', color: '#64748B' }
  };

  const STAGE_META = {
    none: { label: '待评审', inPool: false },
    intent: { label: '★ 已入意向池', inPool: true },
    sample: { label: '📦 买样拆机实测', inPool: true },
    approved: { label: '✅ 正式立项推进', inPool: true },
    archived: { label: '🗄 淘汰避坑归档', inPool: false }
  };

  function safeGetStorage(key) {
    try {
      return global.localStorage ? global.localStorage.getItem(key) : null;
    } catch (e) {
      return null;
    }
  }

  function safeSetStorage(key, val) {
    try {
      if (global.localStorage) global.localStorage.setItem(key, val);
    } catch (e) {}
  }

  function buildDefaultPipeline() {
    const map = {};
    PRODUCTS.forEach((p) => {
      if (p.initialIntent) map[p.id] = 'intent';
    });
    return map;
  }

  function loadPipeline() {
    const raw = safeGetStorage(KEY_PIPELINE);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      } catch (e) {}
    }
    return buildDefaultPipeline();
  }

  function loadJsonMap(key) {
    const raw = safeGetStorage(key);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      } catch (e) {}
    }
    return {};
  }

  function detectInitialTheme() {
    const saved = safeGetStorage(KEY_THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    if (global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function detectInitialFilterLayout() {
    const saved = safeGetStorage(KEY_FILTER_LAYOUT);
    return saved === 'left' ? 'left' : 'top';
  }

  const firstRadarTrackId = (BUNDLE.industryIntel?.monitoredTracks?.[0]?.id) || null;

  const state = {
    theme: detectInitialTheme(),
    workspace: 'catalog',          // 'catalog' | 'intent' | 'strategy' | 'intel'

    // Dual-Mode Filter Console ('top' = Compressed C + Sticky A | 'left' = Redesigned D Tree)
    filterLayout: detectInitialFilterLayout(),
    stickyMatrixExpanded: false,
    macroExpanded: false,
    moreFiltersOpen: false,
    flippedCardIds: {},

    // Primary Catalog Viewing Axis (v6.3: Calm 1-Row Filter + 48px Photo List + True 1-Screen Side-by-Side Split)
    catalogLens: 'opp_track',      // 'opp_track' | 'brand_camp' | 'flat'
    roleLens: 'opp_track',         // Back-compat alias kept in sync with catalogLens
    viewMode: 'drill_list',        // 'drill_list' | 'grid' (1-Screen Side-by-Side Dossier + Floating Concept Card) | 'table'
    activeCardId: null,            // Active SKU shown in 1-Screen-1-Product view
    cardTocOpen: false,            // Searchable quick-jump TOC popover in 1-Screen-1-Product view
    expandedDrillId: null,         // Legacy inline row state
    lastListScrollY: 0,            // Saved scroll offset when jumping from list -> 1-Screen-1-Product
    returnHighlightId: null,       // Highlighted SKU row upon returning to list
    activeZone: 'ALL',             // 'ALL' | 'shuyuan' | 'new_track'
    onlyHighFit: false,            // Filter fitScore >= 85
    hideIntentItems: false,        // Blind review filter: exclude items already in intent pool
    techDiffFilter: 'ALL',         // 'ALL' | 'replicate' | 'tackle' | 'institute'
    tierBucketFilter: 'ALL',       // 'ALL' | '第一梯队 (≥20亿)' | '第二梯队 (10–20亿)' | '第三梯队 (<10亿)'
    catalogSort: 'fit_desc',       // 'fit_desc' | 'market_desc' | 'price_asc' | 'default'
    tableColPreset: 'full',        // 'full' | 'compact'
    tableSortKey: 'default',       // 'default' | 'market' | 'price'
    tableSortDir: 'desc',          // 'desc' | 'asc'
    spotlightExpanded: true,       // Default-state Top-3 Editorial Spotlight strip in grid mode

    // Scalable Opportunity Track Directory Sub-State
    oppTrackCamp: 'ALL',           // 'ALL' | 'new_month' | 'independent' | 'existing'
    oppTrackQuery: '',
    selectedOppTrackId: 'ALL',     // 'ALL' or specific trackId (e.g. 'trk-daily-opto')

    // Brand Camp Sub-State ('existing' 4 brands + 'independent' suggested new brands)
    selectedBrandProfileId: 'ALL',

    // Unified Multi-Facet Catalog Filters
    period: 'ALL',
    tier: 'ALL',
    brand: 'ALL',
    categoryGroup: 'ALL',
    subCategory: 'ALL',
    techType: 'ALL',
    track: 'ALL',
    marketLevel: 'ALL',
    onlySignalUpgrade: false,
    search: '',

    // Intent Deepening Workbench State (v5.0: Master-Detail + PPT a~j Standard Concept Card)
    intentViewMode: 'focus',       // 'focus' (Left Queue + Right PPT Concept Card) | 'table' (Compact Overview)
    intentSubTab: 'concept',       // 'concept' (PPT a~j) | 'hammer' (Marketing Visualization) | 'competitor' (TOP Teardown)
    intentBrandFilter: 'ALL',
    intentSelectedId: null,
    intentSearch: '',
    editingPrdId: null,

    // Strategy Panorama: 3 High-Density Modules (1. 现有品迭代演化 [Default First] | 2. 品牌价格带与潜力矩阵 | 3. 人群×24H场景布局)
    stratSubView: 'iteration',     // 'iteration' | 'product_map' | 'bubble' | 'scenario_map'
    stratMatrixLens: 'price_map',  // 'price_map' (品线×价格带卡位图) | 'nine_grid' (市场潜力×成熟度九宫格)
    iterBrand: 'Ulike',
    iterTreeId: 'iter-ulike-cfj10',
    customIterInput: '',
    customIterResult: null,
    mapAxisMode: 'single_brand',   // 'single_brand' (default per 12/14 meeting) | 'brand' (5 camps) | 'track' (9 tracks)
    roadmapBrand: 'Ulike',         // 'Ulike' | '极萌' | '金茉' | '术原' | '新赛道孵化'
    stratPeriod: 'ALL',
    stratBrand: 'ALL',
    stratCategory: 'ALL',
    stratTrack: 'ALL',
    stratTech: 'ALL',
    selectedBubbleId: (PRODUCTS.find((p) => p.id === 'sy-hydra-pen') || PRODUCTS[0] || {}).id || null,
    mapBrandFilter: 'ALL',
    mapStatusFilter: 'ALL',        // 'ALL' | 'in_market' | 'MAIN' | 'EXT' | 'NEW_TRACK' | 'planned'
    selectedMapNodeKey: 'base:base-ulike-hairdryer',
    selectedPersonaLaneId: 'p-urban-pro',
    personaLaneFilter: 'ALL',      // 'ALL' | 'blanks_only'
    scenarioTrackFilter: 'ALL',

    // Industry Intel & 10-Year Historical Long-Cycle Radar Filters
    intelMode: 'weekly',           // 'weekly' | 'longcycle'
    intelPeriod: (BUNDLE.industryIntel?.periods?.[0]?.id) || '2026-12-19-w4',
    intelStandingCol: 'ALL',       // 'ALL' | 'reg' | 'giant' | 'tech' | 'trend'
    intelCategory: 'ALL',
    intelTypeFilter: 'ALL',        // 'ALL' | 'observation' | 'news'
    radarCategory: 'ALL',          // 'ALL' | 'regulation' | 'tech_ingredient' | 'scene_mindset' | 'giant_landscape'
    radarQuery: '',
    selectedRadarTrackId: firstRadarTrackId,
    selectedRadarPointPeriodId: null,

    // Feishu Preview Period
    feishuPeriod: (BUNDLE.industryIntel?.periods?.[0]?.id) || '2026-12-19-w4',

    // Persisted Collaborative Data
    pipeline: loadPipeline(),
    notes: loadJsonMap(KEY_NOTES),
    samples: loadJsonMap(KEY_SAMPLES),
    prdEdits: loadJsonMap(KEY_PRD_EDITS),
    intentReasons: loadJsonMap(KEY_INTENT_META),

    pkList: [],
    activeDrawerId: null,
    currentFilteredIds: PRODUCTS.map((p) => p.id)
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlightMatch(str) {
    const safe = esc(str);
    const q = String(state.search || '').trim();
    if (!q || q.length < 2) return safe;
    const escapedQ = esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      return safe.replace(new RegExp(`(${escapedQ})`, 'gi'), '<mark class="kw-hit">$1</mark>');
    } catch (e) {
      return safe;
    }
  }

  function setFilterLayout(mode) {
    state.filterLayout = mode === 'left' ? 'left' : 'top';
    state.stickyMatrixExpanded = false;
    safeSetStorage(KEY_FILTER_LAYOUT, state.filterLayout);
  }

  function setCatalogLens(lens) {
    if (['opp_track', 'brand_camp', 'flat'].includes(lens)) {
      state.catalogLens = lens;
      state.roleLens = lens;
    }
  }

  function getActiveFilterBreadcrumbs() {
    const crumbs = [];
    if (state.period !== 'ALL') {
      const pObj = (BUNDLE.taxonomy?.periods || []).find((x) => x.id === state.period);
      crumbs.push({ key: 'period', label: `期数: ${pObj ? pObj.shortLabel || pObj.label : state.period}` });
    }
    if (state.tier !== 'ALL') {
      crumbs.push({ key: 'tier', label: `分层: ${TIER_META[state.tier]?.short || state.tier}` });
    }
    if (state.brand !== 'ALL') {
      crumbs.push({ key: 'brand', label: `品牌: ${state.brand}` });
    }
    if (state.selectedOppTrackId !== 'ALL') {
      const tObj = (BUNDLE.taxonomy?.opportunityTracks || []).find((x) => x.id === state.selectedOppTrackId);
      crumbs.push({ key: 'selectedOppTrackId', label: `赛道: ${tObj ? tObj.shortName : state.selectedOppTrackId}` });
    }
    if (state.categoryGroup !== 'ALL') {
      crumbs.push({ key: 'categoryGroup', label: `一级类目: ${state.categoryGroup}` });
    }
    if (state.subCategory !== 'ALL') {
      crumbs.push({ key: 'subCategory', label: `二级细分: ${state.subCategory}` });
    }
    if (state.techType !== 'ALL') {
      crumbs.push({ key: 'techType', label: `技术: ${state.techType}` });
    }
    if (state.track !== 'ALL') {
      crumbs.push({ key: 'track', label: `寻源: ${state.track}` });
    }
    if (state.marketLevel !== 'ALL') {
      crumbs.push({ key: 'marketLevel', label: `口径: ${state.marketLevel}` });
    }
    if (state.activeZone && state.activeZone !== 'ALL') {
      crumbs.push({ key: 'activeZone', label: `专区: ${state.activeZone === 'shuyuan' ? '术原·超导护肤' : '跨界消费医疗新赛道'}` });
    }
    if (state.onlyHighFit) {
      crumbs.push({ key: 'onlyHighFit', label: '🎯 高匹配≥85分' });
    }
    if (state.hideIntentItems) {
      crumbs.push({ key: 'hideIntentItems', label: '🙈 盲审未入意向' });
    }
    if (state.techDiffFilter && state.techDiffFilter !== 'ALL') {
      const tdLbl = { replicate: '产线直复', tackle: '局部攻坚', institute: '研究院预研' }[state.techDiffFilter] || state.techDiffFilter;
      crumbs.push({ key: 'techDiffFilter', label: `技术难度: ${tdLbl}` });
    }
    if (state.tierBucketFilter && state.tierBucketFilter !== 'ALL') {
      crumbs.push({ key: 'tierBucketFilter', label: `机会盘: ${state.tierBucketFilter}` });
    }
    if (state.onlySignalUpgrade) {
      crumbs.push({ key: 'onlySignalUpgrade', label: '🔥 仅信号升级' });
    }
    if (state.search) {
      crumbs.push({ key: 'search', label: `关键词: "${state.search}"` });
    }
    return crumbs;
  }

  function clearSingleFilter(key) {
    if (key === 'onlySignalUpgrade') state.onlySignalUpgrade = false;
    else if (key === 'onlyHighFit') state.onlyHighFit = false;
    else if (key === 'hideIntentItems') state.hideIntentItems = false;
    else if (key === 'search') state.search = '';
    else if (Object.prototype.hasOwnProperty.call(state, key)) state[key] = 'ALL';
  }

  function resetAllCatalogFilters() {
    state.period = 'ALL';
    state.tier = 'ALL';
    state.brand = 'ALL';
    state.categoryGroup = 'ALL';
    state.subCategory = 'ALL';
    state.techType = 'ALL';
    state.track = 'ALL';
    state.marketLevel = 'ALL';
    state.onlySignalUpgrade = false;
    state.activeZone = 'ALL';
    state.onlyHighFit = false;
    state.hideIntentItems = false;
    state.techDiffFilter = 'ALL';
    state.tierBucketFilter = 'ALL';
    state.search = '';
    state.selectedOppTrackId = 'ALL';
    state.oppTrackCamp = 'ALL';
    state.oppTrackQuery = '';
    state.selectedBrandProfileId = 'ALL';
  }

  function getStage(id) {
    const st = state.pipeline[id];
    return STAGE_META[st] ? st : 'none';
  }

  function isInIntentPool(id) {
    const st = getStage(id);
    return STAGE_META[st]?.inPool === true;
  }

  function getIntentPoolCount() {
    return PRODUCTS.filter((p) => isInIntentPool(p.id)).length;
  }

  function setStage(id, nextStage) {
    if (!PRODUCT_MAP.has(id)) return;
    if (!nextStage || nextStage === 'none') {
      delete state.pipeline[id];
    } else if (STAGE_META[nextStage]) {
      state.pipeline[id] = nextStage;
    }
    safeSetStorage(KEY_PIPELINE, JSON.stringify(state.pipeline));
  }

  function toggleIntentQuick(id) {
    if (isInIntentPool(id)) {
      setStage(id, 'none');
      return false;
    }
    setStage(id, 'intent');
    return true;
  }

  function resetPipelineDefault() {
    state.pipeline = buildDefaultPipeline();
    state.samples = {};
    state.notes = {};
    state.prdEdits = {};
    state.intentReasons = {};
    state.editingPrdId = null;
    safeSetStorage(KEY_PIPELINE, JSON.stringify(state.pipeline));
    safeSetStorage(KEY_SAMPLES, '{}');
    safeSetStorage(KEY_NOTES, '{}');
    safeSetStorage(KEY_PRD_EDITS, '{}');
    safeSetStorage(KEY_INTENT_META, '{}');
  }

  function updateIntentMeta(id, patch) {
    state.intentReasons[id] = Object.assign({}, state.intentReasons[id] || {}, patch);
    safeSetStorage(KEY_INTENT_META, JSON.stringify(state.intentReasons));
  }

  function setNote(id, text) {
    state.notes[id] = text;
    safeSetStorage(KEY_NOTES, JSON.stringify(state.notes));
  }

  function updateSampleMeta(id, patch) {
    state.samples[id] = Object.assign({}, state.samples[id] || {}, patch);
    safeSetStorage(KEY_SAMPLES, JSON.stringify(state.samples));
  }

  function updatePrdEdit(id, patch) {
    state.prdEdits[id] = Object.assign({}, state.prdEdits[id] || {}, patch);
    safeSetStorage(KEY_PRD_EDITS, JSON.stringify(state.prdEdits));
  }

  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    if (global.document && global.document.documentElement) {
      global.document.documentElement.setAttribute('data-theme', state.theme);
    }
    safeSetStorage(KEY_THEME, state.theme);
  }

  function encodeShareSnapshot() {
    const activeIds = PRODUCTS.filter((p) => isInIntentPool(p.id)).map((p) => p.orderIndex);
    const payload = { i: activeIds, w: state.workspace, l: state.catalogLens, fl: state.filterLayout };
    return '#snapshot=' + encodeURIComponent(btoa(JSON.stringify(payload)));
  }

  function tryHydrateShareSnapshot(hashStr) {
    if (!hashStr || !hashStr.startsWith('#snapshot=')) return false;
    try {
      const b64 = decodeURIComponent(hashStr.slice('#snapshot='.length));
      const payload = JSON.parse(atob(b64));
      if (payload && Array.isArray(payload.i)) {
        const idxSet = new Set(payload.i);
        const nextPipe = {};
        PRODUCTS.forEach((p) => {
          if (idxSet.has(p.orderIndex)) nextPipe[p.id] = 'intent';
        });
        state.pipeline = nextPipe;
        safeSetStorage(KEY_PIPELINE, JSON.stringify(state.pipeline));
        if (payload.w) state.workspace = payload.w;
        if (payload.l) setCatalogLens(payload.l);
        else if (payload.r) state.roleLens = payload.r;
        if (payload.fl) setFilterLayout(payload.fl);
        return true;
      }
    } catch (e) {
      return false;
    }
    return false;
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!global.document) return;
    const el = global.document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function marketLevelBadge(level) {
    if (level === '国内精准细分') return '<span class="lvl-pill lvl-精准">国内细分</span>';
    if (level === '国内需求测算') return '<span class="lvl-pill lvl-测算">国内测算</span>';
    return '<span class="lvl-pill lvl-全球">全球口径</span>';
  }

  function extractSuggestedPrice(pricingStr) {
    const m = String(pricingStr || '').match(/¥\s*[\d,]+(?:–[\d,]+)?/);
    return m ? m[0].replace(/\s+/g, '') : String(pricingStr || '').split('｜')[0].slice(0, 16);
  }

  global.UlikeApp = Object.assign(global.UlikeApp || {}, {
    BUNDLE,
    PRODUCTS,
    PRODUCT_MAP,
    TIER_META,
    STAGE_META,
    state,
    esc,
    highlightMatch,
    setFilterLayout,
    setCatalogLens,
    getActiveFilterBreadcrumbs,
    clearSingleFilter,
    resetAllCatalogFilters,
    getStage,
    isInIntentPool,
    getIntentPoolCount,
    setStage,
    toggleIntentQuick,
    resetPipelineDefault,
    setNote,
    updateSampleMeta,
    updatePrdEdit,
    updateIntentMeta,
    applyTheme,
    encodeShareSnapshot,
    tryHydrateShareSnapshot,
    showToast,
    marketLevelBadge,
    extractSuggestedPrice
  });
})(typeof window !== 'undefined' ? window : globalThis);
