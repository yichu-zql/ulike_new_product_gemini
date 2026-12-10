/* ==========================================================================
   Ulike Hub v4.0 — Workspace 3: Strategic Panorama & Group Product Maps
   1. Opportunity Bubble Matrix (Market Scale x Capability Fit, Equal-Height Dock)
   2. Group Track x Price Band Product Map (In-Market Baseline vs Planned · By Brand)
   3. Product Scenario x Persona x Track Matrix + Brand White-Space Heatmap
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { BUNDLE, PRODUCTS, PRODUCT_MAP, TIER_META, state, esc, isInIntentPool } = App;

  const BRAND_COLORS = {
    'Ulike': '#9E1B5E',
    '极萌': '#C25700',
    '金茉': '#0F766E',
    '术原': '#1D4ED8',
    '新赛道孵化': '#5B21B6'
  };

  function getFilteredStrategyProducts() {
    return PRODUCTS.filter((p) => {
      if (state.stratPeriod !== 'ALL' && p.periodId !== state.stratPeriod) return false;
      if (state.stratBrand !== 'ALL' && !(p.brands || []).includes(state.stratBrand)) return false;
      if (state.stratCategory !== 'ALL' && p.categoryGroup !== state.stratCategory) return false;
      if (state.stratTrack !== 'ALL' && p.channelTrack !== state.stratTrack) return false;
      if (state.stratTech !== 'ALL' && p.primaryTechType !== state.stratTech) return false;
      return true;
    });
  }

  function renderSubViewNav() {
    const tabs = [
      { id: 'bubble', label: '01 · 战略机会气泡矩阵（规模 × 技术复用）' },
      { id: 'product_map', label: '02 · 集团赛道 × 价格带产品地图（已在做 vs 建议规划）' },
      { id: 'scenario_map', label: '03 · 产品场景 × 人群矩阵 & 品类空白热力图' }
    ];
    return `
      <div class="strat-subnav">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span style="font-size:12px;font-weight:800;color:var(--fg-secondary);margin-right:4px;">战略全景视图切换：</span>
          ${tabs.map((t) => `
            <button type="button" class="uf-pill ${state.stratSubView === t.id ? 'active' : ''}" data-strat-subview="${t.id}">
              ${esc(t.label)}
            </button>
          `).join('')}
        </div>
        <span style="font-size:11.5px;color:var(--fg-muted);">支持在售基线对标、品牌分区过滤与点击直达单品定义卡</span>
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     SUB-VIEW 1: Opportunity Bubble Matrix (Equal-Height Left Chart & Right Card)
     -------------------------------------------------------------------------- */
  function renderBubbleView(filtered) {
    if (!filtered.some((p) => p.id === state.selectedBubbleId)) {
      state.selectedBubbleId = filtered[0] ? filtered[0].id : null;
    }

    const periods = BUNDLE.taxonomy?.periods || [];
    const catGroups = (BUNDLE.taxonomy?.categoryGroups || []).map((g) => g.groupName);
    const tracks = Array.from(new Set(PRODUCTS.map((p) => p.channelTrack)));
    const techs = BUNDLE.taxonomy?.techTypes || [];
    const brands = ['ALL', 'Ulike', '极萌', '金茉', '术原', '新赛道孵化'];

    const totalMarket = filtered.reduce((s, p) => s + (Number(p.market?.numericRMB) || 0), 0).toFixed(1);
    const heroCnt = filtered.filter((p) => p.tier === 'MAIN' || p.tier === 'NEW_TRACK').length;
    const intentCnt = filtered.filter((p) => isInIntentPool(p.id)).length;

    const filterHtml = `
      <div class="uf-console" style="margin-bottom:14px;">
        <div class="uf-row" style="align-items:center;">
          <span class="uf-label">矩阵筛选</span>
          <div class="uf-body">
            <select class="uf-select ${state.stratPeriod !== 'ALL' ? 'is-filtered' : ''}" data-strat-period="1" aria-label="战略图期数选择">
              <option value="ALL" ${state.stratPeriod === 'ALL' ? 'selected' : ''}>期数：全部总库 (${PRODUCTS.length}款)</option>
              ${periods.map((pr) => `<option value="${esc(pr.id)}" ${state.stratPeriod === pr.id ? 'selected' : ''}>期数：${esc(pr.shortLabel || pr.label)}</option>`).join('')}
            </select>

            <select class="uf-select ${state.stratCategory !== 'ALL' ? 'is-filtered' : ''}" data-strat-cat="1" aria-label="战略图一级类目">
              <option value="ALL">类目：全部一级类目</option>
              ${catGroups.map((c) => `<option value="${esc(c)}" ${state.stratCategory === c ? 'selected' : ''}>类目：${esc(c)}</option>`).join('')}
            </select>

            <select class="uf-select ${state.stratTrack !== 'ALL' ? 'is-filtered' : ''}" data-strat-track="1" aria-label="战略图寻源方向">
              <option value="ALL">寻源：全部寻源方向</option>
              ${tracks.map((t) => `<option value="${esc(t)}" ${state.stratTrack === t ? 'selected' : ''}>寻源：${esc(t)}</option>`).join('')}
            </select>

            <select class="uf-select ${state.stratTech !== 'ALL' ? 'is-filtered' : ''}" data-strat-tech="1" aria-label="战略图技术类型">
              <option value="ALL">6大技术：全部技术底座</option>
              ${techs.map((t) => `<option value="${esc(t)}" ${state.stratTech === t ? 'selected' : ''}>技术：${esc(t)}</option>`).join('')}
            </select>

            <button type="button" class="uf-reset-link" data-strat-reset="1">↺ 重置</button>

            <div class="uf-right-meta" style="font-size:12px;">
              <span>命中：<strong>${filtered.length}</strong> 款</span>
              <span>主推+新赛道：<strong style="color:var(--primary);">${heroCnt}</strong> 款</span>
              <span>参考可切盘：<strong>≈${totalMarket} 亿¥</strong></span>
              <span>已在意向库：<strong style="color:var(--intent-gold);">${intentCnt}</strong> 款</span>
            </div>
          </div>
        </div>
        <div class="uf-row" style="align-items:center;">
          <span class="uf-label">品牌联动</span>
          <div class="uf-body">
            ${brands.map((b) => `
              <button type="button" class="uf-pill uf-pill-sm ${state.stratBrand === b ? 'active' : ''}" data-strat-brand="${esc(b)}">
                ${b === 'ALL' ? '全部品牌与新赛道' : (b === '新赛道孵化' ? '新赛道跨界孵化' : esc(b))}
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    const W = 820, H = 435, PAD_L = 108, PAD_R = 34, PAD_T = 32, PAD_B = 46;
    const plotW = W - PAD_L - PAD_R;
    const plotH = H - PAD_T - PAD_B;

    function xPos(rmb) {
      const clamped = Math.max(3.5, Math.min(50, Number(rmb) || 10));
      const minL = Math.log10(3.5), maxL = Math.log10(50);
      return PAD_L + ((Math.log10(clamped) - minL) / (maxL - minL)) * plotW;
    }

    function yPos(capStr, idx) {
      let base = PAD_T + plotH * 0.52;
      if (String(capStr).startsWith('强')) base = PAD_T + plotH * 0.23;
      else if (String(capStr).startsWith('中')) base = PAD_T + plotH * 0.56;
      else base = PAD_T + plotH * 0.84;
      const offset = ((idx % 7) - 3) * 8.5;
      return base + offset;
    }

    const xTicks = [4, 7, 10, 15, 25, 45];
    const filteredIds = new Set(filtered.map((p) => p.id));

    const bubblesSvg = PRODUCTS.map((it, idx) => {
      const isMatch = filteredIds.has(it.id);
      const isSelected = it.id === state.selectedBubbleId;
      const cx = xPos(it.market?.numericRMB).toFixed(1);
      const cy = yPos(it.market?.capabilityFit, idx).toFixed(1);
      const baseR = it.tier === 'MAIN' || it.tier === 'NEW_TRACK' ? 12 : it.tier === 'EXT' ? 9.5 : 8;
      const r = isSelected ? baseR + 3.5 : baseR;
      const col = BRAND_COLORS[it.brands[0]] || '#9E1B5E';
      const opacity = isMatch ? (isSelected ? 1 : 0.84) : 0.10;
      const stroke = isSelected ? 'var(--fg)' : (isInIntentPool(it.id) ? '#D97706' : '#FFFFFF');
      const sw = isSelected ? 2.8 : (isInIntentPool(it.id) ? 2.1 : 1.2);

      return `
        <g data-select-bubble="${esc(it.id)}" style="cursor:${isMatch ? 'pointer' : 'default'};">
          ${isSelected ? `<circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="none" stroke="${col}" stroke-width="1.5" stroke-dasharray="3 2" />` : ''}
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" fill-opacity="${opacity}" stroke="${stroke}" stroke-width="${sw}">
            <title>${esc(it.name)} (${esc(it.brands.join('/'))}) — ${esc(it.market?.headline)}</title>
          </circle>
        </g>
      `;
    }).join('');

    const selItem = state.selectedBubbleId ? PRODUCT_MAP.get(state.selectedBubbleId) : null;
    const dockHtml = selItem
      ? `<div class="strategy-dock-card">
           <div style="font-size:12px;font-weight:700;color:var(--primary);margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;">
             <span>当前选中气泡新品预览</span>
             <span style="color:var(--fg-muted);font-weight:500;font-size:11.5px;">点击左侧任意气泡秒切</span>
           </div>
           ${App.renderProductCard(selItem)}
         </div>`
      : `<div class="strategy-dock-card" style="align-items:center;justify-content:center;color:var(--fg-muted);">当前筛选下无匹配气泡，请重置筛选条件</div>`;

    return `
      ${filterHtml}
      <div class="strategy-top-layout">
        <div class="panel-card" style="display:flex;flex-direction:column;justify-content:space-between;height:100%;">
          <div>
            <h3 style="font-size:16px;font-weight:800;margin-bottom:3px;">战略机会分布气泡矩阵（点击气泡右侧即时查看该品卡片 · 左右模块等高联动）</h3>
            <p style="font-size:12px;color:var(--fg-muted);margin-bottom:10px;">横轴：国内细分/可切市场规模（对数坐标 4亿–48亿¥） ｜ 纵轴：我方现有技术与供应链基础（强 / 中 / 弱） ｜ 金圈 = 已入意向立项库</p>
          </div>

          <div style="flex:1;display:flex;align-items:center;">
            <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;min-height:380px;border:1px solid var(--border);border-radius:12px;background:var(--surface-subtle);display:block;">
              <rect x="${xPos(10)}" y="${PAD_T}" width="${PAD_L + plotW - xPos(10)}" height="${plotH * 0.68}" fill="var(--chart-zone-bg)" rx="8" />
              <text x="${xPos(10) + 12}" y="${PAD_T + 19}" font-size="11" fill="var(--primary)" font-weight="800">★ 集团破亿大单品黄金立项区（可切≥10亿¥ × 强/中能力基础）</text>

              <line x1="${PAD_L}" y1="${PAD_T + plotH * 0.39}" x2="${W - PAD_R}" y2="${PAD_T + plotH * 0.39}" stroke="var(--chart-grid)" stroke-dasharray="4 4" />
              <line x1="${PAD_L}" y1="${PAD_T + plotH * 0.71}" x2="${W - PAD_R}" y2="${PAD_T + plotH * 0.71}" stroke="var(--chart-grid)" stroke-dasharray="4 4" />

              <text x="14" y="${PAD_T + plotH * 0.23 + 4}" font-size="12" font-weight="700" fill="currentColor">强 · 量产复用</text>
              <text x="14" y="${PAD_T + plotH * 0.56 + 4}" font-size="12" font-weight="700" fill="currentColor" opacity="0.78">中 · 技术储备</text>
              <text x="14" y="${PAD_T + plotH * 0.84 + 4}" font-size="12" font-weight="700" fill="currentColor" opacity="0.58">弱 · 前沿预研</text>

              ${xTicks.map((v) => `
                <line x1="${xPos(v)}" y1="${PAD_T}" x2="${xPos(v)}" y2="${H - PAD_B}" stroke="var(--chart-grid)" />
                <text x="${xPos(v)}" y="${H - 16}" text-anchor="middle" font-size="11.5" fill="currentColor" opacity="0.75">${v}亿¥</text>
              `).join('')}

              ${bubblesSvg}
            </svg>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center;font-size:12px;">
            <span style="color:var(--fg-muted);font-weight:600;">点击品牌图例联动筛选：</span>
            ${Object.entries(BRAND_COLORS).map(([b, col]) => `
              <button type="button" class="uf-pill uf-pill-sm ${state.stratBrand === b ? 'active' : ''}" data-strat-brand="${esc(state.stratBrand === b ? 'ALL' : b)}">
                <span class="uf-dot" style="background:${col};"></span>${b === '新赛道孵化' ? '新赛道孵化' : esc(b)}
              </button>
            `).join('')}
          </div>
        </div>

        ${dockHtml}
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     SUB-VIEW 2: Group Track x Price Band Product Map (In-Market vs Planned)
     -------------------------------------------------------------------------- */
  function renderTrackPriceProductMap() {
    const oppTracks = BUNDLE.taxonomy?.opportunityTracks || [];
    const priceBands = BUNDLE.taxonomy?.priceBands || [
      { id: 'band_luxury', label: '¥3,000+ 高奢院线旗舰带', rangeNote: '金茉高奢主阵地 / 医疗激光旗舰' },
      { id: 'band_core', label: '¥1,500–¥2,999 核心利润主力带', rangeNote: 'Ulike / 极萌 / 术原破亿黄金腹地' },
      { id: 'band_mass', label: '¥600–¥1,499 亲民走量与跨界带', rangeNote: '年轻尝鲜 / 穿戴轻器械 / 局部精雕' },
      { id: 'band_entry', label: '¥100–¥599 前端引流与耗材带', rangeNote: '免大额品宣前端引流件 / 次抛复购层' }
    ];
    const baselines = BUNDLE.groupBaselineProducts || [];

    const existingTracks = oppTracks.filter((t) => t.camp === 'existing');
    const indTracks = oppTracks.filter((t) => t.camp === 'independent');
    const orderedTracks = [...existingTracks, ...indTracks];

    const matchBrand = (bList, recLine) => {
      if (state.mapBrandFilter === 'ALL') return true;
      if (state.mapBrandFilter === '新赛道孵化') return (bList || []).includes('新赛道孵化');
      return (bList || []).includes(state.mapBrandFilter) || recLine === state.mapBrandFilter;
    };

    const visibleBaselines = state.mapStatusFilter === 'planned'
      ? []
      : baselines.filter((b) => state.mapBrandFilter === 'ALL' || b.brand === state.mapBrandFilter);

    const visiblePlanned = state.mapStatusFilter === 'in_market'
      ? []
      : PRODUCTS.filter((p) => matchBrand(p.brands, p.recommendedBrandLine));

    // Count cell occupancy for diagnostic insight
    let filledByBaselineCells = 0;
    let newlyFilledByPlannedCells = 0;

    const matrixRowsHtml = priceBands.map((pb) => {
      const cellsHtml = orderedTracks.map((trk) => {
        const cellBases = visibleBaselines.filter((b) => b.priceBand === pb.id && b.opportunityTrackId === trk.id);
        const cellProds = visiblePlanned.filter((p) => p.priceBand === pb.id && p.opportunityTrackId === trk.id);

        if (cellBases.length > 0) filledByBaselineCells++;
        else if (cellProds.length > 0) newlyFilledByPlannedCells++;

        const baseChips = cellBases.map((b) => {
          const nKey = `base:${b.id}`;
          const isSel = state.selectedMapNodeKey === nKey;
          return `
            <button type="button" class="pmap-chip in-market ${isSel ? 'selected-node' : ''}" data-select-mapnode="${esc(nKey)}"
              title="【集团已在做/在售】${esc(b.name)} · ¥${b.priceRMB} · ${esc(b.scaleNote)}">
              ● [${esc(b.brand)}] ${esc(b.shortName)} <span style="opacity:0.85;">¥${b.priceRMB}</span>
            </button>
          `;
        }).join('');

        const prodChips = cellProds.map((p) => {
          const nKey = `prod:${p.id}`;
          const isSel = state.selectedMapNodeKey === nKey;
          const bShort = p.tier === 'NEW_TRACK' ? '新赛道' : (p.recommendedBrandLine || p.brands[0] || '');
          const cls = p.tier === 'MAIN' ? 'planned-main' : (p.tier === 'NEW_TRACK' ? 'planned-nt' : 'planned-ext');
          const sym = p.tier === 'MAIN' ? '◎' : (p.tier === 'NEW_TRACK' ? '◆' : '◌');
          return `
            <button type="button" class="pmap-chip ${cls} ${isSel ? 'selected-node' : ''}" data-select-mapnode="${esc(nKey)}"
              title="【建议规划·${esc(TIER_META[p.tier]?.short)}】${esc(p.name)}（规划约¥${p.recommendedPriceRMB} · ${esc(p.market?.headline)}）— 点击查看详情">
              ${sym} [${esc(bShort)}] ${esc(p.name)} <span>¥${p.recommendedPriceRMB}</span>
            </button>
          `;
        }).join('');

        const emptyHint = (!cellBases.length && !cellProds.length)
          ? `<div style="color:var(--fg-muted);font-size:10.5px;text-align:center;padding:12px 0;opacity:0.55;">· 价格带空白</div>`
          : '';

        return `<td><div class="pmap-cell-stack">${baseChips}${prodChips}${emptyHint}</div></td>`;
      }).join('');

      return `
        <tr>
          <td class="pmap-band-th">
            <div style="font-size:12px;font-weight:800;">${esc(pb.label)}</div>
            <div style="font-size:10.5px;color:var(--fg-muted);font-weight:500;margin-top:3px;">${esc(pb.rangeNote)}</div>
          </td>
          ${cellsHtml}
        </tr>
      `;
    }).join('');

    // Selected Node Inspector Strip below/beside Map
    let inspectorHtml = '';
    if (state.selectedMapNodeKey && state.selectedMapNodeKey.startsWith('base:')) {
      const bid = state.selectedMapNodeKey.slice(5);
      const bObj = baselines.find((x) => x.id === bid);
      if (bObj) {
        inspectorHtml = `
          <div class="info-tile" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border-left:4px solid var(--fg);margin-top:12px;">
            <div>
              <div style="font-size:11.5px;font-weight:800;color:var(--fg-secondary);">● 当前选中【集团已在做 / 在售基线锚点】</div>
              <div style="font-size:14.5px;font-weight:800;margin-top:2px;">[${esc(bObj.brand)}] ${esc(bObj.name)} — 主力成交价约 ¥${bObj.priceRMB}</div>
              <div style="font-size:12px;color:var(--fg-secondary);margin-top:2px;">业务现状与战略地位：${esc(bObj.scaleNote)}</div>
            </div>
            <span class="b-tag">集团现有阵地基线</span>
          </div>
        `;
      }
    } else if (state.selectedMapNodeKey && state.selectedMapNodeKey.startsWith('prod:')) {
      const pid = state.selectedMapNodeKey.slice(5);
      const pObj = PRODUCT_MAP.get(pid);
      if (pObj) {
        const tm = TIER_META[pObj.tier] || TIER_META.MAIN;
        inspectorHtml = `
          <div class="info-tile" style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;border-left:4px solid var(--primary);background:var(--primary-soft);border-color:var(--primary-border);margin-top:12px;">
            <div style="display:flex;gap:12px;align-items:center;min-width:0;flex:1;">
              <img src="${esc(pObj.refProduct.image)}" alt="${esc(pObj.name)}" style="width:52px;height:52px;object-fit:contain;background:#fff;border-radius:8px;border:1px solid var(--border);padding:3px;flex-shrink:0;" />
              <div style="min-width:0;">
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                  <span class="tier-badge ${tm.cls}">${esc(tm.short)}</span>
                  <span class="b-tag">${esc(pObj.recommendedBrandLine || pObj.brands.join('/'))}</span>
                  <strong style="font-size:12px;color:var(--primary);">规划指导价 ≈ ¥${pObj.recommendedPriceRMB} ｜ ${esc(pObj.market?.headline)}</strong>
                  ${pObj.tier === 'EXT' ? `<span class="synergy-tag">🔗 ${esc(pObj.synergyAnchor)}</span>` : ''}
                </div>
                <div style="font-size:14px;font-weight:800;margin-top:3px;">${esc(pObj.name)}</div>
                <div style="font-size:12px;color:var(--fg-secondary);margin-top:1px;">机会切口：${esc(pObj.categoryBreakthrough?.newSpecies)}</div>
              </div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <button type="button" class="intent-btn ${isInIntentPool(pObj.id) ? 'active' : ''}" data-toggle-intent="${esc(pObj.id)}">
                ${isInIntentPool(pObj.id) ? '★ 已在意向库' : '☆ 加入意向库'}
              </button>
              <button type="button" class="btn-primary" data-open-detail="${esc(pObj.id)}">查看完整定义卡 & 视觉锤 →</button>
            </div>
          </div>
        `;
      }
    }

    return `
      <div class="panel-card" style="margin-bottom:18px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:12px;">
          <div>
            <h3 style="font-size:16.5px;font-weight:800;margin-bottom:3px;">集团 9 大赛道 × 4 大价格带 · 品牌与新赛道产品布局地图（已在做基线 vs 建议规划品）</h3>
            <p style="font-size:12px;color:var(--fg-muted);">
              横轴按「现有四品牌主航道（6大赛道）」与「跨界新赛道孵化区（3大赛道）」分区；纵轴按价格带阶梯排布，直观审视各品牌主推卡位、前端引流梯队与价格带空白（点击任一节点下方联动预览）。
            </p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:11.5px;align-items:center;">
            <span style="display:inline-flex;align-items:center;gap:4px;"><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--fg);"></span><strong>● 集团已在做/在售 (${visibleBaselines.length})</strong></span>
            <span style="display:inline-flex;align-items:center;gap:4px;"><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--primary-soft);border:1.5px solid var(--primary);"></span><strong style="color:var(--primary);">◎ 建议战略主推</strong></span>
            <span style="display:inline-flex;align-items:center;gap:4px;"><span style="display:inline-block;width:10px;height:10px;border-radius:3px;border:1px dashed var(--fg-muted);"></span><strong>◌ 引流与耗材延展</strong></span>
            <span style="display:inline-flex;align-items:center;gap:4px;"><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--newtrack-soft);border:1.5px solid var(--newtrack);"></span><strong style="color:var(--newtrack);">◆ 跨界新赛道孵化</strong></span>
          </div>
        </div>

        <!-- Brand Partition & Status Filter Bar -->
        <div class="uf-console" style="margin-bottom:12px;padding:6px 12px;">
          <div class="uf-row" style="align-items:center;padding:5px 0;">
            <span class="uf-label">品牌分区</span>
            <div class="uf-body">
              ${['ALL', 'Ulike', '极萌', '金茉', '术原', '新赛道孵化'].map((b) => `
                <button type="button" class="uf-pill uf-pill-sm ${state.mapBrandFilter === b ? 'active' : ''}" data-map-brand="${esc(b)}">
                  ${b === 'ALL' ? '全部集团矩阵' : (b === '新赛道孵化' ? '新赛道孵化区' : `${b} 产品线`)}
                </button>
              `).join('')}

              <div class="uf-right-meta">
                <div class="uf-seg">
                  <button type="button" class="uf-seg-btn ${state.mapStatusFilter === 'ALL' ? 'active' : ''}" data-map-status="ALL">全部对标视图</button>
                  <button type="button" class="uf-seg-btn ${state.mapStatusFilter === 'in_market' ? 'active' : ''}" data-map-status="in_market">仅看已在做基线</button>
                  <button type="button" class="uf-seg-btn ${state.mapStatusFilter === 'planned' ? 'active' : ''}" data-map-status="planned">仅看建议规划品</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="pmap-scroll">
          <table class="pmap-table">
            <thead>
              <tr>
                <th rowspan="2" style="width:138px;">战略价格带阶梯<br/><span style="font-weight:500;font-size:10.5px;color:var(--fg-muted);">纵轴定价 × 横轴赛道</span></th>
                <th colspan="${existingTracks.length}" style="background:var(--primary-soft);color:var(--primary);border-bottom:2px solid var(--primary);">
                  第一阵营：现有四大品牌主航道（Ulike · 极萌 · 金茉 · 术原）
                </th>
                <th colspan="${indTracks.length}" style="background:var(--newtrack-soft);color:var(--newtrack);border-bottom:2px solid var(--newtrack);">
                  第二阵营：跨界新赛道与新品牌孵化区（口腔光电 · 睡眠神经 · 激光轻康复）
                </th>
              </tr>
              <tr>
                ${orderedTracks.map((trk) => `
                  <th>
                    <div>${esc(trk.shortName)}</div>
                    <div style="font-size:10px;font-weight:600;color:var(--primary);margin-top:2px;">母盘 ${esc(trk.motherPoolRMB)}</div>
                  </th>
                `).join('')}
              </tr>
            </thead>
            <tbody>
              ${matrixRowsHtml}
            </tbody>
          </table>
        </div>

        <div style="margin-top:10px;font-size:12px;color:var(--fg-secondary);display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <span><strong>地图覆盖度诊断：</strong>集团现有在售产品已占领 <strong>${filledByBaselineCells}</strong> 个「赛道×价格带」网格（集中在 ¥1,500–4,500 脱毛/大排灯/胶原/水光主力带）；本次规划机会品可新填补 <strong style="color:var(--primary);">${newlyFilledByPlannedCells}</strong> 个增量价格带与引流入口空白。</span>
          <span style="color:var(--fg-muted);">提示：点击地图中任意产品胶囊可展开下方联动详情卡</span>
        </div>

        ${inspectorHtml}
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     SUB-VIEW 3: Product Scenario x Persona x Track Matrix + White-Space Heatmap
     -------------------------------------------------------------------------- */
  function renderScenarioAndHeatmapView(filtered) {
    const scenarios = BUNDLE.scenarioMatrix || [];
    const allTrackLabels = Array.from(new Set(scenarios.flatMap((s) => s.trackLabels || [])));

    const visibleScenarios = state.scenarioTrackFilter === 'ALL'
      ? scenarios
      : scenarios.filter((s) => (s.trackLabels || []).includes(state.scenarioTrackFilter));

    const renderProdPills = (ids, cls) => {
      const list = (ids || []).map((id) => PRODUCT_MAP.get(id)).filter(Boolean);
      if (!list.length) return '<span style="font-size:11px;color:var(--fg-muted);">— 暂无规划项</span>';
      return list.map((p) => `
        <button type="button" class="pmap-chip ${cls}" data-open-detail="${esc(p.id)}" style="margin-bottom:2px;">
          [${esc(p.tier === 'NEW_TRACK' ? '新赛道' : p.brands[0])}] ${esc(p.name)}
        </button>
      `).join('');
    };

    const scenarioCardsHtml = visibleScenarios.map((scn) => {
      const inMarketHtml = (scn.inMarketAnchors && scn.inMarketAnchors.length)
        ? scn.inMarketAnchors.map((a) => `<div class="pmap-chip in-market" style="cursor:default;">● ${esc(a)}</div>`).join('')
        : `<div style="font-size:11.5px;font-weight:700;color:var(--primary);padding:6px 0;">★ 集团当前在售空白（纯增量蓝海场景）</div>`;

      const mainAndNtIds = [...(scn.plannedMainIds || []), ...(scn.plannedNewTrackIds || [])];

      return `
        <article class="scn-card">
          <div class="scn-col-meta">
            <div style="font-size:14.5px;font-weight:800;color:var(--fg);">${esc(scn.scenarioName)}</div>
            <span class="tech-pill" style="align-self:flex-start;">高频时刻：${esc(scn.sceneTag)}</span>
            <div style="font-size:12px;color:var(--fg-secondary);line-height:1.48;margin-top:2px;">
              <strong style="color:var(--fg);">核心人群画像：</strong>${esc(scn.targetPersona)}
            </div>
            <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:auto;padding-top:4px;">
              ${(scn.trackLabels || []).map((tl) => `<span class="plat-pill" style="font-weight:700;">赛道：${esc(tl)}</span>`).join('')}
            </div>
          </div>

          <div class="scn-col-matrix">
            <div class="scn-lane">
              <div style="font-size:11.5px;font-weight:800;color:var(--fg);">① 集团已在做/在售锚点</div>
              ${inMarketHtml}
            </div>
            <div class="scn-lane">
              <div style="font-size:11.5px;font-weight:800;color:var(--primary);">② 建议主推旗舰 / 新赛道突破</div>
              ${renderProdPills(mainAndNtIds, 'planned-main')}
            </div>
            <div class="scn-lane">
              <div style="font-size:11.5px;font-weight:800;color:var(--fg-secondary);">③ 前端引流延展 & 耗材锁客</div>
              ${renderProdPills(scn.plannedExtIds, 'planned-ext')}
            </div>
          </div>

          <div class="scn-col-verdict">
            <div style="font-size:11.5px;font-weight:800;color:var(--primary);margin-bottom:4px;">场景矩阵协同结论</div>
            <div style="color:var(--fg);">${esc(scn.layoutVerdict)}</div>
          </div>
        </article>
      `;
    }).join('');

    // White-space Brand x SubCategory Heatmap below Scenario Matrix
    const subCats = (BUNDLE.taxonomy?.subCategories || []).map((s) => s.name);
    const brandCols = ['Ulike', '极萌', '金茉', '术原', '新赛道孵化'];
    const heatRows = subCats.map((sc) => {
      const cells = brandCols.map((br) => {
        const cnt = filtered.filter((p) => p.subCategory === sc && (p.brands || []).includes(br)).length;
        const bg = cnt === 0 ? 'transparent' : (cnt === 1 ? 'var(--primary-soft)' : 'var(--active-pill-bg)');
        const fg = cnt === 0 ? 'var(--fg-muted)' : (cnt === 1 ? 'var(--primary)' : 'var(--active-pill-fg)');
        return `
          <td class="heatmap-cell" data-heat-subcat="${esc(sc)}" data-heat-brand="${esc(br)}"
              style="background:${bg};color:${fg};" title="点击跳转到总库查看：${esc(br)} × ${esc(sc)} (${cnt}款)">
            ${cnt === 0 ? '· 空白' : `${cnt} 款`}
          </td>`;
      }).join('');
      return `<tr><td style="text-align:left;font-weight:700;padding-left:10px;">${esc(sc)}</td>${cells}</tr>`;
    }).join('');

    return `
      <div class="panel-card" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
          <div>
            <h3 style="font-size:16.5px;font-weight:800;margin-bottom:2px;">集团产品场景 × 目标人群 × 赛道三维矩阵地图（6 大真实用户动线）</h3>
            <p style="font-size:12px;color:var(--fg-muted);">围绕《战略定位表》需求场景展开：清晰对齐每个生活场景下的“现有在售基线 → 规划主推旗舰/新赛道 → 低成本引流延展件”（点击单品直接打开定义卡）。</p>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="uf-pill uf-pill-sm ${state.scenarioTrackFilter === 'ALL' ? 'active' : ''}" data-scn-track="ALL">全部 6 大场景</button>
            ${allTrackLabels.map((tl) => `
              <button type="button" class="uf-pill uf-pill-sm ${state.scenarioTrackFilter === tl ? 'active' : ''}" data-scn-track="${esc(tl)}">${esc(tl)}</button>
            `).join('')}
          </div>
        </div>
        <div class="scn-list">${scenarioCardsHtml}</div>
      </div>

      <div class="panel-card">
        <h3 style="font-size:15.5px;font-weight:800;margin-bottom:4px;">四大现有品牌 + 新赛道孵化 × 10大二级品类 攻防与空白机会热力图</h3>
        <p style="font-size:12px;color:var(--fg-muted);margin-bottom:12px;">点击任意有数字的单元格可直接跳转总库查看对应新品；标记「· 空白」处代表可定向挖掘的跨界或连带空白点。</p>
        <div style="overflow-x:auto;">
          <table class="heatmap-table">
            <thead>
              <tr>
                <th style="text-align:left;padding-left:10px;">二级所属品类</th>
                <th>Ulike</th>
                <th>极萌</th>
                <th>金茉</th>
                <th>术原</th>
                <th style="color:var(--newtrack);">新赛道跨界孵化</th>
              </tr>
            </thead>
            <tbody>${heatRows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderStrategyWorkspace() {
    const filtered = getFilteredStrategyProducts();
    const mount = document.getElementById('strategy-mount');
    if (!mount) return;

    let bodyHtml = '';
    if (state.stratSubView === 'product_map') {
      bodyHtml = renderTrackPriceProductMap();
    } else if (state.stratSubView === 'scenario_map') {
      bodyHtml = renderScenarioAndHeatmapView(filtered);
    } else {
      bodyHtml = renderBubbleView(filtered);
    }

    mount.innerHTML = `
      ${renderSubViewNav()}
      ${bodyHtml}
    `;
  }

  App.renderStrategyWorkspace = renderStrategyWorkspace;
})(typeof window !== 'undefined' ? window : globalThis);
