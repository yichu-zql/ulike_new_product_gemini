/* ==========================================================================
   Ulike Hub v4.3 — Workspace 3: 3-Step Visual Strategic Panorama
   Step 1: Visual Photo Product Map (5 Brand Camps / 9 Tracks x 4 Price Bands)
   Step 2: Persona x 6 Life-Scenario Visual Combo Storyboards + White-Space Map
   Step 3: Market Scale x Capability Fit Photo-Avatar 4-Quadrant + 3-Bullet Dock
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

  const BRAND_CAMPS = [
    { id: 'Ulike', title: 'Ulike（光学个护旗舰）', sub: '冰点激光 · 光养美发 · 居家轻医疗', isNt: false },
    { id: '极萌', title: '极萌 Jmoon（极速大能量）', sub: '免凝胶微电流 · 轮廓提拉 · 身体清洁', isNt: false },
    { id: '金茉', title: '金茉 GEMO（瑞士高奢抗衰）', sub: '高客单光电抗衰 · 院线奢护礼盒', isNt: false },
    { id: '术原', title: '术原（皮肤学超导械字号）', sub: '无创水光促渗 + PDRN次抛耗材', isNt: false },
    { id: '新赛道孵化', title: '🌟 跨界新赛道孵化', sub: '口腔牙周光电 · 盆腔热脉 · 睡眠康复', isNt: true }
  ];

  const BLANK_HINTS = {
    '术原|band_luxury': { title: '✦ 术原不设 ¥3,000+ 高门槛机', desc: '聚焦 ¥1,000–1,700 主机 + 高频次抛复购' },
    '极萌|band_luxury': { title: '✦ 极萌高奢段由金茉承接', desc: '极萌主攻 ¥1,500–2,400 抖音高爆利润带' },
    '金茉|band_entry': { title: '✦ 金茉高毛利耗材复购层', desc: '通过高奢面霜/无水碳氧膜锁客，不做低价主机' }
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

  function renderThreeStepStepper() {
    const steps = [
      { id: 'product_map', num: '1', title: '第一步 · 看全局版图与价格卡位', desc: '品牌阵营 / 赛道 × 4大价格带实拍产品地图（现有品 vs 规划新品）' },
      { id: 'scenario_map', num: '2', title: '第二步 · 人群 × 24H 生活时空地图', desc: '4大真实人群横看一天 5 大时空：现有品、机会品与空白点' },
      { id: 'bubble', num: '3', title: '第三步 · 看投入产出与立项优先级', desc: '机会盘规模 × 技术复用度四象限图（含商品实拍头像）' }
    ];
    return `
      <nav class="story-stepper" aria-label="战略全景三步看盘导航">
        ${steps.map((s) => `
          <button type="button" class="story-step ${state.stratSubView === s.id ? 'active' : ''}" data-strat-subview="${s.id}">
            <span class="story-step-num">${s.num}</span>
            <div style="min-width:0;">
              <div style="font-size:13px;font-weight:800;color:var(--fg);">${esc(s.title)}</div>
              <div style="font-size:11px;color:var(--fg-muted);margin-top:1px;">${esc(s.desc)}</div>
            </div>
          </button>
        `).join('')}
      </nav>
    `;
  }

  function matchPrimaryBrandCamp(p, brandId) {
    if (brandId === '新赛道孵化') return p.tier === 'NEW_TRACK';
    if (p.tier === 'NEW_TRACK') return false;
    const primary = (p.brands && p.brands[0]) || '';
    return primary === brandId;
  }

  /* --------------------------------------------------------------------------
     STEP 1: Visual Photo Product Map (5 Brand Camps OR 9 Tracks x 4 Price Bands)
     -------------------------------------------------------------------------- */
  function renderVisualProductMap() {
    const oppTracks = BUNDLE.taxonomy?.opportunityTracks || [];
    const priceBands = BUNDLE.taxonomy?.priceBands || [
      { id: 'band_luxury', label: '¥3,000+ 高奢院线旗舰带', rangeNote: '金茉高奢主阵地 / 医疗激光旗舰' },
      { id: 'band_core', label: '¥1,500–¥2,999 核心利润主力带', rangeNote: 'Ulike / 极萌 / 术原破亿黄金腹地' },
      { id: 'band_mass', label: '¥600–¥1,499 大众走量与跨界带', rangeNote: '已上市¥1299吹风机 / 穿戴轻器械' },
      { id: 'band_entry', label: '¥100–¥599 前端引流与耗材带', rangeNote: '免大额品宣前端引流 / 次抛复购层' }
    ];
    const baselines = BUNDLE.groupBaselineProducts || [];
    const axisMode = state.mapAxisMode === 'track' ? 'track' : 'brand';

    const showLive = state.mapStatusFilter === 'ALL' || state.mapStatusFilter === 'in_market';
    const visibleBaselines = showLive ? baselines : [];
    const visiblePlanned = PRODUCTS.filter((p) => {
      if (state.mapStatusFilter === 'in_market') return false;
      if (state.mapStatusFilter === 'ALL' || state.mapStatusFilter === 'planned') return true;
      return p.tier === state.mapStatusFilter;
    });

    const cols = axisMode === 'brand'
      ? BRAND_CAMPS
      : [...oppTracks.filter((t) => t.camp === 'existing'), ...oppTracks.filter((t) => t.camp === 'independent')].map((t) => ({
          id: t.id,
          title: t.shortName,
          sub: `母盘 ${t.motherPoolRMB} · ${t.cagr}`,
          isNt: t.camp === 'independent'
        }));

    function renderBaseNode(b) {
      const nKey = `base:${b.id}`;
      const isSel = state.selectedMapNodeKey === nKey;
      return `
        <button type="button" class="vmap-pnode live ${isSel ? 'selected-node' : ''}" data-select-mapnode="${esc(nKey)}"
          title="【集团已在售基线】${esc(b.name)} · ¥${b.priceRMB} — ${esc(b.scaleNote)}">
          <img src="${esc(b.image || 'assets/products/tria-smoothbeauty.jpg')}" alt="${esc(b.shortName)}" loading="lazy" />
          <div class="vp-info">
            <div class="vp-top"><span class="vp-tag">● 现有品</span><strong>¥${Number(b.priceRMB).toLocaleString()}</strong></div>
            <div class="vp-name">${esc(b.shortName || b.name)}</div>
            <div class="vp-note">${esc(b.roleNote || b.brand)}</div>
          </div>
        </button>
      `;
    }

    function renderPlannedNode(p) {
      const nKey = `prod:${p.id}`;
      const isSel = state.selectedMapNodeKey === nKey;
      const cls = p.tier === 'MAIN' ? 'main' : (p.tier === 'NEW_TRACK' ? 'nt' : 'ext');
      const tag = p.tier === 'MAIN' ? '◎ 规划主推' : (p.tier === 'NEW_TRACK' ? '◆ 新物种' : (p.tier === 'EXT' ? '◌ 引流延展' : '◌ 前沿储备'));
      return `
        <button type="button" class="vmap-pnode ${cls} ${isSel ? 'selected-node' : ''}" data-select-mapnode="${esc(nKey)}"
          title="【${esc(TIER_META[p.tier]?.short)}】${esc(p.name)}（规划价 ¥${p.recommendedPriceRMB}）— 点击下方查看详情">
          <img src="${esc(p.refProduct.image)}" alt="${esc(p.shortName)}" loading="lazy" />
          <div class="vp-info">
            <div class="vp-top"><span class="vp-tag">${tag}</span><strong style="color:${p.tier === 'NEW_TRACK' ? 'var(--newtrack)' : (p.tier === 'MAIN' ? 'var(--primary)' : 'var(--fg-secondary)')};">¥${Number(p.recommendedPriceRMB || 0).toLocaleString()}</strong></div>
            <div class="vp-name">${esc(p.shortName || p.name)}</div>
            <div class="vp-note">${esc(p.roleNote || p.subCategory)}</div>
          </div>
        </button>
      `;
    }

    const matrixRowsHtml = priceBands.map((pb) => {
      const cellsHtml = cols.map((col) => {
        const cellBases = axisMode === 'brand'
          ? visibleBaselines.filter((b) => b.priceBand === pb.id && b.brand === col.id)
          : visibleBaselines.filter((b) => b.priceBand === pb.id && b.opportunityTrackId === col.id);
        const cellProds = axisMode === 'brand'
          ? visiblePlanned.filter((p) => p.priceBand === pb.id && matchPrimaryBrandCamp(p, col.id))
          : visiblePlanned.filter((p) => p.priceBand === pb.id && p.opportunityTrackId === col.id);

        const blankKey = `${col.id}|${pb.id}`;
        let contentHtml = cellBases.map(renderBaseNode).join('') + cellProds.map(renderPlannedNode).join('');
        if (!contentHtml) {
          const hint = BLANK_HINTS[blankKey];
          contentHtml = hint
            ? `<div class="vmap-blank-slot">${esc(hint.title)}<div style="font-weight:500;color:var(--fg-muted);margin-top:2px;">${esc(hint.desc)}</div></div>`
            : `<div style="color:var(--fg-muted);font-size:11px;text-align:center;padding:14px 4px;opacity:0.65;">· 当前筛选无布局</div>`;
        }
        return `<td ${col.isNt ? 'style="background:var(--surface-subtle);"' : ''}><div class="vmap-cell-stack">${contentHtml}</div></td>`;
      }).join('');

      return `
        <tr>
          <td class="vmap-price-th">
            <div style="font-size:12.5px;font-weight:900;color:${pb.id === 'band_core' ? 'var(--primary)' : 'var(--fg)'};">${esc(pb.label.split(' ')[0])}</div>
            <div style="font-size:11px;font-weight:700;color:var(--fg-secondary);margin-top:2px;">${esc(pb.label.split(' ').slice(1).join(' '))}</div>
            <div style="font-size:10.5px;color:var(--fg-muted);margin-top:3px;line-height:1.35;">${esc(pb.rangeNote)}</div>
          </td>
          ${cellsHtml}
        </tr>
      `;
    }).join('');

    // Selected Node Inspector Card directly beneath the map
    let inspectorHtml = '';
    if (state.selectedMapNodeKey && state.selectedMapNodeKey.startsWith('base:')) {
      const bObj = baselines.find((x) => x.id === state.selectedMapNodeKey.slice(5));
      if (bObj) {
        inspectorHtml = `
          <div class="info-tile" style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;border-left:4px solid var(--fg);margin-top:12px;">
            <div style="display:flex;gap:12px;align-items:center;min-width:0;flex:1;">
              <img src="${esc(bObj.image || 'assets/products/tria-smoothbeauty.jpg')}" alt="${esc(bObj.shortName)}" style="width:54px;height:54px;object-fit:contain;background:#fff;border-radius:8px;border:1px solid var(--border);padding:3px;flex-shrink:0;" />
              <div style="min-width:0;">
                <div style="font-size:11.5px;font-weight:800;color:var(--fg-secondary);">● 当前选中【集团已上市现有品】</div>
                <div style="font-size:14.5px;font-weight:800;margin-top:2px;">[${esc(bObj.brand)}] ${esc(bObj.name)} — 官方参考价 ¥${Number(bObj.priceRMB).toLocaleString()}</div>
                <div style="font-size:12px;color:var(--fg-secondary);margin-top:2px;">${esc(bObj.scaleNote)}</div>
              </div>
            </div>
            <button type="button" class="btn-outline" data-jump-brand="${esc(bObj.brand)}">去总库看 ${esc(bObj.brand)} 规划新品 →</button>
          </div>
        `;
      }
    } else if (state.selectedMapNodeKey && state.selectedMapNodeKey.startsWith('prod:')) {
      const pObj = PRODUCT_MAP.get(state.selectedMapNodeKey.slice(5));
      if (pObj) {
        const tm = TIER_META[pObj.tier] || TIER_META.MAIN;
        inspectorHtml = `
          <div class="info-tile" style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;border-left:4px solid var(--primary);background:var(--primary-soft);border-color:var(--primary-border);margin-top:12px;">
            <div style="display:flex;gap:12px;align-items:center;min-width:0;flex:1;">
              <img src="${esc(pObj.refProduct.image)}" alt="${esc(pObj.shortName)}" style="width:54px;height:54px;object-fit:contain;background:#fff;border-radius:8px;border:1px solid var(--border);padding:3px;flex-shrink:0;" />
              <div style="min-width:0;">
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                  <span class="tier-badge ${tm.cls}">${esc(tm.short)}</span>
                  <span class="b-tag">${esc(pObj.recommendedBrandLine || pObj.brands.join('/'))}</span>
                  <strong style="font-size:12px;color:var(--primary);">规划价 ¥${Number(pObj.recommendedPriceRMB).toLocaleString()} ｜ 对标 ${esc(pObj.refProduct.priceDisplay.split('·')[0])} ｜ ${esc(pObj.market?.headline)}</strong>
                </div>
                <div style="font-size:14.5px;font-weight:800;margin-top:3px;">${esc(pObj.shortName)} <span style="font-size:12px;font-weight:500;color:var(--fg-muted);">（${esc(pObj.name)}）</span></div>
                <div style="font-size:12px;color:var(--fg-secondary);margin-top:2px;">${esc(pObj.recommendReason || pObj.crispPitch)}</div>
              </div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <button type="button" class="intent-btn ${isInIntentPool(pObj.id) ? 'active' : ''}" data-toggle-intent="${esc(pObj.id)}">
                ${isInIntentPool(pObj.id) ? '★ 已在意向库' : '☆ 加入意向库'}
              </button>
              <button type="button" class="btn-primary" data-open-detail="${esc(pObj.id)}">查看5问定义卡 & 视觉锤 →</button>
            </div>
          </div>
        `;
      }
    }

    const mainCnt = PRODUCTS.filter((p) => p.tier === 'MAIN').length;
    const extCnt = PRODUCTS.filter((p) => p.tier === 'EXT').length;
    const ntCnt = PRODUCTS.filter((p) => p.tier === 'NEW_TRACK').length;

    return `
      <!-- Plain-Language 3-Sentence Executive Takeaway -->
      <div class="takeaway-3strip">
        <div><strong>① 集团现有品基本盘（${baselines.length}款）：</strong><span style="color:var(--fg-secondary);">涵盖百亿脱毛/大排灯/胶原机及 <strong>12/10 已上市的 Ulike 头皮光养吹风机（¥1,299）</strong>，¥600以下年轻引流带与口腔/盆腔轻医疗尚空白。</span></div>
        <div><strong>② 战略主推扩容（${mainCnt}款）：</strong><span style="color:var(--fg-secondary);">在主力利润带推进 <strong>免凝胶微电流(¥2,399)、卡匣水光笔(¥1,299)、磁吸盆底仪(¥1,799)、冰点点阵激光(¥3,299)</strong> 破亿抓手。</span></div>
        <div><strong>③ 引流与新赛道补盲（${extCnt + ntCnt}款）：</strong><span style="color:var(--fg-secondary);">用 ¥399–799 <strong>红光造型梳 / 口红水光棒</strong>承接现有品低费拉新；新赛道切入 <strong>贴龈牙周牙托(¥799) 与 850nm 痛经带(¥899)</strong>。</span></div>
      </div>

      <div class="panel-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:11px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:13px;">横轴视角：</strong>
            <div class="uf-seg">
              <button type="button" class="uf-seg-btn ${axisMode === 'brand' ? 'active' : ''}" data-map-axis="brand">按 5 大品牌阵营看全景（推荐 · 零滚动）</button>
              <button type="button" class="uf-seg-btn ${axisMode === 'track' ? 'active' : ''}" data-map-axis="track">按 9 大细分机会赛道看</button>
            </div>
          </div>
          <div class="uf-seg">
            <button type="button" class="uf-seg-btn ${state.mapStatusFilter === 'ALL' ? 'active' : ''}" data-map-status="ALL">全部对标 (${baselines.length + PRODUCTS.length})</button>
            <button type="button" class="uf-seg-btn ${state.mapStatusFilter === 'in_market' ? 'active' : ''}" data-map-status="in_market">● 现有品 (${baselines.length})</button>
            <button type="button" class="uf-seg-btn ${state.mapStatusFilter === 'MAIN' ? 'active' : ''}" data-map-status="MAIN">◎ 规划主推 (${mainCnt})</button>
            <button type="button" class="uf-seg-btn ${state.mapStatusFilter === 'EXT' ? 'active' : ''}" data-map-status="EXT">◌ 引流延展 (${extCnt})</button>
            <button type="button" class="uf-seg-btn ${state.mapStatusFilter === 'NEW_TRACK' ? 'active' : ''}" data-map-status="NEW_TRACK">◆ 新物种 (${ntCnt})</button>
          </div>
        </div>

        <div class="pmap-scroll">
          <table class="vmap-table ${axisMode === 'track' ? 'is-wide' : ''}">
            <thead>
              <tr>
                <th style="width:132px;">战略价格带<div style="font-size:10.5px;font-weight:500;color:var(--fg-muted);margin-top:2px;">点击商品图看详情</div></th>
                ${cols.map((c) => `
                  <th ${c.isNt ? 'style="background:var(--newtrack-soft);color:var(--newtrack);"' : ''}>
                    <div>${esc(c.title)}</div>
                    <div style="font-size:10.5px;font-weight:500;color:var(--fg-muted);margin-top:2px;">${esc(c.sub)}</div>
                  </th>
                `).join('')}
              </tr>
            </thead>
            <tbody>${matrixRowsHtml}</tbody>
          </table>
        </div>

        ${inspectorHtml}
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     STEP 2: TRUE Persona x 24H Physical Space Horizontal Swimlane Map (Zero Box-Soup!)
     -------------------------------------------------------------------------- */
  function renderPersonaScenarioStoryboards(filtered) {
    const timeSpaces = BUNDLE.timeSpaces24h || BUNDLE.industryIntel?.timeSpaces24h || [];
    const lanes = BUNDLE.persona24hLanes || BUNDLE.industryIntel?.persona24hLanes || [];
    const baselines = BUNDLE.groupBaselineProducts || [];
    const baseMap = new Map(baselines.map((b) => [b.id, b]));

    if (lanes.length && !lanes.some((l) => l.id === state.selectedPersonaLaneId)) {
      state.selectedPersonaLaneId = lanes[0].id;
    }
    const activeLane = lanes.find((l) => l.id === state.selectedPersonaLaneId) || lanes[0] || null;
    const onlyBlanks = state.personaLaneFilter === 'blanks_only';

    function renderLaneLiveChip(bid) {
      const b = baseMap.get(bid);
      if (!b) return '';
      return `
        <button type="button" class="p24-chip is-live ${onlyBlanks ? 'is-dim' : ''}" data-jump-base-map="${esc(b.id)}"
          title="【集团现有品】${esc(b.name)} (¥${b.priceRMB}) — 点击切至产品地图查看卡位">
          <img src="${esc(b.image)}" alt="${esc(b.shortName || b.name)}" loading="lazy" />
          <div class="p24-info">
            <div class="p24-top"><span class="p24-t-live">● 现有品</span><strong class="p24-price">¥${Number(b.priceRMB).toLocaleString()}</strong></div>
            <div class="p24-name">${esc(b.shortName || b.name)}</div>
          </div>
        </button>
      `;
    }

    function renderLaneOppChip(pid) {
      const p = PRODUCT_MAP.get(pid);
      if (!p) return '';
      const isNt = p.tier === 'NEW_TRACK';
      return `
        <button type="button" class="p24-chip ${isNt ? 'is-nt' : 'is-opp'} ${onlyBlanks ? 'is-dim' : ''}" data-open-detail="${esc(p.id)}"
          title="【${esc(isNt ? '跨界新赛道' : '规划机会品')}】${esc(p.shortName || p.name)} (规划价 ¥${p.recommendedPriceRMB}) — 点击直达 5 问定义卡">
          <img src="${esc(p.refProduct.image)}" alt="${esc(p.shortName || p.name)}" loading="lazy" />
          <div class="p24-info">
            <div class="p24-top">
              <span class="${isNt ? 'p24-t-nt' : 'p24-t-opp'}">${isNt ? '◆ 新赛道' : '◎ 机会品'}</span>
              <strong class="p24-price">¥${Number(p.recommendedPriceRMB || 0).toLocaleString()}</strong>
            </div>
            <div class="p24-name">${esc(p.shortName || p.name)}</div>
          </div>
        </button>
      `;
    }

    const lanesHtml = lanes.map((lane, idx) => {
      const isSel = activeLane && lane.id === activeLane.id;
      const tintCls = isSel ? 'is-selected' : (idx % 2 === 1 ? 'is-alt' : 'is-plain');
      const slotsHtml = timeSpaces.map((ts) => {
        const slot = (lane.slots && lane.slots[ts.id]) || {};
        const chipsHtml = (slot.liveIds || []).map(renderLaneLiveChip).join('')
          + (slot.oppIds || []).map(renderLaneOppChip).join('');
        const bodyHtml = chipsHtml || `
          <div class="p24-blank ${onlyBlanks ? 'is-hl' : ''}">
            <strong>＋ 空白机会</strong>
            <span>${esc(slot.blankHint || '当前生活时空空白，可定向寻源')}</span>
          </div>
        `;
        return `<div class="p24-slot">${bodyHtml}</div>`;
      }).join('');

      return `
        <div class="p24-lane ${tintCls}" data-select-persona-lane="${esc(lane.id)}">
          <button type="button" class="p24-persona" data-select-persona-lane="${esc(lane.id)}" title="点击高亮「${esc(lane.name)}」的一天 24H 扩品动线">
            <div style="display:flex;align-items:center;gap:6px;">
              <span class="p24-num">${esc(lane.num)}</span>
              <span class="p24-tag">${esc(lane.tag)}</span>
            </div>
            <div class="p24-pname">${esc(lane.name)}</div>
            <div class="p24-pmeta">${esc(lane.meta)}</div>
            <div class="p24-pltv">→ ${esc(lane.ltv)}</div>
          </button>
          <div class="p24-track">${slotsHtml}</div>
        </div>
      `;
    }).join('');

    const storyFootHtml = activeLane ? `
      <div class="p24-story-foot">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:9px;">
          <span class="tier-badge tier-MAIN" style="font-size:11.5px;padding:3px 11px;">
            当前聚焦泳道 ${esc(activeLane.num)} ·「${esc(activeLane.name)}」一天 24H 单客扩品路径（${esc(activeLane.ltv)}）
          </span>
          <span style="font-size:11.5px;color:var(--fg-muted);">点击上方 01–04 任意整行人群泳道实时切换拆解</span>
        </div>
        <div class="p24-story-steps">
          ${timeSpaces.map((ts) => {
            const slot = (activeLane.slots && activeLane.slots[ts.id]) || {};
            return `
              <div class="p24-story-item">
                <strong>${esc(ts.icon)} ${esc(ts.timeLabel)}</strong>
                <span>${esc(slot.story || '该时空待进一步补充用户触点策略。')}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : '';

    // White-Space Brand x 10 SubCategories Quick Reference Heatmap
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
      <section class="p24-sheet" aria-label="真实人群与24小时生活时空横向泳道地图">
        <div class="p24-toolbar">
          <div class="p24-read-cue">
            <span>阅读方向：选定左侧 1 类人群 ──▶ 横向顺着 24H 时间轴从早看到晚</span>
          </div>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <div class="p24-legend">
              <span><i style="background:var(--fg);"></i>● 现有品（含 ¥1,299 光养吹风机）</span>
              <span><i style="background:var(--primary);"></i>◎ 机会品（点击看定义卡）</span>
              <span><i style="background:var(--newtrack);"></i>◆ 新赛道</span>
              <span><i style="background:var(--fg-muted);"></i>＋ 空白待挖</span>
            </div>
            <div class="uf-seg">
              <button type="button" class="uf-seg-btn ${!onlyBlanks ? 'active' : ''}" data-persona-filter="ALL">全景展示</button>
              <button type="button" class="uf-seg-btn ${onlyBlanks ? 'active' : ''}" data-persona-filter="blanks_only">仅高亮空白</button>
            </div>
          </div>
        </div>

        <div class="p24-scroll">
          <div class="p24-canvas">
            <div class="p24-ruler">
              <div class="p24-ruler-left">
                <strong>4 大核心人群（每行横看一天）</strong>
                <span>点行高亮，底部联动 24H 扩品动线</span>
              </div>
              <div class="p24-ruler-track">
                ${timeSpaces.map((ts) => `
                  <div class="p24-tstop" style="color:${esc(ts.color)};">
                    <div class="p24-tdot-row"><span class="p24-tnode"></span><span class="p24-ttime">${esc(ts.icon)} ${esc(ts.timeLabel)}</span></div>
                    <span class="p24-tsub">${esc(ts.sub)}</span>
                  </div>
                `).join('')}
              </div>
            </div>
            ${lanesHtml}
          </div>
        </div>

        ${storyFootHtml}
      </section>

      <div class="panel-card" style="margin-top:14px;">
        <h3 style="font-size:15px;font-weight:800;margin-bottom:4px;">四大现有品牌 + 新赛道孵化 × 10大二级品类 空白机会速查热力表</h3>
        <p style="font-size:12px;color:var(--fg-muted);margin-bottom:10px;">点击任意有数字单元格一键穿透总库查看对应单品；标记「· 空白」代表可定向挖掘的跨界或连带空位。</p>
        <div style="overflow-x:auto;">
          <table class="heatmap-table">
            <thead>
              <tr>
                <th style="text-align:left;padding-left:10px;">二级所属品类</th>
                <th>Ulike</th><th>极萌</th><th>金茉</th><th>术原</th>
                <th style="color:var(--newtrack);">新赛道孵化</th>
              </tr>
            </thead>
            <tbody>${heatRows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  /* --------------------------------------------------------------------------
     STEP 3: Photo-Avatar Hero 4-Quadrant Chart + Equal-Height 3-Bullet Dock
     -------------------------------------------------------------------------- */
  function renderPhotoAvatarQuadrant(filtered) {
    if (!filtered.some((p) => p.id === state.selectedBubbleId)) {
      state.selectedBubbleId = filtered[0] ? filtered[0].id : null;
    }

    const brands = ['ALL', 'Ulike', '极萌', '金茉', '术原', '新赛道孵化'];
    const periods = BUNDLE.taxonomy?.periods || [];
    const techs = BUNDLE.taxonomy?.techTypes || [];

    // Curated hero photo-avatar bubbles with collision-free coordinates (% inside chart stage)
    const HERO_SLOTS = {
      'elitone-pelvic': { x: 84, y: 16 },
      'nt-redlight-straightener': { x: 83, y: 33 },
      'new-medicube-ultratune': { x: 61, y: 16 },
      'sy-hydra-pen': { x: 60, y: 33 },
      'nt-periodontal-gum-tray': { x: 38, y: 21 },
      'tria-smoothbeauty': { x: 82, y: 54 },
      'nt-pelvic-nir-belt': { x: 58, y: 54 },
      'nt-sunset-sleep-lamp': { x: 33, y: 65 },
      'new-solawave-eye-pro': { x: 18, y: 39 },
      'new-niostem-bioelectric': { x: 24, y: 84 }
    };

    function calcDotCoords(it, idx) {
      const clamped = Math.max(3.5, Math.min(50, Number(it.market?.numericRMB) || 10));
      const minL = Math.log10(3.5), maxL = Math.log10(50);
      const xPct = 14 + ((Math.log10(clamped) - minL) / (maxL - minL)) * 78;
      const cap = String(it.market?.capabilityFit || '');
      let yBase = 55;
      if (cap.startsWith('强')) yBase = 24;
      else if (cap.startsWith('中')) yBase = 55;
      else yBase = 83;
      const yJitter = ((idx % 7) - 3) * 3.2;
      return { x: xPct.toFixed(1), y: Math.max(12, Math.min(89, yBase + yJitter)).toFixed(1) };
    }

    const filteredIds = new Set(filtered.map((p) => p.id));

    const nodesHtml = PRODUCTS.map((it, idx) => {
      const isMatch = filteredIds.has(it.id);
      if (!isMatch) return '';
      const isSel = it.id === state.selectedBubbleId;
      const heroSlot = HERO_SLOTS[it.id];

      if (heroSlot) {
        const cls = it.tier === 'NEW_TRACK' ? 'is-nt' : (it.tier === 'EXT' ? 'is-ext' : '');
        return `
          <button type="button" class="quad-pbubble ${cls} ${isSel ? 'selected' : ''}" data-select-bubble="${esc(it.id)}"
            style="left:${heroSlot.x}%;top:${heroSlot.y}%;" title="${esc(it.name)} — ${esc(it.market?.headline)}">
            <img src="${esc(it.refProduct.image)}" alt="${esc(it.shortName)}" />
            <span>${esc(it.shortName.replace(/^(Ulike|极萌|金茉|术原|口腔|女性|睡眠|康复)\s+/, ''))} · ${esc(it.market?.numericRMB)}亿</span>
          </button>
        `;
      }

      const pt = calcDotCoords(it, idx);
      const col = BRAND_COLORS[it.brands[0]] || '#9E1B5E';
      return `
        <button type="button" class="quad-dot-node ${isSel ? 'selected' : ''}" data-select-bubble="${esc(it.id)}"
          style="left:${pt.x}%;top:${pt.y}%;background:${col};"
          title="${esc(it.shortName)} (${esc(it.brands.join('/'))}) · 规模 ≈${esc(it.market?.numericRMB)}亿¥ · 点击右侧查看决策卡">
        </button>
      `;
    }).join('');

    const sel = state.selectedBubbleId ? PRODUCT_MAP.get(state.selectedBubbleId) : null;
    const dockHtml = sel ? (() => {
      const tm = TIER_META[sel.tier] || TIER_META.MAIN;
      const mem = sel.visualHammer?.memoryAnchor || {};
      const sib = sel.siblingProductId ? PRODUCT_MAP.get(sel.siblingProductId) : null;
      return `
        <div class="quad-dock-v43">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:12px;font-weight:800;color:var(--primary);">🎯 当前选中气泡 · 3 句话立项决策卡</span>
            <button type="button" class="intent-btn ${isInIntentPool(sel.id) ? 'active' : ''}" data-toggle-intent="${esc(sel.id)}">
              ${isInIntentPool(sel.id) ? '★ 已在意向库' : '☆ 加入意向库'}
            </button>
          </div>

          <div style="display:flex;gap:12px;align-items:center;background:var(--surface-subtle);border:1px solid var(--border);border-radius:10px;padding:10px;">
            <img src="${esc(sel.refProduct.image)}" alt="${esc(sel.shortName)}" style="width:74px;height:74px;object-fit:contain;background:#fff;border-radius:8px;border:1px solid var(--border);padding:4px;flex-shrink:0;" />
            <div style="min-width:0;">
              <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:3px;">
                <span class="tier-badge ${tm.cls}">${esc(tm.short)}</span>
                <span class="b-tag">${esc(sel.recommendedBrandLine || sel.brands.join('/'))}</span>
              </div>
              <div style="font-size:14.5px;font-weight:900;color:var(--fg);line-height:1.3;">${esc(sel.shortName)}</div>
              <div style="font-size:11.5px;color:var(--primary);font-weight:800;margin-top:3px;">
                规划价 ¥${Number(sel.recommendedPriceRMB).toLocaleString()} ｜ 对标 ${esc(sel.refProduct.priceDisplay.split('·')[0])}
              </div>
            </div>
          </div>

          <div class="quad-bullet">
            <strong>① 为什么优先做（盘子与胜率）：</strong><br/>
            ${esc(sel.market?.headline)}（${esc(sel.market?.growthShort)}）；${esc(sel.crispPitch)}
          </div>

          <div class="quad-bullet" style="border-left-color:var(--ok);">
            <strong style="color:var(--ok);">② 主辅协同与耗材闭环打法：</strong><br/>
            ${esc(sel.synergyAnchor)}${sib ? `；同场景关联款：<strong>${esc(sib.shortName)}（¥${Number(sib.recommendedPriceRMB).toLocaleString()}）</strong>` : ''}。
          </div>

          <div class="quad-bullet" style="border-left-color:var(--newtrack);">
            <strong style="color:var(--newtrack);">③ 记忆点视觉锤与工程攻克点：</strong><br/>
            🎬 <strong>${esc(mem.symbol || '')}</strong>（${esc(mem.sellingPoint || '')}）｜ 工程聚焦：${esc(sel.techToCrack)}
          </div>

          <button type="button" class="btn-primary" data-open-detail="${esc(sel.id)}" style="margin-top:auto;width:100%;padding:9px;">
            打开完整 5 问定义卡 & 视觉锤 →
          </button>
        </div>
      `;
    })() : `<div class="quad-dock-v43" style="justify-content:center;align-items:center;color:var(--fg-muted);">当前筛选下无匹配产品，请重置筛选</div>`;

    return `
      <div class="uf-console uf-console-v43" style="margin-bottom:12px;">
        <div class="uf-row" style="align-items:center;">
          <span class="uf-label">象限筛选</span>
          <div class="uf-body">
            ${brands.map((b) => `
              <button type="button" class="uf-pill ${state.stratBrand === b ? 'active' : ''}" data-strat-brand="${esc(b)}">
                ${b === 'ALL' ? '全部阵营' : (b === '新赛道孵化' ? '新赛道孵化' : esc(b))}
              </button>
            `).join('')}
            <select class="uf-select ${state.stratPeriod !== 'ALL' ? 'is-filtered' : ''}" data-strat-period="1" aria-label="象限期数">
              <option value="ALL">期数：全部 (${PRODUCTS.length})</option>
              ${periods.map((pr) => `<option value="${esc(pr.id)}" ${state.stratPeriod === pr.id ? 'selected' : ''}>${esc(pr.shortLabel || pr.label)}</option>`).join('')}
            </select>
            <select class="uf-select ${state.stratTech !== 'ALL' ? 'is-filtered' : ''}" data-strat-tech="1" aria-label="象限技术">
              <option value="ALL">技术：全部6类</option>
              ${techs.map((t) => `<option value="${esc(t)}" ${state.stratTech === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
            </select>
            <button type="button" class="uf-reset-link" data-strat-reset="1" style="height:26px;">↺ 重置</button>
            <span class="uf-right-meta" style="font-size:12px;color:var(--fg-muted);">当前命中 <strong style="color:var(--fg);">${filtered.length}</strong> 款 · 点击任意商品头像或圆点查看右侧决策卡</span>
          </div>
        </div>
      </div>

      <div class="quad-layout-v43">
        <div class="panel-card" style="display:flex;flex-direction:column;gap:10px;">
          <div>
            <h3 style="font-size:15.5px;font-weight:800;margin-bottom:2px;">${PRODUCTS.length} 款机会新品 · 市场规模 × 集团技术供应链复用度四象限图（核心重点品直显实拍头像）</h3>
            <p style="font-size:11.5px;color:var(--fg-muted);">横轴：国内细分可切市场规模（对数坐标 4亿–48亿¥） ｜ 纵轴：集团光电/电脉冲/耗材能力复用度（强 / 中 / 弱）</p>
          </div>

          <div class="quad-photo-stage">
            <div style="position:absolute;left:12px;top:17%;font-size:11.5px;font-weight:800;color:var(--fg);">强 · 现有产线直复</div>
            <div style="position:absolute;left:12px;top:51%;font-size:11.5px;font-weight:800;color:var(--fg-secondary);">中 · 局部工程攻关</div>
            <div style="position:absolute;left:12px;top:81%;font-size:11.5px;font-weight:800;color:var(--fg-muted);">弱 · 前沿技术预研</div>

            <div style="position:absolute;left:116px;right:14px;top:38%;border-top:1px dashed var(--chart-grid);"></div>
            <div style="position:absolute;left:116px;right:14px;top:70%;border-top:1px dashed var(--chart-grid);"></div>
            <div style="position:absolute;bottom:8px;left:14%;right:5%;display:flex;justify-content:space-between;font-size:11px;color:var(--fg-muted);font-weight:700;">
              <span>5亿¥</span><span>10亿¥（破亿立项门槛线）</span><span>20亿¥</span><span>35亿¥+</span>
            </div>

            <div class="quad-gold-zone">
              <div style="font-size:11.5px;font-weight:900;color:var(--primary);">★ 第一优先级：集团破亿大单品黄金立项区（可切 ≥10亿¥ × 强/中能力复用）</div>
            </div>

            ${nodesHtml}
          </div>
        </div>

        ${dockHtml}
      </div>
    `;
  }

  function renderStrategyWorkspace() {
    const filtered = getFilteredStrategyProducts();
    const mount = document.getElementById('strategy-mount');
    if (!mount) return;

    let bodyHtml = '';
    if (state.stratSubView === 'scenario_map') {
      bodyHtml = renderPersonaScenarioStoryboards(filtered);
    } else if (state.stratSubView === 'bubble') {
      bodyHtml = renderPhotoAvatarQuadrant(filtered);
    } else {
      bodyHtml = renderVisualProductMap();
    }

    mount.innerHTML = `
      ${renderThreeStepStepper()}
      ${bodyHtml}
    `;
  }

  App.renderStrategyWorkspace = renderStrategyWorkspace;
})(typeof window !== 'undefined' ? window : globalThis);
