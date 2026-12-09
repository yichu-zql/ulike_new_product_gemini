/* ==========================================================================
   Ulike Hub v3.0 — Central State, Theme, Share Snapshot & Safe Persistence
   ========================================================================== */
(function (global) {
  'use strict';

  const BUNDLE = global.ULIKE_HUB_V3 || { products: [], industryIntel: { periods: [], items: [], monitoredTracks: [], categories: [] }, taxonomy: {}, feishuDigests: {} };
  const PRODUCTS = BUNDLE.products || [];
  const PRODUCT_MAP = new Map(PRODUCTS.map((p) => [p.id, p]));

  const KEY_THEME = 'ulike_v3_theme';
  const KEY_PIPELINE = 'ulike_v3_pipeline_stages';
  const KEY_NOTES = 'ulike_v3_product_notes';
  const KEY_SAMPLES = 'ulike_v3_sample_teardown';

  const TIER_META = {
    S: { label: 'S级战略主推', short: 'S级主推', cls: 'tier-S', color: '#9E1B5E' },
    NEW_TRACK: { label: '🌟 新赛道孵化', short: '🌟新赛道', cls: 'tier-NEW_TRACK', color: '#6D28D9' },
    EXT: { label: '延展品（非主推）', short: '延展品', cls: 'tier-EXT', color: '#2B4ACB' },
    A: { label: 'A级赛道机会', short: 'A级机会', cls: 'tier-A', color: '#0B7A5C' },
    B: { label: 'B级前沿雷达', short: 'B级雷达', cls: 'tier-B', color: '#B45309' }
  };

  // Pipeline stages: 'none' | 'intent' (★已入意向) | 'sample' (📦买样拆机) | 'approved' (✅正式立项) | 'archived' (🗄淘汰避坑)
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
    // Pre-seed cold-lipolysis-belt note example if archived later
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

  const state = {
    theme: detectInitialTheme(),
    workspace: 'catalog',       // 'catalog' | 'intent' | 'strategy' | 'intel'
    roleLens: 'all',            // 'all' | 'strategy' | 'product' | 'marketing' | 'rd'
    macroExpanded: false,
    viewMode: 'grid',           // 'grid' | 'table'
    tableColPreset: 'full',     // 'full' (11 cols) | 'compact' (7 cols)

    // Catalog filters
    period: 'ALL',
    tier: 'ALL',
    brand: 'ALL',
    subCategory: 'ALL',
    techType: 'ALL',
    track: 'ALL',
    marketLevel: 'ALL',
    onlySignalUpgrade: false,
    search: '',

    // Intent workspace filters
    intentStageFilter: 'ALL_POOL', // 'ALL_POOL' | 'intent' | 'sample' | 'approved' | 'archived'
    intentBrandFilter: 'ALL',

    // Strategy bubble workspace filters
    stratPeriod: 'ALL',
    stratBrand: 'ALL',
    stratCategory: 'ALL',
    stratTrack: 'ALL',
    stratTech: 'ALL',
    selectedBubbleId: PRODUCTS[0] ? PRODUCTS[0].id : null,

    // Industry Intel workspace filters
    intelMode: 'weekly',        // 'weekly' | 'longcycle'
    intelPeriod: 'ALL',
    intelCategory: 'ALL',

    // Feishu preview period
    feishuPeriod: (BUNDLE.industryIntel?.periods?.[0]?.id) || '2026-12-08-w3',

    // Persisted collaborative data
    pipeline: loadPipeline(),   // { [productId]: 'intent' | 'sample' | 'approved' | 'archived' }
    notes: loadJsonMap(KEY_NOTES),
    samples: loadJsonMap(KEY_SAMPLES), // { [productId]: { score: '8.5', bom: '¥185', archiveReason: '法规红线' } }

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
    } else {
      setStage(id, 'intent');
      return true;
    }
  }

  function resetPipelineDefault() {
    state.pipeline = buildDefaultPipeline();
    state.samples = {};
    state.notes = {};
    safeSetStorage(KEY_PIPELINE, JSON.stringify(state.pipeline));
    safeSetStorage(KEY_SAMPLES, '{}');
    safeSetStorage(KEY_NOTES, '{}');
  }

  function setNote(id, text) {
    state.notes[id] = text;
    safeSetStorage(KEY_NOTES, JSON.stringify(state.notes));
  }

  function updateSampleMeta(id, patch) {
    state.samples[id] = Object.assign({}, state.samples[id] || {}, patch);
    safeSetStorage(KEY_SAMPLES, JSON.stringify(state.samples));
  }

  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    if (global.document && global.document.documentElement) {
      global.document.documentElement.setAttribute('data-theme', state.theme);
    }
    safeSetStorage(KEY_THEME, state.theme);
  }

  // Encode shareable snapshot URL hash (solves single-browser localStorage isolation!)
  function encodeShareSnapshot() {
    const activeIds = PRODUCTS.filter((p) => isInIntentPool(p.id)).map((p) => p.orderIndex);
    const payload = { i: activeIds, w: state.workspace, r: state.roleLens };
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
        if (payload.r) state.roleLens = payload.r;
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
    getStage,
    isInIntentPool,
    getIntentPoolCount,
    setStage,
    toggleIntentQuick,
    resetPipelineDefault,
    setNote,
    updateSampleMeta,
    applyTheme,
    encodeShareSnapshot,
    tryHydrateShareSnapshot,
    showToast,
    marketLevelBadge,
    extractSuggestedPrice
  });
})(typeof window !== 'undefined' ? window : globalThis);
