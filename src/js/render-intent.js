/* ==========================================================================
   Ulike Hub v3.0 — Workspace 2: Standalone Intent Pool, Sample Teardown & Graveyard
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { PRODUCTS, TIER_META, STAGE_META, state, esc, getStage, isInIntentPool, marketLevelBadge } = App;

  function renderIntentWorkspace() {
    const poolAll = PRODUCTS.filter((p) => isInIntentPool(p.id));
    const archivedAll = PRODUCTS.filter((p) => getStage(p.id) === 'archived');

    const stageTabs = [
      { id: 'ALL_POOL', label: '★ 全部在研意向池', count: poolAll.length },
      { id: 'intent', label: '待评估意向品', count: PRODUCTS.filter((p) => getStage(p.id) === 'intent').length },
      { id: 'sample', label: '📦 已买样拆机实测', count: PRODUCTS.filter((p) => getStage(p.id) === 'sample').length },
      { id: 'approved', label: '✅ 正式立项推进', count: PRODUCTS.filter((p) => getStage(p.id) === 'approved').length },
      { id: 'archived', label: '🗄 淘汰避坑记忆库', count: archivedAll.length }
    ];

    const stageHtml = stageTabs.map((t) => `
      <button type="button" class="role-tab ${state.intentStageFilter === t.id ? 'active' : ''}" data-intent-stage="${esc(t.id)}">
        ${esc(t.label)} (${t.count})
      </button>
    `).join('');
    document.getElementById('intent-stage-tabs').innerHTML = stageHtml;

    const baseItems = state.intentStageFilter === 'ALL_POOL'
      ? poolAll
      : PRODUCTS.filter((p) => getStage(p.id) === state.intentStageFilter);

    const brands = ['ALL', 'Ulike', '极萌', '金茉', '术原', '新赛道孵化'];
    document.getElementById('intent-brand-strip').innerHTML = brands.map((b) => {
      const cnt = b === 'ALL' ? baseItems.length : baseItems.filter((it) => (it.brands || []).includes(b)).length;
      const label = b === 'ALL' ? '全部品牌/赛道' : (b === '新赛道孵化' ? '🌟 新赛道孵化' : `${b} 适配项`);
      return `
        <button type="button" class="tier-card ${state.intentBrandFilter === b ? 'active' : ''}" data-intent-brand="${esc(b)}">
          <div class="tier-card-top"><span class="tier-label">${esc(label)}</span><span class="tier-num">${cnt}</span></div>
          <div class="tier-desc">${b === 'ALL' ? '点击按品牌过滤立项清单' : '含主落位与跨品牌协同'}</div>
        </button>
      `;
    }).join('');

    const visible = state.intentBrandFilter === 'ALL'
      ? baseItems
      : baseItems.filter((it) => (it.brands || []).includes(state.intentBrandFilter));

    state.currentFilteredIds = visible.map((i) => i.id);
    const mount = document.getElementById('intent-mount');

    if (!visible.length) {
      mount.innerHTML = `
        <div class="panel-card" style="text-align:center;padding:52px 20px;">
          <div style="font-size:16px;font-weight:700;margin-bottom:6px;">当前阶段/品牌下暂无记录</div>
          <p style="color:var(--fg-muted);">可在总库点击卡片右上角「☆ 加入意向库」，或在下方卡片切换「买样拆机 / 正式立项 / 淘汰避坑」阶段。</p>
        </div>`;
      return;
    }

    mount.innerHTML = `<div class="product-grid">${visible.map((item) => {
      const tMeta = TIER_META[item.tier] || TIER_META.S;
      const curStage = getStage(item.id);
      const sm = state.samples[item.id] || {};
      const noteVal = state.notes[item.id] || '';
      const brandTags = (item.brands || []).map((b) => `<span class="b-tag b-${esc(b)}">${esc(b)}</span>`).join(' ');

      return `
        <article class="p-card">
          <div class="p-media" data-open-detail="${esc(item.id)}">
            <div class="p-badges-top">
              <span class="tier-badge ${tMeta.cls}">${esc(tMeta.short)}</span>
              <span class="period-chip">${esc(STAGE_META[curStage]?.label || '')}</span>
            </div>
            <img src="${esc(item.refProduct.image)}" alt="${esc(item.name)}" loading="lazy" />
            <div class="ref-price-bar">
              <span class="ref-name">${esc(item.refProduct.brandModel)}</span>
              <span class="ref-price">${esc(item.refProduct.priceDisplay.split('·')[0])}</span>
            </div>
          </div>
          <div class="p-body">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <div>${brandTags}</div>
              <span style="font-size:11.5px;font-weight:700;">${marketLevelBadge(item.market.level)} ${esc(item.market.headline)}</span>
            </div>
            <h3 class="p-title" data-open-detail="${esc(item.id)}">${esc(item.name)}</h3>

            <!-- 4-Stage Pipeline & Sample Teardown Controls -->
            <div style="background:var(--surface-subtle);border:1px solid var(--border);border-radius:9px;padding:9px 10px;display:flex;flex-direction:column;gap:7px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;">
                <span style="font-weight:700;color:var(--fg-secondary);">立项流转阶段：</span>
                <select class="f-select" data-stage-select="${esc(item.id)}" style="font-weight:700;">
                  <option value="intent" ${curStage === 'intent' ? 'selected' : ''}>★ 待评估意向品</option>
                  <option value="sample" ${curStage === 'sample' ? 'selected' : ''}>📦 已买样拆机实测</option>
                  <option value="approved" ${curStage === 'approved' ? 'selected' : ''}>✅ 正式立项推进</option>
                  <option value="archived" ${curStage === 'archived' ? 'selected' : ''}>🗄 淘汰避坑归档</option>
                  <option value="none">✕ 移出意向库</option>
                </select>
              </div>

              ${curStage === 'archived' ? `
                <div style="display:flex;gap:6px;align-items:center;font-size:11.5px;">
                  <span style="color:var(--danger);font-weight:700;white-space:nowrap;">避坑原因：</span>
                  <select class="f-select" data-archive-reason="${esc(item.id)}" style="flex:1;">
                    <option value="法规三类证卡死" ${sm.archiveReason === '法规三类证卡死' ? 'selected' : ''}>法规三类证卡死</option>
                    <option value="真机实测体感/效果差" ${sm.archiveReason === '真机实测体感/效果差' ? 'selected' : ''}>真机实测体感/效果差</option>
                    <option value="核心结构专利封锁" ${sm.archiveReason === '核心结构专利封锁' ? 'selected' : ''}>核心结构专利封锁</option>
                    <option value="BOM成本高/ROI不足" ${sm.archiveReason === 'BOM成本高/ROI不足' ? 'selected' : ''}>BOM成本高/ROI不足</option>
                  </select>
                </div>
              ` : `
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                  <input type="text" class="f-select" data-sample-bom="${esc(item.id)}" value="${esc(sm.bom || '')}" placeholder="拆机预估BOM (如 ¥165)" />
                  <input type="text" class="f-select" data-sample-score="${esc(item.id)}" value="${esc(sm.score || '')}" placeholder="真机体感分 (如 8.8/10)" />
                </div>
              `}

              <textarea rows="2" class="f-select" style="width:100%;resize:none;" data-note-id="${esc(item.id)}" placeholder="立项负责人、买样单号、专利或用研跟进备注…">${esc(noteVal)}</textarea>
            </div>

            <div class="p-footer">
              <span style="font-size:11.5px;color:var(--fg-muted);">${esc(item.dualCompliance.slice(0, 20))}</span>
              <button type="button" class="btn-detail" data-open-detail="${esc(item.id)}">查看定义卡 →</button>
            </div>
          </div>
        </article>
      `;
    }).join('')}</div>`;
  }

  function exportIntentCSV() {
    const items = PRODUCTS.filter((it) => isInIntentPool(it.id));
    if (!items.length) {
      App.showToast('当前在研意向池为空，请先选入意向新品');
      return;
    }
    const headers = [
      '序号', '期数', '立项阶段', '战略层级', '机会新品名称', '适配品牌/赛道', '所属二级品类',
      '6大技术类型', '参考标杆原品', '参考售价', '市场规模口径', '市场规模', '增速',
      '推荐程度', '品类破界新物种方向', '预估BOM', '真机体感分', '跟进备注'
    ];
    const rows = items.map((it, idx) => {
      const sm = state.samples[it.id] || {};
      return [
        idx + 1,
        it.periodLabel,
        STAGE_META[getStage(it.id)]?.label || '',
        TIER_META[it.tier]?.label || it.tier,
        it.name,
        (it.brands || []).join('/'),
        it.subCategory,
        it.primaryTechType,
        it.refProduct?.brandModel || '',
        it.refProduct?.priceDisplay || '',
        it.market?.level || '',
        it.market?.headline || '',
        it.market?.growth || '',
        it.recommendDegree,
        it.categoryBreakthrough?.newSpecies || '',
        sm.bom || '',
        sm.score || '',
        state.notes[it.id] || ''
      ];
    });
    const csv = '\uFEFF' + [headers, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `ulike_intent_pool_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}_v3.0.csv`;
    a.click();
    App.showToast(`已导出 ${items.length} 款在研意向新品 CSV 清单`);
  }

  function exportIntentMarkdown() {
    const items = PRODUCTS.filter((it) => isInIntentPool(it.id));
    if (!items.length) {
      App.showToast('当前在研意向池为空，请先选入意向新品');
      return;
    }
    const lines = [
      `# 由莱集团 · 意向新品立项评审简报（共 ${items.length} 款）`,
      `> 导出日期：${new Date().toISOString().slice(0, 10)} ｜ 版本：v3.0.0`,
      ''
    ];
    items.forEach((it, idx) => {
      const sm = state.samples[it.id] || {};
      lines.push(`## ${idx + 1}. [${ STAGE_META[getStage(it.id)]?.label }] ${it.name}（${it.brands.join('/')}）`);
      lines.push(`- **期数与分类**：${it.periodLabel} ｜ ${it.subCategory} ｜ ${it.primaryTechType}`);
      lines.push(`- **对标原品与售价**：${it.refProduct?.brandModel}（${it.refProduct?.priceDisplay}）`);
      lines.push(`- **市场规模（${it.market?.level}）**：${it.market?.headline} ｜ ${it.market?.revenueTarget}`);
      lines.push(`- **品类破界新物种定义**：${it.categoryBreakthrough?.newSpecies}`);
      lines.push(`- **直播间10秒实验**：${it.visualHammer?.liveExperiment}`);
      if (sm.bom || sm.score) lines.push(`- **买样实测**：预估BOM ${sm.bom || '待填'} ｜ 体感评分 ${sm.score || '待填'}`);
      if (state.notes[it.id]) lines.push(`- **跟进备注**：${state.notes[it.id]}`);
      lines.push('');
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' }));
    a.download = `ulike_intent_brief_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}_v3.0.md`;
    a.click();
    App.showToast(`已导出 ${items.length} 款意向新品 Markdown 评审简报`);
  }

  App.renderIntentWorkspace = renderIntentWorkspace;
  App.exportIntentCSV = exportIntentCSV;
  App.exportIntentMarkdown = exportIntentMarkdown;
})(typeof window !== 'undefined' ? window : globalThis);
