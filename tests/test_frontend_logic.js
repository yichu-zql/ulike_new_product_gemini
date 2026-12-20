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
    // 1. Core v6.1 State, 4 Consolidated Tiers (51 Zero-Duplicate SKUs, Week 4 = 25), 17 Initial Intent Items
    var env1 = loadBundleAndModules(false);
    var App = env1.UlikeApp;
    assertEq(App.BUNDLE.version, '6.1.0', 'Expected v6.1.0 bundle');
    assertEq(App.PRODUCTS.length, 51, 'Expected 51 deduplicated opportunity products in v6.1 bundle');
    assertEq(App.PRODUCTS.filter(function (p) { return p.periodId === '2026-12-19-w4'; }).length, 25, 'Exact 25 Week 4 SKUs');
    assertOk(App.PRODUCTS.filter(function (p) { return p.tier === 'MAIN'; }).length >= 20, '>=20 MAIN flagship items');
    assertOk(App.PRODUCTS.filter(function (p) { return p.tier === 'EXT'; }).length >= 14, '>=14 EXT traffic/consumable items');
    assertOk(App.PRODUCTS.filter(function (p) { return p.tier === 'NEW_TRACK'; }).length >= 9, '>=9 NEW_TRACK incubation items');
    assertOk(App.PRODUCTS.filter(function (p) { return p.tier === 'RESERVE'; }).length >= 4, '>=4 RESERVE items');
    assertEq(App.getIntentPoolCount(), 17, 'Expected 17 initial intent items');
    assertEq(App.state.viewMode, 'drill_list', 'Default catalog viewMode is compact drill_list');
    assertOk(App.PRODUCT_MAP.has('w4-ulike-cfj10-pro') && App.PRODUCT_MAP.has('sy-hydra-pen'), 'Core W4 & merged intent SKUs present');
    assertEq(App.PRODUCT_MAP.get('cold-lipolysis-belt').primaryBrand, '极萌', 'Fixed cold-lipolysis-belt brand -> 极萌');
    assertEq(App.PRODUCT_MAP.get('withings-sleep').primaryBrand, '新赛道孵化', 'Fixed withings-sleep brand -> 新赛道孵化');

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
    assertOk(App.filterCatalogProducts().length >= 12, 'L1 category group filter matches facial items');
    App.state.subCategory = '无针水光与超导仪';
    assertOk(App.filterCatalogProducts().length >= 3, 'L1 + L2 subcategory matches >=3 deduplicated items');
    assertEq(App.getActiveFilterBreadcrumbs().length, 2, '2 active breadcrumbs for L1 + L2');
    App.resetAllCatalogFilters();
    assertEq(App.filterCatalogProducts().length, 51, 'Reset restores all 51 deduplicated items');

    App.state.track = '已有品代际迭代';
    assertEq(App.filterCatalogProducts().length, 8, '6th sourcing track 已有品代际迭代 matches 8 iteration SKUs');
    App.state.track = 'ALL';

    App.state.hideIntentItems = true;
    assertEq(App.filterCatalogProducts().length, 34, 'Blind-review filter excludes 17 intent items -> 34 candidates');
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
    assertOk(combHtml.indexOf('optA-split-v64') !== -1 && combHtml.indexOf('step-grid-2x2') !== -1 && combHtml.indexOf('fc-usage-strip') !== -1, '1-Screen-1-Product v6.4 renders 55:45 split, 2x2 micro-step grid, and unified full-width usage strip');
    assertOk(combHtml.indexOf('vh-v61-card') !== -1 && combHtml.indexOf('vh-mini-strip') !== -1 && combHtml.indexOf('拖拽对比') !== -1, '1-Screen-1-Product embeds compact controlled-proof Visual Hammer thumbnail with modal trigger');
    assertOk(combHtml.indexOf('data-back-to-list="1"') !== -1 && combHtml.indexOf('target="_blank"') !== -1, 'Dossier renders back-to-list nav and clickable external benchmark product link');
    assertEq(combHtml.indexOf('flip-card-wrap'), -1, '3D flip completely removed');
    assertEq(combHtml.indexOf('\u5d14\u65af'), -1, 'Zero legacy concept card label in 1-Screen-1-Product');
    assertOk(combHtml.indexOf('line-clamp') === -1, 'Zero CSS line-clamp slicing on product dossiers');

    var fmtOut = App3.formatStructuredPoints('①传统艾灸烟大呛鼻；②初代电子罐厚如保温杯；③升温慢');
    assertOk(fmtOut.indexOf('pt-stack') !== -1 && fmtOut.indexOf('①') !== -1 && fmtOut.indexOf('③') !== -1, 'formatStructuredPoints splits ①②③ into clean hanging-indent lines');

    // 6. Workspace 1, 2, 3 (3-Module Strategy with Iteration First), 4 & Wide Newspaper Checks
    assertEq(App3.state.stratSubView, 'iteration', 'Strategy workspace defaults to Old-Product Iteration first');
    App3.renderCatalogWorkspace();
    var catHtml = env3.document._mounts['catalog-workspace-root'].innerHTML;
    var stickyHtml = env3.document._mounts['global-sticky-bar'].innerHTML;
    assertOk(catHtml.indexOf('uf-v6-bar') !== -1 && catHtml.indexOf('zones-v5-grid') === -1, 'Catalog renders clean 1-row filter bar with top zone cards removed');
    assertOk(catHtml.indexOf('data-drill-sort="price"') !== -1 && stickyHtml.indexOf('sticky-filters-v64') !== -1, 'Catalog renders sortable sticky table headers and simplified interactive sticky filter bar');
    assertOk(catHtml.indexOf('已有品代际迭代') !== -1, 'Catalog 1-row filter exposes 已有品代际迭代 sourcing track');
    assertOk(catHtml.indexOf('drill-v63-table') !== -1 && catHtml.indexOf('data-open-optA="sy-hydra-pen"') !== -1 && catHtml.indexOf('<img src="assets/products/') !== -1, 'Catalog photo list retains real product thumbnails and jumps directly to 1-Screen-1-Product on row click');
    assertEq(catHtml.indexOf('drill-expand-row'), -1, 'Half-empty inline drill-expand-row removed in favor of direct 1-Screen-1-Product jump');

    App3.renderIntentWorkspace();
    var intentHtml = env3.document._mounts['intent-mount'].innerHTML;
    assertOk(intentHtml.indexOf('fc-float-card') !== -1 && intentHtml.indexOf('fc-vis-pair') !== -1 && intentHtml.indexOf('fc-rtb-row') !== -1 && intentHtml.indexOf('vh-mini-strip') !== -1, 'Intent workspace preserves 100% unabbreviated PPT Product Concept Card + compact Visual Hammer');
    assertOk(intentHtml.indexOf('fc-zero-strip') !== -1 && intentHtml.indexOf('\u5d14\u65af') === -1, 'Intent workspace has zero-burden strip and clean naming');

    App3.state.stratSubView = 'iteration';
    App3.renderStrategyWorkspace();
    var iterHtml = env3.document._mounts['strategy-mount'].innerHTML;
    assertOk(iterHtml.indexOf('strat-mod3-nav') !== -1 && iterHtml.indexOf('第一步') === -1 && iterHtml.indexOf('第二步') === -1, 'Strategy uses clean 3-module switcher without step numbers');
    assertOk(iterHtml.indexOf('iter-v6-canvas') !== -1 && iterHtml.indexOf('iter-v6-mapgrid') !== -1 && iterHtml.indexOf('查看专属产品概念卡') !== -1, 'Strategy Module 1 preserves full 3-direction visual iteration tree, 3-column point mappings & dedicated Concept Card CTA');
    var sim = App3.generateCustomIterationSuggestion(App3.BUNDLE.iterationTrees[0], '加入微距头皮检测镜头自动匹配光养模式');
    assertOk(sim && sim.suggestedName && sim.mapped.length === 3 && sim.draftConceptCard && sim.draftConceptCard.rtbPillars.length === 3, 'Custom upgrade simulator generates real standalone draftConceptCard');

    App3.state.stratSubView = 'bubble';
    App3.renderStrategyWorkspace();
    assertOk(env3.document._mounts['strategy-mount'].innerHTML.indexOf('g9-matrix') !== -1 && env3.document._mounts['strategy-mount'].innerHTML.indexOf('strat-lens-bar') !== -1, 'Strategy Module 2 renders 9-Grid Priority Matrix with inline dual-lens toggle');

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
    assertOk(intelHtml.indexOf('intel-v6-grid4') !== -1 && intelHtml.indexOf('openFDA') !== -1, 'Intel workspace renders fixed 4 standing columns & collapsible openFDA feed');
    assertOk(intelHtml.indexOf('本期关键信息精要汇总') !== -1, 'Intel weekly renders numbered key info digest');

    App3.state.intelMode = 'longcycle';
    App3.renderIntelWorkspace();
    assertOk(env3.document._mounts['intel-mount'].innerHTML.indexOf('历史发展演变大事件脉络') !== -1, 'Intel longcycle renders 10-year historical big events');

    // 7. Wide Equal-Height Zero-Clip Newspaper Briefing & 6/6 Quality Audit Across All 4 Periods
    var periods = App3.BUNDLE.industryIntel.periods;
    periods.forEach(function (pr) {
      App3.state.feishuPeriod = pr.id;
      App3.renderFeishuModalContent();
      var modalHtml = env3.document._mounts['feishu-modal-mount'].innerHTML;
      assertOk(modalHtml.indexOf('news-v6-paper') !== -1 && modalHtml.indexOf('news-v61-guide') !== -1 && modalHtml.indexOf('news-v61-rwhy') !== -1, 'Newspaper renders 3 Edition Quick-Scan Guides & left-aligned 0-wrap rows for ' + pr.id);

      var digest = App3.BUNDLE.feishuDigests[pr.id];
      var pProds = App3.PRODUCTS.filter(function (p) { return p.periodId === pr.id; });
      var pIntel = App3.BUNDLE.industryIntel.items.filter(function (i) { return i.periodId === pr.id; });
      var audit = App3.computeDigestAudit(digest, pProds, pIntel, 17);
      assertEq(audit.checks.length, 6, '6 quality & completeness checks');
      assertEq(audit.allPassed, true, 'All 6 Newspaper audit checks passed for ' + pr.id);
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
    App3.buildStandaloneFeishuHtml(fakeCard, '2026-12-19-w4').then(function (htmlOut) {
      assertOk(htmlOut.indexOf('src="data:image/webp;base64,') !== -1, 'Exported standalone HTML embeds Base64 image data URI');
      assertOk(htmlOut.indexOf('.news-v6-body') !== -1, 'Exported standalone HTML includes wide newspaper CSS');
      assertEq(htmlOut.indexOf('src="assets/products/'), -1, 'Zero broken relative image URLs remain in exported HTML');
    });
  }

  var MODULES = [
    'data/processed/hub_bundle_v3.js',
    'src/js/state.js',
    'src/js/render-shared-cards.js',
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
      load('src/js/render-shared-cards.js');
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
