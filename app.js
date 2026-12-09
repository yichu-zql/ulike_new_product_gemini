(function () {
  'use strict';

  const HUB = window.ULIKE_HUB_DATA || { items: [] };
  const ITEMS = HUB.items || [];
  const ITEM_MAP = new Map(ITEMS.map((it) => [it.id, it]));

  const STORAGE_KEY_INTENT = 'ulike_hub_v2_intent_ids';
  const STORAGE_KEY_NOTES = 'ulike_hub_v2_intent_notes';

  const TIER_META = {
    S: { label: 'S级战略主推', short: 'S级主推', cls: 'tier-S', color: '#9E1B5E' },
    EXT: { label: '延展品（非主推）', short: '延展品', cls: 'tier-EXT', color: '#3653C9' },
    A: { label: 'A级赛道机会', short: 'A级机会', cls: 'tier-A', color: '#0C7A5B' },
    B: { label: 'B级前沿雷达', short: 'B级雷达', cls: 'tier-B', color: '#B45309' }
  };

  // Load persisted Intent Pool or initialize with the 17 existing 已选意向品
  function loadIntentSet() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_INTENT);
      if (saved) {
        const arr = JSON.parse(saved);
        if (Array.isArray(arr)) return new Set(arr.filter((id) => ITEM_MAP.has(id)));
      }
    } catch (e) {}
    return new Set(ITEMS.filter((it) => it.initialIntent).map((it) => it.id));
  }

  function loadNotes() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_NOTES);
      if (saved) return JSON.parse(saved) || {};
    } catch (e) {}
    return {};
  }

  const state = {
    workspace: 'catalog', // 'catalog' | 'intent' | 'strategy'
    roleLens: 'all',      // 'all' | 'strategy' | 'product' | 'marketing' | 'rd'
    tier: 'ALL',
    brand: 'ALL',
    category: 'ALL',
    track: 'ALL',
    marketLevel: 'ALL',
    origin: 'ALL',
    search: '',
    viewMode: 'grid',     // 'grid' | 'table'
    intentBrandFilter: 'ALL',
    intentSet: loadIntentSet(),
    notes: loadNotes(),
    pkList: [],
    activeDrawerId: null,
    currentFilteredIds: []
  };

  function saveIntentSet() {
    try {
      localStorage.setItem(STORAGE_KEY_INTENT, JSON.stringify(Array.from(state.intentSet)));
    } catch (e) {}
  }

  function saveNotes() {
    try {
      localStorage.setItem(STORAGE_KEY_NOTES, JSON.stringify(state.notes));
    } catch (e) {}
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function marketLevelBadge(level) {
    if (level === '国内精准细分') return '<span class="lvl-pill lvl-精准">国内细分</span>';
    if (level === '国内需求测算') return '<span class="lvl-pill lvl-测算">国内测算</span>';
    return '<span class="lvl-pill lvl-全球">全球口径</span>';
  }

  function extractSuggestedPrice(pricingStr) {
    const m = String(pricingStr || '').match(/¥\s*[\d,]+(?:–[\d,]+)?/);
    return m ? m[0].replace(/\s+/g, '') : pricingStr.split('｜')[0].slice(0, 16);
  }

  // Populate Filter Selects dynamically
  function initFilterOptions() {
    const cats = Array.from(new Set(ITEMS.map((i) => i.category)));
    const tracks = Array.from(new Set(ITEMS.map((i) => i.channelTrack)));

    const catSel = document.getElementById('f-category');
    cats.forEach((c) => {
      const count = ITEMS.filter((i) => i.category === c).length;
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = `${c} (${count})`;
      catSel.appendChild(opt);
    });

    const trkSel = document.getElementById('f-track');
    tracks.forEach((t) => {
      const count = ITEMS.filter((i) => i.channelTrack === t).length;
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = `${t} (${count})`;
      trkSel.appendChild(opt);
    });
  }

  function matchesCatalogFilters(item) {
    if (state.tier !== 'ALL' && item.tier !== state.tier) return false;
    if (state.brand !== 'ALL' && !(item.brands || []).includes(state.brand)) return false;
    if (state.category !== 'ALL' && item.category !== state.category) return false;
    if (state.track !== 'ALL' && item.channelTrack !== state.track) return false;
    if (state.marketLevel !== 'ALL' && item.market.level !== state.marketLevel) return false;
    if (state.origin === 'picked17' && !item.initialIntent) return false;
    if (state.origin === 'new25' && item.initialIntent) return false;

    if (state.search) {
      const q = state.search.toLowerCase();
      const hay = [
        item.name,
        item.category,
        item.channelTrack,
        (item.brands || []).join(' '),
        item.refProduct?.brandModel,
        item.refProduct?.priceDisplay,
        item.definitionCard?.conceptName,
        item.definitionCard?.oneLiner,
        (item.definitionCard?.uxIteration?.tags || []).join(' '),
        item.visualHammer?.hookTitle,
        item.targetAudience?.persona,
        item.targetAudience?.searchKeywords
      ].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  // Role-Adaptive Card Spotlight HTML
  function renderRoleSpotlight(item) {
    const uxTags = (item.definitionCard?.uxIteration?.tags || [])
      .map((t) => `<span class="ux-pill">✦ ${esc(t)}</span>`)
      .join('');

    if (state.roleLens === 'strategy') {
      return `
        <div class="p-spotlight">
          <div style="font-size:11.5px;color:var(--fg-secondary);"><strong>我方基础：</strong>${esc(item.market.capabilityFit)} · <strong>寻源：</strong>${esc(item.channelTrack)}</div>
          <div class="hammer-line" style="background:#ECFDF5;color:#0F6E56;">💰 ${esc(item.market.revenueTarget)}</div>
        </div>`;
    }
    if (state.roleLens === 'product') {
      return `
        <div class="p-spotlight">
          <div class="ux-tags">${uxTags}</div>
          <div style="font-size:11.5px;color:var(--fg-secondary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
            <strong>体验重构：</strong>${esc(item.definitionCard?.uxIteration?.afterInnovation)}
          </div>
        </div>`;
    }
    if (state.roleLens === 'marketing') {
      return `
        <div class="p-spotlight">
          <div class="hammer-line">🎬 ${esc(item.visualHammer?.hookTitle)}</div>
          <div style="font-size:11.5px;color:var(--fg-secondary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
            <strong>10秒实验：</strong>${esc(item.visualHammer?.liveExperiment)}
          </div>
        </div>`;
    }
    if (state.roleLens === 'rd') {
      return `
        <div class="p-spotlight">
          <div class="ux-tags">${(item.techStack || []).map((t) => `<span class="ux-pill">⚙ ${esc(t)}</span>`).join('')}</div>
          <div style="font-size:11.5px;color:var(--fg-secondary);"><strong>合规路径：</strong>${esc(item.compliance)}</div>
        </div>`;
    }
    // Default 'all' balanced view
    return `
      <div class="p-spotlight">
        <div class="ux-tags">${uxTags}</div>
        <div class="hammer-line" title="${esc(item.visualHammer?.hookTitle)}">🎬 视觉锤：${esc(item.visualHammer?.hookTitle)}</div>
      </div>`;
  }

  function renderProductCard(item, showNoteBox) {
    const tMeta = TIER_META[item.tier] || TIER_META.S;
    const inIntent = state.intentSet.has(item.id);
    const inPk = state.pkList.includes(item.id);
    const brandTags = (item.brands || [])
      .map((b) => `<span class="b-tag b-${esc(b)}">${esc(b)}</span>`)
      .join('');
    const suggestedPrice = extractSuggestedPrice(item.definitionCard?.pricingAndChannel || '');
    const noteVal = state.notes[item.id] || '';

    return `
      <article class="p-card ${inIntent ? 'in-intent' : ''}" data-id="${esc(item.id)}">
        <div class="p-media" data-open-detail="${esc(item.id)}">
          <div class="p-badges-top">
            <div class="p-badges-left">
              <span class="tier-badge ${tMeta.cls}">${esc(tMeta.short)}</span>
              <span class="origin-badge">${item.initialIntent ? '既有17意向' : '战略新挖'}</span>
            </div>
            <button type="button" class="intent-btn ${inIntent ? 'active' : ''}" data-toggle-intent="${esc(item.id)}" title="勾选加入或移出独立意向品库">
              ${inIntent ? '★ 已在意向库' : '☆ 加入意向库'}
            </button>
          </div>
          <img src="${esc(item.refProduct.image)}" alt="${esc(item.refProduct.brandModel)}" loading="lazy" />
          <div class="ref-price-bar" title="参考标杆：${esc(item.refProduct.brandModel)} | 零售价：${esc(item.refProduct.priceDisplay)}">
            <span class="ref-name">参考品：${esc(item.refProduct.brandModel)}</span>
            <span class="ref-price">${esc(item.refProduct.priceDisplay.split('·')[0].trim())}</span>
          </div>
        </div>

        <div class="p-body">
          <div class="p-meta-row">
            <div class="brand-tags">${brandTags}</div>
            <span class="cat-tag">${esc(item.category)} · ${esc(item.formFactor)}</span>
          </div>

          <h3 class="p-title" data-open-detail="${esc(item.id)}">${esc(item.name)}</h3>

          ${item.tier === 'EXT' && item.parentTrack ? `<div class="ext-parent-note">🔗 ${esc(item.parentTrack)}</div>` : ''}

          <p class="p-oneliner">${esc(item.definitionCard?.oneLiner)}</p>

          <div class="p-metrics">
            <div class="metric-col">
              <span class="metric-k">市场规模 ${marketLevelBadge(item.market.level)}</span>
              <span class="metric-v">${esc(item.market.headline)}</span>
            </div>
            <div class="metric-col">
              <span class="metric-k">由莱拟定定价</span>
              <span class="metric-v">${esc(suggestedPrice)}</span>
            </div>
          </div>

          ${renderRoleSpotlight(item)}

          ${showNoteBox ? `
            <div class="intent-note-box">
              <textarea rows="2" class="intent-note-input" data-note-id="${esc(item.id)}" placeholder="添加立项跟进备注（如：指派负责人、样品采买状态、法规确认点…）">${esc(noteVal)}</textarea>
            </div>
          ` : ''}

          <div class="p-footer">
            <label class="pk-check">
              <input type="checkbox" data-toggle-pk="${esc(item.id)}" ${inPk ? 'checked' : ''} />
              加入PK对比
            </label>
            <button type="button" class="btn-detail" data-open-detail="${esc(item.id)}">
              定义卡 & 视觉锤 →
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderCompactTable(items) {
    if (!items.length) {
      return `<div class="panel-card" style="text-align:center;padding:48px;color:var(--fg-muted);">没有匹配当前筛选条件的新品，请点击「重置」查看全部 42 款。</div>`;
    }
    const rows = items.map((item) => {
      const tMeta = TIER_META[item.tier] || TIER_META.S;
      const inIntent = state.intentSet.has(item.id);
      const brandTags = (item.brands || []).map((b) => `<span class="b-tag b-${esc(b)}">${esc(b)}</span>`).join(' ');
      return `
        <tr>
          <td>
            <div class="tbl-prod">
              <img class="tbl-thumb" src="${esc(item.refProduct.image)}" alt="${esc(item.name)}" data-open-detail="${esc(item.id)}" />
              <div>
                <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
                  <span class="tier-badge ${tMeta.cls}">${esc(tMeta.short)}</span>
                  <strong style="cursor:pointer;font-size:14px;" data-open-detail="${esc(item.id)}">${esc(item.name)}</strong>
                </div>
                <div style="font-size:12px;color:var(--fg-muted);">参考品：${esc(item.refProduct.brandModel)} · <strong style="color:var(--primary)">${esc(item.refProduct.priceDisplay)}</strong></div>
              </div>
            </div>
          </td>
          <td><div style="display:flex;flex-direction:column;gap:4px;"><div>${brandTags}</div><span style="font-size:11.5px;color:var(--fg-muted);">${esc(item.category)}</span></div></td>
          <td>
            <div style="font-weight:700;">${esc(item.market.headline)}</div>
            <div style="margin-top:2px;">${marketLevelBadge(item.market.level)} <span style="font-size:11.5px;color:var(--fg-muted);">${esc(item.market.capabilityFit.split('（')[0])}基础</span></div>
          </td>
          <td style="max-width:250px;">
            <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:4px;">
              ${(item.definitionCard?.uxIteration?.tags || []).slice(0, 2).map((t) => `<span class="ux-pill">${esc(t)}</span>`).join('')}
            </div>
            <div style="font-size:12px;color:var(--primary);font-weight:600;">🎬 ${esc(item.visualHammer?.hookTitle)}</div>
          </td>
          <td style="white-space:nowrap;">
            <button type="button" class="intent-btn ${inIntent ? 'active' : ''}" data-toggle-intent="${esc(item.id)}">
              ${inIntent ? '★ 已入意向' : '☆ 选入意向'}
            </button>
          </td>
          <td style="white-space:nowrap;">
            <button type="button" class="btn-detail" data-open-detail="${esc(item.id)}">详情 →</button>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="compact-table-wrap">
        <table class="compact-table">
          <thead>
            <tr>
              <th>机会新品 & 参考标杆实拍价</th>
              <th>品牌落位 & 赛道</th>
              <th>市场规模（三级口径）</th>
              <th>UX微创新切口 & 视觉锤</th>
              <th>意向品库</th>
              <th>产品定义卡</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function updateBadgesAndCounts() {
    document.getElementById('nav-total-count').textContent = ITEMS.length;
    document.getElementById('nav-intent-count').textContent = state.intentSet.size;
    const heroBadge = document.getElementById('intent-hero-badge');
    if (heroBadge) heroBadge.textContent = `已选 ${state.intentSet.size} 款`;
  }

  function renderCatalog() {
    const filtered = ITEMS.filter(matchesCatalogFilters);
    state.currentFilteredIds = filtered.map((i) => i.id);
    document.getElementById('shown-count').textContent = filtered.length;

    const mount = document.getElementById('catalog-mount');
    if (!filtered.length) {
      mount.innerHTML = `<div class="panel-card" style="text-align:center;padding:56px 20px;color:var(--fg-muted);">未找到符合当前筛选条件的新品，请点击右上角「重置」恢复全部 42 款。</div>`;
      return;
    }
    if (state.viewMode === 'table') {
      mount.innerHTML = renderCompactTable(filtered);
    } else {
      mount.innerHTML = `<div class="product-grid">${filtered.map((it) => renderProductCard(it, false)).join('')}</div>`;
    }
  }

  // ==================== Render Standalone Intent Pool Module ====================
  function renderIntentWorkspace() {
    const intentItems = ITEMS.filter((it) => state.intentSet.has(it.id));
    const brands = ['ALL', 'Ulike', '极萌', '金茉', '术原'];
    const strip = document.getElementById('intent-brand-strip');

    strip.innerHTML = brands.map((b) => {
      const cnt = b === 'ALL'
        ? intentItems.length
        : intentItems.filter((it) => (it.brands || []).includes(b)).length;
      const active = state.intentBrandFilter === b;
      const title = b === 'ALL' ? '全部已选意向品' : `${b} 适配意向品`;
      const sub = b === 'ALL' ? '点击按品牌分流立项清单' : '含主品牌及跨品牌协同项';
      return `
        <button class="tier-card ${active ? 'active' : ''}" data-intent-brand="${esc(b)}">
          <div class="tier-card-top">
            <span class="tier-label">${esc(title)}</span>
            <span class="tier-num">${cnt}</span>
          </div>
          <div class="tier-desc">${esc(sub)}</div>
        </button>
      `;
    }).join('');

    const visibleIntent = state.intentBrandFilter === 'ALL'
      ? intentItems
      : intentItems.filter((it) => (it.brands || []).includes(state.intentBrandFilter));

    state.currentFilteredIds = visibleIntent.map((i) => i.id);
    const mount = document.getElementById('intent-mount');

    if (!visibleIntent.length) {
      mount.innerHTML = `
        <div class="panel-card" style="text-align:center;padding:56px 20px;">
          <p style="font-size:15px;font-weight:700;margin-bottom:8px;">当前筛选下暂无意向新品</p>
          <p style="color:var(--fg-muted);margin-bottom:16px;">您可以在「机会新品总库」点击任意卡片右上角的「☆ 加入意向库」，或点击上方「恢复默认 17 款意向品」。</p>
        </div>`;
      return;
    }

    mount.innerHTML = `<div class="product-grid">${visibleIntent.map((it) => renderProductCard(it, true)).join('')}</div>`;
  }

  // ==================== Render Strategy Overview & Interactive SVG Bubble Matrix ====================
  function renderStrategyWorkspace() {
    // 1. SVG Bubble Chart: X = numericRMB (log/clamped scale 3..48亿), Y = Capability (强=1, 中=2, 弱=3)
    const W = 780, H = 340, PAD_L = 105, PAD_R = 36, PAD_T = 28, PAD_B = 46;
    const plotW = W - PAD_L - PAD_R;
    const plotH = H - PAD_T - PAD_B;

    function xPos(rmb) {
      const clamped = Math.max(3, Math.min(50, Number(rmb) || 10));
      const minLog = Math.log10(3), maxLog = Math.log10(50);
      return PAD_L + ((Math.log10(clamped) - minLog) / (maxLog - minLog)) * plotW;
    }

    function yRow(capStr, idxSeed) {
      let base = PAD_T + plotH * 0.5;
      if (capStr.startsWith('强')) base = PAD_T + plotH * 0.22;
      else if (capStr.startsWith('中')) base = PAD_T + plotH * 0.55;
      else base = PAD_T + plotH * 0.84;
      const jitter = ((idxSeed % 5) - 2) * 9;
      return base + jitter;
    }

    const brandColor = { 'Ulike': '#8C1D58', '极萌': '#C25E00', '金茉': '#0F6E56', '术原': '#155E75' };
    const xTicks = [4, 7, 10, 15, 25, 45];

    const circles = ITEMS.map((it, idx) => {
      const cx = xPos(it.market.numericRMB).toFixed(1);
      const cy = yRow(it.market.capabilityFit, idx).toFixed(1);
      const r = it.tier === 'S' ? 11 : it.tier === 'A' ? 9.5 : it.tier === 'EXT' ? 7.5 : 7;
      const col = brandColor[it.brands[0]] || '#8C1D58';
      const stroke = state.intentSet.has(it.id) ? '#F59E0B' : '#FFFFFF';
      const sw = state.intentSet.has(it.id) ? 2.5 : 1.5;
      return `
        <g class="svg-bubble" data-open-detail="${esc(it.id)}" style="cursor:pointer;">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" fill-opacity="0.84" stroke="${stroke}" stroke-width="${sw}">
            <title>[${it.tier}] ${it.name} | ${it.market.headline} | 主品牌: ${it.brands.join('/')}${state.intentSet.has(it.id) ? ' (★已在意向库)' : ''}</title>
          </circle>
        </g>`;
    }).join('');

    const svg = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;min-width:580px;height:auto;background:#FAFBFD;border:1px solid var(--border);border-radius:12px;">
        <!-- Strategic Threshold Background Zone (>10亿 & 强/中能力 = 重点纳入立项区) -->
        <rect x="${xPos(10)}" y="${PAD_T}" width="${PAD_L + plotW - xPos(10)}" height="${plotH * 0.7}" fill="#ECFDF5" opacity="0.55" rx="6" />
        <text x="${xPos(10) + 10}" y="${PAD_T + 18}" font-size="11" fill="#0F6E56" font-weight="700">★ 集团大单品黄金立项区（可切≥10亿¥ × 强/中能力基础）</text>

        <!-- Horizontal Capability Bands -->
        <line x1="${PAD_L}" y1="${PAD_T + plotH * 0.38}" x2="${W - PAD_R}" y2="${PAD_T + plotH * 0.38}" stroke="#E5E8EF" stroke-dasharray="4 4" />
        <line x1="${PAD_L}" y1="${PAD_T + plotH * 0.70}" x2="${W - PAD_R}" y2="${PAD_T + plotH * 0.70}" stroke="#E5E8EF" stroke-dasharray="4 4" />

        <text x="16" y="${PAD_T + plotH * 0.22 + 4}" font-size="12" font-weight="700" fill="#14171F">强 · 量产复用</text>
        <text x="16" y="${PAD_T + plotH * 0.55 + 4}" font-size="12" font-weight="700" fill="#4A5162">中 · 技术储备</text>
        <text x="16" y="${PAD_T + plotH * 0.84 + 4}" font-size="12" font-weight="700" fill="#767E91">弱 · 前沿预研</text>

        <!-- X Axis Ticks -->
        ${xTicks.map((v) => `
          <line x1="${xPos(v)}" y1="${PAD_T}" x2="${xPos(v)}" y2="${H - PAD_B}" stroke="#ECEFF5" />
          <text x="${xPos(v)}" y="${H - 18}" text-anchor="middle" font-size="11.5" fill="#5E6573">${v}亿¥</text>
        `).join('')}

        ${circles}
      </svg>
      <div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:10px;font-size:12px;color:var(--fg-secondary);align-items:center;">
        <span>气泡颜色：</span>
        <span><strong style="color:#8C1D58">●</strong> Ulike</span>
        <span><strong style="color:#C25E00">●</strong> 极萌</span>
        <span><strong style="color:#0F6E56">●</strong> 金茉</span>
        <span><strong style="color:#155E75">●</strong> 术原</span>
        <span style="margin-left:8px;"><strong style="color:#F59E0B">◯ 金圈</strong> = 已在意向品库 (${state.intentSet.size}款)</span>
      </div>
    `;
    document.getElementById('bubble-chart-mount').innerHTML = svg;

    // 2. Breakdown & Market Precision Summary
    const m1 = ITEMS.filter((i) => i.market.level === '国内精准细分').length;
    const m2 = ITEMS.filter((i) => i.market.level === '国内需求测算').length;
    const m3 = ITEMS.filter((i) => i.market.level === '全球研报兜底').length;

    document.getElementById('tier-breakdown-mount').innerHTML = `
      <div class="info-tile">
        <h5>首期 42 款金字塔配比（16 + 16 + 5 + 5）</h5>
        <p>• <strong>16 款 S级战略主推</strong>：单品年营收破 1 亿¥潜力，强技术复用<br/>
           • <strong>16 款 延展品（非主推）</strong>：耗材复购 / 百元拉新 / 脱毛大排灯老客连带<br/>
           • <strong>5 款 A级赛道机会</strong>：百亿护发/美颈/助眠跨界卡位机会<br/>
           • <strong>5 款 B级前沿雷达</strong>：干细胞生物电生发 / AI主动接觉等研发雷达</p>
      </div>
      <div class="info-tile">
        <h5>三级市场规模取值优先级分布</h5>
        <p>1. <span class="lvl-pill lvl-精准">国内细分</span> <strong>${m1} 款</strong>（直接引用智研/魔镜/奥维等国内细分数据）<br/>
           2. <span class="lvl-pill lvl-测算">国内测算</span> <strong>${m2} 款</strong>（按战略表公式：国内上级总盘 × 器械替代率推演）<br/>
           3. <span class="lvl-pill lvl-全球">全球口径</span> <strong>${m3} 款</strong>（国内暂无细分基准，采用全球权威研报兜底）</p>
      </div>
      <div class="info-tile">
        <h5>集团战略负面清单（已100%过滤剔除）</h5>
        <p>✕ 不做无器械科技加持的纯涂抹护肤品/彩妆/口服品<br/>
           ✕ 不做低客单拼价格白牌小家电 ✕ 不做重疾手术医疗设备</p>
      </div>
    `;

    // 3. Four-Brand Strategic Positioning Cards
    const brandInfos = [
      {
        brand: 'Ulike',
        cls: 'b-Ulike',
        pos: '全球院线美容家用化专业品牌 & 居家轻医疗健康',
        who: '18–35岁精致年轻女性（白领/GenZ/宝妈），爱打扮出片；25–45岁居家轻健康人群',
        focus: '窄谱光学焕肤、激光生发护发、蓝宝石身体护理、无烟艾灸/免置入盆底等女性健康器械'
      },
      {
        brand: '极萌',
        cls: 'b-极萌',
        pos: '高效抗衰 & 美白修护 & 身材管理电子仪器品牌',
        who: '18–40岁新锐白领、中产与宝妈（家庭年入10W+）',
        focus: '早起消肿、妆前急救、产后垮脸提拉（免手持V脸面罩/大导头身体微电流/微晶清洁）'
      },
      {
        brand: '金茉',
        cls: 'b-金茉',
        pos: '全球 AI 智能 + 院线级多模居家抗衰领导品牌',
        who: '25–45岁一二线高净值女性 & 精致男性（家庭年入30W+，年护肤预算1W+）',
        focus: '1450nm眼面无痛胶原激光、免凝胶多模超频抗衰、医美术后空窗维持与高端礼赠'
      },
      {
        brand: '术原',
        cls: 'b-术原',
        pos: '器械 ID 创新驱动的「超导护肤」专研品牌',
        who: '23–42岁成分进阶人群（买贵价精华嫌不吸收、怕有创医美破皮疼痛与恢复期）',
        focus: '仪器开通道 + 专研次抛卡匣/微雾胶囊/碳氧膜深度绑定，赚高频耗材持续复购的钱'
      }
    ];

    document.getElementById('brand-matrix-mount').innerHTML = brandInfos.map((b) => {
      const cnt = ITEMS.filter((it) => (it.brands || []).includes(b.brand)).length;
      return `
        <div class="bm-card">
          <h4><span class="b-tag ${b.cls}" style="font-size:13px;padding:3px 10px;">${esc(b.brand)}</span> <span style="font-size:12.5px;color:var(--fg-muted);">适配 ${cnt} 款</span></h4>
          <p><strong>定位：</strong>${esc(b.pos)}</p>
          <p><strong>人群：</strong>${esc(b.who)}</p>
          <p><strong>选品重点：</strong>${esc(b.focus)}</p>
          <button class="btn-outline" style="margin-top:auto;padding:6px 10px;font-size:12px;" data-jump-brand="${esc(b.brand)}">查看 ${esc(b.brand)} 机会新品 →</button>
        </div>
      `;
    }).join('');

    // 4. Role Usage Guide
    const roles = [
      { key: 'strategy', title: '① 集团高管 / 战略部', q: '解决：盘子够不够出1亿大单品？分给哪个品牌？', how: '看「可切市场×能力气泡图」与 S级主推破亿营收拆解，5分钟勾选本周进入立项会的意向品。' },
      { key: 'product', title: '② 产品经理 / 创新企划', q: '解决：市面竞品哪里难用？怎么改造成独家新形态？', how: '看每款详情中的【产品定义卡】与「UX-4D 体验重构前后对比」，直接导出立项 One-Pager。' },
      { key: 'marketing', title: '③ 品牌主理人 / 营销团队', q: '解决：抖音前3秒怎么抓人？直播间怎么当场证言？', how: '切至「营销/视觉锤视角」，前置评审【黄金3秒钩子 + 直播间10秒极端实验】能否卖爆。' },
      { key: 'rd', title: '④ 研发 / 法规 / 供应链', q: '解决：踩不踩三类射频红线？现有供应链能否复用？', how: '切至「研发/法规视角」，核查能量源技术栈、非三类器械合规路径及 B级前沿技术预研点。' }
    ];

    document.getElementById('role-guide-mount').innerHTML = roles.map((r) => `
      <div class="bm-card">
        <h4 style="font-size:14px;">${esc(r.title)}</h4>
        <p style="color:var(--primary);font-weight:600;">${esc(r.q)}</p>
        <p>${esc(r.how)}</p>
        <button class="btn-outline" style="margin-top:auto;padding:6px 10px;font-size:12px;" data-jump-lens="${esc(r.key)}">切换至该角色视角 →</button>
      </div>
    `).join('');
  }

  // ==================== Detail Drawer Rendering ====================
  function openDrawer(id) {
    const item = ITEM_MAP.get(id);
    if (!item) return;
    state.activeDrawerId = id;

    const tMeta = TIER_META[item.tier] || TIER_META.S;
    const inIntent = state.intentSet.has(item.id);
    const dIntentBtn = document.getElementById('drawer-intent-btn');
    dIntentBtn.className = `intent-btn ${inIntent ? 'active' : ''}`;
    dIntentBtn.textContent = inIntent ? '★ 已在意向库（点击移出）' : '☆ 加入意向品库';

    const listIds = state.currentFilteredIds.length ? state.currentFilteredIds : ITEMS.map((i) => i.id);
    const posIdx = listIds.indexOf(id);
    document.getElementById('drawer-pos-indicator').textContent = posIdx >= 0 ? `${posIdx + 1} / ${listIds.length}` : '';

    const brandTags = (item.brands || []).map((b) => `<span class="b-tag b-${esc(b)}" style="font-size:12px;padding:3px 9px;">${esc(b)}</span>`).join(' ');
    const refLinks = (item.refProduct?.links || []).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener" style="font-weight:600;">${esc(l.title)} ↗</a>`).join(' · ');

    const def = item.definitionCard || {};
    const vis = item.visualHammer || {};

    document.getElementById('drawer-content').innerHTML = `
      <!-- Top Split: Real Reference Product Photo & Price vs Strategic Summary -->
      <div class="d-hero">
        <div class="d-photo-box">
          <div class="d-photo-frame">
            <img src="${esc(item.refProduct.image)}" alt="${esc(item.refProduct.brandModel)}" />
          </div>
          <div class="d-ref-card">
            <div style="font-size:11px;color:var(--fg-muted);font-weight:700;">海外 / 院线对标参考原品</div>
            <div style="font-weight:700;color:var(--fg);font-size:13px;">${esc(item.refProduct.brandModel)}</div>
            <div class="d-ref-price">参考零售价：${esc(item.refProduct.priceDisplay)}</div>
            <div style="color:var(--fg-secondary);line-height:1.45;">${esc(item.refProduct.salesOrProof)}</div>
            <div style="margin-top:4px;line-height:1.5;">${refLinks}</div>
          </div>
        </div>

        <div class="d-summary-col">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="tier-badge ${tMeta.cls}" style="font-size:12px;padding:4px 10px;">${esc(tMeta.label)}</span>
            ${brandTags}
            <span class="origin-badge">${esc(item.sourceTag)}</span>
            <span class="ux-pill">${esc(item.category)} · ${esc(item.channelTrack)}</span>
          </div>

          <h2 class="d-title">${esc(item.name)}</h2>

          ${item.parentTrack ? `<div class="ext-parent-note">🔗 <strong>延展逻辑：</strong>${esc(item.parentTrack)}</div>` : ''}

          <div class="d-kpis">
            <div class="d-kpi">
              <div class="d-kpi-label">市场规模 ${marketLevelBadge(item.market.level)}</div>
              <div class="d-kpi-val">${esc(item.market.headline)}</div>
            </div>
            <div class="d-kpi">
              <div class="d-kpi-label">赛道增速 & 能力匹配</div>
              <div class="d-kpi-val">${esc(item.market.capabilityFit)}</div>
            </div>
            <div class="d-kpi">
              <div class="d-kpi-label">产品形态</div>
              <div class="d-kpi-val">${esc(item.formFactor)}</div>
            </div>
          </div>

          <div class="info-tile" style="background:#FDF8FB;border-color:#F3C6DC;">
            <h5 style="color:var(--primary);font-weight:700;">集团战略品牌落位依据 & 1亿+商业化测算</h5>
            <p style="margin-bottom:5px;"><strong>品牌协同：</strong>${esc(item.brandReason)}</p>
            <p><strong>营收模型：</strong>${esc(item.market.revenueTarget)}</p>
          </div>

          <div class="info-tile">
            <h5>核心机会窗口与未满足用户需求</h5>
            <p>${esc(item.opportunityAndDemand)}</p>
          </div>
        </div>
      </div>

      <!-- Mandatory New Module 1: 机会新品 · 产品定义卡 -->
      <section class="mod-section">
        <div class="mod-head mod-head-def">
          <div class="mod-title">
            <span class="mod-tag">核心新增模块 01</span>
            机会新品 · 产品定义卡（${esc(def.conceptName || item.name)}）
          </div>
          <span style="font-size:12px;color:var(--fg-muted);font-weight:600;">UX-4D 用户体验重构提案</span>
        </div>
        <div class="mod-body">
          <div class="oneliner-banner">
            <strong>一句话产品定义：</strong>${esc(def.oneLiner)}
          </div>

          <!-- UX-4D Before vs After -->
          <div class="ux-compare">
            <div class="ux-box ux-before">
              <h5>✕ 市面现有方案 / 竞品劝退痛点（Before）</h5>
              <p>${esc(def.uxIteration?.beforePain)}</p>
            </div>
            <div class="ux-box ux-after">
              <h5>✓ 由莱结合用户体验的微创新迭代（After · 差异化壁垒）</h5>
              <p>${esc(def.uxIteration?.afterInnovation)}</p>
              <div class="ux-tags" style="margin-top:8px;">
                ${(def.uxIteration?.tags || []).map((t) => `<span class="ux-pill" style="background:#DCFCE7;color:#166534;">✦ ${esc(t)}</span>`).join('')}
              </div>
            </div>
          </div>

          <div class="def-grid-2">
            <div class="info-tile">
              <h5>硬件 ID 形态锚点 & 专研耗材绑定复购机制</h5>
              <p>${esc(def.idAndConsumable)}</p>
            </div>
            <div class="info-tile">
              <h5>核心技术栈 & 医疗器械合规路径</h5>
              <p style="margin-bottom:6px;"><strong>技术组合：</strong>${esc((item.techStack || []).join(' + '))}</p>
              <p><strong>合规路径：</strong>${esc(item.compliance)}</p>
            </div>
          </div>

          <div class="info-tile">
            <h5>建议定价带与核心首发渠道</h5>
            <p><strong>${esc(def.pricingAndChannel)}</strong></p>
          </div>

          <div>
            <div style="font-size:12.5px;font-weight:700;color:var(--fg-secondary);margin-bottom:8px;">30 秒极简用户体验闭环（4 步零负担坚持）</div>
            <div class="steps-row">
              ${(def.steps || []).map((s, idx) => `
                <div class="step-item">
                  <div class="step-num">STEP 0${idx + 1}</div>
                  <div>${esc(s)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- Mandatory New Module 2: 可视化宣传锤 -->
      <section class="mod-section">
        <div class="mod-head mod-head-vis">
          <div class="mod-title">
            <span class="mod-tag" style="background:#3653C9;">核心新增模块 02</span>
            可视化宣传锤画板 · ${esc(vis.hookTitle)}
          </div>
          <span style="font-size:12px;color:var(--fg-muted);font-weight:600;">前置验证抖音/小红书爆款转化力</span>
        </div>
        <div class="mod-body">
          <div class="vis-grid">
            <div class="vis-card">
              <h5>⚡ 黄金前 3 秒痛点视觉钩子（3s Hook）</h5>
              <p>${esc(vis.threeSecHook)}</p>
            </div>
            <div class="vis-card">
              <h5>🔬 硬核科技原理透视动效（Mechanism CGI）</h5>
              <p>${esc(vis.mechanismVisual)}</p>
            </div>
            <div class="vis-card highlight-exp">
              <h5>🧪 直播间 10 秒肉眼可见极端对比实验（Live Proof）</h5>
              <p style="color:#78350F;font-weight:500;">${esc(vis.liveExperiment)}</p>
            </div>
            <div class="vis-card">
              <h5>📱 达人种草切角 & 平台真实热搜词承接</h5>
              <p style="margin-bottom:6px;"><strong>种草人设：</strong>${esc(vis.seedingAngles)}</p>
              <p style="font-size:12px;color:var(--fg-muted);">${esc(item.targetAudience?.searchKeywords)}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Market Data & Persona Traceability -->
      <section class="mod-section">
        <div class="mod-head">
          <div class="mod-title">市场规模测算口径与五维目标人群画像</div>
        </div>
        <div class="mod-body">
          <div class="def-grid-2">
            <div class="info-tile">
              <h5>市场规模与增速测算依据（${esc(item.market.level)}）</h5>
              <p style="margin-bottom:6px;">${esc(item.market.detail)}</p>
              <p style="font-size:12px;color:var(--fg-muted);"><strong>增速参考：</strong>${esc(item.market.growth)}</p>
            </div>
            <div class="info-tile">
              <h5>目标人群五维具象画像</h5>
              <p>${esc(item.targetAudience?.persona)}</p>
            </div>
          </div>
        </div>
      </section>
    `;

    document.getElementById('drawer-backdrop').classList.add('open');
    const drawer = document.getElementById('detail-drawer');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    history.replaceState(null, '', `#product=${encodeURIComponent(id)}`);
  }

  function closeDrawer() {
    state.activeDrawerId = null;
    document.getElementById('drawer-backdrop').classList.remove('open');
    const drawer = document.getElementById('detail-drawer');
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (location.hash.startsWith('#product=')) {
      history.replaceState(null, '', location.pathname + location.search);
    }
  }

  function stepDrawer(delta) {
    if (!state.activeDrawerId) return;
    const listIds = state.currentFilteredIds.length ? state.currentFilteredIds : ITEMS.map((i) => i.id);
    const idx = listIds.indexOf(state.activeDrawerId);
    if (idx < 0) return;
    const nextIdx = (idx + delta + listIds.length) % listIds.length;
    openDrawer(listIds[nextIdx]);
  }

  // ==================== Intent Pool Actions & Exports ====================
  function toggleIntent(id) {
    const item = ITEM_MAP.get(id);
    if (!item) return;
    if (state.intentSet.has(id)) {
      state.intentSet.delete(id);
      showToast(`已从意向品库移出「${item.name}」`);
    } else {
      state.intentSet.add(id);
      showToast(`★ 已加入意向品库「${item.name}」（共 ${state.intentSet.size} 款）`);
    }
    saveIntentSet();
    refreshAll();
    if (state.activeDrawerId === id) {
      openDrawer(id);
    }
  }

  function exportIntentCSV() {
    const items = ITEMS.filter((it) => state.intentSet.has(it.id));
    if (!items.length) {
      showToast('意向品库当前为空，请先勾选意向新品');
      return;
    }
    const headers = [
      '序号', '层级', '机会新品名称', '拟定产品代号', '适配品牌', '赛道分类', '寻源方向',
      '产品形态', '参考标杆原品', '参考品售价', '市场规模口径', '市场规模数据',
      '我方能力基础', '由莱拟定定价与渠道', 'UX微创新要点', '可视化宣传锤', '立项跟进备注'
    ];
    const rows = items.map((it, idx) => [
      idx + 1,
      TIER_META[it.tier]?.label || it.tier,
      it.name,
      it.definitionCard?.conceptName || '',
      (it.brands || []).join('/'),
      it.category,
      it.channelTrack,
      it.formFactor,
      it.refProduct?.brandModel || '',
      it.refProduct?.priceDisplay || '',
      it.market?.level || '',
      it.market?.headline || '',
      it.market?.capabilityFit || '',
      it.definitionCard?.pricingAndChannel || '',
      (it.definitionCard?.uxIteration?.tags || []).join('；'),
      it.visualHammer?.hookTitle || '',
      state.notes[it.id] || ''
    ]);
    const csvContent = '\uFEFF' + [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `由莱集团_意向新品立项库_${items.length}款.csv`;
    a.click();
    showToast(`已导出 ${items.length} 款意向新品 CSV 清单`);
  }

  function exportIntentMarkdown() {
    const items = ITEMS.filter((it) => state.intentSet.has(it.id));
    if (!items.length) {
      showToast('意向品库当前为空，请先勾选意向新品');
      return;
    }
    const lines = [
      `# 由莱集团 · 意向新品立项简报（共 ${items.length} 款）`,
      `> 导出时间：${new Date().toISOString().slice(0, 10)}`,
      ''
    ];
    items.forEach((it, idx) => {
      lines.push(`## ${idx + 1}. [${TIER_META[it.tier]?.short}] ${it.name}（适配：${it.brands.join('/')}）`);
      lines.push(`- **一句话产品定义**：${it.definitionCard?.oneLiner}`);
      lines.push(`- **对标参考品与实价**：${it.refProduct?.brandModel}（${it.refProduct?.priceDisplay}）`);
      lines.push(`- **市场规模（${it.market?.level}）**：${it.market?.headline} ｜ ${it.market?.revenueTarget}`);
      lines.push(`- **UX体验重构壁垒**：${it.definitionCard?.uxIteration?.afterInnovation}`);
      lines.push(`- **可视化宣传锤**：${it.visualHammer?.hookTitle} —— ${it.visualHammer?.liveExperiment}`);
      if (state.notes[it.id]) lines.push(`- **立项跟进备注**：${state.notes[it.id]}`);
      lines.push('');
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `由莱集团_意向新品立项简报_${items.length}款.md`;
    a.click();
    showToast(`已导出 ${items.length} 款意向新品 Markdown 立项简报`);
  }

  // ==================== PK Side-by-Side Comparison ====================
  function updatePkBar() {
    const bar = document.getElementById('pk-bar');
    document.getElementById('pk-count').textContent = state.pkList.length;
    bar.classList.toggle('show', state.pkList.length > 0);
  }

  function openPkModal() {
    const items = state.pkList.map((id) => ITEM_MAP.get(id)).filter(Boolean);
    if (items.length < 2) {
      showToast('请至少勾选 2 款新品进行并排 PK 对比');
      return;
    }
    const cols = items.map((it) => `
      <th style="width:${Math.floor(82 / items.length)}%;vertical-align:top;">
        <div style="display:flex;flex-direction:column;gap:8px;">
          <img src="${esc(it.refProduct.image)}" alt="" style="height:110px;object-fit:contain;background:#fff;border-radius:8px;border:1px solid var(--border);padding:6px;" />
          <div style="font-size:14px;color:var(--fg);">${esc(it.name)}</div>
          <div><span class="tier-badge ${TIER_META[it.tier]?.cls}">${esc(TIER_META[it.tier]?.short)}</span> ${it.brands.map((b) => `<span class="b-tag b-${esc(b)}">${esc(b)}</span>`).join(' ')}</div>
        </div>
      </th>
    `).join('');

    const rowSpec = [
      ['对标参考品 & 售价', (it) => `<strong>${esc(it.refProduct.brandModel)}</strong><br/><span style="color:var(--primary);font-weight:700;">${esc(it.refProduct.priceDisplay)}</span>`],
      ['市场规模 & 口径', (it) => `${marketLevelBadge(it.market.level)} <strong>${esc(it.market.headline)}</strong><br/><span style="font-size:12px;color:var(--fg-muted);">${esc(it.market.growth)}</span>`],
      ['我方能力 & 合规路径', (it) => `<strong>${esc(it.market.capabilityFit)}</strong><br/>${esc(it.compliance)}`],
      ['由莱 UX 微创新迭代', (it) => `${esc(it.definitionCard?.uxIteration?.afterInnovation)}`],
      ['商业定价 & 破亿测算', (it) => `${esc(it.market.revenueTarget)}`],
      ['直播间 10 秒极端实验', (it) => `<strong>${esc(it.visualHammer?.hookTitle)}</strong><br/>${esc(it.visualHammer?.liveExperiment)}`]
    ];

    const trs = rowSpec.map(([label, fn]) => `
      <tr>
        <td style="font-weight:700;background:var(--surface-subtle);width:18%;">${esc(label)}</td>
        ${items.map((it) => `<td>${fn(it)}</td>`).join('')}
      </tr>
    `).join('');

    document.getElementById('pk-table-mount').innerHTML = `
      <div class="compact-table-wrap">
        <table class="compact-table">
          <thead><tr><th>对比维度</th>${cols}</tr></thead>
          <tbody>${trs}</tbody>
        </table>
      </div>
    `;
    document.getElementById('pk-modal-backdrop').classList.add('open');
  }

  function switchWorkspace(ws) {
    state.workspace = ws;
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.workspace === ws);
    });
    document.querySelectorAll('.workspace-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `panel-${ws}`);
    });
    refreshAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function refreshAll() {
    updateBadgesAndCounts();
    if (state.workspace === 'catalog') renderCatalog();
    else if (state.workspace === 'intent') renderIntentWorkspace();
    else if (state.workspace === 'strategy') renderStrategyWorkspace();
    updatePkBar();
  }

  // ==================== Event Delegation ====================
  function bindEvents() {
    // Workspace Nav Tabs
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchWorkspace(btn.dataset.workspace));
    });

    // Role Lens
    document.getElementById('role-lens').addEventListener('change', (e) => {
      state.roleLens = e.target.value;
      refreshAll();
    });

    // Tier Strip
    document.getElementById('tier-strip').addEventListener('click', (e) => {
      const card = e.target.closest('.tier-card');
      if (!card) return;
      state.tier = card.dataset.tier;
      document.querySelectorAll('#tier-strip .tier-card').forEach((c) => c.classList.toggle('active', c === card));
      renderCatalog();
    });

    // Brand Pills
    document.getElementById('brand-pills').addEventListener('click', (e) => {
      const pill = e.target.closest('.brand-pill');
      if (!pill) return;
      state.brand = pill.dataset.brand;
      document.querySelectorAll('#brand-pills .brand-pill').forEach((p) => p.classList.toggle('active', p === pill));
      renderCatalog();
    });

    // Dropdown Filters & Search
    document.getElementById('f-category').addEventListener('change', (e) => { state.category = e.target.value; renderCatalog(); });
    document.getElementById('f-track').addEventListener('change', (e) => { state.track = e.target.value; renderCatalog(); });
    document.getElementById('f-market-level').addEventListener('change', (e) => { state.marketLevel = e.target.value; renderCatalog(); });
    document.getElementById('f-origin').addEventListener('change', (e) => { state.origin = e.target.value; renderCatalog(); });
    document.getElementById('f-search').addEventListener('input', (e) => { state.search = e.target.value.trim(); renderCatalog(); });

    document.getElementById('btn-reset-filters').addEventListener('click', () => {
      state.tier = 'ALL';
      state.brand = 'ALL';
      state.category = 'ALL';
      state.track = 'ALL';
      state.marketLevel = 'ALL';
      state.origin = 'ALL';
      state.search = '';
      document.getElementById('f-category').value = 'ALL';
      document.getElementById('f-track').value = 'ALL';
      document.getElementById('f-market-level').value = 'ALL';
      document.getElementById('f-origin').value = 'ALL';
      document.getElementById('f-search').value = '';
      document.querySelectorAll('#tier-strip .tier-card').forEach((c) => c.classList.toggle('active', c.dataset.tier === 'ALL'));
      document.querySelectorAll('#brand-pills .brand-pill').forEach((p) => p.classList.toggle('active', p.dataset.brand === 'ALL'));
      renderCatalog();
    });

    // View Toggle
    document.querySelectorAll('.view-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.viewMode = btn.dataset.view;
        document.querySelectorAll('.view-btn').forEach((b) => b.classList.toggle('active', b === btn));
        renderCatalog();
      });
    });

    // Global Click Delegation (Open Detail, Toggle Intent, Jump Brand/Lens)
    document.body.addEventListener('click', (e) => {
      const intentBtn = e.target.closest('[data-toggle-intent]');
      if (intentBtn) {
        e.stopPropagation();
        toggleIntent(intentBtn.dataset.toggleIntent);
        return;
      }

      const detailTrigger = e.target.closest('[data-open-detail]');
      if (detailTrigger) {
        openDrawer(detailTrigger.dataset.openDetail);
        return;
      }

      const intentBrandCard = e.target.closest('[data-intent-brand]');
      if (intentBrandCard) {
        state.intentBrandFilter = intentBrandCard.dataset.intentBrand;
        renderIntentWorkspace();
        return;
      }

      const jumpBrand = e.target.closest('[data-jump-brand]');
      if (jumpBrand) {
        state.brand = jumpBrand.dataset.jumpBrand;
        document.querySelectorAll('#brand-pills .brand-pill').forEach((p) => p.classList.toggle('active', p.dataset.brand === state.brand));
        switchWorkspace('catalog');
        return;
      }

      const jumpLens = e.target.closest('[data-jump-lens]');
      if (jumpLens) {
        state.roleLens = jumpLens.dataset.jumpLens;
        document.getElementById('role-lens').value = state.roleLens;
        switchWorkspace('catalog');
        showToast('已切换角色专属卡片视角');
      }
    });

    // PK Checkbox & Notes Input Delegation
    document.body.addEventListener('change', (e) => {
      const pkInput = e.target.closest('[data-toggle-pk]');
      if (pkInput) {
        const id = pkInput.dataset.togglePk;
        if (pkInput.checked) {
          if (state.pkList.length >= 3) {
            pkInput.checked = false;
            showToast('每次最多支持并排对比 3 款新品');
            return;
          }
          if (!state.pkList.includes(id)) state.pkList.push(id);
        } else {
          state.pkList = state.pkList.filter((x) => x !== id);
        }
        updatePkBar();
      }
    });

    document.body.addEventListener('input', (e) => {
      const noteEl = e.target.closest('[data-note-id]');
      if (noteEl) {
        state.notes[noteEl.dataset.noteId] = noteEl.value;
        saveNotes();
      }
    });

    // Intent Workspace Header Buttons
    document.getElementById('btn-reset-intent').addEventListener('click', () => {
      state.intentSet = new Set(ITEMS.filter((it) => it.initialIntent).map((it) => it.id));
      saveIntentSet();
      refreshAll();
      showToast('已恢复默认 17 款初始意向新品');
    });
    document.getElementById('btn-export-csv').addEventListener('click', exportIntentCSV);
    document.getElementById('btn-export-md').addEventListener('click', exportIntentMarkdown);

    // PK Bar & Modal
    document.getElementById('btn-open-pk').addEventListener('click', openPkModal);
    document.getElementById('btn-clear-pk').addEventListener('click', () => {
      state.pkList = [];
      refreshAll();
    });
    document.getElementById('btn-close-pk').addEventListener('click', () => {
      document.getElementById('pk-modal-backdrop').classList.remove('open');
    });

    // Drawer Controls
    document.getElementById('drawer-backdrop').addEventListener('click', closeDrawer);
    document.getElementById('btn-close-drawer').addEventListener('click', closeDrawer);
    document.getElementById('btn-prev-item').addEventListener('click', () => stepDrawer(-1));
    document.getElementById('btn-next-item').addEventListener('click', () => stepDrawer(1));
    document.getElementById('drawer-intent-btn').addEventListener('click', () => {
      if (state.activeDrawerId) toggleIntent(state.activeDrawerId);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDrawer();
        document.getElementById('pk-modal-backdrop').classList.remove('open');
      } else if (state.activeDrawerId && e.key === 'ArrowLeft') {
        stepDrawer(-1);
      } else if (state.activeDrawerId && e.key === 'ArrowRight') {
        stepDrawer(1);
      }
    });
  }

  // Initialize
  initFilterOptions();
  bindEvents();
  refreshAll();

  // Check URL deep link
  if (location.hash.startsWith('#product=')) {
    const id = decodeURIComponent(location.hash.replace('#product=', ''));
    if (ITEM_MAP.has(id)) openDrawer(id);
  }
})();
