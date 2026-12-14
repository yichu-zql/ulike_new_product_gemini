/* ==========================================================================
   Ulike Hub v5.0 — Workspace 1: Calm v1.0-Fused 3 Strategic Zones,
   Compact 3-Row Filter Console, Default Smooth 6-Col Drill-Down List
   (Inline PPT Concept Card + 3-Step Market Formula + 5-Dim Fit Score),
   Blind-Review Export, Plus Card & 11-Col Full Table Modes
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { BUNDLE, PRODUCTS, PRODUCT_MAP, TIER_META, state, esc, highlightMatch, isInIntentPool, marketLevelBadge } = App;

  const TIER_KEYS = ['MAIN', 'EXT', 'NEW_TRACK', 'RESERVE'];
  const TECH_DIFF_META = {
    replicate: { label: '产线直复', full: '现有产线直接复刻', cls: 'td-rep' },
    tackle: { label: '局部攻坚', full: '需局部技术攻坚', cls: 'td-tac' },
    institute: { label: '研究院预研', full: '需新建研究院长期研发', cls: 'td-ins' }
  };

  function getLatestPeriodId() {
    const periods = BUNDLE.taxonomy?.periods || BUNDLE.industryIntel?.periods || [];
    return (periods[0] && periods[0].id) || '2026-12-08-w3';
  }

  function matchesBrandFilter(item, brandVal) {
    if (brandVal === 'ALL') return true;
    if (brandVal === '新赛道孵化') return item.tier === 'NEW_TRACK' || item.primaryBrand === '新赛道孵化' || (item.brands || []).includes('新赛道孵化');
    return item.primaryBrand === brandVal || (item.brands || []).includes(brandVal) || item.recommendedBrandLine === brandVal;
  }

  function matchesZone(item, zone) {
    if (!zone || zone === 'ALL') return true;
    if (zone === 'shuyuan') {
      return item.primaryBrand === '术原' || item.opportunityTrackId === 'trk-transdermal-consumable' || (item.brands || []).includes('术原');
    }
    if (zone === 'new_track') {
      return item.tier === 'NEW_TRACK' || item.primaryBrand === '新赛道孵化';
    }
    return true;
  }

  function sortCatalogItems(items) {
    const copy = items.slice();
    const mode = state.catalogSort || 'fit_desc';
    if (mode === 'fit_desc') {
      copy.sort((a, b) => (Number(b.fitScore || 0) - Number(a.fitScore || 0)) || (Number(b.market?.numericRMB || 0) - Number(a.market?.numericRMB || 0)));
    } else if (mode === 'market_desc') {
      copy.sort((a, b) => (Number(b.market?.numericRMB || 0) - Number(a.market?.numericRMB || 0)) || (Number(b.fitScore || 0) - Number(a.fitScore || 0)));
    } else if (mode === 'price_asc') {
      copy.sort((a, b) => (Number(a.recommendedPriceRMB || 0) - Number(b.recommendedPriceRMB || 0)));
    }
    return copy;
  }

  function filterCatalogProducts() {
    const q = String(state.search || '').trim().toLowerCase();
    const matched = PRODUCTS.filter((item) => {
      if (!matchesZone(item, state.activeZone)) return false;
      if (state.period !== 'ALL' && item.periodId !== state.period) return false;
      if (state.tier !== 'ALL' && item.tier !== state.tier) return false;
      if (!matchesBrandFilter(item, state.brand)) return false;
      if (state.categoryGroup !== 'ALL' && item.categoryGroup !== state.categoryGroup) return false;
      if (state.subCategory !== 'ALL' && item.subCategory !== state.subCategory) return false;
      if (state.techType !== 'ALL' && item.primaryTechType !== state.techType) return false;
      if (state.track !== 'ALL' && item.channelTrack !== state.track) return false;
      if (state.marketLevel !== 'ALL' && item.market?.level !== state.marketLevel) return false;
      if (state.techDiffFilter && state.techDiffFilter !== 'ALL' && item.techDifficulty !== state.techDiffFilter) return false;
      if (state.tierBucketFilter && state.tierBucketFilter !== 'ALL' && item.market?.tierBucket !== state.tierBucketFilter) return false;
      if (state.onlyHighFit && Number(item.fitScore || 0) < 85) return false;
      if (state.hideIntentItems && isInIntentPool(item.id)) return false;
      if (state.onlySignalUpgrade && !item.signalUpgrade) return false;
      if (state.selectedOppTrackId !== 'ALL' && item.opportunityTrackId !== state.selectedOppTrackId) return false;
      if (state.catalogLens === 'brand_camp' && state.selectedBrandProfileId !== 'ALL') {
        const bp = (BUNDLE.taxonomy?.brandProfiles || []).find((x) => x.id === state.selectedBrandProfileId);
        if (bp) {
          if (bp.camp === 'existing' && item.primaryBrand !== bp.id && !(item.brands || []).includes(bp.id)) return false;
          if (bp.camp === 'independent' && item.recommendedBrandLine !== bp.id) return false;
        }
      }
      if (q) {
        const hay = [
          item.shortName, item.name, item.roleNote, item.crispPitch, item.primaryBrand,
          item.subCategory, item.categoryGroup, item.opportunityTrackName,
          item.primaryTechType, item.channelTrack, item.recommendedBrandLine, item.synergyAnchor,
          (item.brands || []).join(' '), item.refProduct?.brandModel, item.market?.headline,
          item.market?.formula, item.conceptCard?.b_slogan, item.conceptCard?.d_coreClaim,
          item.definitionCard?.oneLiner, item.categoryBreakthrough?.newSpecies,
          item.visualHammer?.memoryAnchor?.symbol, item.visualHammer?.memoryAnchor?.sellingPoint,
          item.targetAudience?.persona, (item.techTags || []).join(' ')
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return sortCatalogItems(matched);
  }

  function hasAnyActiveFilter() {
    return (
      state.activeZone !== 'ALL' ||
      state.period !== 'ALL' ||
      state.tier !== 'ALL' ||
      state.brand !== 'ALL' ||
      state.categoryGroup !== 'ALL' ||
      state.subCategory !== 'ALL' ||
      state.techType !== 'ALL' ||
      state.track !== 'ALL' ||
      state.marketLevel !== 'ALL' ||
      state.techDiffFilter !== 'ALL' ||
      state.tierBucketFilter !== 'ALL' ||
      state.onlyHighFit ||
      state.hideIntentItems ||
      state.onlySignalUpgrade ||
      state.selectedOppTrackId !== 'ALL' ||
      Boolean(String(state.search || '').trim())
    );
  }

  function renderFitBadge(score) {
    const s = Number(score || 85);
    const cls = s >= 90 ? 'is-s' : s >= 85 ? 'is-a' : 'is-b';
    return `<span class="fit-score-pill ${cls}" title="5维战略匹配分（由莱边界/TOP标杆/技术复用/国内规模/品牌协同）">匹配 ${s}分</span>`;
  }

  function renderTechDiffBadge(diff) {
    const m = TECH_DIFF_META[diff] || TECH_DIFF_META.tackle;
    return `<span class="td-pill ${m.cls}" title="${esc(m.full)}">${esc(m.label)}</span>`;
  }

  /* v1.0-Inspired Calm 3 Strategic Zone Entry Cards */
  function renderStrategicZonesHeader() {
    const syItems = PRODUCTS.filter((p) => matchesZone(p, 'shuyuan'));
    const syPool = syItems.reduce((acc, p) => acc + (Number(p.market?.numericRMB) || 0), 0).toFixed(0);
    const ntItems = PRODUCTS.filter((p) => matchesZone(p, 'new_track'));
    const ntPool = ntItems.reduce((acc, p) => acc + (Number(p.market?.numericRMB) || 0), 0).toFixed(0);
    const prelaunch = BUNDLE.prelaunchWatchlist || BUNDLE.industryIntel?.prelaunchWatchlist || [];

    return `
      <section class="zones-v5-grid" aria-label="三大战略专区快速入口">
        <button type="button" class="zone-v5-card ${state.activeZone === 'shuyuan' ? 'active' : ''}" data-zone-filter="shuyuan">
          <div class="zone-v5-head">
            <span class="zone-v5-tag">战略专区 01 · 仪器+次抛耗材锁客</span>
            <span class="zone-v5-cnt">${syItems.length} 款 · ≈${syPool}亿¥</span>
          </div>
          <div class="zone-v5-title">💧 术原 · 超导促渗护肤专区</div>
          <div class="zone-v5-desc">无针水光电穿孔、超导次抛精华笔、高渗医美后修复耗材闭环（点击一键聚焦）</div>
        </button>

        <button type="button" class="zone-v5-card is-nt ${state.activeZone === 'new_track' ? 'active' : ''}" data-zone-filter="new_track">
          <div class="zone-v5-head">
            <span class="zone-v5-tag">战略专区 02 · 跨界破局新品牌</span>
            <span class="zone-v5-cnt">${ntItems.length} 款 · ≈${ntPool}亿¥</span>
          </div>
          <div class="zone-v5-title">🧬 跨界消费医疗新赛道专区</div>
          <div class="zone-v5-desc">850nm 痛经盆腔热脉、660/810nm 贴龈牙托、睡眠神经减压与光疗轻康复</div>
        </button>

        <button type="button" class="zone-v5-card is-pre" data-open-prelaunch="1">
          <div class="zone-v5-head">
            <span class="zone-v5-tag">前沿雷达 · 每周自动核查量产状态</span>
            <span class="zone-v5-cnt">${prelaunch.length} 款追踪中 ↗</span>
          </div>
          <div class="zone-v5-title">🔭 未上市前沿概念追踪清单</div>
          <div class="zone-v5-desc">海外 CES / 众筹 / 专利期前沿物种（自供电微电流面膜等），上市即自动转入总库</div>
        </button>
      </section>
    `;
  }

  function renderMacroOverview(filtered) {
    if (!state.macroExpanded) return '';
    const basePool = state.period === 'ALL' ? PRODUCTS : PRODUCTS.filter((p) => p.periodId === state.period);
    const oppTracks = BUNDLE.taxonomy?.opportunityTracks || [];
    const maxTrk = Math.max(1, ...oppTracks.map((t) => t.productCount || 1));

    const trkBars = oppTracks.map((trk) => {
      const cnt = basePool.filter((p) => p.opportunityTrackId === trk.id).length;
      const pct = Math.round((cnt / maxTrk) * 100);
      return `
        <div class="bar-row" data-select-opptrack="${esc(trk.id)}">
          <span class="bar-label">${esc(trk.shortName)}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;"></div></div>
          <span style="font-family:var(--font-mono);text-align:right;font-weight:700;">${cnt}</span>
        </div>
      `;
    }).join('');

    const techs = BUNDLE.taxonomy?.techTypes || [];
    const maxTech = Math.max(1, ...techs.map((t) => basePool.filter((p) => p.primaryTechType === t).length));
    const techBars = techs.map((t) => {
      const cnt = basePool.filter((p) => p.primaryTechType === t).length;
      const pct = Math.round((cnt / maxTech) * 100);
      return `
        <div class="bar-row" data-macro-tech="${esc(t)}">
          <span class="bar-label">${esc(t)}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:var(--fg-secondary);"></div></div>
          <span style="font-family:var(--font-mono);text-align:right;font-weight:700;">${cnt}</span>
        </div>
      `;
    }).join('');

    const avgFit = filtered.length
      ? (filtered.reduce((a, p) => a + Number(p.fitScore || 85), 0) / filtered.length).toFixed(1)
      : '0.0';
    const p0Cnt = filtered.filter((p) => p.isP0Priority).length;
    const unreviewedCnt = PRODUCTS.filter((p) => !isInIntentPool(p.id)).length;

    return `
      <section class="macro-panel expanded" style="margin-bottom:10px;">
        <div class="macro-grid" style="display:grid;">
          <div class="macro-box">
            <h4><span>9 大机会赛道新品分布（点击筛选）</span><span>款数</span></h4>
            <div class="bar-list">${trkBars}</div>
          </div>
          <div class="macro-box">
            <h4><span>6 大核心技术底座分布（点击筛选）</span><span>款数</span></h4>
            <div class="bar-list">${techBars}</div>
          </div>
          <div class="macro-box">
            <h4><span>v5.0 质量评分与待盲审概览</span><span>命中 ${filtered.length} 款</span></h4>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px;text-align:center;">
              <div class="info-tile" style="padding:10px 6px;"><div style="font-size:17px;font-weight:800;color:var(--primary);">${avgFit}</div><div style="font-size:11px;color:var(--fg-muted);">平均匹配分</div></div>
              <div class="info-tile" style="padding:10px 6px;"><div style="font-size:17px;font-weight:800;color:var(--ok);">${p0Cnt}</div><div style="font-size:11px;color:var(--fg-muted);">P0 优先立项</div></div>
              <div class="info-tile" style="padding:10px 6px;"><div style="font-size:17px;font-weight:800;color:var(--intent-gold);">${unreviewedCnt}</div><div style="font-size:11px;color:var(--fg-muted);">待盲审候选</div></div>
            </div>
            <div style="font-size:11.5px;color:var(--fg-muted);margin-top:10px;line-height:1.5;">
              v5.0 已淘汰 6 款越界/弱标杆款，补入 <strong>6 款欧美 TOP 级验证单品</strong>；11 款在售老品全部升级专属独立产品图（0 图文不符）。
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* Compact 3-Row Unified Filter Console (with 3-Mode View Switch + High-Fit & Blind-Review Export) */
  function renderUnifiedFilterConsole(filtered, insideStickyPopover) {
    const periods = BUNDLE.taxonomy?.periods || [];
    const latestPid = getLatestPeriodId();
    const latestCnt = PRODUCTS.filter((p) => p.periodId === latestPid).length;
    const isLatestOnly = state.period === latestPid;

    const catGroups = BUNDLE.taxonomy?.categoryGroups || [];
    const oppTracks = BUNDLE.taxonomy?.opportunityTracks || [];
    const techs = BUNDLE.taxonomy?.techTypes || [];

    const tierCnt = (t) => PRODUCTS.filter((p) => p.tier === t).length;
    const totalPoolRMB = filtered.reduce((acc, p) => acc + (Number(p.market?.numericRMB) || 0), 0).toFixed(1);
    const highFitCnt = PRODUCTS.filter((p) => Number(p.fitScore || 0) >= 85).length;

    const activeGroupObj = state.categoryGroup !== 'ALL'
      ? catGroups.find((g) => g.groupName === state.categoryGroup)
      : null;

    return `
      <div class="uf-console uf-console-v43" ${insideStickyPopover ? 'style="margin-bottom:0;"' : ''}>
        ${insideStickyPopover ? '' : `
        <div class="uf-row uf-row-search" style="gap:7px;">
          <span class="uf-label">全局检索</span>
          <div class="uf-search-pill">
            <span class="uf-search-icon" style="left:10px;font-size:12px;">⌕</span>
            <input type="search" data-global-search-input="1" value="${esc(state.search)}"
              placeholder="搜品名 / 标杆原品 / 波长 / 痛点词…"
              aria-label="全局关键词检索" />
            <span class="uf-search-kbd" style="right:7px;padding:1px 6px;">/</span>
          </div>

          <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;flex:1;">
            <button type="button" class="uf-pill ${state.tier === 'ALL' && !isLatestOnly && state.activeZone === 'ALL' ? 'active' : ''}" data-tier="ALL" data-clear-period-if-all="1">
              全部总库 ${PRODUCTS.length}
            </button>
            <button type="button" class="uf-pill is-latest-batch ${isLatestOnly ? 'active' : ''}" data-latest-batch="1" title="一键仅看最新第3周上新批次">
              🔥 本期上新 ${latestCnt}
            </button>
            ${TIER_KEYS.map((tk) => {
              const tm = TIER_META[tk];
              return `
                <button type="button" class="uf-pill ${state.tier === tk ? 'active' : ''}" data-tier="${tk}">
                  <span class="uf-dot" style="background:${tm.color};"></span>${esc(tm.short)} ${tierCnt(tk)}
                </button>
              `;
            }).join('')}

            <button type="button" class="uf-pill ${state.macroExpanded ? 'active' : ''}" data-toggle-macro="1" style="margin-left:auto;">
              ${state.macroExpanded ? '▴ 收起分布' : '📊 分布概览 ▾'}
            </button>
          </div>
        </div>
        `}

        <!-- Row 2: L1 Categories (On-demand L2) + Hit Count + 3-Way View Switch -->
        <div class="uf-row" style="align-items:flex-start;">
          <span class="uf-label">所属品类</span>
          <div class="uf-cat-stack" style="gap:5px;">
            <div class="uf-cat-l1-line" style="justify-content:space-between;">
              <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                <button type="button" class="uf-pill ${state.categoryGroup === 'ALL' && state.subCategory === 'ALL' ? 'active' : ''}" data-clear-cats="1">
                  全部品类 ${PRODUCTS.length}
                </button>
                ${catGroups.map((cg) => `
                  <button type="button" class="uf-pill ${state.categoryGroup === cg.groupName ? 'active' : ''}" data-cat-group="${esc(cg.groupName)}">
                    ${esc(cg.groupName)} ${cg.count} ${state.categoryGroup === cg.groupName ? '▴' : '▾'}
                  </button>
                `).join('')}
              </div>

              <div class="uf-right-meta" style="gap:8px;">
                <span style="font-size:11.5px;color:var(--fg-muted);white-space:nowrap;" data-catalog-hit-badge="1">
                  命中 <strong style="color:var(--fg);">${filtered.length}</strong> 款 · 可切盘 <strong style="color:var(--primary);">≈${totalPoolRMB}亿¥</strong>
                </span>
                <div class="uf-seg">
                  <button type="button" class="uf-seg-btn ${state.viewMode === 'drill_list' ? 'active' : ''}" data-view="drill_list" title="v1.0融合极简下探列表：点击行展开PPT概念卡与3步测算公式">精简下探</button>
                  <button type="button" class="uf-seg-btn ${state.viewMode === 'grid' ? 'active' : ''}" data-view="grid" title="大图卡片视角（含赛道抬头卡）">卡片视角</button>
                  <button type="button" class="uf-seg-btn ${state.viewMode === 'table' ? 'active' : ''}" data-view="table" title="11维全量冻结横表">11维全表</button>
                </div>
              </div>
            </div>

            ${activeGroupObj ? `
              <div class="uf-cat-l2-line">
                <span class="uf-l2-prefix">${esc(activeGroupObj.groupName)} · 二级细分：</span>
                <button type="button" class="uf-pill uf-pill-sm ${state.subCategory === 'ALL' ? 'active' : ''}" data-subcat="ALL">
                  全部${esc(activeGroupObj.groupName)} (${activeGroupObj.count})
                </button>
                ${activeGroupObj.subCategories.map((sc) => `
                  <button type="button" class="uf-pill uf-pill-sm ${state.subCategory === sc.name ? 'active' : ''}" data-subcat="${esc(sc.name)}">
                    ${esc(sc.name)} ${sc.count}
                  </button>
                `).join('')}
              </div>
            ` : (state.subCategory !== 'ALL' ? `
              <div class="uf-cat-l2-line">
                <span class="uf-l2-prefix">当前二级细分：</span>
                <button type="button" class="uf-pill uf-pill-sm active" data-subcat="${esc(state.subCategory)}">
                  ${esc(state.subCategory)} ✕
                </button>
              </div>
            ` : '')}
          </div>
        </div>

        <!-- Row 3: Compact Dropdowns + High-Fit / Blind-Review Filter & CSV Export -->
        <div class="uf-row" style="align-items:center;">
          <span class="uf-label">精准过滤</span>
          <div class="uf-body">
            <select class="uf-select ${state.period !== 'ALL' ? 'is-filtered' : ''}" data-period-select="1" aria-label="期数筛选">
              <option value="ALL" ${state.period === 'ALL' ? 'selected' : ''}>期数：全部 (${PRODUCTS.length})</option>
              ${periods.map((pr) => {
                const c = PRODUCTS.filter((p) => p.periodId === pr.id).length;
                return `<option value="${esc(pr.id)}" ${state.period === pr.id ? 'selected' : ''}>期数：${esc(pr.shortLabel || pr.label)} (${c}款)</option>`;
              }).join('')}
            </select>

            <select class="uf-select ${state.brand !== 'ALL' ? 'is-filtered' : ''}" data-brand-select="1" aria-label="主品牌归属筛选">
              <option value="ALL" ${state.brand === 'ALL' ? 'selected' : ''}>主品牌：全部品牌</option>
              <option value="Ulike" ${state.brand === 'Ulike' ? 'selected' : ''}>主品牌：Ulike (${PRODUCTS.filter((p) => matchesBrandFilter(p, 'Ulike')).length})</option>
              <option value="极萌" ${state.brand === '极萌' ? 'selected' : ''}>主品牌：极萌 (${PRODUCTS.filter((p) => matchesBrandFilter(p, '极萌')).length})</option>
              <option value="金茉" ${state.brand === '金茉' ? 'selected' : ''}>主品牌：金茉 (${PRODUCTS.filter((p) => matchesBrandFilter(p, '金茉')).length})</option>
              <option value="术原" ${state.brand === '术原' ? 'selected' : ''}>主品牌：术原 (${PRODUCTS.filter((p) => matchesBrandFilter(p, '术原')).length})</option>
              <option value="新赛道孵化" ${state.brand === '新赛道孵化' ? 'selected' : ''}>主品牌：新赛道孵化 (${PRODUCTS.filter((p) => matchesBrandFilter(p, '新赛道孵化')).length})</option>
            </select>

            <select class="uf-select ${state.selectedOppTrackId !== 'ALL' ? 'is-filtered' : ''}" data-opptrack-select="1" aria-label="机会赛道筛选">
              <option value="ALL" ${state.selectedOppTrackId === 'ALL' ? 'selected' : ''}>赛道：全部 (${oppTracks.length})</option>
              ${oppTracks.map((ot) => `<option value="${esc(ot.id)}" ${state.selectedOppTrackId === ot.id ? 'selected' : ''}>赛道：${esc(ot.shortName)} (${ot.productCount}款)</option>`).join('')}
            </select>

            <select class="uf-select ${state.techDiffFilter !== 'ALL' ? 'is-filtered' : ''}" data-techdiff-select="1" aria-label="技术实现难度筛选">
              <option value="ALL" ${state.techDiffFilter === 'ALL' ? 'selected' : ''}>难度：全部技术难度</option>
              <option value="replicate" ${state.techDiffFilter === 'replicate' ? 'selected' : ''}>难度：🟢 现有产线直接复刻</option>
              <option value="tackle" ${state.techDiffFilter === 'tackle' ? 'selected' : ''}>难度：🟡 需局部技术攻坚</option>
              <option value="institute" ${state.techDiffFilter === 'institute' ? 'selected' : ''}>难度：🔴 需新建研究院预研</option>
            </select>

            <select class="uf-select ${state.tierBucketFilter !== 'ALL' ? 'is-filtered' : ''}" data-bucket-select="1" aria-label="机会盘梯队筛选">
              <option value="ALL" ${state.tierBucketFilter === 'ALL' ? 'selected' : ''}>梯队：全部机会盘</option>
              <option value="第一梯队 (≥20亿)" ${state.tierBucketFilter === '第一梯队 (≥20亿)' ? 'selected' : ''}>梯队：第一梯队 (≥20亿)</option>
              <option value="第二梯队 (10–20亿)" ${state.tierBucketFilter === '第二梯队 (10–20亿)' ? 'selected' : ''}>梯队：第二梯队 (10–20亿)</option>
              <option value="第三梯队 (<10亿)" ${state.tierBucketFilter === '第三梯队 (<10亿)' ? 'selected' : ''}>梯队：第三梯队 (&lt;10亿)</option>
            </select>

            <select class="uf-select ${state.techType !== 'ALL' ? 'is-filtered' : ''}" data-tech-select="1" aria-label="6大技术底座筛选">
              <option value="ALL" ${state.techType === 'ALL' ? 'selected' : ''}>技术：全部6类</option>
              ${techs.map((tc) => {
                const c = PRODUCTS.filter((p) => p.primaryTechType === tc).length;
                return `<option value="${esc(tc)}" ${state.techType === tc ? 'selected' : ''}>技术：${esc(tc)} (${c})</option>`;
              }).join('')}
            </select>

            <select class="uf-select" data-catalog-sort="1" aria-label="列表排序">
              <option value="fit_desc" ${state.catalogSort === 'fit_desc' ? 'selected' : ''}>排序：匹配分降序</option>
              <option value="market_desc" ${state.catalogSort === 'market_desc' ? 'selected' : ''}>排序：机会盘降序</option>
              <option value="price_asc" ${state.catalogSort === 'price_asc' ? 'selected' : ''}>排序：规划价升序</option>
              <option value="default" ${state.catalogSort === 'default' ? 'selected' : ''}>排序：默认编号</option>
            </select>

            <button type="button" class="uf-pill uf-pill-sm ${state.onlyHighFit ? 'active' : ''}" data-toggle-highfit="1" title="仅筛选 5 维匹配分 ≥ 85 分的高优推荐品">
              🎯 高匹配≥85 (${highFitCnt})
            </button>
            <button type="button" class="uf-pill uf-pill-sm ${state.hideIntentItems ? 'active' : ''}" data-toggle-hide-intent="1" title="评审会盲审模式：自动剔除已入选意向池的新品">
              🙈 仅看未入意向
            </button>
            <button type="button" class="uf-pill uf-pill-sm" data-export-blind-review="1" title="按 12/14 会议纪要导出剔除已选意向品的待评审盲审 CSV">
              📋 导出盲审表
            </button>
            <button type="button" class="uf-reset-link" id="btn-reset-filters" style="height:26px;">↺ 重置</button>
          </div>
        </div>
      </div>
    `;
  }

  /* Ultra-Slim Scroll-Shrink Global Sticky Bar */
  function renderGlobalStickyBar(filtered) {
    const mount = document.getElementById('global-sticky-bar');
    if (!mount) return;

    const crumbs = App.getActiveFilterBreadcrumbs();
    const crumbsHtml = crumbs.length
      ? crumbs.map((c) => `
          <span class="sticky-crumb">${esc(c.label)}<button type="button" data-clear-single="${esc(c.key)}" title="移除该筛选">✕</button></span>
        `).join('') + `<button type="button" class="uf-reset-link" id="btn-sticky-reset" style="height:22px;font-size:11px;">清空</button>`
      : `<span style="font-size:11.5px;color:var(--fg-muted);">全部 ${PRODUCTS.length} 款机会新品</span>`;

    mount.innerHTML = `
      <div class="global-sticky-inner" style="padding:6px 20px;">
        <div style="display:flex;align-items:center;gap:8px;flex:1;min-width:0;flex-wrap:wrap;">
          <div class="uf-search-pill" style="flex:0 1 240px;min-width:165px;">
            <span class="uf-search-icon" style="left:10px;font-size:11.5px;">⌕</span>
            <input type="search" data-sticky-search-input="1" value="${esc(state.search)}"
              placeholder="随时搜品名 / 原品 / 波长…"
              aria-label="全局置顶搜索框" style="height:28px;padding:0 26px 0 26px;font-size:11.5px;" />
            <span class="uf-search-kbd" style="right:6px;padding:0.5px 5px;font-size:10px;">/</span>
          </div>
          <div data-sticky-crumbs="1" style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">${crumbsHtml}</div>
        </div>

        <div style="display:flex;align-items:center;gap:7px;flex-shrink:0;">
          <span data-sticky-hit-count="1" style="font-size:11.5px;font-weight:700;white-space:nowrap;">
            命中 <strong style="color:var(--primary);">${filtered.length}</strong> / ${PRODUCTS.length} 款
          </span>
          <button type="button" class="sticky-expand-btn ${state.stickyMatrixExpanded ? 'open' : ''}" data-toggle-sticky-matrix="1">
            ${state.stickyMatrixExpanded ? '▴ 收起筛选' : '筛选抽屉 ▾'}
          </button>
          <div class="uf-seg">
            <button type="button" class="uf-seg-btn ${state.viewMode === 'drill_list' ? 'active' : ''}" data-view="drill_list">下探</button>
            <button type="button" class="uf-seg-btn ${state.viewMode === 'grid' ? 'active' : ''}" data-view="grid">卡片</button>
            <button type="button" class="uf-seg-btn ${state.viewMode === 'table' ? 'active' : ''}" data-view="table">11维表</button>
          </div>
          <button type="button" class="btn-outline" data-scroll-top="1" style="padding:3px 8px;font-size:11px;" title="回到顶部">↑</button>
        </div>
      </div>
      ${state.stickyMatrixExpanded ? `
        <div class="sticky-matrix-popover">
          ${renderUnifiedFilterConsole(filtered, true)}
        </div>
      ` : ''}
    `;
  }

  function renderTrackOpportunityHeroCard(trk, itemsInTrack) {
    const isInd = trk.camp === 'independent';
    const intentInTrack = itemsInTrack.filter((p) => isInIntentPool(p.id)).length;
    return `
      <div class="track-hero-card ${isInd ? 'is-ind' : ''}">
        <div>
          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:5px;">
            <span class="tier-badge ${isInd ? 'tier-NEW_TRACK' : 'tier-MAIN'}">赛道机会盘抬头卡</span>
            <strong style="font-size:15px;font-weight:800;color:var(--fg);">${esc(trk.name)}</strong>
            ${trk.isNewMonth ? '<span class="rec-pill rec-重点推荐">本月新拓赛道</span>' : ''}
            <span class="tech-pill">建议落位：<strong>${esc(trk.suggestedBrand)}</strong></span>
          </div>
          <p style="font-size:12.2px;color:var(--fg-secondary);line-height:1.5;">
            <strong style="color:var(--fg);">与由莱集团战略定位契合逻辑：</strong>${esc(trk.groupFitLogic)}
          </p>
        </div>
        <div class="track-hero-stat">
          <div style="font-size:11px;color:var(--fg-muted);">该赛道国内去重总机会盘 / 增速</div>
          <div style="font-size:18.5px;font-weight:900;color:${isInd ? 'var(--newtrack)' : 'var(--primary)'};line-height:1.25;margin:2px 0;">
            ≈ ${esc(trk.motherPoolRMB)} <span style="font-size:12px;color:var(--ok);font-weight:800;">${esc(trk.cagr)}</span>
          </div>
          <div style="font-size:11px;color:var(--fg-secondary);">
            当前命中 <strong>${itemsInTrack.length}</strong> 款 · 已入意向 <strong style="color:var(--intent-gold);">${intentInTrack}</strong> 款
          </div>
        </div>
      </div>
    `;
  }

  function renderBrandOpportunityHeroCard(bp, itemsInBrand) {
    const isInd = bp.camp === 'independent';
    const sumRMB = itemsInBrand.reduce((s, p) => s + (Number(p.market?.numericRMB) || 0), 0).toFixed(1);
    return `
      <div class="track-hero-card ${isInd ? 'is-ind' : ''}">
        <div>
          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:5px;">
            <span class="tier-badge ${isInd ? 'tier-NEW_TRACK' : 'tier-MAIN'}">${isInd ? '跨界新赛道孵化档案' : '现有品牌矩阵机会盘'}</span>
            <strong style="font-size:15px;font-weight:800;color:var(--fg);">${esc(bp.name)}</strong>
            <span class="tech-pill">${esc(bp.positioning)}</span>
          </div>
          <p style="font-size:12.2px;color:var(--fg-secondary);line-height:1.5;">
            <strong style="color:var(--fg);">选品落位与主辅协同逻辑：</strong>${esc(bp.opportunityLogic)}
          </p>
        </div>
        <div class="track-hero-stat">
          <div style="font-size:11px;color:var(--fg-muted);">适配单品累计参考可切盘</div>
          <div style="font-size:18.5px;font-weight:900;color:${isInd ? 'var(--newtrack)' : 'var(--primary)'};line-height:1.25;margin:2px 0;">
            ≈ ${sumRMB} 亿¥
          </div>
          <div style="font-size:11px;color:var(--fg-secondary);">
            当前展示 <strong>${itemsInBrand.length}</strong> 款适配新品
          </div>
        </div>
      </div>
    `;
  }

  function getRefUrl(item) {
    return (item.refProduct && (item.refProduct.productUrl || (item.refProduct.links && item.refProduct.links[0] && item.refProduct.links[0].url))) || '';
  }

  function getRefHost(url) {
    if (!url) return '';
    try {
      return url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
    } catch (e) {
      return '';
    }
  }

  /* v5.0 Default View: Calm v1.0-Fused 6-Col Smooth Drill-Down List + Inline PPT Concept Card & 3-Step Formula */
  function renderDrillListView(filtered) {
    let heroBanner = '';
    if (state.selectedOppTrackId !== 'ALL') {
      const trk = (BUNDLE.taxonomy?.opportunityTracks || []).find((t) => t.id === state.selectedOppTrackId);
      if (trk) heroBanner = renderTrackOpportunityHeroCard(trk, filtered);
    }

    const rowsHtml = filtered.map((it) => {
      const tMeta = TIER_META[it.tier] || TIER_META.MAIN;
      const inIntent = isInIntentPool(it.id);
      const isExpanded = state.expandedDrillId === it.id;
      const refUrl = getRefUrl(it);
      const cc = it.conceptCard || {};
      const mem = it.visualHammer?.memoryAnchor || {};
      const fb = it.fitBreakdown || {};
      const brandLabel = it.primaryBrand || (it.tier === 'NEW_TRACK' ? '新赛道孵化' : (it.brands || [])[0] || 'Ulike');

      const detailRow = isExpanded ? `
        <tr class="drill-expand-tr">
          <td colspan="6" style="padding:0;border-bottom:1px solid var(--border-strong);">
            <div class="drill-box">
              <div class="drill-col-left">
                <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:6px;">
                  <span class="tier-badge ${tMeta.cls}">📋 概念卡速览 (a~d)</span>
                  <strong style="font-size:14px;color:var(--fg);">${esc(cc.a_name || it.shortName)}</strong>
                  <span style="font-size:12.5px;font-weight:700;color:var(--primary);">「${esc(cc.b_slogan || it.recommendReason)}」</span>
                </div>
                <div class="drill-insight-grid">
                  <div class="drill-mini-card">
                    <div class="drill-mini-h">c. 消费者痛点与破界解法 · ${esc(cc.c_insightTitle || '')}</div>
                    <div style="font-size:12px;color:var(--danger);margin-bottom:3px;">✕ 旧痛点：${esc(cc.c_oldPain || it.categoryBreakthrough?.oldPain)}</div>
                    <div style="font-size:12px;color:var(--ok);">✓ 新方案：${esc(cc.c_solution || it.recommendReason)}</div>
                  </div>
                  <div class="drill-mini-card">
                    <div class="drill-mini-h">d/j. 核心宣称 & 🎬 记忆点视觉锤</div>
                    <div style="font-size:12px;color:var(--fg);font-weight:600;margin-bottom:4px;">${esc(cc.d_coreClaim || it.crispPitch)}</div>
                    <div style="font-size:11.8px;color:var(--primary);"><strong>🎬 ${esc(mem.symbol || '')}</strong> · ${esc(mem.sellingPoint || '')}</div>
                    ${cc.j_zeroBurden ? `<div style="font-size:11.3px;color:var(--ok);margin-top:3px;">🛡️ ${esc(cc.j_zeroBurden)}</div>` : ''}
                  </div>
                </div>
              </div>

              <div class="drill-col-right">
                <div class="drill-formula-box">
                  <div class="drill-mini-h">📐 3 步透明市场规模测算（${esc(it.market?.level || '')} · ${esc(it.market?.tierBucket || '')}）</div>
                  <div style="font-size:12px;color:var(--fg);line-height:1.5;font-weight:600;">${esc(it.market?.formula || it.market?.headline)}</div>
                  <div style="font-size:11.2px;color:var(--fg-muted);margin-top:4px;">增速与依据：${esc(it.market?.growthShort || it.market?.growth)}</div>
                </div>

                <div class="drill-fit-strip">
                  <span>战略匹配 <strong>${it.fitScore || 85}/100</strong></span>
                  <span>边界 ${fb.boundary ?? '-'}</span>
                  <span>TOP标杆 ${fb.topBenchmark ?? '-'}</span>
                  <span>技术复用 ${fb.techReuse ?? '-'}</span>
                  <span>规模 ${fb.marketScale ?? '-'}</span>
                  <span>品牌协同 ${fb.brandSynergy ?? '-'}</span>
                </div>

                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
                  <button type="button" class="btn-outline" data-open-detail="${esc(it.id)}" style="padding:5px 11px;font-size:12px;">展开完整 5 问定义卡 →</button>
                  <button type="button" class="btn-primary" data-jump-intent-concept="${esc(it.id)}" style="padding:5px 11px;font-size:12px;">★ 在意向库打开完整 PPT 概念卡 (a~j)</button>
                </div>
              </div>
            </div>
          </td>
        </tr>
      ` : '';

      return `
        <tr class="drill-row ${isExpanded ? 'is-open' : ''}" data-toggle-drill="${esc(it.id)}">
          <td>
            <div style="display:flex;align-items:center;gap:10px;">
              <img src="${esc(it.refProduct.image)}" alt="${esc(it.shortName)}" class="drill-thumb" loading="lazy" />
              <div style="min-width:0;">
                <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                  <strong class="drill-title">${highlightMatch(it.shortName || it.name)}</strong>
                  ${it.isP0Priority ? '<span class="p0-chip">🏆 P0</span>' : ''}
                  ${it.productRole ? `<span class="role-mini-chip">${esc(it.productRole)}</span>` : ''}
                </div>
                <div class="drill-subline">${highlightMatch(it.recommendReason || it.crispPitch)}</div>
              </div>
            </div>
          </td>
          <td>
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:3px;">
              <span class="b-tag ${brandLabel === '新赛道孵化' ? 'b-新赛道孵化' : ''}">${esc(brandLabel)}</span>
              <span class="tier-badge ${tMeta.cls}" style="font-size:10px;padding:1px 6px;">${esc(tMeta.short)}</span>
            </div>
            <div style="font-size:11.2px;color:var(--fg-muted);line-height:1.35;">${esc(it.opportunityTrackName)}</div>
          </td>
          <td>
            <div style="font-family:var(--font-mono);font-size:13px;font-weight:800;color:var(--primary);">规划 ¥${Number(it.recommendedPriceRMB || 0).toLocaleString()}</div>
            ${refUrl
              ? `<a href="${esc(refUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link" data-ref-link="1" style="font-size:11.2px;display:inline-block;margin-top:2px;">🔗 ${esc(it.refProduct.brandModel)} ↗</a>`
              : `<div style="font-size:11.2px;color:var(--fg-secondary);margin-top:2px;">${esc(it.refProduct.brandModel)}</div>`}
            <div style="font-size:10.8px;color:var(--fg-muted);font-family:var(--font-mono);">${esc((it.refProduct.priceDisplay || '').split('·')[0].trim())}</div>
          </td>
          <td>
            <div style="font-size:12px;font-weight:800;color:var(--fg);">${esc(it.market.headline)}</div>
            <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:3px;">
              ${marketLevelBadge(it.market.level)}
              <span style="font-size:10.8px;color:var(--ok);font-weight:700;">${esc(it.market.growthShort || '')}</span>
            </div>
            <div style="font-size:10.6px;color:var(--fg-muted);margin-top:2px;">${esc(it.market.tierBucket || '')}</div>
          </td>
          <td>
            <div style="display:flex;flex-direction:column;gap:4px;align-items:flex-start;">
              ${renderFitBadge(it.fitScore)}
              ${renderTechDiffBadge(it.techDifficulty)}
            </div>
          </td>
          <td style="text-align:right;white-space:nowrap;">
            <div style="display:flex;gap:5px;justify-content:flex-end;align-items:center;">
              <button type="button" class="intent-btn ${inIntent ? 'active' : ''}" data-toggle-intent="${esc(it.id)}" style="font-size:11px;padding:3px 8px;">
                ${inIntent ? '★ 已选' : '☆ 意向'}
              </button>
              <button type="button" class="drill-toggle-btn ${isExpanded ? 'open' : ''}" data-toggle-drill="${esc(it.id)}">
                ${isExpanded ? '▴ 收起' : '▾ 概念卡'}
              </button>
            </div>
          </td>
        </tr>
        ${detailRow}
      `;
    }).join('');

    return `
      ${heroBanner}
      <div class="drill-table-shell">
        <div class="drill-topbar">
          <span><strong>融合 v1.0 极简下探列表（共 ${filtered.length} 款 · 点击任意行平滑展开 PPT 概念卡与 3 步测算口径）</strong></span>
          <span style="font-size:11.5px;color:var(--fg-muted);">支持一键切换「卡片视角」看实拍大图或「11维全表」做横评</span>
        </div>
        <div style="overflow-x:auto;">
          <table class="drill-table">
            <thead>
              <tr>
                <th style="width:34%;">新品实拍 · 名称与一句话胜率</th>
                <th style="width:15%;">主品牌与赛道</th>
                <th style="width:18%;">规划价 vs TOP 对标原品</th>
                <th style="width:15%;">机会盘梯队与增速</th>
                <th style="width:10%;">匹配分 / 难度</th>
                <th style="width:8%;text-align:right;">操作</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  /* Strategic 6-Element Product Card (Card View) */
  function renderProductCard(item, opts) {
    const options = opts || {};
    const tMeta = TIER_META[item.tier] || TIER_META.MAIN;
    const inIntent = isInIntentPool(item.id);
    const inPk = state.pkList.includes(item.id);
    const shortPeriod = (item.periodLabel || '').replace('2026年', '');
    const mem = item.visualHammer?.memoryAnchor || {};
    const sibling = item.siblingProductId ? PRODUCT_MAP.get(item.siblingProductId) : null;
    const refUrl = getRefUrl(item);
    const refHost = getRefHost(refUrl);

    const brandBadges = item.tier === 'NEW_TRACK'
      ? `<span class="b-tag b-新赛道孵化">${esc(item.recommendedBrandLine || '新赛道孵化')}</span>`
      : `<span class="b-tag">${esc(item.primaryBrand || (item.brands || [])[0] || 'Ulike')}</span>`;

    const synergyHtml = (item.tier === 'EXT' && item.synergyAnchor)
      ? `<span class="synergy-tag">🔗 ${esc(item.synergyAnchor)}</span>`
      : (item.tier === 'RESERVE' && item.reserveSubType)
        ? `<span class="synergy-tag">${esc(item.reserveSubType)}</span>`
        : '';

    const growthDisplay = item.market?.growthShort || (item.market?.growth || '').split('；')[0];
    const angleTxt = item.spotlightAngle || item.editorAngle || '';
    const angleHtml = options.showAngle && angleTxt
      ? `<div class="angle-ribbon ${item.tier === 'NEW_TRACK' ? 'is-nt' : ''}">
           <span>${esc(angleTxt.startsWith('✦') ? angleTxt : '✦ ' + angleTxt)}</span>
           <span>${esc(item.primaryBrand || item.recommendedBrandLine || '')}</span>
         </div>`
      : '';

    const refBarHtml = refUrl
      ? `<a class="ref-price-bar ref-link-bar" href="${esc(refUrl)}" target="_blank" rel="noopener noreferrer" data-ref-link="1" title="新标签页打开对标参考品商品页：${esc(refUrl)}">
           <span class="ref-name-wrap">
             <span class="ref-name">🔗 对标原品：${highlightMatch(item.refProduct.brandModel)} ↗</span>
             ${refHost ? `<span class="ref-host">点击直达商品页 · ${esc(refHost)}</span>` : ''}
           </span>
           <span class="ref-price">${esc(item.refProduct.priceDisplay.split('·')[0].trim())}</span>
         </a>`
      : `<div class="ref-price-bar">
           <span class="ref-name">对标原品：${highlightMatch(item.refProduct.brandModel)}</span>
           <span class="ref-price">${esc(item.refProduct.priceDisplay.split('·')[0].trim())}</span>
         </div>`;

    return `
      <article class="p-card ${item.tier === 'NEW_TRACK' ? 'is-newtrack' : ''}" data-id="${esc(item.id)}">
        ${angleHtml}
        ${!angleHtml && item.signalUpgrade ? `<div class="signal-upgrade-strip">${esc(item.signalUpgrade)}</div>` : ''}
        <div class="p-media" data-open-detail="${esc(item.id)}">
          <div class="p-badges-top">
            <div class="p-badges-left">
              <span class="tier-badge ${tMeta.cls}">${esc(tMeta.short)}</span>
              ${renderFitBadge(item.fitScore)}
              <span class="period-chip">${esc(shortPeriod)}</span>
            </div>
            <button type="button" class="intent-btn ${inIntent ? 'active' : ''}" data-toggle-intent="${esc(item.id)}">
              ${inIntent ? '★ 已在意向库' : '☆ 加入意向库'}
            </button>
          </div>
          <img src="${esc(item.refProduct.image)}" alt="${esc(item.shortName || item.name)}" ${item.orderIndex <= 6 || options.showAngle ? '' : 'loading="lazy"'} />
          ${refBarHtml}
        </div>

        <div class="p-body">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
            <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
              ${brandBadges}
              ${renderTechDiffBadge(item.techDifficulty)}
              ${synergyHtml}
            </div>
            <span style="font-size:11.5px;font-weight:800;color:var(--primary);">
              ${marketLevelBadge(item.market.level)} ${esc(item.market.headline)}
            </span>
          </div>

          <div class="card-title-row">
            <h3 class="p-title" data-open-detail="${esc(item.id)}">${highlightMatch(item.shortName || item.name)}</h3>
            <span class="plan-price-badge">规划价 ¥${Number(item.recommendedPriceRMB || 0).toLocaleString()}</span>
          </div>
          <div class="card-fullname-sub">${highlightMatch(item.name)}</div>

          <div class="plain-pitch-box">
            <div class="reason-head-row">
              <strong>推荐理由</strong>
              ${item.recommendReasonTag ? `<span class="reason-dim-pill">${esc(item.recommendReasonTag)}</span>` : ''}
            </div>
            <div>${highlightMatch(item.recommendReason || item.crispPitch || item.categoryBreakthrough?.newSpecies)}</div>
          </div>

          <div class="p-audience-box">
            <strong style="color:var(--fg);">🎯 目标人群：</strong>${highlightMatch(item.targetAudience?.persona)}
          </div>

          ${mem.symbol ? `
            <div class="peach-hammer-box">
              <strong>🎬 ${highlightMatch(mem.symbol)}</strong>
              <span style="color:var(--fg-muted);margin-left:4px;">对应卖点：${highlightMatch(mem.sellingPoint)}</span>
            </div>
          ` : ''}

          ${sibling ? `
            <button type="button" class="sibling-mini-bar" data-open-detail="${esc(sibling.id)}" title="点击顺手查看同场景关联品详情">
              <div style="display:flex;align-items:center;gap:6px;min-width:0;">
                <img src="${esc(sibling.refProduct.image)}" alt="${esc(sibling.shortName)}" />
                <span style="line-height:1.35;"><strong>🔗 顺手看关联款：</strong>${esc(sibling.shortName)}（¥${Number(sibling.recommendedPriceRMB || 0).toLocaleString()}）</span>
              </div>
              <strong style="flex-shrink:0;">查看 →</strong>
            </button>
          ` : ''}

          <div class="p-footer">
            <label style="display:flex;align-items:center;gap:5px;font-size:11.5px;color:var(--fg-muted);cursor:pointer;">
              <input type="checkbox" data-toggle-pk="${esc(item.id)}" ${inPk ? 'checked' : ''} /> PK对比
            </label>
            <span style="font-size:11px;color:var(--fg-muted);flex:1;margin:0 8px;">${esc(growthDisplay)}</span>
            <button type="button" class="btn-detail" data-open-detail="${esc(item.id)}">定义卡 & 视觉锤 →</button>
          </div>
        </div>
      </article>
    `;
  }

  function renderWeeklySpotlightSection() {
    if (state.viewMode !== 'grid' || hasAnyActiveFilter()) return '';
    const picks = PRODUCTS.filter((p) => p.isWeeklySpotlight).slice(0, 3);
    if (!picks.length) return '';

    return `
      <section class="spot-section" aria-label="本周首排3大看点精选">
        <div class="spot-header">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="tier-badge tier-MAIN" style="font-size:11.5px;padding:2.5px 9px;">🔥 第3周首排精选 · 先看这 3 款不同角度的新做法</span>
            <span style="font-size:12px;color:var(--fg-muted);">主推旗舰占主位，同场景引流副品挂底部“顺手看”；往下继续按赛道浏览全库 ${PRODUCTS.length} 款</span>
          </div>
          <button type="button" class="uf-reset-link" data-toggle-spotlight="1" style="height:24px;">
            ${state.spotlightExpanded ? '收起首排精选 ▴' : '展开本周3款精选 ▾'}
          </button>
        </div>
        ${state.spotlightExpanded ? `
          <div class="product-grid">
            ${picks.map((p) => renderProductCard(p, { showAngle: true })).join('')}
          </div>
        ` : ''}
      </section>
    `;
  }

  function sortTableItems(items) {
    if (state.tableSortKey === 'default') return items;
    const copy = items.slice();
    const dir = state.tableSortDir === 'asc' ? 1 : -1;
    copy.sort((a, b) => {
      if (state.tableSortKey === 'market') {
        return ((Number(a.market?.numericRMB) || 0) - (Number(b.market?.numericRMB) || 0)) * dir;
      }
      if (state.tableSortKey === 'price') {
        return ((Number(a.recommendedPriceRMB) || 0) - (Number(b.recommendedPriceRMB) || 0)) * dir;
      }
      return 0;
    });
    return copy;
  }

  /* 11-Column Full-Spectrum List View with Dual-Axis Locked Sticky Header */
  function render11ColTable(filtered) {
    const isCompact = state.tableColPreset === 'compact';
    const sorted = sortTableItems(filtered);

    const sortInd = (key) => {
      if (state.tableSortKey !== key) return '<span class="sort-pill">⇅</span>';
      return `<span class="sort-pill">${state.tableSortDir === 'desc' ? '↓降序' : '↑升序'}</span>`;
    };

    const rows = sorted.map((it) => {
      const tMeta = TIER_META[it.tier] || TIER_META.MAIN;
      const inIntent = isInIntentPool(it.id);
      const ls = it.listSummary || {};
      const cb = it.categoryBreakthrough || {};
      const mem = it.visualHammer?.memoryAnchor || {};
      const shortDate = (it.periodLabel || '').replace('2026年', '');
      const brandLabel = it.primaryBrand || (it.tier === 'NEW_TRACK' ? '新赛道孵化' : (it.brands || []).join(' / '));

      return `
        <tr>
          <td class="col-frozen">
            <div style="display:flex;gap:9px;align-items:flex-start;">
              <img src="${esc(it.refProduct.image)}" alt="${esc(it.shortName)}" data-open-detail="${esc(it.id)}"
                   style="width:42px;height:42px;object-fit:contain;background:#fff;border:1px solid var(--border);border-radius:7px;padding:2px;cursor:pointer;flex-shrink:0;" />
              <div style="min-width:0;">
                <div style="font-weight:800;color:var(--fg);cursor:pointer;line-height:1.34;margin-bottom:3px;" data-open-detail="${esc(it.id)}">
                  ${highlightMatch(it.shortName || it.name)}
                </div>
                <div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;">
                  <span class="tier-badge ${tMeta.cls}" style="font-size:10px;padding:1px 6px;">${esc(tMeta.short)}</span>
                  ${renderFitBadge(it.fitScore)}
                  <span style="font-size:10.5px;color:var(--fg-muted);">${esc(shortDate)}</span>
                  <button type="button" class="intent-btn ${inIntent ? 'active' : ''}" data-toggle-intent="${esc(it.id)}" style="font-size:10px;padding:1px 6px;">
                    ${inIntent ? '★意向' : '☆加入'}
                  </button>
                </div>
              </div>
            </div>
          </td>
          <td>
            <div style="font-weight:700;color:var(--fg);margin-bottom:3px;">${esc(brandLabel)} ${renderTechDiffBadge(it.techDifficulty)}</div>
            <div style="font-family:var(--font-mono);font-size:12px;font-weight:800;color:var(--primary);margin-bottom:3px;">规划价 ¥${Number(it.recommendedPriceRMB || 0).toLocaleString()}</div>
            <div style="font-size:11px;color:var(--fg-muted);">${esc(it.opportunityTrackName)}</div>
          </td>
          <td>
            ${(() => {
              const rUrl = getRefUrl(it);
              return rUrl
                ? `<a href="${esc(rUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link" data-ref-link="1" style="display:inline-block;margin-bottom:3px;">🔗 ${esc(it.refProduct.brandModel)} ↗</a>`
                : `<div style="font-weight:700;color:var(--fg);margin-bottom:3px;">${esc(it.refProduct.brandModel)}</div>`;
            })()}
            <div style="font-family:var(--font-mono);font-size:11.5px;color:var(--primary);font-weight:700;margin-bottom:3px;">${esc(it.refProduct.priceDisplay)}</div>
            <div style="font-size:11px;color:var(--fg-secondary);">${esc(it.market.headline)}</div>
          </td>
          <td>
            ${it.recommendReasonTag ? `<div style="margin-bottom:4px;"><span class="reason-dim-pill">${esc(it.recommendReasonTag)}</span></div>` : ''}
            <div>${highlightMatch(it.recommendReason || it.crispPitch || ls.recommendReason)}</div>
          </td>
          ${isCompact ? '' : `<td><span class="tech-pill">${esc(it.primaryTechType)}</span><div style="margin-top:4px;font-size:11.5px;">${esc(it.subCategory)}</div></td>`}
          ${isCompact ? '' : `<td>${esc(ls.designAndUsage)}</td>`}
          <td>${esc(ls.targetAudienceShort)}</td>
          <td>
            <div style="font-weight:700;color:var(--primary);margin-bottom:3px;">🎬 ${esc(mem.symbol)}</div>
            <div style="font-size:11.5px;color:var(--fg-secondary);">${esc(mem.sellingPoint)}</div>
          </td>
          <td>
            <div style="font-weight:800;color:var(--ok);margin-bottom:3px;">${esc(ls.growthRate)}</div>
            <div style="font-size:11px;color:var(--fg-muted);">可切盘 ≈${esc(it.market.numericRMB)} 亿¥ · ${esc(it.market.tierBucket || '')}</div>
          </td>
          ${isCompact ? '' : `<td><span class="rec-pill rec-协同推荐">${esc(ls.userDemandLevel)}</span><div style="margin-top:4px;font-size:11.5px;">${esc(ls.userDemandNote)}</div></td>`}
          <td>
            <div style="font-weight:700;color:var(--primary);margin-bottom:3px;">新物种：${esc(cb.newSpecies)}</div>
            <div style="font-size:11px;color:var(--fg-muted);">技术攻克：${esc(it.techToCrack)}</div>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="full-table-shell" id="catalog-list-shell">
        <div style="padding:9px 14px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;background:var(--surface-subtle);">
          <span style="font-size:12px;color:var(--fg-secondary);">
            <strong>11 维全景比品总表（下滑表头永久置顶 + 首列商品图横向冻结）</strong> · 点击「规划价 / 增速规模」列头支持一键排序
          </span>
          <div style="display:flex;align-items:center;gap:8px;">
            <div class="uf-seg">
              <button type="button" class="uf-seg-btn ${!isCompact ? 'active' : ''}" data-col-preset="full">11列全维</button>
              <button type="button" class="uf-seg-btn ${isCompact ? 'active' : ''}" data-col-preset="compact">8列精简</button>
            </div>
          </div>
        </div>
        <div class="full-table-scroll" id="catalog-table-scroll">
          <table class="full-table" id="catalog-full-table">
            <thead>
              <tr>
                <th class="col-frozen" style="min-width:265px;">📌 冻结首列：机会新品（${sorted.length}款）</th>
                <th style="min-width:170px;">
                  <button type="button" class="sort-th-btn" data-table-sort="price">主品牌 & 我方规划价 ${sortInd('price')}</button>
                </th>
                <th style="min-width:185px;">对标标杆原品 & 直达链接</th>
                <th style="min-width:235px;">推荐理由 & 核心胜率</th>
                ${isCompact ? '' : '<th style="min-width:140px;">技术底座 & 品类</th>'}
                ${isCompact ? '' : '<th style="min-width:205px;">设计形态与使用说明</th>'}
                <th style="min-width:185px;">核心目标人群</th>
                <th style="min-width:195px;">🎬 记忆点营销可视化</th>
                <th style="min-width:140px;">
                  <button type="button" class="sort-th-btn" data-table-sort="market">增速 & 可切规模 ${sortInd('market')}</button>
                </th>
                ${isCompact ? '' : '<th style="min-width:155px;">用户需求强弱</th>'}
                <th style="min-width:240px;">品类破界新物种 & 工程攻克点</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
      <div id="list-sticky-thead-dock" class="sticky-thead-dock"></div>
    `;
  }

  function syncListStickyHeader() {
    if (typeof document === 'undefined') return;
    const dock = document.getElementById('list-sticky-thead-dock');
    const scrollWrap = document.getElementById('catalog-table-scroll');
    const table = document.getElementById('catalog-full-table');
    if (!dock || !scrollWrap || !table || !table.querySelector || state.workspace !== 'catalog' || state.viewMode !== 'table') {
      if (dock && dock.classList) dock.classList.remove('visible');
      return;
    }

    const thead = table.querySelector('thead');
    const tbody = table.querySelector('tbody');
    if (!thead || !tbody) return;

    const topbar = document.querySelector('.topbar');
    const stickyBar = document.getElementById('global-sticky-bar');
    const topbarBottom = topbar ? topbar.getBoundingClientRect().bottom : 60;
    const stickyVisible = Boolean(stickyBar && stickyBar.classList.contains('visible'));
    const stickyBarH = stickyVisible ? (stickyBar.offsetHeight || stickyBar.getBoundingClientRect().height || 0) : 0;
    const lockTop = Math.max(0, Math.floor(topbarBottom + stickyBarH) - 2);

    const theadRect = thead.getBoundingClientRect();
    const tbodyRect = tbody.getBoundingClientRect();
    const wrapRect = scrollWrap.getBoundingClientRect();

    const shouldShow = theadRect.top < lockTop && tbodyRect.bottom > lockTop + 48;
    if (!shouldShow) {
      dock.classList.remove('visible');
      return;
    }

    const origThs = Array.from(thead.querySelectorAll('th'));
    const totalW = Math.round(table.getBoundingClientRect().width);
    const firstTh = origThs[0];
    const firstW = firstTh ? Math.round(firstTh.getBoundingClientRect().width) : 265;
    const thHtml = origThs.map((th) => {
      const w = Math.round(th.getBoundingClientRect().width);
      const cls = th.classList.contains('col-frozen') ? ' class="col-frozen"' : '';
      return `<th${cls} style="width:${w}px;min-width:${w}px;max-width:${w}px;">${th.innerHTML}</th>`;
    }).join('');

    dock.style.top = `${lockTop}px`;
    dock.style.left = `${Math.round(wrapRect.left)}px`;
    dock.style.width = `${Math.round(wrapRect.width)}px`;

    const sig = `${origThs.length}|${state.tableSortKey}|${state.tableSortDir}|${totalW}|${firstW}`;
    if (dock.getAttribute('data-sig') !== sig) {
      dock.setAttribute('data-sig', sig);
      const frozenHtml = firstTh
        ? `<div class="sticky-thead-frozen" style="width:${firstW}px;">${firstTh.innerHTML}</div>`
        : '';
      dock.innerHTML = `${frozenHtml}<div class="sticky-thead-inner" style="width:${totalW}px;"><table><thead><tr>${thHtml}</tr></thead></table></div>`;
    }
    const inner = dock.querySelector('.sticky-thead-inner');
    if (inner) {
      inner.style.transform = `translateX(${-scrollWrap.scrollLeft}px)`;
    }
    dock.classList.add('visible');
  }

  function renderResultsBodyHtml(filtered) {
    if (!filtered.length) {
      return `
        <div class="panel-card" style="text-align:center;padding:52px 20px;">
          <div style="font-size:17px;font-weight:800;margin-bottom:6px;">当前组合筛选条件下暂无匹配新品</div>
          <p style="color:var(--fg-muted);margin-bottom:14px;">请调整筛选条件，或一键恢复全部 ${PRODUCTS.length} 款机会新品。</p>
          <button type="button" class="btn-primary" id="btn-empty-reset">↺ 重置全部筛选</button>
        </div>
      `;
    }

    if (state.viewMode === 'drill_list') {
      return renderDrillListView(filtered);
    }

    if (state.viewMode === 'table') {
      return render11ColTable(filtered);
    }

    const spotlightHtml = renderWeeklySpotlightSection();

    if (state.catalogLens === 'opp_track') {
      const oppTracks = BUNDLE.taxonomy?.opportunityTracks || [];
      const tracksToShow = state.selectedOppTrackId !== 'ALL'
        ? oppTracks.filter((t) => t.id === state.selectedOppTrackId)
        : oppTracks;

      const sections = tracksToShow.map((trk) => {
        const itemsInTrack = filtered.filter((p) => p.opportunityTrackId === trk.id);
        if (!itemsInTrack.length) return '';
        return `
          <div style="margin-bottom:18px;">
            ${renderTrackOpportunityHeroCard(trk, itemsInTrack)}
            <div class="product-grid">${itemsInTrack.map((p) => renderProductCard(p)).join('')}</div>
          </div>
        `;
      }).join('');
      return spotlightHtml + (sections || `<div class="product-grid">${filtered.map((p) => renderProductCard(p)).join('')}</div>`);
    }

    if (state.catalogLens === 'brand_camp') {
      const bps = BUNDLE.taxonomy?.brandProfiles || [];
      const sections = bps.map((bp) => {
        const itemsInBrand = bp.camp === 'existing'
          ? filtered.filter((p) => p.primaryBrand === bp.id || (p.brands || []).includes(bp.id))
          : filtered.filter((p) => p.recommendedBrandLine === bp.id);
        if (!itemsInBrand.length) return '';
        return `
          <div style="margin-bottom:18px;">
            ${renderBrandOpportunityHeroCard(bp, itemsInBrand)}
            <div class="product-grid">${itemsInBrand.map((p) => renderProductCard(p)).join('')}</div>
          </div>
        `;
      }).join('');
      return spotlightHtml + (sections || `<div class="product-grid">${filtered.map((p) => renderProductCard(p)).join('')}</div>`);
    }

    return spotlightHtml + `<div class="product-grid">${filtered.map((p) => renderProductCard(p)).join('')}</div>`;
  }

  function openPrelaunchModal() {
    const backdrop = document.getElementById('prelaunch-modal-backdrop');
    const mount = document.getElementById('prelaunch-modal-mount');
    if (!backdrop || !mount) return;
    const list = BUNDLE.prelaunchWatchlist || BUNDLE.industryIntel?.prelaunchWatchlist || [];
    mount.innerHTML = `
      <div style="font-size:12.5px;color:var(--fg-secondary);margin-bottom:14px;line-height:1.55;">
        以下前沿物种目前仍处于海外众筹、CES 样机或临床专利期，尚未正式规模上市；系统按 <strong>12/14 会议纪要要求每周核查其量产上市状态</strong>，一旦量产发售价落地即自动转入机会新品总库。
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;">
        ${list.map((it, idx) => `
          <div class="panel-card" style="padding:14px 16px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:6px;">
              <div>
                <span class="tier-badge tier-NEW_TRACK" style="margin-right:6px;">前沿追踪 0${idx + 1}</span>
                <strong style="font-size:14.5px;color:var(--fg);">${esc(it.name)}</strong>
              </div>
              <span class="period-chip">最近核查：${esc(it.lastChecked || '2026-12-14')}</span>
            </div>
            <div style="font-size:12.5px;color:var(--fg-secondary);line-height:1.55;margin-bottom:8px;">${esc(it.reason)}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;font-size:11.8px;color:var(--fg-muted);">
              <span>预计上市窗口：<strong style="color:var(--primary);">${esc(it.expectedLaunch)}</strong> · 状态：${esc(it.verifyStatus)}</span>
              ${it.sourceUrl ? `<a href="${esc(it.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link">🔗 信源：${esc(it.sourceName || '外部信源')} ↗</a>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    `;
    backdrop.classList.add('open');
  }

  function closePrelaunchModal() {
    document.getElementById('prelaunch-modal-backdrop')?.classList.remove('open');
  }

  function bindTableHorizontalScrollSync() {
    const scrollWrap = document.getElementById('catalog-table-scroll');
    if (scrollWrap && scrollWrap.dataset && !scrollWrap.dataset.syncBound) {
      scrollWrap.dataset.syncBound = '1';
      scrollWrap.addEventListener('scroll', syncListStickyHeader, { passive: true });
    }
  }

  function renderCatalogSearchResultsOnly() {
    const filtered = filterCatalogProducts();
    state.currentFilteredIds = filtered.map((p) => p.id);

    const resultsSlot = document.getElementById('catalog-results-mount');
    if (resultsSlot) {
      resultsSlot.innerHTML = renderResultsBodyHtml(filtered);
      bindTableHorizontalScrollSync();
    }

    const totalPoolRMB = filtered.reduce((acc, p) => acc + (Number(p.market?.numericRMB) || 0), 0).toFixed(1);
    document.querySelectorAll('[data-catalog-hit-badge]').forEach((el) => {
      el.innerHTML = `命中 <strong style="color:var(--fg);">${filtered.length}</strong> 款 · 可切盘 <strong style="color:var(--primary);">≈${totalPoolRMB}亿¥</strong>`;
    });
    document.querySelectorAll('[data-sticky-hit-count]').forEach((el) => {
      el.innerHTML = `命中 <strong style="color:var(--primary);">${filtered.length}</strong> / ${PRODUCTS.length} 款`;
    });

    const stickyCrumbsSlot = document.querySelector('[data-sticky-crumbs]');
    if (stickyCrumbsSlot) {
      const crumbs = App.getActiveFilterBreadcrumbs();
      stickyCrumbsSlot.innerHTML = crumbs.length
        ? crumbs.map((c) => `<span class="sticky-crumb">${esc(c.label)}<button type="button" data-clear-single="${esc(c.key)}" title="移除该筛选">✕</button></span>`).join('')
          + `<button type="button" class="uf-reset-link" id="btn-sticky-reset" style="height:22px;font-size:11px;">清空</button>`
        : `<span style="font-size:11.5px;color:var(--fg-muted);">全部 ${PRODUCTS.length} 款机会新品</span>`;
    }

    const activeEl = document.activeElement;
    document.querySelectorAll('input[data-global-search-input], input[data-sticky-search-input]').forEach((inp) => {
      if (inp !== activeEl && inp.value !== state.search) inp.value = state.search;
    });
    syncListStickyHeader();
  }

  function renderCatalogWorkspace() {
    const activeEl = document.activeElement;
    const focusRole = activeEl && activeEl.getAttribute
      ? (activeEl.getAttribute('data-global-search-input') ? 'global-search'
        : activeEl.getAttribute('data-sticky-search-input') ? 'sticky-search' : null)
      : null;
    const selStart = focusRole ? activeEl.selectionStart : null;
    const selEnd = focusRole ? activeEl.selectionEnd : null;

    const filtered = filterCatalogProducts();
    state.currentFilteredIds = filtered.map((p) => p.id);

    renderGlobalStickyBar(filtered);

    const root = document.getElementById('catalog-workspace-root');
    if (!root) return;

    root.innerHTML = `
      ${renderStrategicZonesHeader()}
      ${renderUnifiedFilterConsole(filtered, false)}
      ${renderMacroOverview(filtered)}
      <div id="catalog-results-mount">${renderResultsBodyHtml(filtered)}</div>
    `;

    bindTableHorizontalScrollSync();
    syncListStickyHeader();

    if (focusRole) {
      const selector = focusRole === 'sticky-search'
        ? 'input[data-sticky-search-input="1"]'
        : 'input[data-global-search-input="1"]';
      const nextInp = document.querySelector(selector);
      if (nextInp) {
        nextInp.focus({ preventScroll: true });
        try { if (selStart != null) nextInp.setSelectionRange(selStart, selEnd); } catch (e) {}
      }
    }
  }

  App.filterCatalogProducts = filterCatalogProducts;
  App.renderProductCard = renderProductCard;
  App.renderCatalogSearchResultsOnly = renderCatalogSearchResultsOnly;
  App.renderCatalogWorkspace = renderCatalogWorkspace;
  App.syncListStickyHeader = syncListStickyHeader;
  App.openPrelaunchModal = openPrelaunchModal;
  App.closePrelaunchModal = closePrelaunchModal;
})(typeof window !== 'undefined' ? window : globalThis);
