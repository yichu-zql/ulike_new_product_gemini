/* ==========================================================================
   Ulike Hub v5.0 — Workspace 3: 3-Step Visual Strategic Panorama
   Step 1: Per-Brand Product Line x Price Band Roadmap (Vertical Iteration + Role Symbols)
           + 1-click toggle to Full Group 5-Brand Overview
   Step 2: Zero-Box-Soup Persona x 24H Horizontal Swimlane Map (with calibration note)
   Step 3: 9-Grid Priority Matrix (Market Potential x 3-Tier Tech Difficulty, Named Pills + P0!)
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { BUNDLE, PRODUCTS, PRODUCT_MAP, TIER_META, state, esc, isInIntentPool } = App;

  const BRAND_LIST = ['Ulike', '极萌', '金茉', '术原', '新赛道孵化'];

  const BRAND_CAMPS = [
    { id: 'Ulike', title: 'Ulike（光学个护旗舰）', sub: '冰点激光 · 光养美发 · 居家轻医疗', isNt: false },
    { id: '极萌', title: '极萌 Jmoon（极速大能量）', sub: '免凝胶微电流 · 轮廓提拉 · 身体清洁', isNt: false },
    { id: '金茉', title: '金茉 GEMO（瑞士高奢抗衰）', sub: '高客单光电抗衰 · 轻薄硅胶面罩', isNt: false },
    { id: '术原', title: '术原（皮肤学超导械字号）', sub: '无创水光促渗 + PDRN次抛耗材', isNt: false },
    { id: '新赛道孵化', title: '🌟 跨界新赛道孵化', sub: '口腔牙周光电 · 盆腔热脉 · 睡眠康复', isNt: true }
  ];

  function getFilteredStrategyProducts() {
    return PRODUCTS.filter((p) => {
      if (state.stratPeriod !== 'ALL' && p.periodId !== state.stratPeriod) return false;
      if (state.stratBrand !== 'ALL' && p.primaryBrand !== state.stratBrand && !(p.brands || []).includes(state.stratBrand)) return false;
      if (state.stratCategory !== 'ALL' && p.categoryGroup !== state.stratCategory) return false;
      if (state.stratTrack !== 'ALL' && p.channelTrack !== state.stratTrack) return false;
      if (state.stratTech !== 'ALL' && p.primaryTechType !== state.stratTech) return false;
      return true;
    });
  }

  function renderThreeStepStepper() {
    const steps = [
      { id: 'product_map', num: '1', title: '第一步 · 单品牌品线产品规划图', desc: '单品牌品线 × 价格带 · 现有品与规划款同格纵向迭代' },
      { id: 'scenario_map', num: '2', title: '第二步 · 人群 × 24H 生活时空地图', desc: '横向联通人群泳道：现有品、机会品与空白点（待人群研讨校准）' },
      { id: 'bubble', num: '3', title: '第三步 · 技术与潜力九宫格矩阵', desc: '市场潜力 × 三档技术难度 · 点位直显品名 · 标注第一优先级' }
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

  /* --------------------------------------------------------------------------
     STEP 1: Per-Brand Product Line x Price Band Roadmap (Vertical Iteration!)
     -------------------------------------------------------------------------- */
  function renderVisualProductMap() {
    const priceBands = BUNDLE.taxonomy?.priceBands || [
      { id: 'band_luxury', label: '¥3,000+ ▲ 形象旗舰带', rangeNote: '高奢院线旗舰 / 医疗激光顶配' },
      { id: 'band_core', label: '¥1,500–¥2,999 ★ 核心主销带', rangeNote: '集团破亿主力利润腹地' },
      { id: 'band_mass', label: '¥600–¥1,499 ● 大众走量与引流带', rangeNote: '已上市¥1299吹风机 / 前端引流' },
      { id: 'band_entry', label: '¥100–¥599 ◆ 轻门槛与耗材复购带', rangeNote: '随身种草件 / 次抛耗材复购层' }
    ];
    const baselines = BUNDLE.groupBaselineProducts || [];
    const brandLinesMap = BUNDLE.taxonomy?.brandProductLines || BUNDLE.industryIntel?.brandProductLines || {};
    const activeBrand = BRAND_LIST.includes(state.roadmapBrand) ? state.roadmapBrand : 'Ulike';
    const isAllGroup = state.mapAxisMode === 'brand';

    const showLive = state.mapStatusFilter === 'ALL' || state.mapStatusFilter === 'in_market';
    const visibleBaselines = showLive ? baselines : [];
    const visiblePlanned = PRODUCTS.filter((p) => {
      if (state.mapStatusFilter === 'in_market') return false;
      if (state.mapStatusFilter === 'ALL' || state.mapStatusFilter === 'planned') return true;
      return p.tier === state.mapStatusFilter;
    });

    const cols = isAllGroup
      ? BRAND_CAMPS
      : (brandLinesMap[activeBrand] || []).map((ln) => ({
          id: ln.name,
          title: ln.name,
          sub: ln.sub,
          isNt: activeBrand === '新赛道孵化'
        }));

    function renderBaseNode(b) {
      const nKey = `base:${b.id}`;
      const isSel = state.selectedMapNodeKey === nKey;
      return `
        <button type="button" class="vmap-pnode live ${isSel ? 'selected-node' : ''}" data-select-mapnode="${esc(nKey)}"
          title="【集团现有品】${esc(b.name)} · ¥${b.priceRMB}">
          <img src="${esc(b.image)}" alt="${esc(b.shortName)}" loading="lazy" />
          <div class="vp-info">
            <div class="vp-top"><span class="vp-tag">${esc(b.productRole || '● 现有品')}</span><strong>¥${Number(b.priceRMB).toLocaleString()}</strong></div>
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
      return `
        <button type="button" class="vmap-pnode ${cls} ${isSel ? 'selected-node' : ''}" data-select-mapnode="${esc(nKey)}"
          title="【${esc(p.productRole)}】${esc(p.name)}（规划价 ¥${p.recommendedPriceRMB} · 匹配 ${p.fitScore}分）">
          <img src="${esc(p.refProduct.image)}" alt="${esc(p.shortName)}" loading="lazy" />
          <div class="vp-info">
            <div class="vp-top">
              <span class="vp-tag">${esc(p.productRole || '◎ 规划')}</span>
              <strong style="color:${p.tier === 'NEW_TRACK' ? 'var(--newtrack)' : (p.tier === 'MAIN' ? 'var(--primary)' : 'var(--fg-secondary)')};">¥${Number(p.recommendedPriceRMB || 0).toLocaleString()}</strong>
            </div>
            <div class="vp-name">${esc(p.shortName || p.name)}</div>
            <div class="vp-note">匹配 ${esc(p.fitScore)}分 · ${esc(p.market?.headline)}</div>
          </div>
        </button>
      `;
    }

    const matrixRowsHtml = priceBands.map((pb) => {
      const cellsHtml = cols.map((col) => {
        const cellBases = isAllGroup
          ? visibleBaselines.filter((b) => b.priceBand === pb.id && b.brand === col.id)
          : visibleBaselines.filter((b) => b.priceBand === pb.id && b.brand === activeBrand && b.brandProductLine === col.id);

        const cellProds = isAllGroup
          ? visiblePlanned.filter((p) => p.priceBand === pb.id && p.primaryBrand === col.id)
          : visiblePlanned.filter((p) => p.priceBand === pb.id && p.primaryBrand === activeBrand && p.brandProductLine === col.id);

        let contentHtml = '';
        if (cellBases.length && cellProds.length) {
          contentHtml = cellBases.map(renderBaseNode).join('')
            + '<div class="vmap-iter-arrow">↓ 同带升级 / 前端引流迭代</div>'
            + cellProds.map(renderPlannedNode).join('');
        } else {
          contentHtml = cellBases.map(renderBaseNode).join('') + cellProds.map(renderPlannedNode).join('');
        }

        if (!contentHtml) {
          contentHtml = `<div style="color:var(--fg-muted);font-size:11px;text-align:center;padding:14px 4px;opacity:0.55;">· 暂未落位</div>`;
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

    // Bottom Inspector Bar
    let inspectorHtml = '';
    if (state.selectedMapNodeKey && state.selectedMapNodeKey.startsWith('base:')) {
      const bObj = baselines.find((x) => x.id === state.selectedMapNodeKey.slice(5));
      if (bObj) {
        inspectorHtml = `
          <div class="info-tile" style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;border-left:4px solid var(--fg);margin-top:12px;">
            <div style="display:flex;gap:12px;align-items:center;min-width:0;flex:1;">
              <img src="${esc(bObj.image)}" alt="${esc(bObj.shortName)}" style="width:56px;height:56px;object-fit:contain;background:#fff;border-radius:8px;border:1px solid var(--border);padding:3px;flex-shrink:0;" />
              <div style="min-width:0;">
                <div style="font-size:11.5px;font-weight:800;color:var(--fg-secondary);">● 集团已上市现有品 · ${esc(bObj.brand)} · ${esc(bObj.brandProductLine)}</div>
                <div style="font-size:14.5px;font-weight:800;margin-top:2px;">${esc(bObj.name)} — 官方价 ¥${Number(bObj.priceRMB).toLocaleString()}</div>
                <div style="font-size:12px;color:var(--fg-secondary);margin-top:2px;">${esc(bObj.scaleNote)}</div>
              </div>
            </div>
            <button type="button" class="btn-outline" data-jump-brand="${esc(bObj.brand)}">去总库看 ${esc(bObj.brand)} 机会新品 →</button>
          </div>
        `;
      }
    } else if (state.selectedMapNodeKey && state.selectedMapNodeKey.startsWith('prod:')) {
      const pObj = PRODUCT_MAP.get(state.selectedMapNodeKey.slice(5));
      if (pObj) {
        inspectorHtml = `
          <div class="info-tile" style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;border-left:4px solid var(--primary);background:var(--primary-soft);border-color:var(--primary-border);margin-top:12px;">
            <div style="display:flex;gap:12px;align-items:center;min-width:0;flex:1;">
              <img src="${esc(pObj.refProduct.image)}" alt="${esc(pObj.shortName)}" style="width:56px;height:56px;object-fit:contain;background:#fff;border-radius:8px;border:1px solid var(--border);padding:3px;flex-shrink:0;" />
              <div style="min-width:0;">
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                  <span class="tier-badge tier-MAIN">${esc(pObj.productRole)}</span>
                  <span class="b-tag">${esc(pObj.primaryBrand)} · ${esc(pObj.brandProductLine)}</span>
                  <span class="fit-score-pill">匹配 ${esc(pObj.fitScore)}分</span>
                  <strong style="font-size:12px;color:var(--primary);">规划价 ¥${Number(pObj.recommendedPriceRMB).toLocaleString()} ｜ ${esc(pObj.market?.headline)}</strong>
                </div>
                <div style="font-size:14.5px;font-weight:800;margin-top:3px;">${esc(pObj.shortName)} —— ${esc(pObj.conceptCard?.b_slogan || '')}</div>
                <div style="font-size:12px;color:var(--fg-secondary);margin-top:2px;">${esc(pObj.recommendReason)}</div>
              </div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <button type="button" class="intent-btn ${isInIntentPool(pObj.id) ? 'active' : ''}" data-toggle-intent="${esc(pObj.id)}">
                ${isInIntentPool(pObj.id) ? '★ 已在意向库' : '☆ 加入意向库'}
              </button>
              <button type="button" class="btn-primary" data-open-detail="${esc(pObj.id)}">查看标准概念卡 →</button>
            </div>
          </div>
        `;
      }
    }

    return `
      <div class="panel-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:13.5px;color:var(--fg);">单品牌规划图：</strong>
            <div class="uf-seg">
              ${BRAND_LIST.map((br) => `
                <button type="button" class="uf-seg-btn ${!isAllGroup && activeBrand === br ? 'active' : ''}" data-roadmap-brand="${esc(br)}">
                  ${br === '新赛道孵化' ? '🌟 新赛道' : esc(br)}
                </button>
              `).join('')}
              <button type="button" class="uf-seg-btn ${isAllGroup ? 'active' : ''}" data-map-axis="brand">全集团 5 阵营总览</button>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:11.5px;color:var(--fg-secondary);font-weight:700;">
            <span>▲ 形象款</span><span>★ 主销主力</span><span>● 前端引流</span><span>◆ 连带/耗材</span>
            <div class="uf-seg">
              <button type="button" class="uf-seg-btn ${state.mapStatusFilter === 'ALL' ? 'active' : ''}" data-map-status="ALL">全部</button>
              <button type="button" class="uf-seg-btn ${state.mapStatusFilter === 'in_market' ? 'active' : ''}" data-map-status="in_market">仅现有品 (${baselines.length})</button>
              <button type="button" class="uf-seg-btn ${state.mapStatusFilter === 'planned' ? 'active' : ''}" data-map-status="planned">仅规划品 (${PRODUCTS.length})</button>
            </div>
          </div>
        </div>

        <div class="pmap-scroll">
          <table class="vmap-table">
            <thead>
              <tr>
                <th style="width:136px;">${isAllGroup ? '集团战略价格带' : esc(activeBrand) + ' 价格带'}<div style="font-size:10.5px;font-weight:500;color:var(--fg-muted);margin-top:2px;">同格纵向 = 迭代路径</div></th>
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
     STEP 2: Zero-Box-Soup Horizontal Persona x 24H Timeline Swimlane Map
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
          title="【集团现有品】${esc(b.name)} (¥${b.priceRMB})">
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
          title="【${esc(p.productRole)}】${esc(p.shortName || p.name)} (规划价 ¥${p.recommendedPriceRMB})">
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
          <button type="button" class="p24-persona" data-select-persona-lane="${esc(lane.id)}">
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
          <span style="font-size:11.5px;color:var(--fg-muted);">基线版 · 待品牌核心人群研讨定稿后一键同步校准</span>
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

    return `
      <section class="p24-sheet" aria-label="真实人群与24小时生活时空横向泳道地图">
        <div class="p24-toolbar">
          <div class="p24-read-cue">阅读方向：选定左侧 1 类人群 ──▶ 横向顺着 24H 时间轴从早看到晚</div>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <div class="p24-legend">
              <span><i style="background:var(--fg);"></i>● 现有品（含 ¥1,299 光养吹风机）</span>
              <span><i style="background:var(--primary);"></i>◎ 机会品</span>
              <span><i style="background:var(--newtrack);"></i>◆ 新赛道</span>
              <span><i style="background:var(--fg-muted);"></i>＋ 空白</span>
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
    `;
  }

  /* --------------------------------------------------------------------------
     STEP 3: 9-Grid Priority Matrix (Market Potential x 3-Tier Tech Difficulty)
     Strictly follows 12/14 Feishu meeting: Every point displays product name + P0 badge!
     -------------------------------------------------------------------------- */
  function renderPhotoAvatarQuadrant(filtered) {
    const brands = ['ALL', 'Ulike', '极萌', '金茉', '术原', '新赛道孵化'];
    const periods = BUNDLE.taxonomy?.periods || [];
    const techs = BUNDLE.taxonomy?.techTypes || [];

    const yRows = [
      { id: 'replicate', title: '① 现有产线可直接复刻', sub: '3–6 个月快跑上市 · 高确定性', color: 'var(--ok)' },
      { id: 'tackle', title: '② 需局部技术攻坚', sub: '6–12 个月 · 光学/微电机/二类械', color: 'var(--intent-gold)' },
      { id: 'institute', title: '③ 需新建研究院长期研发', sub: '12–24 个月+ · 前沿护城河', color: 'var(--newtrack)' }
    ];
    const xCols = [
      { id: 'small', title: '试水细分盘（可切 <10 亿）', match: (v) => v < 10 },
      { id: 'mid', title: '中潜力成长盘（可切 10–20 亿）', match: (v) => v >= 10 && v < 20 },
      { id: 'high', title: '高潜力破亿大盘（可切 ≥20 亿）', match: (v) => v >= 20 }
    ];

    const cellMeta = {
      'replicate|high': { cls: 'is-p0', label: '🏆 第一优先级（P0 必打立项）', color: 'var(--primary)' },
      'replicate|mid': { cls: 'is-p1', label: 'P1 · 快速放量区', color: 'var(--ok)' },
      'replicate|small': { cls: '', label: '快返连带 / 引流区', color: 'var(--fg-muted)' },
      'tackle|high': { cls: 'is-p1', label: 'P1 · 战略壁垒攻坚区', color: 'var(--ok)' },
      'tackle|mid': { cls: '', label: 'P2 · 重点攻坚储备', color: 'var(--intent-gold)' },
      'tackle|small': { cls: '', label: '谨慎评估区', color: 'var(--fg-muted)' },
      'institute|high': { cls: '', label: '长期护城河预研区', color: 'var(--newtrack)' },
      'institute|mid': { cls: '', label: '前沿技术预研', color: 'var(--fg-muted)' },
      'institute|small': { cls: '', label: '雷达观察区', color: 'var(--fg-muted)' }
    };

    const p0Items = filtered.filter((p) => p.techDifficulty === 'replicate' && Number(p.market?.numericRMB || 0) >= 20);

    const gridRowsHtml = yRows.map((yr) => {
      const cellsHtml = xCols.map((xc) => {
        const items = filtered
          .filter((p) => p.techDifficulty === yr.id && xc.match(Number(p.market?.numericRMB || 0)))
          .sort((a, b) => (Number(b.market?.numericRMB || 0) - Number(a.market?.numericRMB || 0)));
        const meta = cellMeta[`${yr.id}|${xc.id}`] || { cls: '', label: '', color: 'var(--fg-muted)' };

        const pillsHtml = items.length
          ? items.map((p) => {
              const pCls = p.tier === 'NEW_TRACK' ? 'is-nt' : (p.tier === 'MAIN' ? 'is-main' : '');
              const shortLabel = (p.shortName || p.name);
              return `
                <button type="button" class="g9-pchip ${pCls}" data-open-detail="${esc(p.id)}"
                  title="${esc(p.name)} ｜ ${esc(p.primaryBrand)} · 规划价 ¥${p.recommendedPriceRMB} · 可切 ${p.market?.numericRMB}亿 · 匹配 ${p.fitScore}分 — 点击直达概念卡">
                  <img src="${esc(p.refProduct.image)}" alt="${esc(shortLabel)}" loading="lazy" />
                  <span>${esc(shortLabel)}</span>
                  <em>${esc(p.market?.numericRMB)}亿</em>
                </button>
              `;
            }).join('')
          : '<span style="font-size:11px;color:var(--fg-muted);opacity:0.6;">当前筛选无落位</span>';

        return `
          <div class="g9-cell ${meta.cls}">
            <div class="g9-cell-head" style="color:${meta.color};">
              <span>${meta.label}</span>
              <span style="font-family:var(--font-mono);font-size:10.5px;">${items.length} 款</span>
            </div>
            <div class="g9-chips">${pillsHtml}</div>
          </div>
        `;
      }).join('');

      return `
        <div class="g9-ycell">
          <strong style="color:${yr.color};">${esc(yr.title)}</strong>
          <span>${esc(yr.sub)}</span>
        </div>
        ${cellsHtml}
      `;
    }).join('');

    return `
      <div class="uf-console uf-console-v43" style="margin-bottom:12px;">
        <div class="uf-row" style="align-items:center;">
          <span class="uf-label">九宫格筛选</span>
          <div class="uf-body">
            ${brands.map((b) => `
              <button type="button" class="uf-pill ${state.stratBrand === b ? 'active' : ''}" data-strat-brand="${esc(b)}">
                ${b === 'ALL' ? '全部阵营' : esc(b)}
              </button>
            `).join('')}
            <select class="uf-select ${state.stratPeriod !== 'ALL' ? 'is-filtered' : ''}" data-strat-period="1" aria-label="九宫格期数">
              <option value="ALL">期数：全部 (${PRODUCTS.length})</option>
              ${periods.map((pr) => `<option value="${esc(pr.id)}" ${state.stratPeriod === pr.id ? 'selected' : ''}>${esc(pr.shortLabel || pr.label)}</option>`).join('')}
            </select>
            <select class="uf-select ${state.stratTech !== 'ALL' ? 'is-filtered' : ''}" data-strat-tech="1" aria-label="九宫格技术">
              <option value="ALL">技术：全部6类</option>
              ${techs.map((t) => `<option value="${esc(t)}" ${state.stratTech === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
            </select>
            <button type="button" class="uf-reset-link" data-strat-reset="1" style="height:26px;">↺ 重置</button>
            <span class="uf-right-meta" style="font-size:12px;color:var(--fg-muted);">命中 <strong style="color:var(--fg);">${filtered.length}</strong> 款 · 🏆 第一优先级 <strong style="color:var(--primary);">${p0Items.length}</strong> 款</span>
          </div>
        </div>
      </div>

      <section class="panel-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <div>
            <h3 style="font-size:15.5px;font-weight:900;margin-bottom:2px;">${PRODUCTS.length} 款机会新品 · 市场潜力 × 技术实现难度九宫格优先级矩阵</h3>
            <p style="font-size:12px;color:var(--fg-muted);">每个点位胶囊直接显示产品名称与可切规模，右上格高亮为 🏆 第一优先级必打立项区；点击任意胶囊直达崔斯标准概念卡。</p>
          </div>
          <span class="tier-badge tier-MAIN" style="font-size:12px;padding:4px 12px;">🏆 第一优先级立项：${p0Items.length} 款</span>
        </div>

        <div class="g9-scroll">
          <div class="g9-matrix">
            <div class="g9-corner">技术难度 ↓ ＼ 市场潜力 →</div>
            ${xCols.map((xc, idx) => `<div class="g9-xhead ${idx === 2 ? 'is-high' : ''}">${esc(xc.title)}</div>`).join('')}
            ${gridRowsHtml}
          </div>
        </div>
      </section>
    `;
  }

  function renderStrategyWorkspace() {
    const filtered = getFilteredStrategyProducts();
    let bodyHtml = '';
    if (state.stratSubView === 'product_map') {
      bodyHtml = renderVisualProductMap();
    } else if (state.stratSubView === 'scenario_map') {
      bodyHtml = renderPersonaScenarioStoryboards(filtered);
    } else {
      bodyHtml = renderPhotoAvatarQuadrant(filtered);
    }

    document.getElementById('strategy-mount').innerHTML = `
      ${renderThreeStepStepper()}
      ${bodyHtml}
    `;
  }

  App.getFilteredStrategyProducts = getFilteredStrategyProducts;
  App.renderStrategyWorkspace = renderStrategyWorkspace;
})(typeof window !== 'undefined' ? window : globalThis);
