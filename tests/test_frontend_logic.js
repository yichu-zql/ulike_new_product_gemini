/* ==========================================================================
   Ulike Hub v4.0 — Automated Frontend Unit, Integration & Boundary Tests
   Compatible with both Node.js and macOS WebKit JavaScriptCore (`jsc`).
   ========================================================================== */
(function () {
  'use strict';

  var isNode = typeof process !== 'undefined' && process.versions && process.versions.node;

  function assertEq(actual, expected, msg) {
    if (actual !== expected) {
      throw new Error((msg || 'Assertion failed') + ': expected ' + JSON.stringify(expected) + ', got ' + JSON.stringify(actual));
    }
  }

  function assertOk(cond, msg) {
    if (!cond) {
      throw new Error(msg || 'Assertion truthy check failed');
    }
  }

  function b64enc(str) {
    if (typeof Buffer !== 'undefined') return Buffer.from(str, 'binary').toString('base64');
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    var out = '', i = 0;
    while (i < str.length) {
      var c1 = str.charCodeAt(i++);
      var c2 = i < str.length ? str.charCodeAt(i++) : NaN;
      var c3 = i < str.length ? str.charCodeAt(i++) : NaN;
      var e1 = c1 >> 2;
      var e2 = ((c1 & 3) << 4) | (c2 >> 4);
      var e3 = isNaN(c2) ? 64 : (((c2 & 15) << 2) | (c3 >> 6));
      var e4 = isNaN(c3) ? 64 : (c3 & 63);
      out += chars.charAt(e1) + chars.charAt(e2) + chars.charAt(e3) + chars.charAt(e4);
    }
    return out;
  }

  function b64dec(input) {
    if (typeof Buffer !== 'undefined') return Buffer.from(input, 'base64').toString('binary');
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    var str = String(input).replace(/=+$/, '');
    if (str.length % 4 === 1 || /[^A-Za-z0-9+/]/.test(str)) {
      throw new Error('Invalid base64');
    }
    var out = '';
    for (var bc = 0, bs = 0, buffer, idx = 0; (buffer = str.charAt(idx++)); ~buffer && (bs = bc % 4 ? bs * 64 + buffer : buffer, bc++ % 4) ? (out += String.fromCharCode(255 & (bs >> ((-2 * bc) & 6)))) : 0) {
      buffer = chars.indexOf(buffer);
    }
    return out;
  }

  function makeMockDoc() {
    var mounts = {};
    function getMount(id) {
      if (!mounts[id]) {
        mounts[id] = {
          id: id,
          innerHTML: '',
          textContent: '',
          classList: { add: function () {}, remove: function () {}, toggle: function () {}, contains: function () { return false; } },
          addEventListener: function () {},
          querySelectorAll: function () { return []; }
        };
      }
      return mounts[id];
    }
    return {
      _mounts: mounts,
      activeElement: null,
      documentElement: {
        themeAttr: 'light',
        setAttribute: function (k, v) { if (k === 'data-theme') this.themeAttr = v; },
        style: { setProperty: function () {} }
      },
      getElementById: function (id) { return getMount(id); },
      querySelector: function () { return null; },
      querySelectorAll: function () { return []; }
    };
  }

  function runTestsInEnv(loadBundleAndModules) {
    // 1. Core v5.0 State, 4 Consolidated Tiers (47 unlaunched), 17 Initial Intent Items & High-Fit Scoring
    var env1 = loadBundleAndModules(false);
    var App = env1.UlikeApp;
    assertEq(App.BUNDLE.version, '5.0.0', 'Expected v5.0.0 bundle');
    assertEq(App.PRODUCTS.length, 47, 'Expected 47 unlaunched opportunity products in v5.0 bundle');
    assertOk(App.PRODUCTS.filter(function (p) { return p.tier === 'MAIN'; }).length >= 16, '>=16 MAIN flagship items');
    assertOk(App.PRODUCTS.filter(function (p) { return p.tier === 'EXT'; }).length >= 12, '>=12 EXT traffic/consumable items');
    assertEq(App.PRODUCTS.filter(function (p) { return p.tier === 'NEW_TRACK'; }).length, 6, '6 NEW_TRACK incubation items');
    assertOk(App.PRODUCTS.filter(function (p) { return p.tier === 'RESERVE'; }).length >= 5, '>=5 RESERVE items');
    assertEq(App.getIntentPoolCount(), 17, 'Expected 17 initial intent items');
    assertEq(App.state.viewMode, 'drill_list', 'Default catalog viewMode is v1.0-fused drill_list');
    assertOk(App.PRODUCT_MAP.has('new-irestore-elite') && App.PRODUCT_MAP.has('new-foreo-faq202'), 'New TOP benchmark SKUs present');
    assertOk(!App.PRODUCT_MAP.has('new-kegg-pelvic-fertility') && !App.PRODUCT_MAP.has('new-pmd-kiss-lip'), 'Retired low-fit SKUs removed');

    var nonIntentProd = App.PRODUCTS.filter(function (p) { return !p.initialIntent; })[0];
    assertEq(App.toggleIntentQuick(nonIntentProd.id), true, 'Toggle add intent');
    assertEq(App.getIntentPoolCount(), 18, 'Pool count after adding 1');

    App.updateSampleMeta(nonIntentProd.id, { bom: '¥168', score: '9.1/10' });
    App.setNote(nonIntentProd.id, '买样备注');
    App.updatePrdEdit(nonIntentProd.id, { memSymbol: '「测试记忆点」' });
    App.resetPipelineDefault();
    assertEq(App.getIntentPoolCount(), 17, 'Reset restores exact 17 baseline');
    assertEq(Object.keys(App.state.samples).length, 0, 'Reset clears stale sample metadata');

    // 2. Multi-Facet Dropdown, L1/L2 Category, TechDifficulty & Blind-Review Filtering
    App.state.categoryGroup = '面部抗衰与促渗';
    assertOk(App.filterCatalogProducts().length >= 20, 'L1 category group filter matches facial items');
    App.state.subCategory = '无针水光与超导仪';
    assertOk(App.filterCatalogProducts().length >= 5, 'L1 + L2 subcategory matches >=5 items');
    assertEq(App.getActiveFilterBreadcrumbs().length, 2, '2 active breadcrumbs for L1 + L2');
    App.resetAllCatalogFilters();
    assertEq(App.filterCatalogProducts().length, 47, 'Reset restores all 47 items');

    App.state.hideIntentItems = true;
    assertEq(App.filterCatalogProducts().length, 30, 'Blind-review filter excludes 17 intent items -> 30 candidates');
    App.state.hideIntentItems = false;
    App.state.onlyHighFit = true;
    assertOk(App.filterCatalogProducts().every(function (p) { return p.fitScore >= 85; }), 'High-fit filter keeps only >=85');
    App.resetAllCatalogFilters();

    // 3. Broken / Disabled localStorage Resilience
    var envBroken = loadBundleAndModules(true);
    var AppBroken = envBroken.UlikeApp;
    assertEq(AppBroken.getIntentPoolCount(), 17, 'Works when localStorage throws');
    AppBroken.applyTheme('dark');
    assertEq(envBroken.document.documentElement.themeAttr, 'dark', 'Theme applied cleanly');

    // 4. Share Snapshot Roundtrip & Corrupted Hash Boundary Test
    App.state.workspace = 'strategy';
    App.setCatalogLens('brand_camp');
    var hash = App.encodeShareSnapshot();
    assertOk(hash.indexOf('#snapshot=') === 0, 'Snapshot hash prefix');
    assertEq(App.tryHydrateShareSnapshot('#snapshot=%%%INVALID_BASE64%%%'), false, 'Malformed snapshot returns false safely');

    var env2 = loadBundleAndModules(false);
    assertEq(env2.UlikeApp.tryHydrateShareSnapshot(hash), true, 'Valid snapshot hydrates');
    assertEq(env2.UlikeApp.state.workspace, 'strategy', 'Workspace hydrated');
    assertEq(env2.UlikeApp.state.catalogLens, 'brand_camp', 'Catalog lens hydrated');

    // 5. Card Zero-Truncation, Synergy Anchor & New Consumer-Medical Replacements
    var env3 = loadBundleAndModules(false);
    var App3 = env3.UlikeApp;
    App3.state.search = '牙周';
    var gumHits = App3.filterCatalogProducts();
    assertOk(gumHits.some(function (p) { return p.id === 'nt-periodontal-gum-tray'; }), 'Search finds 660/810nm periodontal tray');

    App3.state.search = '850nm';
    var beltHits = App3.filterCatalogProducts();
    assertOk(beltHits.some(function (p) { return p.id === 'nt-pelvic-nir-belt'; }), 'Search finds 850nm pelvic phototherapy belt');

    var hl = App3.highlightMatch('850nm深层热脉 <script>alert(1)</script>');
    assertOk(hl.indexOf('<mark class="kw-hit">850nm</mark>') !== -1, 'Keyword highlighted');
    assertOk(hl.indexOf('<script>') === -1, 'XSS escaped inside highlightMatch');

    App3.state.search = '';
    var combProd = App3.PRODUCT_MAP.get('nt-redlight-straightener');
    var combHtml = App3.renderProductCard(combProd);
    assertOk(combHtml.indexOf('🔗') !== -1 && combHtml.indexOf('引流') !== -1, 'EXT card renders main-product traffic synergy anchor');
    assertOk(combHtml.indexOf('ref-link-bar') !== -1 && combHtml.indexOf('target="_blank"') !== -1, 'Card renders clickable external benchmark product link');
    assertOk(combHtml.indexOf('推荐理由') !== -1 && combHtml.indexOf('比原来省哪一步') === -1, 'Card renders multi-dimension 推荐理由');
    assertOk(combHtml.indexOf('line-clamp') === -1, 'Zero CSS line-clamp slicing on product cards');

    // 6. Workspace 1, 2, 3, 4 & Two-Column Feishu Renderers Smoke & v5.0 Feature Checks
    App3.renderCatalogWorkspace();
    var catHtml = env3.document._mounts['catalog-workspace-root'].innerHTML;
    assertOk(catHtml.indexOf('zones-v5-grid') !== -1, 'Catalog renders calm 3 strategic zone cards');
    assertOk(catHtml.indexOf('drill-table') !== -1, 'Catalog defaults to v1.0-fused drill-down list');
    App3.state.expandedDrillId = 'sy-hydra-pen';
    App3.renderCatalogSearchResultsOnly();
    assertOk(env3.document._mounts['catalog-results-mount'].innerHTML.indexOf('drill-box') !== -1, 'Inline drill-down expands Concept Card & 3-step formula');

    App3.renderIntentWorkspace();
    var intentHtml = env3.document._mounts['intent-mount'].innerHTML;
    assertOk(intentHtml.indexOf('ppt-sheet') !== -1, 'Intent workspace renders PPT a~j consumer Concept Card');
    assertOk(intentHtml.indexOf('ppt-zero-bar') !== -1, 'Intent Concept Card renders j. zero-burden commitment bar');

    App3.state.stratSubView = 'bubble';
    App3.renderStrategyWorkspace();
    assertOk(env3.document._mounts['strategy-mount'].innerHTML.indexOf('g9-matrix') !== -1, 'Strategy step 3 renders 9-Grid Priority Matrix with product names');

    App3.state.stratSubView = 'product_map';
    App3.state.mapAxisMode = 'single_brand';
    App3.state.roadmapBrand = 'Ulike';
    App3.renderStrategyWorkspace();
    assertOk(env3.document._mounts['strategy-mount'].innerHTML.indexOf('vmap-table') !== -1, 'Strategy step 1 single-brand roadmap renders');
    assertOk(env3.document._mounts['strategy-mount'].innerHTML.indexOf('Ulike 头皮光养吹风机') !== -1, 'Launched ¥1,299 Ulike hair dryer baseline renders on Ulike roadmap');

    App3.state.stratSubView = 'scenario_map';
    App3.renderStrategyWorkspace();
    var p24Html = env3.document._mounts['strategy-mount'].innerHTML;
    assertOk(p24Html.indexOf('p24-sheet') !== -1 && p24Html.indexOf('p24-lane') !== -1, 'Strategy step 2 renders horizontal persona 24H swimlane map');
    assertOk(p24Html.indexOf('Ulike 头皮光养吹风机') !== -1, 'Launched ¥1,299 Ulike hair dryer appears as existing product in 24H map');

    App3.updateIntentMeta('sy-hydra-pen', { recommender: '术原产品组', reason: '卡匣物理锁死50%+次抛复购', docUrl: 'https://feishu.cn/docx/demo' });
    assertEq(App3.state.intentReasons['sy-hydra-pen'].recommender, '术原产品组', 'Intent reason metadata persisted');

    App3.state.intelMode = 'weekly';
    App3.renderIntelWorkspace();
    var intelHtml = env3.document._mounts['intel-mount'].innerHTML;
    assertOk(intelHtml.indexOf('feed-conn-grid') !== -1 && intelHtml.indexOf('openFDA') !== -1, 'Intel workspace renders live openFDA 510(k) & authoritative source connectors');
    assertOk(intelHtml.indexOf('本期关键信息精要汇总') !== -1 || intelHtml.indexOf('最新期关键信息精要汇总') !== -1, 'Intel weekly renders numbered key info digest');

    App3.state.intelMode = 'longcycle';
    App3.renderIntelWorkspace();
    assertOk(env3.document._mounts['intel-mount'].innerHTML.indexOf('历史发展演变大事件脉络') !== -1, 'Intel longcycle renders 10-year historical big events');

    // 7. Feishu Two-Column 6/6 Quality Audit & Zero-Ellipsis Verification Across All 3 Periods
    var periods = App3.BUNDLE.industryIntel.periods;
    periods.forEach(function (pr) {
      App3.state.feishuPeriod = pr.id;
      App3.renderFeishuModalContent();
      var modalHtml = env3.document._mounts['feishu-modal-mount'].innerHTML;
      assertOk(modalHtml.indexOf('feishu-two-col-body') !== -1, 'Feishu modal uses left-right two-column layout for ' + pr.id);

      var digest = App3.BUNDLE.feishuDigests[pr.id];
      var pProds = App3.PRODUCTS.filter(function (p) { return p.periodId === pr.id; });
      var pIntel = App3.BUNDLE.industryIntel.items.filter(function (i) { return i.periodId === pr.id; });
      var audit = App3.computeDigestAudit(digest, pProds, pIntel, 17);
      assertEq(audit.checks.length, 6, '6 quality & completeness checks');
      assertEq(audit.allPassed, true, 'All 6 Feishu audit checks passed for ' + pr.id);
    });

    // 8. Standalone Offline Base64 HTML Export Verification
    App3.fetchImageAsBase64 = function (url) {
      return Promise.resolve('data:image/webp;base64,UklGRkAAAABXRUJQ//' + url.split('/').pop());
    };
    var makeFakeImg = function (src) {
      return {
        _src: src,
        src: src,
        getAttribute: function (k) { return k === 'src' ? this._src : ''; },
        setAttribute: function (k, v) { if (k === 'src') { this._src = v; this.src = v; } }
      };
    };
    var origImg = makeFakeImg('assets/products/bear2body.webp');
    var cloneImg = makeFakeImg('assets/products/bear2body.webp');
    var fakeCard = {
      querySelectorAll: function (sel) { return sel === 'img' ? [origImg] : []; },
      cloneNode: function () {
        return {
          querySelectorAll: function (sel) { return sel === 'img' ? [cloneImg] : []; },
          get outerHTML() { return '<div class="feishu-card-mock"><div class="feishu-two-col-body"><img src="' + cloneImg._src + '"/></div></div>'; }
        };
      }
    };
    App3.buildStandaloneFeishuHtml(fakeCard, '2026-12-08-w3').then(function (htmlOut) {
      assertOk(htmlOut.indexOf('src="data:image/webp;base64,') !== -1, 'Exported standalone HTML embeds Base64 image data URI');
      assertOk(htmlOut.indexOf('.feishu-two-col-body') !== -1, 'Exported standalone HTML includes two-column CSS');
      assertEq(htmlOut.indexOf('src="assets/products/'), -1, 'Zero broken relative image URLs remain in exported HTML');
    });
  }

  var MODULES = [
    'data/processed/hub_bundle_v3.js',
    'src/js/state.js',
    'src/js/render-catalog.js',
    'src/js/render-intent.js',
    'src/js/render-strategy.js',
    'src/js/render-intel.js',
    'src/js/render-feishu.js'
  ];

  if (isNode) {
    var fs = require('fs');
    var path = require('path');
    var vm = require('vm');
    var ROOT = path.resolve(__dirname, '..');

    runTestsInEnv(function (brokenStorage) {
      var store = {};
      var localStorage = brokenStorage
        ? { getItem: function () { throw new Error('SecurityError'); }, setItem: function () { throw new Error('QuotaExceededError'); } }
        : { getItem: function (k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); } };
      var sb = {
        window: null, globalThis: null, localStorage: localStorage, btoa: b64enc, atob: b64dec,
        matchMedia: function () { return { matches: false }; },
        document: makeMockDoc(),
        console: console
      };
      sb.window = sb; sb.globalThis = sb;
      vm.createContext(sb);
      MODULES.forEach(function (rel) {
        vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), sb, { filename: rel });
      });
      return sb;
    });
    console.log('[OK] Node.js v4.0 frontend unit, integration & boundary tests passed (100%).');
  } else if (typeof load === 'function') {
    var g = globalThis;
    g.window = g; g.btoa = b64enc; g.atob = b64dec;
    g.matchMedia = function () { return { matches: false }; };
    load('data/processed/hub_bundle_v3.js');

    runTestsInEnv(function (brokenStorage) {
      var store = {};
      g.localStorage = brokenStorage
        ? { getItem: function () { throw new Error('SecurityError'); }, setItem: function () { throw new Error('QuotaExceededError'); } }
        : { getItem: function (k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); } };
      g.UlikeApp = {};
      g.document = makeMockDoc();
      load('src/js/state.js');
      load('src/js/render-intent.js');
      load('src/js/render-catalog.js');
      load('src/js/render-strategy.js');
      load('src/js/render-intel.js');
      load('src/js/render-feishu.js');
      return g;
    });
    print('[OK] WebKit JSC v4.0 frontend unit, integration & boundary tests passed (100%).');
  }
})();
