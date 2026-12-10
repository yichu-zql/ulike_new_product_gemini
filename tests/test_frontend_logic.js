/* ==========================================================================
   Ulike Hub v3.1 — Automated Frontend Unit, Integration & Boundary Tests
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

  function runTestsInEnv(loadBundleAndModules) {
    // 1. Core State, 17 Initial Intent Items, PRD Edits & Reset Cleanup
    var env1 = loadBundleAndModules(false);
    var App = env1.UlikeApp;
    assertEq(App.PRODUCTS.length, 48, 'Expected 48 products in bundle');
    assertEq(App.getIntentPoolCount(), 17, 'Expected 17 initial intent items');

    var nonIntentProd = App.PRODUCTS.filter(function (p) { return !p.initialIntent; })[0];
    assertEq(App.toggleIntentQuick(nonIntentProd.id), true, 'Toggle add intent');
    assertEq(App.getIntentPoolCount(), 18, 'Pool count after adding 1');

    App.updateSampleMeta(nonIntentProd.id, { bom: '¥168', score: '9.1/10' });
    App.setNote(nonIntentProd.id, '买样备注');
    App.updatePrdEdit(nonIntentProd.id, { memSymbol: '「测试记忆点」' });
    App.resetPipelineDefault();
    assertEq(App.getIntentPoolCount(), 17, 'Reset restores exact 17 baseline');
    assertEq(Object.keys(App.state.samples).length, 0, 'Reset clears stale sample BOM/score metadata');
    assertEq(Object.keys(App.state.notes).length, 0, 'Reset clears stale notes');
    assertEq(Object.keys(App.state.prdEdits).length, 0, 'Reset clears stale PRD edits');

    // 2. Dual-Mode Filter Layout (C+A <-> D) & Breadcrumb Management
    App.setFilterLayout('left');
    assertEq(App.state.filterLayout, 'left', 'Switch to Scheme D left tree');
    App.setFilterLayout('top');
    assertEq(App.state.filterLayout, 'top', 'Switch back to Scheme C+A top matrix');

    App.state.categoryGroup = '面部抗衰与促渗';
    assertEq(App.filterCatalogProducts().length, 21, 'Category group filter matches 21 facial items');
    assertEq(App.getActiveFilterBreadcrumbs().length, 1, '1 active breadcrumb');
    App.clearSingleFilter('categoryGroup');
    assertEq(App.state.categoryGroup, 'ALL', 'Single filter cleared');

    // 3. Broken / Disabled localStorage Resilience
    var envBroken = loadBundleAndModules(true);
    var AppBroken = envBroken.UlikeApp;
    assertEq(AppBroken.getIntentPoolCount(), 17, 'Works when localStorage throws');
    AppBroken.applyTheme('dark');
    assertEq(envBroken.document.documentElement.themeAttr, 'dark', 'Theme applied cleanly');

    // 4. Share Snapshot Roundtrip & Corrupted Hash Boundary Test
    App.state.workspace = 'intent';
    App.setCatalogLens('brand_camp');
    App.setFilterLayout('left');
    var hash = App.encodeShareSnapshot();
    assertOk(hash.indexOf('#snapshot=') === 0, 'Snapshot hash prefix');

    assertEq(App.tryHydrateShareSnapshot('#snapshot=%%%INVALID_BASE64%%%'), false, 'Malformed snapshot returns false safely');

    var env2 = loadBundleAndModules(false);
    assertEq(env2.UlikeApp.tryHydrateShareSnapshot(hash), true, 'Valid snapshot hydrates');
    assertEq(env2.UlikeApp.state.workspace, 'intent', 'Workspace hydrated');
    assertEq(env2.UlikeApp.state.catalogLens, 'brand_camp', 'Catalog lens hydrated');
    assertEq(env2.UlikeApp.state.filterLayout, 'left', 'Filter layout hydrated');

    // 5. Visual Metaphor Search ("水蜜桃") & XSS-Safe Keyword Highlighting
    var env3 = loadBundleAndModules(false);
    var App3 = env3.UlikeApp;
    App3.state.search = '水蜜桃';
    var peachHits = App3.filterCatalogProducts();
    assertOk(peachHits.length >= 1 && peachHits[0].id === 'new-pmd-wave-spatula', 'Search matches visual metaphor symbol');

    var hl = App3.highlightMatch('给水蜜桃抛光剃绒 <script>alert(1)</script>');
    assertOk(hl.indexOf('<mark class="kw-hit">水蜜桃</mark>') !== -1, 'Keyword highlighted');
    assertOk(hl.indexOf('<script>') === -1, 'XSS escaped inside highlightMatch');

    App3.state.search = '';
    var cardHtml = App3.renderProductCard(App3.PRODUCTS[0]);
    assertOk(cardHtml.indexOf('一句话机会切口') !== -1, '6-element card contains opportunity cutpoint');
    assertOk(cardHtml.indexOf('目标人群') !== -1, '6-element card contains target audience');
    assertOk(cardHtml.indexOf('对应卖点') !== -1, '6-element card contains memory anchor selling point');

    // 6. Feishu Weekly Briefing Audit & Standalone Offline Base64 HTML Export Verification
    var periods = App3.BUNDLE.industryIntel.periods;
    periods.forEach(function (pr) {
      var digest = App3.BUNDLE.feishuDigests[pr.id];
      var pProds = App3.PRODUCTS.filter(function (p) { return p.periodId === pr.id; });
      var pIntel = App3.BUNDLE.industryIntel.items.filter(function (i) { return i.periodId === pr.id; });
      var audit = App3.computeDigestAudit(digest, pProds, pIntel, 17);
      assertEq(audit.allPassed, true, 'Feishu UI audit passed for ' + pr.id);
    });

    // Verify buildStandaloneFeishuHtml converts relative assets/products/* img srcs to data:image/* Base64 URIs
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
          get outerHTML() { return '<div class="feishu-card-mock"><img src="' + cloneImg._src + '"/></div>'; }
        };
      }
    };
    App3.buildStandaloneFeishuHtml(fakeCard, '2026-12-08-w3').then(function (htmlOut) {
      assertOk(htmlOut.indexOf('src="data:image/webp;base64,') !== -1, 'Exported standalone HTML embeds Base64 image data URI');
      assertEq(htmlOut.indexOf('src="assets/products/'), -1, 'Zero broken relative image URLs remain in exported HTML');
    });
  }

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
        document: { documentElement: { themeAttr: 'light', setAttribute: function (k, v) { if (k === 'data-theme') this.themeAttr = v; } }, getElementById: function () { return null; } },
        console: console
      };
      sb.window = sb; sb.globalThis = sb;
      vm.createContext(sb);
      ['data/processed/hub_bundle_v3.js', 'src/js/state.js', 'src/js/render-catalog.js', 'src/js/render-feishu.js'].forEach(function (rel) {
        vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), sb, { filename: rel });
      });
      return sb;
    });
    console.log('[OK] Node.js v3.1 frontend unit, integration & boundary tests passed (100%).');
  } else if (typeof load === 'function') {
    var g = globalThis;
    g.window = g; g.btoa = b64enc; g.atob = b64dec;
    g.matchMedia = function () { return { matches: false }; };
    g.document = { documentElement: { themeAttr: 'light', setAttribute: function (k, v) { if (k === 'data-theme') this.themeAttr = v; } }, getElementById: function () { return null; } };
    load('data/processed/hub_bundle_v3.js');

    runTestsInEnv(function (brokenStorage) {
      var store = {};
      g.localStorage = brokenStorage
        ? { getItem: function () { throw new Error('SecurityError'); }, setItem: function () { throw new Error('QuotaExceededError'); } }
        : { getItem: function (k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); } };
      g.UlikeApp = {};
      g.document.documentElement.themeAttr = 'light';
      load('src/js/state.js');
      load('src/js/render-catalog.js');
      load('src/js/render-feishu.js');
      return g;
    });
    print('[OK] WebKit JSC v3.1 frontend unit, integration & boundary tests passed (100%).');
  }
})();
