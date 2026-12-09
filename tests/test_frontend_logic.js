/* ==========================================================================
   Ulike Hub v3.0 — Automated Frontend Unit, Integration & Boundary Tests
   Compatible with both Node.js (`node tests/test_frontend_logic.js`)
   and macOS WebKit JavaScriptCore (`jsc tests/test_frontend_logic.js`).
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
    // 1. Core State, 17 Initial Intent Items & 4-Stage Pipeline Flow
    var env1 = loadBundleAndModules(false);
    var App = env1.UlikeApp;
    assertEq(App.PRODUCTS.length, 48, 'Expected 48 products in bundle');
    assertEq(App.getIntentPoolCount(), 17, 'Expected 17 initial intent items');

    var nonIntentProd = App.PRODUCTS.filter(function (p) { return !p.initialIntent; })[0];
    assertOk(Boolean(nonIntentProd), 'Must have non-intent product');
    assertEq(App.toggleIntentQuick(nonIntentProd.id), true, 'Toggle add intent');
    assertEq(App.getIntentPoolCount(), 18, 'Pool count after adding 1');

    App.setStage(nonIntentProd.id, 'sample');
    assertEq(App.isInIntentPool(nonIntentProd.id), true, 'Sample stage remains in active pool');
    App.setStage(nonIntentProd.id, 'archived');
    assertEq(App.isInIntentPool(nonIntentProd.id), false, 'Archived stage moves out of active pool');
    assertEq(App.getStage(nonIntentProd.id), 'archived', 'Stage is archived');

    App.updateSampleMeta(nonIntentProd.id, { bom: '¥168', score: '9.1/10' });
    App.setNote(nonIntentProd.id, '买样备注');
    App.resetPipelineDefault();
    assertEq(App.getIntentPoolCount(), 17, 'Reset restores exact 17 baseline');
    assertEq(Object.keys(App.state.samples).length, 0, 'Reset clears stale sample BOM/score metadata');
    assertEq(Object.keys(App.state.notes).length, 0, 'Reset clears stale notes');

    // 2. Boundary Test: Broken / Disabled localStorage Resilience
    var envBroken = loadBundleAndModules(true);
    var AppBroken = envBroken.UlikeApp;
    assertEq(AppBroken.getIntentPoolCount(), 17, 'Works even when localStorage throws');
    AppBroken.applyTheme('dark');
    assertEq(envBroken.document.documentElement.themeAttr, 'dark', 'Theme applied cleanly under storage failure');
    AppBroken.setNote(AppBroken.PRODUCTS[0].id, '无痕模式备注不崩溃');
    assertEq(AppBroken.state.notes[AppBroken.PRODUCTS[0].id], '无痕模式备注不崩溃', 'In-memory note preserved');

    // 3. Share Snapshot Roundtrip & Corrupted Hash Boundary Test
    App.state.workspace = 'intent';
    App.state.roleLens = 'strategy';
    var hash = App.encodeShareSnapshot();
    assertOk(hash.indexOf('#snapshot=') === 0, 'Snapshot hash prefix');

    assertEq(App.tryHydrateShareSnapshot('#snapshot=%%%INVALID_BASE64%%%'), false, 'Malformed snapshot returns false safely');
    assertEq(App.getIntentPoolCount(), 17, 'Malformed snapshot does not corrupt pipeline');

    var env2 = loadBundleAndModules(false);
    assertEq(env2.UlikeApp.tryHydrateShareSnapshot(hash), true, 'Valid snapshot hydrates');
    assertEq(env2.UlikeApp.state.workspace, 'intent', 'Workspace hydrated');
    assertEq(env2.UlikeApp.state.roleLens, 'strategy', 'Role hydrated');
    assertEq(env2.UlikeApp.getIntentPoolCount(), 17, 'Intent count hydrated');

    // 4. Multi-Facet Catalog Filtering, Search Edge Cases & XSS Escaping
    var env3 = loadBundleAndModules(false);
    var App3 = env3.UlikeApp;
    App3.state.tier = 'NEW_TRACK';
    assertEq(App3.filterCatalogProducts().length, 6, '6 NEW_TRACK items');

    App3.state.tier = 'ALL';
    App3.state.brand = '新赛道孵化';
    assertEq(App3.filterCatalogProducts().length, 6, '6 New-Track brand items');

    App3.state.brand = 'ALL';
    App3.state.search = '__IMPOSSIBLE_QUERY_9999__';
    assertEq(App3.filterCatalogProducts().length, 0, 'Empty search result handled');

    App3.state.search = '红光';
    assertOk(App3.filterCatalogProducts().length >= 5, 'Keyword search matches red-light items');

    var escaped = App3.esc('<img src=x onerror="alert(1)">');
    assertOk(escaped.indexOf('<img') === -1 && escaped.indexOf('&lt;img') !== -1, 'XSS escaping');

    // 5. Five Role Perspectives Render Genuinely Distinct Card Structures
    var sampleProduct = App3.PRODUCTS[0];
    var seenLayouts = {};
    var uniqueCount = 0;
    ['all', 'strategy', 'product', 'marketing', 'rd'].forEach(function (role) {
      App3.state.roleLens = role;
      var html = App3.renderProductCard(sampleProduct);
      assertOk(html.length > 400, 'Rendered card HTML non-trivial');
      if (!seenLayouts[html]) {
        seenLayouts[html] = true;
        uniqueCount++;
      }
    });
    assertEq(uniqueCount, 5, 'All 5 role perspectives must render distinct card bodies');

    // 6. Feishu Weekly Briefing Audit Verification Across All Periods
    var periods = App3.BUNDLE.industryIntel.periods;
    assertOk(periods.length >= 3, 'At least 3 periods');
    periods.forEach(function (pr) {
      var digest = App3.BUNDLE.feishuDigests[pr.id];
      var pProds = App3.PRODUCTS.filter(function (p) { return p.periodId === pr.id; });
      var pIntel = App3.BUNDLE.industryIntel.items.filter(function (i) { return i.periodId === pr.id; });
      var audit = App3.computeDigestAudit(digest, pProds, pIntel, 17);
      assertEq(audit.allPassed, true, 'Feishu UI audit passed for ' + pr.id);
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
        ? {
            getItem: function () { throw new Error('SecurityError'); },
            setItem: function () { throw new Error('QuotaExceededError'); }
          }
        : {
            getItem: function (k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
            setItem: function (k, v) { store[k] = String(v); }
          };
      var sb = {
        window: null,
        globalThis: null,
        localStorage: localStorage,
        btoa: b64enc,
        atob: b64dec,
        matchMedia: function () { return { matches: false }; },
        document: {
          documentElement: { themeAttr: 'light', setAttribute: function (k, v) { if (k === 'data-theme') this.themeAttr = v; } },
          getElementById: function () { return null; }
        },
        console: console
      };
      sb.window = sb;
      sb.globalThis = sb;
      vm.createContext(sb);
      ['data/processed/hub_bundle_v3.js', 'src/js/state.js', 'src/js/render-catalog.js', 'src/js/render-feishu.js'].forEach(function (rel) {
        vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), sb, { filename: rel });
      });
      return sb;
    });
    console.log('[OK] Node.js frontend unit, integration & boundary tests passed (100%).');
  } else if (typeof load === 'function') {
    // macOS WebKit JavaScriptCore (`jsc`)
    var g = globalThis;
    g.window = g;
    g.btoa = b64enc;
    g.atob = b64dec;
    g.matchMedia = function () { return { matches: false }; };
    g.document = {
      documentElement: { themeAttr: 'light', setAttribute: function (k, v) { if (k === 'data-theme') this.themeAttr = v; } },
      getElementById: function () { return null; }
    };

    load('data/processed/hub_bundle_v3.js');

    runTestsInEnv(function (brokenStorage) {
      var store = {};
      g.localStorage = brokenStorage
        ? {
            getItem: function () { throw new Error('SecurityError'); },
            setItem: function () { throw new Error('QuotaExceededError'); }
          }
        : {
            getItem: function (k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
            setItem: function (k, v) { store[k] = String(v); }
          };
      g.UlikeApp = {};
      g.document.documentElement.themeAttr = 'light';
      load('src/js/state.js');
      load('src/js/render-catalog.js');
      load('src/js/render-feishu.js');
      return g;
    });
    print('[OK] WebKit JSC frontend unit, integration & boundary tests passed (100%).');
  }
})();
