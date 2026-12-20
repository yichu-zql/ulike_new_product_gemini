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

  function renderThreeModuleNav() {
    const isMatrixActive = state.stratSubView === 'product_map' || state.stratSubView === 'bubble';
    const mods = [
      {
        id: 'iteration',
        active: state.stratSubView === 'iteration',
        badge: '核心推演',
        title: '现有品迭代演化',
        desc: '在售品官方实拍与3大核心卖点 ──▶ 3方向升级路径、原卖点映射与专属概念卡'
      },
      {
        id: 'product_map',
        active: isMatrixActive,
        badge: '矩阵双视图',
        title: '品牌价格带与潜力矩阵',
        desc: '品线×价格带卡位图（在售+规划同格演化）与市场潜力×技术难度九宫格同屏切换'
      },
      {
        id: 'scenario_map',
        active: state.stratSubView === 'scenario_map',
        badge: '时空触点',
        title: '人群 × 24H 场景布局',
        desc: '4大核心人群早中晚生活时空横向泳道：在售基线、机会新品与空白触点'
      }
    ];
    return `
      <nav class="strat-mod3-nav" aria-label="战略全景与产品地图三大模块">
        ${mods.map((m) => `
          <button type="button" class="strat-mod3-tab ${m.active ? 'active' : ''}" data-strat-subview="${m.id}">
            <div class="strat-mod3-top">
              <strong style="font-size:13.5px;font-weight:900;color:var(--fg);">${esc(m.title)}</strong>
              <span class="strat-mod3-badge">${esc(m.badge)}</span>
            </div>
            <div style="font-size:11px;color:var(--fg-muted);margin-top:2px;line-height:1.35;">${esc(m.desc)}</div>
          </button>
        `).join('')}
      </nav>
    `;
  }

  function renderMatrixLensHeaderBar() {
    const isPriceMap = state.stratSubView !== 'bubble';
    return `
      <div class="strat-lens-bar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:13px;color:var(--fg);">矩阵展示视角：</strong>
          <div class="uf-seg">
            <button type="button" class="uf-seg-btn ${isPriceMap ? 'active' : ''}" data-strat-subview="product_map">▤ 品线 × 价格带卡位图</button>
            <button type="button" class="uf-seg-btn ${!isPriceMap ? 'active' : ''}" data-strat-subview="bubble">⊞ 市场潜力 × 技术难度九宫格</button>
          </div>
        </div>
        <span style="font-size:11.5px;color:var(--fg-muted);">
          ${isPriceMap ? '纵向同格 = 在售基线品向新品代际演进；点击任意规划品直达《产品概念卡》' : '按国内可切规模 × 工程落地难度客观分区；点击任意点位查看《产品概念卡》'}
        </span>
      </div>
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
      const cls = p.tier === 'MAIN' ? 'main' : (p.tier === 'NEW_TRACK' ? 'nt' : 'ext');
      const shortRole = String(p.productRole || '◎ 规划').split(/[·｜|]/)[0].trim();
      const diffMap = { replicate: '产线直复', tackle: '局部攻坚', institute: '研究院预研' };
      const diffLbl = diffMap[p.techDifficulty] || '局部攻坚';
      return `
        <button type="button" class="vmap-pnode ${cls}" data-open-detail="${esc(p.id)}"
          title="【${esc(p.productRole)}】${esc(p.name)}（规划价 ¥${p.recommendedPriceRMB} · 匹配 ${p.fitScore}分 · ${diffLbl}）— 点击直达产品概念卡">
          <img src="${esc(p.refProduct.image)}" alt="${esc(p.shortName)}" loading="lazy" />
          <div class="vp-info">
            <div class="vp-top">
              <span class="vp-tag">${esc(shortRole)}</span>
              <strong style="color:${p.tier === 'NEW_TRACK' ? 'var(--newtrack)' : (p.tier === 'MAIN' ? 'var(--primary)' : 'var(--fg-secondary)')};">¥${Number(p.recommendedPriceRMB || 0).toLocaleString()}</strong>
            </div>
            <div class="vp-name">${esc(p.shortName || p.name)}</div>
            <div class="vp-note">可切≈${esc(p.market?.numericRMB)}亿 · ${esc(diffLbl)} · ${esc(p.fitScore)}分</div>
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

    // Pinned Top Inspector Bar (Immediately visible above table when clicking an existing group baseline product!)
    const trees = BUNDLE.iterationTrees || BUNDLE.industryIntel?.iterationTrees || [];
    let inspectorHtml = '';
    if (state.selectedMapNodeKey && state.selectedMapNodeKey.startsWith('base:')) {
      const bObj = baselines.find((x) => x.id === state.selectedMapNodeKey.slice(5));
      if (bObj) {
        const cleanShort = String(bObj.shortName || '').replace(/^Ulike\s*|^极萌\s*|^金茉\s*|^术原\s*/i, '').trim();
        const matchedTree = trees.find((tr) => tr.brand === bObj.brand && (
          String(tr.currentName || '').includes(cleanShort.slice(0, 3))
          || String(tr.lineLabel || '').includes(cleanShort.slice(0, 2))
        )) || trees.find((tr) => tr.brand === bObj.brand);
        inspectorHtml = `
          <div class="info-tile" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border-left:4px solid var(--fg);margin-bottom:12px;background:var(--surface-subtle);">
            <div style="display:flex;gap:12px;align-items:center;min-width:0;flex:1;">
              <img src="${esc(bObj.image)}" alt="${esc(bObj.shortName)}" style="width:52px;height:52px;object-fit:contain;background:#fff;border-radius:8px;border:1px solid var(--border);padding:3px;flex-shrink:0;" />
              <div style="min-width:0;">
                <div style="font-size:11.5px;font-weight:800;color:var(--fg-secondary);">● 集团已上市现有品 · ${esc(bObj.brand)} · ${esc(bObj.brandProductLine)} <span class="tier-badge ${bObj.sourceVerified === false ? 'tier-RESERVE' : 'tier-MAIN'}" style="font-size:9.5px;margin-left:5px;">${esc(bObj.sourceBadge || '官方实拍')}</span></div>
                <div style="font-size:14.5px;font-weight:800;margin-top:2px;">${esc(bObj.name)} — 官方价 ¥${Number(bObj.priceRMB).toLocaleString()}</div>
                <div style="font-size:12px;color:var(--fg-secondary);margin-top:2px;">${esc(bObj.scaleNote)}</div>
              </div>
            </div>
            <div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap;">
              ${matchedTree ? `<button type="button" class="btn-primary" data-jump-iter-tree="${esc(matchedTree.id)}" style="padding:5px 11px;font-size:12px;">看该品 3 方向迭代演化 →</button>` : ''}
              <button type="button" class="btn-outline" data-jump-brand="${esc(bObj.brand)}" style="padding:5px 10px;font-size:12px;">去总库看 ${esc(bObj.brand)} 新品</button>
              <button type="button" class="btn-outline" data-clear-mapnode="1" style="padding:5px 9px;font-size:12px;">✕ 收起</button>
            </div>
          </div>
        `;
      }
    }

    return `
      ${renderMatrixLensHeaderBar()}
      <div class="panel-card" style="padding:13px 15px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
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

        ${inspectorHtml}

        <div class="pmap-scroll">
          <table class="vmap-table">
            <thead>
              <tr>
                <th class="vmap-price-th">${isAllGroup ? '集团价格带' : esc(activeBrand) + ' 价格带'}<div style="font-size:10px;font-weight:500;color:var(--fg-muted);margin-top:2px;">同格纵向=迭代</div></th>
                ${cols.map((c) => `
                  <th ${c.isNt ? 'style="background:var(--newtrack-soft);color:var(--newtrack);"' : ''}>
                    <div>${esc(c.title)}</div>
                    <div style="font-size:10px;font-weight:500;color:var(--fg-muted);margin-top:2px;line-height:1.3;">${esc(c.sub)}</div>
                  </th>
                `).join('')}
              </tr>
            </thead>
            <tbody>${matrixRowsHtml}</tbody>
          </table>
        </div>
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
      'replicate|high': { cls: 'is-p0', label: '高潜大盘 · 产线直复区（≥20亿）', color: 'var(--primary)' },
      'replicate|mid': { cls: 'is-p1', label: '中潜成长 · 产线直复区', color: 'var(--ok)' },
      'replicate|small': { cls: '', label: '快返连带 / 前端引流区', color: 'var(--fg-muted)' },
      'tackle|high': { cls: 'is-p1', label: '高潜大盘 · 局部技术攻坚区', color: 'var(--ok)' },
      'tackle|mid': { cls: '', label: '中潜成长 · 局部攻坚区', color: 'var(--intent-gold)' },
      'tackle|small': { cls: '', label: '细分需求评估区', color: 'var(--fg-muted)' },
      'institute|high': { cls: '', label: '高潜大盘 · 长期技术预研区', color: 'var(--newtrack)' },
      'institute|mid': { cls: '', label: '前沿技术储备区', color: 'var(--fg-muted)' },
      'institute|small': { cls: '', label: '长线前沿观察区', color: 'var(--fg-muted)' }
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
      ${renderMatrixLensHeaderBar()}
      <div class="uf-console uf-console-v43" style="margin-bottom:10px;padding:8px 12px;">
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
            <span class="uf-right-meta" style="font-size:12px;color:var(--fg-muted);">命中 <strong style="color:var(--fg);">${filtered.length}</strong> 款 · 高潜·产线直复 <strong style="color:var(--primary);">${p0Items.length}</strong> 款</span>
          </div>
        </div>
      </div>

      <section class="panel-card" style="padding:13px 15px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <div>
            <h3 style="font-size:15px;font-weight:900;margin-bottom:2px;">${PRODUCTS.length} 款机会新品 · 市场潜力 × 技术实现难度九宫格</h3>
            <p style="font-size:11.8px;color:var(--fg-muted);">每个点位胶囊直接显示品名与国内可切规模，右上格为高潜大盘×现有产线直复区；点击任意胶囊查看《产品概念卡》。</p>
          </div>
          <span class="tier-badge tier-MAIN" style="font-size:11.5px;padding:3px 11px;">高潜·产线直复：${p0Items.length} 款</span>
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

  /* --------------------------------------------------------------------------
     STEP 4: Visual 3-Direction Product Iteration Tree + Custom Upgrade Simulator
     Simplified 2-Row Selector (Brand -> Product), zero table, SVG Bezier branches
     -------------------------------------------------------------------------- */
  function generateCustomIterationSuggestion(tree, rawIdea) {
    const idea = String(rawIdea || '').trim();
    if (!idea) return null;
    const baseNum = parseInt(String(tree.currentPrice || '1299').replace(/[^\d]/g, ''), 10) || 1299;
    const isAi = /ai|检测|镜头|传感|测肤|识别|自动|智能/i.test(idea);
    const isConsumable = /精华|耗材|卡匣|微雾|凝胶|替换|面膜|胶囊/i.test(idea);
    const isLight = /轻|便携|折叠|迷你|青春|引流|学生|出差/i.test(idea);
    const isSpectrum = /光|波段|蓝光|红光|激光|红外|等离子|冷/i.test(idea);

    const delta = isLight ? -300 : (isAi || isConsumable ? 500 : 400);
    const estPrice = Math.max(499, Math.round((baseNum + delta) / 100) * 100 - 1);
    const suffix = isAi ? 'AI 智感定制版' : (isConsumable ? '精研耗材闭环 Ultra' : (isLight ? 'Air 轻享便携版' : (isSpectrum ? '多光谱进阶 Pro' : '二代创新升级版')));
    const cleanBase = String(tree.currentName || '').replace(/（.*?）/g, '').trim();
    const suggestedName = `${cleanBase} · ${suffix}`;

    const bench = isAi
      ? '爱茉莉 MakeON / 欧莱雅 AI 光学传感硬件（$450–$799）'
      : (isConsumable ? '兰蔻 484 硅晶促渗仪 / 资生堂 Micro-Click（主机+高频次抛复购）'
        : (isLight ? 'Dyson / FOREO Mini 轻量化差旅入门线'
          : '海外高端多光谱消费医疗设备（$399–$699）'));

    const pts = (tree.currentPoints || []).slice(0, 3);
    const shortIdea = idea.length <= 24 ? idea : idea.split(/[，。；、,]/)[0].trim();
    const mapped = [
      { old: `卖点 1（${pts[0]?.title || '核心功效'}）`, next: `保留原核心能力，并叠加「${shortIdea}」建立明显体验代差` },
      { old: `卖点 2（${pts[1]?.title || '使用体验'}）`, next: isAi ? '自动识别状态精准匹配档位，降低用户决策成本' : (isConsumable ? '把分散步骤合一并绑定次抛耗材复购' : '强化即时可见/可摸出的前后对比爽感') },
      { old: `卖点 3（${pts[2]?.title || '人群延展'}）`, next: `高度对齐 ${tree.brand}「${tree.brandTag}」定位，形成清晰阶梯价位差` }
    ];

    const riskNote = isAi
      ? '研发与合规提示：需重点评估传感器防污防雾寿命、算法在多肤质/多发质下的一致性，以及实测数据口径合规留档。'
      : (isConsumable ? '研发与合规提示：需重点攻克防滴漏密封结构与耗材长期储存稳定性，单机与耗材联合测试结论不可混归单机宣称。'
        : '研发与合规提示：新增光学波段或能量形态需提前完成光生物安全 IEC62471 及人体微谱/临床功效立项核验。');

    const firstDirExp = (tree.directions && tree.directions[0] && tree.directions[0].directionConceptCard && tree.directions[0].directionConceptCard.explodedDiagram) || {
      image: 'assets/exploded/exploded-rf-microcurrent.jpg',
      title: '自定义推演架构示意',
      callouts: [
        { num: '①', part: '核心升级模组', spec: shortIdea },
        { num: '②', part: '人机交互与安全温控', spec: '防误触防过热' },
        { num: '③', part: '主机轻量化结构', spec: '顺手握持不累腕' },
        { num: '④', part: '高密能量输出腔', spec: '稳定安全见效' }
      ]
    };

    const draftConceptCard = {
      a_name: suggestedName,
      b_slogan: isAi ? '3秒自动识肤定方案，再也不用盲调档位' : (isConsumable ? '一步直达免手涂脏手，每天顺手把精华送进肌底' : (isLight ? '轻巧随行零负担，差旅早晚 3 分钟不间断护理' : `全新叠加「${shortIdea}」，让效果一眼摸得着`)),
      c_insightTitle: `为什么在「${cleanBase}」上做这次创新升级？`,
      c_oldPain: `传统单一代次虽解决了基础需求，但面对用户在「${shortIdea}」上的真实困扰仍不够省心直观。`,
      c_solution: `保留「${cleanBase}」成熟口碑基因，直接融合「${idea}」，把繁琐步骤压缩成每天愿意顺手坚持的 3 分钟享受！`,
      d_coreClaim: `${suggestedName}：针对「${shortIdea}」深度升级，不占额外时间，居家轻松感受肉眼可见的进阶体验`,
      e_usageFreq: '居家早晚顺手使用 · 每次 3–5 分钟\n零学习门槛，开机即享定制级护理体验',
      f_formCaption: `${tree.brand} 自定义推演升级形态`,
      image: tree.image,
      explodedDiagram: firstDirExp,
      rtbPillars: [
        { title: `1. ${pts[0]?.title || '核心功效'}全面进阶`, desc: mapped[0].next, statBig: isAi ? '3秒智识' : (isLight ? '轻30%' : '2倍体验'), statLabel: '核心代差升级' },
        { title: `2. ${pts[1]?.title || '体验省心'}一步到位`, desc: mapped[1].next, statBig: '3分钟', statLabel: '每天顺手坚持' },
        { title: `3. 承接 ${tree.brand} 品牌心智`, desc: mapped[2].next, statBig: '0门槛', statLabel: '全维安全护航' }
      ],
      j_zeroBurden: '0 繁琐设置、0 额外时间负担、全维安全温控/光护监测，买回家绝不吃灰。',
      brand: tree.brand,
      directionTag: '自定义推演草稿',
      priceLabel: `¥${estPrice.toLocaleString()}`,
      priceNote: '自定义推演建议价',
      sourceTreeName: tree.currentName
    };

    return {
      idea,
      suggestedName,
      estPrice: `¥${estPrice.toLocaleString()}`,
      bench,
      mapped,
      riskNote,
      draftConceptCard
    };
  }

  function renderProductIterationTree() {
    const trees = BUNDLE.iterationTrees || BUNDLE.industryIntel?.iterationTrees || [];
    if (!trees.length) {
      return '<div class="panel-card" style="padding:36px;text-align:center;color:var(--fg-muted);">暂无现有产品迭代演化数据</div>';
    }
    const iterBrands = ['Ulike', '极萌', '金茉', '术原'];
    const curBrand = iterBrands.includes(state.iterBrand) ? state.iterBrand : iterBrands[0];
    const brandTrees = trees.filter((t) => t.brand === curBrand);
    let activeTree = brandTrees.find((t) => t.id === state.iterTreeId) || brandTrees[0] || trees[0];
    state.iterTreeId = activeTree.id;

    const dirs = activeTree.directions || [];
    const customRes = state.customIterResult && state.customIterResult.treeId === activeTree.id
      ? state.customIterResult.data
      : null;

    const examplePrompt = curBrand === 'Ulike'
      ? '把头皮微距检测镜头集成进吹风机手柄，吹前 3 秒识别出油/脱发等级并自动匹配光养模式'
      : (curBrand === '极萌' ? '在机身中加入 3 分钟语音+灯光倒计时环，叠涂日常精华免洗凝胶直接提拉'
        : (curBrand === '金茉' ? '通过 3 秒光学测肤自动生成早晚抗衰处方，联动颈胸一体化轻穿戴'
          : '把次抛 PDRN 安瓶做成按压微振一体管，不脏手零清洗锁定高频复购'));

    return `
      <!-- Simplified 2-Row Selector: Brand -> Product (Zero deep nesting!) -->
      <section class="iter-v6-selector" aria-label="现有产品迭代选择器">
        <div class="iter-v6-srow">
          <span class="iter-v6-slabel">选择品牌</span>
          ${iterBrands.map((b) => {
            const cnt = trees.filter((t) => t.brand === b).length;
            return `<button type="button" class="iter-v6-pill ${curBrand === b ? 'active' : ''}" data-iter-brand="${esc(b)}">${esc(b)} (${cnt})</button>`;
          }).join('')}
        </div>
        <div class="iter-v6-srow">
          <span class="iter-v6-slabel">选择产品</span>
          ${brandTrees.map((t) => `
            <button type="button" class="iter-v6-pill ${activeTree.id === t.id ? 'active' : ''}" data-iter-tree="${esc(t.id)}">
              ${esc(t.lineLabel)}
            </button>
          `).join('')}
        </div>
      </section>

      <!-- Visual Tree Diagram: Left Current Product Anchor -> Center 3-Color SVG Bezier -> Right 3 Directions -->
      <section class="iter-v6-canvas" aria-label="现有产品三方向迭代演化树">
        <aside class="iter-v6-anchor">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="tier-badge tier-MAIN" style="background:var(--fg);color:var(--surface);">${esc(activeTree.statusTag)}</span>
            <span style="font-size:11px;font-weight:700;color:var(--fg-muted);">${esc(activeTree.brand)} · ${esc(activeTree.brandTag)}</span>
          </div>

          <div class="iter-v6-anchor-img">
            <img src="${esc(activeTree.image)}" alt="${esc(activeTree.currentName)}" />
          </div>

          <div>
            <h3 style="font-size:16px;font-weight:900;color:var(--fg);line-height:1.3;">${esc(activeTree.currentName)}</h3>
          </div>

          <div class="iter-v6-pricebox">
            <span style="font-size:11.5px;font-weight:700;color:var(--fg-secondary);">当前主力价位</span>
            <strong style="font-size:18px;font-weight:900;color:var(--primary);font-family:var(--font-mono);">${esc(activeTree.currentPrice)}</strong>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;padding:6px 0;border-top:1px dashed var(--border);border-bottom:1px dashed var(--border);">
            ${(activeTree.currentPoints || []).map((pt) => `
              <div class="iter-v6-pt">
                <span class="iter-v6-pt-num">${esc(pt.num)}</span>
                <div>
                  <strong style="color:var(--fg);">${esc(pt.title)}</strong>
                  <div style="font-size:11px;color:var(--fg-muted);margin-top:1px;">${esc(pt.desc)}</div>
                </div>
              </div>
            `).join('')}
          </div>

          <div style="background:var(--surface-subtle);border-radius:9px;padding:9px 11px;font-size:11.5px;color:var(--fg-secondary);line-height:1.5;margin-top:auto;">
            <strong style="color:var(--fg);">核心破局命题：</strong>${esc(activeTree.breakthroughNote)}
          </div>
        </aside>

        <div class="iter-v6-svgcol" aria-hidden="true">
          <svg viewBox="0 0 64 540" width="64" height="100%" preserveAspectRatio="none" style="overflow:visible;">
            <path d="M 0 270 C 30 270, 32 90, 64 90" fill="none" stroke="#9E1B5E" stroke-width="2.4" />
            <circle cx="61" cy="90" r="3.5" fill="#9E1B5E" />
            <path d="M 0 270 L 64 270" fill="none" stroke="#0F766E" stroke-width="2.4" />
            <circle cx="61" cy="270" r="3.5" fill="#0F766E" />
            <path d="M 0 270 C 30 270, 32 450, 64 450" fill="none" stroke="#4F46E5" stroke-width="2.4" />
            <circle cx="61" cy="450" r="3.5" fill="#4F46E5" />
          </svg>
        </div>

        <div class="iter-v6-branches">
          ${dirs.map((d, dIdx) => {
            const acc = d.accent || 'burgundy';
            const accColor = acc === 'teal' ? '#0F766E' : (acc === 'indigo' ? '#4F46E5' : '#9E1B5E');
            const hasDedicated = Boolean(d.directionConceptCard);
            return `
              <article class="iter-v6-dir acc-${esc(acc)}">
                <div>
                  <span style="display:inline-block;font-size:11px;font-weight:800;padding:2px 8px;border-radius:99px;background:var(--surface-subtle);color:${accColor};border:1px solid var(--border);">
                    ${esc(d.tag)}
                  </span>
                  <div class="iter-v6-pathbox">
                    <div style="color:var(--fg-muted);">${esc(d.pathFrom)} ──▶</div>
                    <strong style="color:${accColor};">${esc(d.pathTo)}</strong>
                  </div>
                  <div style="font-size:11.8px;color:var(--fg-secondary);line-height:1.5;margin-top:8px;">
                    <strong>升级思路：</strong>${esc(d.logic)}
                  </div>
                </div>

                <div>
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;padding-bottom:8px;border-bottom:1px solid var(--border);">
                    <div>
                      <div style="font-size:15px;font-weight:900;color:var(--fg);">${esc(d.nextName)}</div>
                      <div style="font-size:11.5px;color:var(--fg-muted);margin-top:2px;">主打人群：${esc(d.targetCrowd)}</div>
                    </div>
                    <div style="display:flex;align-items:center;gap:10px;">
                      <div style="text-align:right;">
                        <strong style="font-size:16px;font-weight:900;color:${accColor};font-family:var(--font-mono);">${esc(d.nextPrice)}</strong>
                        <div style="font-size:10.5px;color:var(--fg-muted);">${esc(d.priceNote)}</div>
                      </div>
                      ${hasDedicated ? `
                        <button type="button" class="btn-primary" data-open-iter-concept="${esc(activeTree.id)}::${dIdx}" style="padding:5px 11px;font-size:11.5px;white-space:nowrap;">
                          查看专属产品概念卡 →
                        </button>
                      ` : ''}
                    </div>
                  </div>

                  <div class="iter-v6-mapgrid">
                    ${(d.pointMapping || []).map((pm) => `
                      <div class="iter-v6-mapcell">
                        <div style="font-size:10.5px;font-weight:800;color:${accColor};">${esc(pm.old)}</div>
                        <div style="font-size:12px;font-weight:800;color:var(--fg);margin-top:3px;">${esc(pm.new)}</div>
                        <div style="font-size:11px;color:var(--fg-muted);margin-top:3px;line-height:1.4;">${esc(pm.explain)}</div>
                      </div>
                    `).join('')}
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Interactive Custom Upgrade Direction Simulator -->
      <section class="iter-v6-custom" aria-label="自定义升级方向推演">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
          <div>
            <strong style="font-size:13.5px;color:var(--primary);">＋ 自定义升级方向推演（基于「${esc(activeTree.currentName)}」实时推演参考方案）</strong>
            <span style="font-size:11.5px;color:var(--fg-muted);margin-left:8px;">输入任意技术、形态或人群升级构想，即时输出命名、定价、卖点映射与合规提示</span>
          </div>
          <button type="button" class="uf-v6-btn" data-fill-custom-iter="${esc(examplePrompt)}" style="height:26px;font-size:11px;">✨ 填入示例构想</button>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <input type="text" class="uf-v6-sel" data-custom-iter-input="1" value="${esc(state.customIterInput || '')}"
            placeholder="例如：${esc(examplePrompt)}"
            style="flex:1;max-width:none;height:36px;padding:0 12px;cursor:text;font-weight:500;" />
          <button type="button" class="btn-primary" data-run-custom-iter="1" style="height:36px;padding:0 16px;font-size:12.5px;">
            生成升级参考 →
          </button>
        </div>

        ${customRes ? `
          <div class="iter-v6-custom-out">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
              <div>
                <span class="tier-badge tier-MAIN" style="margin-right:6px;">自定义推演参考</span>
                <strong style="font-size:15px;color:var(--fg);">${esc(customRes.suggestedName)}</strong>
                <strong style="font-size:15px;color:var(--primary);font-family:var(--font-mono);margin-left:8px;">建议规划价 ${esc(customRes.estPrice)}</strong>
              </div>
              <span class="pain-pill-v6" style="background:var(--primary-soft);color:var(--primary);border-color:var(--primary-border);">✨ 已同步生成专属草稿《产品概念卡》</span>
            </div>
            <div style="font-size:12px;color:var(--fg-secondary);margin-bottom:8px;">
              <strong>输入构想：</strong>${esc(customRes.idea)} ｜ <strong>对标参考：</strong>${esc(customRes.bench)}
            </div>
            <div class="iter-v6-mapgrid">
              ${customRes.mapped.map((m) => `
                <div class="iter-v6-mapcell" style="background:var(--surface);">
                  <div style="font-size:11px;font-weight:800;color:var(--primary);">${esc(m.old)}</div>
                  <div style="font-size:11.8px;color:var(--fg);margin-top:3px;">${esc(m.next)}</div>
                </div>
              `).join('')}
            </div>
            <div style="font-size:11.5px;color:var(--fg-muted);margin:8px 0 12px;">⚠️ ${esc(customRes.riskNote)}</div>
            ${customRes.draftConceptCard && App.renderFloatingConceptCard
              ? App.renderFloatingConceptCard(customRes.draftConceptCard, { compact: true, cornerBadge: '✨ 自定义推演 · 专属草稿产品概念卡' })
              : ''}
          </div>
        ` : ''}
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
    } else if (state.stratSubView === 'iteration') {
      bodyHtml = renderProductIterationTree();
    } else {
      bodyHtml = renderPhotoAvatarQuadrant(filtered);
    }

    document.getElementById('strategy-mount').innerHTML = `
      ${renderThreeModuleNav()}
      ${bodyHtml}
    `;
  }

  App.getFilteredStrategyProducts = getFilteredStrategyProducts;
  App.generateCustomIterationSuggestion = generateCustomIterationSuggestion;
  App.renderStrategyWorkspace = renderStrategyWorkspace;
})(typeof window !== 'undefined' ? window : globalThis);
