/* ==========================================================================
   Ulike Hub v3.1 — Workspace 2: Intent Deepening Workbench (4-in-1 PRD,
   Differentiation, "Shaving a Peach" Visual Metaphor Hammer & Tech-to-Crack)
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { PRODUCTS, PRODUCT_MAP, TIER_META, STAGE_META, state, esc, getStage, isInIntentPool, marketLevelBadge } = App;

  async function fetchImageAsBase64(url) {
    try {
      const resp = await fetch(url);
      if (!resp.ok) return url;
      const blob = await resp.blob();
      return await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result || url);
        reader.onerror = () => resolve(url);
        reader.readAsDataURL(blob);
      });
    } catch (e) {
      return url;
    }
  }

  async function exportSinglePrdProposalHtml(productId) {
    const item = PRODUCT_MAP.get(productId);
    if (!item) return;
    const edit = state.prdEdits[item.id] || {};
    const sm = state.samples[item.id] || {};
    const mem = item.visualHammer?.memoryAnchor || {};
    const imgDataUri = await fetchImageAsBase64(item.refProduct?.image || '');

    const prdSpecies = edit.newSpecies || item.categoryBreakthrough?.newSpecies || '';
    const diffInnovation = edit.afterInnovation || item.definitionCard?.uxIteration?.afterInnovation || '';
    const memSymbol = edit.memSymbol || mem.symbol || '';
    const memPoint = edit.memPoint || mem.sellingPoint || '';
    const memAnalogy = edit.memAnalogy || mem.vividAnalogy || '';

    const html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"/>
<title>由莱立项提案卡_${esc(item.name)}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;background:#F1F4F9;color:#121620;padding:28px;line-height:1.55;}
  .sheet{max-width:960px;margin:0 auto;background:#fff;border:1px solid #CBD5E1;border-radius:16px;overflow:hidden;box-shadow:0 12px 32px rgba(15,23,42,.08);}
  .hdr{background:linear-gradient(135deg,#9E1B5E 0%,#4C1D95 100%);color:#fff;padding:22px 26px;display:flex;justify-content:space-between;align-items:center;gap:16px;}
  .body{padding:22px 26px;display:flex;flex-direction:column;gap:16px;}
  .hero{display:grid;grid-template-columns:160px 1fr;gap:18px;align-items:center;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:14px;}
  .hero img{width:148px;height:148px;object-fit:contain;background:#fff;border:1px solid #E2E8F0;border-radius:10px;padding:8px;}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px;}
  .box{border:1px solid #E2E8F0;border-radius:11px;padding:13px 15px;background:#F8FAFC;font-size:13px;}
  .box h4{font-size:13.5px;margin-bottom:6px;color:#9E1B5E;}
  .peach{background:#FCEEF5;border:1px solid #F5C2DC;border-radius:11px;padding:13px 16px;}
  .tag{display:inline-block;padding:2px 9px;border-radius:99px;font-size:11.5px;font-weight:700;background:rgba(255,255,255,.2);margin-right:6px;}
</style></head><body>
  <div class="sheet">
    <div class="hdr">
      <div>
        <div style="font-size:12px;opacity:.9;margin-bottom:4px;">由莱集团 · 意向新品立项概念 PRD & 营销视觉锤提案卡</div>
        <h1 style="font-size:20px;font-weight:900;">${esc(item.name)}</h1>
      </div>
      <div style="text-align:right;font-size:12px;">
        <span class="tag">${esc(STAGE_META[getStage(item.id)]?.label || '意向品')}</span>
        <div style="margin-top:4px;">落位：${esc(item.recommendedBrandLine || (item.brands || []).join('/'))}</div>
      </div>
    </div>
    <div class="body">
      <div class="hero">
        <img src="${imgDataUri}" alt="${esc(item.name)}" />
        <div style="font-size:13px;display:flex;flex-direction:column;gap:5px;">
          <div><strong>所属机会赛道：</strong>${esc(item.opportunityTrackName)}（${esc(item.subCategory)} · ${esc(item.primaryTechType)}）</div>
          <div><strong>对标标杆原品与实价：</strong>${esc(item.refProduct?.brandModel)} ｜ <strong style="color:#9E1B5E;">${esc(item.refProduct?.priceDisplay)}</strong></div>
          <div><strong>机会盘规模（${esc(item.market?.level)}）：</strong><strong>${esc(item.market?.headline)}</strong>（${esc(item.market?.growth)}）</div>
          <div><strong>1亿+商业营收测算：</strong>${esc(item.market?.revenueTarget)}</div>
          <div><strong>目标人群画像：</strong>${esc(item.targetAudience?.persona)}</div>
        </div>
      </div>

      <div class="peach">
        <div style="font-size:14px;margin-bottom:4px;">
          <strong style="color:#8F1D58;">🎬 宣传可视化记忆锚点：${esc(memSymbol)}</strong>
          <span style="color:#64748B;font-size:12.5px;margin-left:8px;">对应卖点：${esc(memPoint)}</span>
        </div>
        <div style="font-size:13px;color:#1E293B;">${esc(memAnalogy)}</div>
      </div>

      <div class="grid2">
        <div class="box">
          <h4>📐 01 · 产品定义卡 / 轻量 PRD 雏形</h4>
          <p><strong>破界物种定义：</strong>${esc(prdSpecies)}</p>
          <p style="margin-top:6px;"><strong>硬件 ID 与耗材闭环：</strong>${esc(item.definitionCard?.idAndConsumable)}</p>
          <p style="margin-top:6px;"><strong>拟定定价与首发渠道：</strong>${esc(item.definitionCard?.pricingAndChannel)}</p>
        </div>
        <div class="box">
          <h4>✦ 02 · 差异化卖点（竞品槽点 vs 由莱重构）</h4>
          <p style="color:#B91C1C;"><strong>✕ 现有方案痛点：</strong>${esc(item.definitionCard?.uxIteration?.beforePain)}</p>
          <p style="color:#15803D;margin-top:6px;"><strong>✓ 由莱微创新迭代：</strong>${esc(diffInnovation)}</p>
        </div>
        <div class="box">
          <h4>🔨 03 · 黄金前3秒钩子 & 10秒直播极端实验</h4>
          <p><strong>前3秒痛点画面：</strong>${esc(item.visualHammer?.threeSecHook)}</p>
          <p style="margin-top:6px;"><strong>10秒直播对比实验：</strong>${esc(item.visualHammer?.liveExperiment)}</p>
        </div>
        <div class="box">
          <h4>⚙ 04 · 待攻克工程技术点 & 买样拆机进度</h4>
          <p><strong>核心工程攻克点：</strong>${esc(item.techToCrack)}</p>
          <p style="margin-top:6px;"><strong>双轨合规路径：</strong>${esc(item.dualCompliance)}</p>
          <p style="margin-top:6px;"><strong>拆机实测记录：</strong>预估 BOM ${esc(sm.bom || '待填')} ｜ 体感分 ${esc(sm.score || '待填')} ${state.notes[item.id] ? '｜ 备注：' + esc(state.notes[item.id]) : ''}</p>
        </div>
      </div>
    </div>
  </div>
</body></html>`;

    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8;' }));
    a.download = `ulike_prd_proposal_${item.id}_v4.0.html`;
    a.click();
    App.showToast(`已导出自包含图片的一页纸立项提案卡：${item.name}`);
  }

  function renderWorkbenchItem(item) {
    const tMeta = TIER_META[item.tier] || TIER_META.MAIN;
    const curStage = getStage(item.id);
    const sm = state.samples[item.id] || {};
    const rm = state.intentReasons[item.id] || {};
    const noteVal = state.notes[item.id] || '';
    const edit = state.prdEdits[item.id] || {};
    const isEditing = state.editingPrdId === item.id;
    const mem = item.visualHammer?.memoryAnchor || {};

    const prdSpecies = edit.newSpecies || item.categoryBreakthrough?.newSpecies || '';
    const diffInnovation = edit.afterInnovation || item.definitionCard?.uxIteration?.afterInnovation || '';
    const memSymbol = edit.memSymbol || mem.symbol || '';
    const memPoint = edit.memPoint || mem.sellingPoint || '';
    const memAnalogy = edit.memAnalogy || mem.vividAnalogy || '';

    const brandBadges = item.tier === 'NEW_TRACK'
      ? `<span class="b-tag b-新赛道孵化">${esc(item.recommendedBrandLine || '🌟 建议独立新品牌')}</span>`
      : (item.brands || []).map((b) => `<span class="b-tag b-${esc(b)}">${esc(b)}</span>`).join(' ');

    return `
      <article class="iw-card">
        <div class="iw-head">
          <div style="display:flex;align-items:center;gap:12px;min-width:0;flex:1;">
            <img src="${esc(item.refProduct.image)}" alt="${esc(item.name)}" data-open-detail="${esc(item.id)}" style="width:56px;height:56px;object-fit:contain;background:#fff;border:1px solid var(--border);border-radius:10px;padding:4px;cursor:pointer;flex-shrink:0;" />
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:3px;">
                <span class="tier-badge ${tMeta.cls}">${esc(tMeta.short)}</span>
                ${brandBadges}
                <span class="tech-pill">${esc(item.opportunityTrackName)}</span>
                <span style="font-size:12px;font-weight:800;color:var(--primary);">${marketLevelBadge(item.market.level)} ${esc(item.market.headline)}</span>
              </div>
              <h3 class="p-title" data-open-detail="${esc(item.id)}" style="font-size:16px;">${esc(item.shortName || item.name)} <span class="plan-price-badge" style="margin-left:5px;">规划价 ¥${Number(item.recommendedPriceRMB || 0).toLocaleString()}</span></h3>
              <div style="font-size:11.5px;color:var(--fg-muted);">
                对标原品：<strong>${esc(item.refProduct.brandModel)}</strong>（<strong style="color:var(--primary);">${esc(item.refProduct.priceDisplay.split('·')[0])}</strong>） ｜ 营收目标：${esc(item.market.revenueTarget)}
              </div>
            </div>
          </div>

          <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
            <select class="f-select" data-stage-select="${esc(item.id)}" style="font-weight:700;">
              <option value="intent" ${curStage === 'intent' ? 'selected' : ''}>★ 待评估意向品</option>
              <option value="sample" ${curStage === 'sample' ? 'selected' : ''}>📦 已买样拆机实测</option>
              <option value="approved" ${curStage === 'approved' ? 'selected' : ''}>✅ 正式立项推进</option>
              <option value="archived" ${curStage === 'archived' ? 'selected' : ''}>🗄 淘汰避坑归档</option>
              <option value="none">✕ 移出意向库</option>
            </select>
            <button type="button" class="f-chip ${isEditing ? 'active' : ''}" data-toggle-prd-edit="${esc(item.id)}">
              ${isEditing ? '✓ 完成在线微调' : '✎ 在线微调PRD/视觉锤'}
            </button>
            <button type="button" class="btn-primary" data-export-single-prd="${esc(item.id)}" style="padding:5px 11px;font-size:12px;">
              ⬇ 导出一页纸提案卡
            </button>
          </div>
        </div>

        <!-- Collaborative Intent Reason, Recommender & External Deep-Research Doc Link -->
        <div style="margin-top:10px;padding:8px 11px;border-radius:9px;background:var(--surface-subtle);border:1px solid var(--border);display:grid;grid-template-columns:145px 1fr 230px auto;gap:8px;align-items:center;">
          <input type="text" class="uf-select" data-intent-recommender="${esc(item.id)}" value="${esc(rm.recommender || '')}" placeholder="推荐人/业务组" style="background:var(--surface);cursor:text;" />
          <input type="text" class="uf-select" data-intent-reason="${esc(item.id)}" value="${esc(rm.reason || '')}" placeholder="一句话看中理由（为什么优先推进这款？）…" style="background:var(--surface);cursor:text;" />
          <input type="url" class="uf-select" data-intent-docurl="${esc(item.id)}" value="${esc(rm.docUrl || '')}" placeholder="挂回外部飞书专项立项文档 URL…" style="background:var(--surface);cursor:text;" />
          ${rm.docUrl ? `<a href="${esc(rm.docUrl)}" target="_blank" rel="noopener" class="btn-outline" style="padding:4px 9px;font-size:11px;text-decoration:none;">打开专项文档 ↗</a>` : '<span style="font-size:11px;color:var(--fg-muted);white-space:nowrap;">可挂飞书长文档</span>'}
        </div>

        <div class="iw-grid-4">
          <!-- Col 1: Product Definition Card / Lightweight PRD -->
          <div class="iw-col" style="border-top:3px solid var(--newtrack);">
            <strong style="color:var(--newtrack);font-size:12.5px;">📐 01 · 产品定义卡 / 轻量 PRD</strong>
            ${isEditing ? `
              <label style="font-size:11px;color:var(--fg-muted);">破界新物种定义：</label>
              <textarea rows="3" class="f-select" data-prd-field="newSpecies" data-prd-id="${esc(item.id)}" style="width:100%;">${esc(prdSpecies)}</textarea>
            ` : `
              <div><strong>破界新物种：</strong>${esc(prdSpecies)}</div>
            `}
            <div style="color:var(--fg-secondary);"><strong>硬件ID与耗材闭环：</strong>${esc(item.definitionCard?.idAndConsumable)}</div>
            <div style="font-size:11.5px;color:var(--fg-muted);"><strong>定价卡位：</strong>${esc(item.definitionCard?.pricingAndChannel)}</div>
          </div>

          <!-- Col 2: Differentiated Selling Points (Competitor Pain -> Ulike Re-engineering) -->
          <div class="iw-col" style="border-top:3px solid var(--ok);">
            <strong style="color:var(--ok);font-size:12.5px;">✦ 02 · 差异化卖点 (vs 对标原品)</strong>
            <div style="color:var(--danger);font-size:11.5px;"><strong>✕ 竞品槽点：</strong>${esc(item.definitionCard?.uxIteration?.beforePain)}</div>
            ${isEditing ? `
              <label style="font-size:11px;color:var(--fg-muted);">我方微创新重构：</label>
              <textarea rows="3" class="f-select" data-prd-field="afterInnovation" data-prd-id="${esc(item.id)}" style="width:100%;">${esc(diffInnovation)}</textarea>
            ` : `
              <div style="color:var(--fg);"><strong>✓ 由莱重构：</strong>${esc(diffInnovation)}</div>
            `}
            <div class="pill-stack">${(item.definitionCard?.uxIteration?.tags || []).map((t) => `<span class="rec-pill rec-重点推荐" style="font-size:10.5px;">✦ ${esc(t)}</span>`).join('')}</div>
          </div>

          <!-- Col 3: Marketing Visualization & "给桃子剃毛" Memory Anchor -->
          <div class="iw-col" style="border-top:3px solid var(--primary);background:var(--primary-soft);border-color:var(--primary-border);">
            <strong style="color:var(--primary);font-size:12.5px;">🔨 03 · 记忆点营销可视化 & 视觉锤</strong>
            ${isEditing ? `
              <input type="text" class="f-select" data-prd-field="memSymbol" data-prd-id="${esc(item.id)}" value="${esc(memSymbol)}" placeholder="记忆符号，如「给桃子剃毛」" />
              <input type="text" class="f-select" data-prd-field="memPoint" data-prd-id="${esc(item.id)}" value="${esc(memPoint)}" placeholder="对应功效卖点" />
              <textarea rows="3" class="f-select" data-prd-field="memAnalogy" data-prd-id="${esc(item.id)}" style="width:100%;">${esc(memAnalogy)}</textarea>
            ` : `
              <div style="background:var(--surface);border:1px solid var(--primary-border);border-radius:8px;padding:7px 9px;">
                <div><strong style="color:var(--primary);">${esc(memSymbol)}</strong> <span style="font-size:11px;color:var(--fg-muted);">对应卖点：${esc(memPoint)}</span></div>
                <div style="font-size:11.5px;color:var(--fg-secondary);margin-top:3px;">${esc(memAnalogy)}</div>
              </div>
            `}
            <div style="font-size:11.5px;color:var(--fg-secondary);"><strong>🧪 10秒直播实验：</strong>${esc(item.visualHammer?.liveExperiment)}</div>
          </div>

          <!-- Col 4: Tech To-Crack & Sample Teardown BOM / Score -->
          <div class="iw-col" style="border-top:3px solid var(--tier-ext);">
            <strong style="color:var(--tier-ext);font-size:12.5px;">⚙ 04 · 待攻克技术点 & 买样实测</strong>
            <div style="font-size:11.5px;color:var(--fg-secondary);"><strong>工程攻克点：</strong>${esc(item.techToCrack)}</div>
            ${curStage === 'archived' ? `
              <div style="display:flex;gap:6px;align-items:center;font-size:11.5px;margin-top:4px;">
                <span style="color:var(--danger);font-weight:700;white-space:nowrap;">避坑原因：</span>
                <select class="f-select" data-archive-reason="${esc(item.id)}" style="flex:1;">
                  <option value="法规三类证卡死" ${sm.archiveReason === '法规三类证卡死' ? 'selected' : ''}>法规三类证卡死</option>
                  <option value="真机实测体感/效果差" ${sm.archiveReason === '真机实测体感/效果差' ? 'selected' : ''}>真机实测体感/效果差</option>
                  <option value="核心结构专利封锁" ${sm.archiveReason === '核心结构专利封锁' ? 'selected' : ''}>核心结构专利封锁</option>
                  <option value="BOM成本高/ROI不足" ${sm.archiveReason === 'BOM成本高/ROI不足' ? 'selected' : ''}>BOM成本高/ROI不足</option>
                </select>
              </div>
            ` : `
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:auto;">
                <input type="text" class="f-select" data-sample-bom="${esc(item.id)}" value="${esc(sm.bom || '')}" placeholder="拆机BOM(如¥165)" style="font-size:11.5px;" />
                <input type="text" class="f-select" data-sample-score="${esc(item.id)}" value="${esc(sm.score || '')}" placeholder="体感分(如8.8)" style="font-size:11.5px;" />
              </div>
            `}
            <textarea rows="2" class="f-select" style="width:100%;resize:none;font-size:11.5px;" data-note-id="${esc(item.id)}" placeholder="立项负责人、买样单号或研发跟进备注…">${esc(noteVal)}</textarea>
          </div>
        </div>
      </article>
    `;
  }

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

    document.getElementById('intent-stage-tabs').innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;width:100%;gap:10px;flex-wrap:wrap;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${stageTabs.map((t) => `
            <button type="button" class="role-tab ${state.intentStageFilter === t.id ? 'active' : ''}" data-intent-stage="${esc(t.id)}">
              ${esc(t.label)} (${t.count})
            </button>
          `).join('')}
        </div>
        <div class="view-toggle">
          <button type="button" class="view-btn ${state.intentViewMode === 'workbench' ? 'active' : ''}" data-intent-view="workbench">📐 四合一PRD与视觉锤深化台</button>
          <button type="button" class="view-btn ${state.intentViewMode === 'cards' ? 'active' : ''}" data-intent-view="cards">🗂 紧凑立项卡片</button>
        </div>
      </div>
    `;

    const baseItems = state.intentStageFilter === 'ALL_POOL'
      ? poolAll
      : PRODUCTS.filter((p) => getStage(p.id) === state.intentStageFilter);

    const brands = ['ALL', 'Ulike', '极萌', '金茉', '术原', '新赛道孵化'];
    document.getElementById('intent-brand-strip').innerHTML = brands.map((b) => {
      const cnt = b === 'ALL' ? baseItems.length : baseItems.filter((it) => (it.brands || []).includes(b)).length;
      const label = b === 'ALL' ? '✓ 全部品牌/赛道' : (b === '新赛道孵化' ? '🌟 建议独立新品牌' : `${b} 适配项`);
      return `
        <button type="button" class="tier-card ${state.intentBrandFilter === b ? 'active' : ''}" data-intent-brand="${esc(b)}">
          <div class="tier-card-top"><span class="tier-label">${esc(label)}</span><span class="tier-num">${cnt}</span></div>
          <div class="tier-desc">${b === 'ALL' ? '按品牌过滤意向深化清单' : '聚焦该品牌产品定义与视觉锤'}</div>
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
          <div style="font-size:16px;font-weight:700;margin-bottom:6px;">当前阶段/品牌下暂无意向新品记录</div>
          <p style="color:var(--fg-muted);">请先在「机会新品总库」按赛道看盘挑选好苗子加入意向库，再回到此处细化产品定义卡、差异化卖点与营销视觉锤。</p>
        </div>`;
      return;
    }

    if (state.intentViewMode === 'workbench') {
      mount.innerHTML = `<div class="iw-list">${visible.map(renderWorkbenchItem).join('')}</div>`;
      return;
    }

    // Compact Cards Fallback Mode
    mount.innerHTML = `<div class="product-grid">${visible.map((item) => App.renderProductCard(item)).join('')}</div>`;
  }

  function exportIntentCSV() {
    const items = PRODUCTS.filter((it) => isInIntentPool(it.id));
    if (!items.length) {
      App.showToast('当前在研意向池为空，请先选入意向新品');
      return;
    }
    const headers = [
      '序号', '期数', '立项阶段', '机会赛道', '战略层级', '短品名', '完整品名', '我方规划价RMB', '适配品牌/建议新品牌',
      '6大技术类型', '参考标杆原品', '参考售价', '市场规模口径', '机会盘规模', '增速',
      '白话省步骤亮点', '宣传可视化记忆符号', '对应卖点', '待攻克技术点', '推荐人', '看中理由', '专项文档链接', '预估BOM', '真机体感分', '跟进备注'
    ];
    const rows = items.map((it, idx) => {
      const sm = state.samples[it.id] || {};
      const rm = state.intentReasons[it.id] || {};
      const mem = it.visualHammer?.memoryAnchor || {};
      return [
        idx + 1,
        it.periodLabel,
        STAGE_META[getStage(it.id)]?.label || '',
        it.opportunityTrackName || '',
        TIER_META[it.tier]?.label || it.tier,
        it.shortName || '',
        it.name,
        it.recommendedPriceRMB || '',
        it.recommendedBrandLine || (it.brands || []).join('/'),
        it.primaryTechType,
        it.refProduct?.brandModel || '',
        it.refProduct?.priceDisplay || '',
        it.market?.level || '',
        it.market?.headline || '',
        it.market?.growth || '',
        it.crispPitch || it.categoryBreakthrough?.newSpecies || '',
        mem.symbol || '',
        mem.sellingPoint || '',
        it.techToCrack || '',
        rm.recommender || '',
        rm.reason || '',
        rm.docUrl || '',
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
    a.download = `ulike_intent_pool_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}_v4.3.csv`;
    a.click();
    App.showToast(`已导出 ${items.length} 款在研意向新品 CSV 立项评审表`);
  }

  function exportIntentMarkdown() {
    const items = PRODUCTS.filter((it) => isInIntentPool(it.id));
    if (!items.length) {
      App.showToast('当前在研意向池为空，请先选入意向新品');
      return;
    }
    const lines = [
      `# 由莱集团 · 意向新品 PRD 定义与营销视觉锤评审汇编（共 ${items.length} 款）`,
      `> 导出日期：${new Date().toISOString().slice(0, 10)} ｜ 版本：v4.0.0`,
      ''
    ];
    items.forEach((it, idx) => {
      const sm = state.samples[it.id] || {};
      const mem = it.visualHammer?.memoryAnchor || {};
      lines.push(`## ${idx + 1}. [${STAGE_META[getStage(it.id)]?.label}] ${it.name}（${it.recommendedBrandLine || it.brands.join('/')}）`);
      lines.push(`- **所属机会赛道**：${it.opportunityTrackName} ｜ ${it.subCategory} ｜ ${it.primaryTechType}`);
      lines.push(`- **对标原品与售价**：${it.refProduct?.brandModel}（${it.refProduct?.priceDisplay}）`);
      lines.push(`- **机会盘规模（${it.market?.level}）**：${it.market?.headline} ｜ ${it.market?.revenueTarget}`);
      lines.push(`- **产品定义与品类破界**：${it.categoryBreakthrough?.newSpecies}`);
      lines.push(`- **宣传可视化记忆锚点**：**${mem.symbol}**（对应卖点：${mem.sellingPoint}）—— ${mem.vividAnalogy}`);
      lines.push(`- **直播间10秒实验**：${it.visualHammer?.liveExperiment}`);
      lines.push(`- **待攻克工程技术点**：${it.techToCrack}`);
      if (sm.bom || sm.score) lines.push(`- **买样实测**：预估BOM ${sm.bom || '待填'} ｜ 体感评分 ${sm.score || '待填'}`);
      if (state.notes[it.id]) lines.push(`- **跟进备注**：${state.notes[it.id]}`);
      lines.push('');
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' }));
    a.download = `ulike_intent_brief_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}_v4.0.md`;
    a.click();
    App.showToast(`已导出 ${items.length} 款意向新品 Markdown 深化简报`);
  }

  App.fetchImageAsBase64 = fetchImageAsBase64;
  App.exportSinglePrdProposalHtml = exportSinglePrdProposalHtml;
  App.renderIntentWorkspace = renderIntentWorkspace;
  App.exportIntentCSV = exportIntentCSV;
  App.exportIntentMarkdown = exportIntentMarkdown;
})(typeof window !== 'undefined' ? window : globalThis);
