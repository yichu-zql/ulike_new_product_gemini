/* ==========================================================================
   Ulike Hub v4.4 — Workspace 2: Clean Master-Detail Intent Deepening Workbench
   - Removed 5 empty workflow stage tabs & heavy 6-card brand strip
   - Default: Left Scannable Visual Queue + Right Single-SKU Focus Canvas (-85% text)
   - Alternate: 1-Click Compact 5-Column Executive Summary Table for weekly reviews
   - Full clickable benchmark product links + live PRD/Hammer editing + 1-page HTML/CSV/MD export
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { PRODUCTS, PRODUCT_MAP, TIER_META, state, esc, isInIntentPool, marketLevelBadge } = App;

  function getRefUrl(item) {
    return (item.refProduct && (item.refProduct.productUrl || (item.refProduct.links && item.refProduct.links[0] && item.refProduct.links[0].url))) || '';
  }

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
    const rm = state.intentReasons[item.id] || {};
    const mem = item.visualHammer?.memoryAnchor || {};
    const imgDataUri = await fetchImageAsBase64(item.refProduct?.image || '');
    const refUrl = getRefUrl(item);

    const prdSpecies = edit.newSpecies || item.categoryBreakthrough?.newSpecies || '';
    const diffInnovation = edit.afterInnovation || item.definitionCard?.uxIteration?.afterInnovation || '';
    const memSymbol = edit.memSymbol || mem.symbol || '';
    const memPoint = edit.memPoint || mem.sellingPoint || '';
    const memAnalogy = edit.memAnalogy || mem.vividAnalogy || '';

    const html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"/>
<title>由莱立项提案卡_${esc(item.shortName || item.name)}</title>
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
  a{color:#1D4ED8;}
</style></head><body>
  <div class="sheet">
    <div class="hdr">
      <div>
        <div style="font-size:12px;opacity:.9;margin-bottom:4px;">由莱集团 · 意向新品立项概念 PRD & 营销视觉锤提案卡</div>
        <h1 style="font-size:20px;font-weight:900;">${esc(item.shortName || item.name)}（规划价 ¥${Number(item.recommendedPriceRMB || 0).toLocaleString()}）</h1>
      </div>
      <div style="text-align:right;font-size:12px;">
        <span class="tag">${esc((TIER_META[item.tier] || TIER_META.MAIN).short)}</span>
        <div style="margin-top:4px;">落位：${esc(item.recommendedBrandLine || (item.brands || []).join('/'))}</div>
      </div>
    </div>
    <div class="body">
      <div class="hero">
        <img src="${imgDataUri}" alt="${esc(item.shortName || item.name)}" />
        <div style="font-size:13px;display:flex;flex-direction:column;gap:5px;">
          <div><strong>推荐理由（${esc(item.recommendReasonTag || '核心胜率')}）：</strong>${esc(item.recommendReason || item.crispPitch)}</div>
          <div><strong>对标参考品：</strong>${refUrl ? `<a href="${esc(refUrl)}" target="_blank">${esc(item.refProduct?.brandModel)} ↗</a>` : esc(item.refProduct?.brandModel)} ｜ <strong style="color:#9E1B5E;">${esc(item.refProduct?.priceDisplay)}</strong></div>
          <div><strong>机会盘规模（${esc(item.market?.level)}）：</strong><strong>${esc(item.market?.headline)}</strong>（${esc(item.market?.growth)}）</div>
          <div><strong>目标人群画像：</strong>${esc(item.targetAudience?.persona)}</div>
          ${rm.reason ? `<div><strong>意向看中理由（${esc(rm.recommender || '选品组')}）：</strong>${esc(rm.reason)}</div>` : ''}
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
          <h4>📐 01 · 产品定义卡与差异化重构</h4>
          <p><strong>破界物种定义：</strong>${esc(prdSpecies)}</p>
          <p style="color:#B91C1C;margin-top:6px;"><strong>✕ 竞品槽点：</strong>${esc(item.definitionCard?.uxIteration?.beforePain)}</p>
          <p style="color:#15803D;margin-top:6px;"><strong>✓ 由莱重构：</strong>${esc(diffInnovation)}</p>
          <p style="margin-top:6px;"><strong>硬件 ID 与耗材闭环：</strong>${esc(item.definitionCard?.idAndConsumable)}</p>
        </div>
        <div class="box">
          <h4>⚙ 02 · 直播验证、工程攻克与拆机备注</h4>
          <p><strong>黄金前3秒钩子：</strong>${esc(item.visualHammer?.threeSecHook)}</p>
          <p style="margin-top:6px;"><strong>10秒直播对比实验：</strong>${esc(item.visualHammer?.liveExperiment)}</p>
          <p style="margin-top:6px;"><strong>核心工程攻克点：</strong>${esc(item.techToCrack)}</p>
          <p style="margin-top:6px;"><strong>拆机实测记录：</strong>预估 BOM ${esc(sm.bom || '待填')} ｜ 体感分 ${esc(sm.score || '待填')} ${state.notes[item.id] ? '｜ 备注：' + esc(state.notes[item.id]) : ''}</p>
        </div>
      </div>
    </div>
  </div>
</body></html>`;

    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8;' }));
    a.download = `ulike_prd_proposal_${item.id}_v4.4.html`;
    a.click();
    App.showToast(`已导出自包含图片的一页纸立项提案卡：${item.shortName || item.name}`);
  }

  function renderFocusCanvas(item) {
    const tMeta = TIER_META[item.tier] || TIER_META.MAIN;
    const sm = state.samples[item.id] || {};
    const rm = state.intentReasons[item.id] || {};
    const noteVal = state.notes[item.id] || '';
    const edit = state.prdEdits[item.id] || {};
    const isEditing = state.editingPrdId === item.id;
    const mem = item.visualHammer?.memoryAnchor || {};
    const refUrl = getRefUrl(item);

    const prdSpecies = edit.newSpecies || item.categoryBreakthrough?.newSpecies || '';
    const diffInnovation = edit.afterInnovation || item.definitionCard?.uxIteration?.afterInnovation || '';
    const memSymbol = edit.memSymbol || mem.symbol || '';
    const memPoint = edit.memPoint || mem.sellingPoint || '';
    const memAnalogy = edit.memAnalogy || mem.vividAnalogy || '';

    const brandBadges = item.tier === 'NEW_TRACK'
      ? `<span class="b-tag b-新赛道孵化">${esc(item.recommendedBrandLine || '新赛道孵化')}</span>`
      : (item.brands || []).map((b) => `<span class="b-tag">${esc(b)}</span>`).join(' ');

    return `
      <section class="intent-focus-canvas" aria-label="单品深化聚焦工作台">
        <!-- Focused Product Header -->
        <div class="ifc-head">
          <img src="${esc(item.refProduct.image)}" alt="${esc(item.shortName || item.name)}" data-open-detail="${esc(item.id)}" class="ifc-photo" />
          <div style="min-width:0;flex:1;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px;">
              <span class="tier-badge ${tMeta.cls}">${esc(tMeta.short)}</span>
              ${brandBadges}
              <span class="tech-pill">${esc(item.opportunityTrackName)}</span>
              <span style="font-size:11.5px;font-weight:800;color:var(--primary);">${marketLevelBadge(item.market.level)} ${esc(item.market.headline)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:9px;flex-wrap:wrap;">
              <h3 class="p-title" data-open-detail="${esc(item.id)}" style="font-size:19px;">${esc(item.shortName || item.name)}</h3>
              <span class="plan-price-badge">我方规划价 ¥${Number(item.recommendedPriceRMB || 0).toLocaleString()}</span>
            </div>
            <div style="font-size:12px;color:var(--fg-muted);margin-top:5px;">
              对标参考品：${refUrl
                ? `<a href="${esc(refUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link">🔗 ${esc(item.refProduct.brandModel)} ↗</a>`
                : `<strong>${esc(item.refProduct.brandModel)}</strong>`}
              <span style="margin-left:6px;font-family:var(--font-mono);color:var(--primary);font-weight:700;">${esc(item.refProduct.priceDisplay.split('·')[0].trim())}</span>
            </div>
          </div>
          <div class="ifc-actions">
            <button type="button" class="btn-outline ${isEditing ? 'is-active' : ''}" data-toggle-prd-edit="${esc(item.id)}">
              ${isEditing ? '✓ 完成微调' : '✎ 在线微调'}
            </button>
            <button type="button" class="btn-primary" data-export-single-prd="${esc(item.id)}" style="padding:6px 12px;font-size:12px;">
              ⬇ 导出单页提案卡
            </button>
            <button type="button" class="btn-outline ifc-remove-btn" data-toggle-intent="${esc(item.id)}" title="移出意向深化库">
              ✕ 移出
            </button>
          </div>
        </div>

        <!-- Compact 1-Line Collaborative Memo & External Feishu Doc Bar -->
        <div class="ifc-memo-bar">
          <strong style="color:var(--intent-gold);white-space:nowrap;">✍️ 意向备忘</strong>
          <input type="text" class="uf-select" data-intent-recommender="${esc(item.id)}" value="${esc(rm.recommender || '')}" placeholder="推荐人/业务组" style="background:var(--surface);cursor:text;" />
          <input type="text" class="uf-select" data-intent-reason="${esc(item.id)}" value="${esc(rm.reason || '')}" placeholder="一句话看中理由（为什么优先推进这款？）…" style="background:var(--surface);cursor:text;" />
          <input type="url" class="uf-select" data-intent-docurl="${esc(item.id)}" value="${esc(rm.docUrl || '')}" placeholder="挂回外部飞书专项立项文档 URL…" style="background:var(--surface);cursor:text;" />
          ${rm.docUrl
            ? `<a href="${esc(rm.docUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline" style="padding:4px 10px;font-size:11.5px;text-decoration:none;white-space:nowrap;">打开文档 ↗</a>`
            : '<span style="font-size:11px;color:var(--fg-muted);white-space:nowrap;">可挂飞书文档</span>'}
        </div>

        <!-- Clean 2-Column Spacious Deepening Cards (Replaces dense 4-column wall of text!) -->
        <div class="ifc-grid-2">
          <!-- Left Card: 01 · Product Definition & Differentiation -->
          <div class="ifc-mod">
            <div class="ifc-mod-title">📐 01 · 产品定义卡与差异化重构</div>
            <div style="font-size:12.5px;line-height:1.55;">
              <div style="font-size:11px;font-weight:700;color:var(--fg-muted);margin-bottom:2px;">推荐理由（${esc(item.recommendReasonTag || '核心胜率')}）</div>
              <div style="color:var(--fg);font-weight:600;">${esc(item.recommendReason || item.crispPitch)}</div>
            </div>
            <div style="font-size:12.5px;line-height:1.55;">
              <div style="font-size:11px;font-weight:700;color:var(--fg-muted);margin-bottom:2px;">破界物种定义</div>
              ${isEditing
                ? `<textarea rows="2" class="f-select" data-prd-field="newSpecies" data-prd-id="${esc(item.id)}" style="width:100%;">${esc(prdSpecies)}</textarea>`
                : `<div><strong>${esc(prdSpecies)}</strong></div>`}
            </div>
            <div class="ifc-pain"><strong>✕ 竞品槽点：</strong>${esc(item.definitionCard?.uxIteration?.beforePain)}</div>
            <div class="ifc-gain">
              <strong>✓ 由莱重构：</strong>
              ${isEditing
                ? `<textarea rows="2" class="f-select" data-prd-field="afterInnovation" data-prd-id="${esc(item.id)}" style="width:100%;margin-top:4px;">${esc(diffInnovation)}</textarea>`
                : esc(diffInnovation)}
            </div>
            <div style="font-size:12px;color:var(--fg-secondary);line-height:1.5;">
              <strong>硬件 ID 与耗材闭环：</strong>${esc(item.definitionCard?.idAndConsumable)}
            </div>
          </div>

          <!-- Right Card: 02 · Marketing Visualization & Visual Hammer (Single Accent Focal Card) -->
          <div class="ifc-mod ifc-mod-hl">
            <div class="ifc-mod-title" style="color:var(--primary);">🎬 02 · 营销可视化与记忆点视觉锤</div>
            ${isEditing ? `
              <input type="text" class="f-select" data-prd-field="memSymbol" data-prd-id="${esc(item.id)}" value="${esc(memSymbol)}" placeholder="记忆点符号，如「给桃子剃毛」" />
              <input type="text" class="f-select" data-prd-field="memPoint" data-prd-id="${esc(item.id)}" value="${esc(memPoint)}" placeholder="对应功效卖点" />
              <textarea rows="3" class="f-select" data-prd-field="memAnalogy" data-prd-id="${esc(item.id)}" style="width:100%;">${esc(memAnalogy)}</textarea>
            ` : `
              <div class="ifc-mem-card">
                <div style="font-size:14px;font-weight:900;color:var(--primary);margin-bottom:3px;">记忆点符号：${esc(memSymbol)}</div>
                <div style="font-size:12px;color:var(--fg-secondary);line-height:1.5;">
                  <strong>对应卖点：</strong>${esc(memPoint)}<br/>
                  ${esc(memAnalogy)}
                </div>
              </div>
            `}
            <div style="font-size:12px;line-height:1.55;color:var(--fg);">
              <strong style="color:var(--primary);">黄金前 3 秒视频钩子：</strong>${esc(item.visualHammer?.threeSecHook)}
            </div>
            <div style="font-size:12px;line-height:1.55;color:var(--fg);">
              <strong style="color:var(--primary);">10 秒直播间对比实验：</strong>${esc(item.visualHammer?.liveExperiment)}
            </div>
            <div style="font-size:11.5px;color:var(--fg-muted);margin-top:auto;">
              <strong>目标人群：</strong>${esc(item.targetAudience?.persona)}
            </div>
          </div>
        </div>

        <!-- Bottom Slim Strip: 03 · Engineering To-Crack, Compliance & Sample Teardown -->
        <div class="ifc-eng-strip">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="font-size:13px;color:var(--fg);">⚙ 03 · 工程攻克点、合规路径与买样实测记录</strong>
            <span style="font-size:11px;color:var(--fg-muted);">支持随时补充 BOM 与体感分，点顶栏「🔗 分享快照」一键同步团队</span>
          </div>
          <div style="font-size:12px;color:var(--fg-secondary);line-height:1.55;">
            <div>• <strong>待攻克工程点：</strong>${esc(item.techToCrack)}</div>
            <div>• <strong>双轨合规路径：</strong>${esc(item.dualCompliance)}</div>
          </div>
          <div class="ifc-eng-inputs">
            <input type="text" class="uf-select" data-sample-bom="${esc(item.id)}" value="${esc(sm.bom || '')}" placeholder="拆机预估 BOM（如 ¥165）" style="background:var(--surface);cursor:text;" />
            <input type="text" class="uf-select" data-sample-score="${esc(item.id)}" value="${esc(sm.score || '')}" placeholder="真机体感分（如 9.1 / 10）" style="background:var(--surface);cursor:text;" />
            <input type="text" class="uf-select" data-note-id="${esc(item.id)}" value="${esc(noteVal)}" placeholder="跟进备注（买样进度、负责人、研发评审结论）…" style="background:var(--surface);cursor:text;" />
          </div>
        </div>
      </section>
    `;
  }

  function renderCompactOverviewTable(visible) {
    return `
      <div class="full-table-shell">
        <div class="full-table-scroll">
          <table class="full-table" style="min-width:980px;">
            <thead>
              <tr>
                <th style="width:230px;">意向新品（点击进入聚焦深化）</th>
                <th style="width:140px;">品牌 & 规划价</th>
                <th style="width:205px;">对标参考品（直达链接）</th>
                <th style="width:265px;">推荐理由 & 记忆点视觉锤</th>
                <th>看中理由 & 飞书文档</th>
                <th style="width:130px;">快捷操作</th>
              </tr>
            </thead>
            <tbody>
              ${visible.map((it) => {
                const rm = state.intentReasons[it.id] || {};
                const mem = it.visualHammer?.memoryAnchor || {};
                const refUrl = getRefUrl(it);
                return `
                  <tr>
                    <td>
                      <div style="display:flex;align-items:center;gap:9px;">
                        <img src="${esc(it.refProduct.image)}" alt="${esc(it.shortName)}" data-select-intent-focus="${esc(it.id)}"
                             style="width:40px;height:40px;object-fit:contain;background:#fff;border:1px solid var(--border);border-radius:7px;padding:2px;cursor:pointer;flex-shrink:0;" />
                        <div style="min-width:0;">
                          <div style="font-weight:800;color:var(--fg);cursor:pointer;line-height:1.3;" data-select-intent-focus="${esc(it.id)}">${esc(it.shortName || it.name)}</div>
                          <div style="font-size:11px;color:var(--fg-muted);">${esc(it.opportunityTrackName)}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style="font-weight:700;">${esc(it.recommendedBrandLine || (it.brands || []).join('/'))}</div>
                      <div style="font-family:var(--font-mono);font-size:12px;font-weight:800;color:var(--primary);">规划价 ¥${Number(it.recommendedPriceRMB || 0).toLocaleString()}</div>
                    </td>
                    <td>
                      ${refUrl
                        ? `<a href="${esc(refUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link">🔗 ${esc(it.refProduct.brandModel)} ↗</a>`
                        : esc(it.refProduct.brandModel)}
                      <div style="font-size:11px;color:var(--fg-muted);margin-top:2px;">${esc(it.refProduct.priceDisplay.split('·')[0].trim())}</div>
                    </td>
                    <td>
                      <div style="font-size:11.5px;color:var(--fg);line-height:1.45;">${esc(it.recommendReason || it.crispPitch)}</div>
                      <div style="font-size:11px;color:var(--primary);font-weight:700;margin-top:3px;">🎬 ${esc(mem.symbol || '')}</div>
                    </td>
                    <td>
                      <div style="font-size:12px;color:var(--fg);">${rm.reason ? esc(rm.reason) : '<span style="color:var(--fg-muted);">待填写一句话看中理由</span>'}</div>
                      ${rm.recommender ? `<div style="font-size:11px;color:var(--fg-muted);margin-top:2px;">推荐人：${esc(rm.recommender)}</div>` : ''}
                      ${rm.docUrl ? `<a href="${esc(rm.docUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link" style="font-size:11px;margin-top:2px;display:inline-block;">📄 打开飞书文档 ↗</a>` : ''}
                    </td>
                    <td>
                      <div style="display:flex;flex-direction:column;gap:5px;">
                        <button type="button" class="btn-detail" data-select-intent-focus="${esc(it.id)}" style="width:100%;">聚焦细化 →</button>
                        <button type="button" class="btn-outline" data-export-single-prd="${esc(it.id)}" style="padding:3px 7px;font-size:11px;">⬇ 提案卡</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderIntentWorkspace() {
    const activeEl = document.activeElement;
    const wasIntentSearch = activeEl && activeEl.getAttribute && activeEl.getAttribute('data-intent-search') === '1';
    const selStart = wasIntentSearch ? activeEl.selectionStart : null;
    const selEnd = wasIntentSearch ? activeEl.selectionEnd : null;

    const mount = document.getElementById('intent-mount');
    if (!mount) return;

    const poolAll = PRODUCTS.filter((p) => isInIntentPool(p.id));
    const brands = ['ALL', 'Ulike', '极萌', '金茉', '术原', '新赛道孵化'];

    const brandFiltered = state.intentBrandFilter === 'ALL'
      ? poolAll
      : poolAll.filter((it) => (it.brands || []).includes(state.intentBrandFilter));

    const q = (state.intentSearch || '').trim().toLowerCase();
    const visible = q
      ? brandFiltered.filter((it) => {
          const rm = state.intentReasons[it.id] || {};
          const hay = `${it.shortName} ${it.name} ${it.refProduct?.brandModel} ${it.recommendReason} ${rm.reason || ''} ${rm.recommender || ''}`.toLowerCase();
          return hay.includes(q);
        })
      : brandFiltered;

    state.currentFilteredIds = visible.map((i) => i.id);

    // Ensure selected item stays valid
    if (visible.length && !visible.some((p) => p.id === state.intentSelectedId)) {
      state.intentSelectedId = visible[0].id;
    } else if (!visible.length) {
      state.intentSelectedId = null;
    }

    const activeItem = visible.find((p) => p.id === state.intentSelectedId) || visible[0] || null;
    const activeIdx = activeItem ? visible.findIndex((p) => p.id === activeItem.id) + 1 : 0;

    // Clean Single-Line Toolbar (Replaced BOTH 5 empty workflow tabs AND 6 heavy brand cards!)
    const toolbarHtml = `
      <div class="intent-clean-toolbar">
        <div class="ict-left">
          <strong class="ict-title">★ 意向深化库 (${poolAll.length})</strong>
          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
            ${brands.map((b) => {
              const cnt = b === 'ALL' ? poolAll.length : poolAll.filter((it) => (it.brands || []).includes(b)).length;
              const label = b === 'ALL' ? `全部 ${cnt}` : (b === '新赛道孵化' ? `新赛道 ${cnt}` : `${b} ${cnt}`);
              return `
                <button type="button" class="uf-pill ${state.intentBrandFilter === b ? 'active' : ''}" data-intent-brand="${esc(b)}">
                  ${esc(label)}
                </button>
              `;
            }).join('')}
          </div>
        </div>
        <div class="ict-right">
          <div class="uf-seg">
            <button type="button" class="uf-seg-btn ${state.intentViewMode !== 'table' ? 'active' : ''}" data-intent-view="focus">◧ 单品聚焦深化</button>
            <button type="button" class="uf-seg-btn ${state.intentViewMode === 'table' ? 'active' : ''}" data-intent-view="table">▤ ${visible.length}款极简总览表</button>
          </div>
          <button type="button" class="btn-outline" id="btn-export-csv" data-intent-action="export-csv" style="padding:5px 10px;font-size:12px;">⬇ CSV</button>
          <button type="button" class="btn-outline" id="btn-export-md" data-intent-action="export-md" style="padding:5px 10px;font-size:12px;">⬇ MD</button>
          <button type="button" class="btn-outline" id="btn-reset-intent" data-intent-action="reset-intent" style="padding:5px 10px;font-size:12px;color:var(--fg-muted);">↺ 恢复17款</button>
        </div>
      </div>
    `;

    if (!poolAll.length) {
      mount.innerHTML = `
        ${toolbarHtml}
        <div class="panel-card" style="text-align:center;padding:52px 20px;">
          <div style="font-size:16px;font-weight:800;margin-bottom:6px;">当前意向深化库为空</div>
          <p style="color:var(--fg-muted);margin-bottom:14px;">请先在「机会新品总库」点击 ☆ 加入意向库，或一键恢复初始 17 款基线。</p>
          <button type="button" class="btn-primary" data-intent-action="reset-intent">↺ 恢复初始 17 款基线</button>
        </div>
      `;
      return;
    }

    if (state.intentViewMode === 'table') {
      mount.innerHTML = `${toolbarHtml}${renderCompactOverviewTable(visible)}`;
      return;
    }

    // Default: Clean Master-Detail Focus Workbench (Left Scannable Visual Rail + Right Single-SKU Focus Canvas)
    const railItemsHtml = visible.map((it) => {
      const isSel = activeItem && it.id === activeItem.id;
      const rm = state.intentReasons[it.id] || {};
      const brandShort = it.tier === 'NEW_TRACK' ? '新赛道' : ((it.brands || [])[0] || '');
      const previewTxt = rm.reason || it.recommendReasonTag || it.recommendReason || '';
      return `
        <button type="button" class="intent-q-item ${isSel ? 'active' : ''}" data-select-intent-focus="${esc(it.id)}">
          <img src="${esc(it.refProduct.image)}" alt="${esc(it.shortName || it.name)}" loading="lazy" />
          <div style="min-width:0;flex:1;">
            <div class="iq-top">
              <strong class="iq-name">${esc(it.shortName || it.name)}</strong>
              ${rm.docUrl ? '<span class="iq-doc-pill">📄 文档</span>' : ''}
            </div>
            <div class="iq-meta">${esc(brandShort)} · 规划 ¥${Number(it.recommendedPriceRMB || 0).toLocaleString()}</div>
            <div class="iq-reason">💡 ${esc(previewTxt)}</div>
          </div>
        </button>
      `;
    }).join('');

    mount.innerHTML = `
      ${toolbarHtml}
      <div class="intent-master-detail">
        <aside class="intent-rail" aria-label="意向备选清单">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:800;color:var(--fg-secondary);">
            <span>意向备选清单（点选右侧聚焦）</span>
            <span style="color:var(--primary);font-family:var(--font-mono);">${activeIdx} / ${visible.length}</span>
          </div>
          <input type="search" class="intent-rail-search" data-intent-search="1" value="${esc(state.intentSearch)}" placeholder="⌕ 在意向库中快速定位…" aria-label="检索意向新品" />
          <div class="intent-rail-list">
            ${railItemsHtml || '<div style="text-align:center;padding:24px 10px;font-size:12px;color:var(--fg-muted);">无匹配意向品</div>'}
          </div>
        </aside>
        ${activeItem
          ? renderFocusCanvas(activeItem)
          : '<div class="panel-card" style="display:flex;align-items:center;justify-content:center;min-height:360px;color:var(--fg-muted);">当前筛选下暂无意向品，请切换品牌或清空检索词</div>'}
      </div>
    `;

    if (wasIntentSearch) {
      const nextInp = document.querySelector('input[data-intent-search="1"]');
      if (nextInp) {
        nextInp.focus({ preventScroll: true });
        try { if (selStart != null) nextInp.setSelectionRange(selStart, selEnd); } catch (e) {}
      }
    }
  }

  function exportIntentCSV() {
    const items = PRODUCTS.filter((it) => isInIntentPool(it.id));
    if (!items.length) {
      App.showToast('当前意向深化库为空，请先选入意向新品');
      return;
    }
    const headers = [
      '序号', '期数', '机会赛道', '战略层级', '短品名', '完整品名', '我方规划价RMB', '适配品牌/建议新品牌',
      '6大技术类型', '参考标杆原品', '参考商品链接', '参考售价', '市场规模口径', '机会盘规模', '增速',
      '推荐维度', '推荐理由', '宣传可视化记忆符号', '对应卖点', '待攻克技术点', '推荐人', '看中理由', '专项文档链接', '预估BOM', '真机体感分', '跟进备注'
    ];
    const rows = items.map((it, idx) => {
      const sm = state.samples[it.id] || {};
      const rm = state.intentReasons[it.id] || {};
      const mem = it.visualHammer?.memoryAnchor || {};
      return [
        idx + 1,
        it.periodLabel,
        it.opportunityTrackName || '',
        TIER_META[it.tier]?.label || it.tier,
        it.shortName || '',
        it.name,
        it.recommendedPriceRMB || '',
        it.recommendedBrandLine || (it.brands || []).join('/'),
        it.primaryTechType,
        it.refProduct?.brandModel || '',
        getRefUrl(it),
        it.refProduct?.priceDisplay || '',
        it.market?.level || '',
        it.market?.headline || '',
        it.market?.growth || '',
        it.recommendReasonTag || '',
        it.recommendReason || it.crispPitch || '',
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
    a.download = `ulike_intent_pool_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}_v4.4.csv`;
    a.click();
    App.showToast(`已导出 ${items.length} 款意向新品 CSV 立项评审表`);
  }

  function exportIntentMarkdown() {
    const items = PRODUCTS.filter((it) => isInIntentPool(it.id));
    if (!items.length) {
      App.showToast('当前意向深化库为空，请先选入意向新品');
      return;
    }
    const lines = [
      `# 由莱集团 · 意向新品 PRD 定义与营销视觉锤评审汇编（共 ${items.length} 款）`,
      `> 导出日期：${new Date().toISOString().slice(0, 10)} ｜ 版本：v4.4.0`,
      ''
    ];
    items.forEach((it, idx) => {
      const sm = state.samples[it.id] || {};
      const rm = state.intentReasons[it.id] || {};
      const mem = it.visualHammer?.memoryAnchor || {};
      const refUrl = getRefUrl(it);
      lines.push(`## ${idx + 1}. ${it.shortName || it.name}（${it.recommendedBrandLine || it.brands.join('/')} · 规划价 ¥${it.recommendedPriceRMB}）`);
      lines.push(`- **推荐理由（${it.recommendReasonTag || '核心胜率'}）**：${it.recommendReason || it.crispPitch}`);
      lines.push(`- **对标原品与售价**：[${it.refProduct?.brandModel}](${refUrl})（${it.refProduct?.priceDisplay}）`);
      lines.push(`- **机会盘规模（${it.market?.level}）**：${it.market?.headline} ｜ ${it.market?.revenueTarget}`);
      lines.push(`- **产品定义与品类破界**：${it.categoryBreakthrough?.newSpecies}`);
      lines.push(`- **宣传可视化记忆锚点**：**${mem.symbol}**（对应卖点：${mem.sellingPoint}）—— ${mem.vividAnalogy}`);
      lines.push(`- **直播间10秒实验**：${it.visualHammer?.liveExperiment}`);
      lines.push(`- **待攻克工程技术点**：${it.techToCrack}`);
      if (rm.reason) lines.push(`- **看中理由（${rm.recommender || '选品组'}）**：${rm.reason}`);
      if (rm.docUrl) lines.push(`- **飞书专项文档**：${rm.docUrl}`);
      if (sm.bom || sm.score) lines.push(`- **买样实测**：预估BOM ${sm.bom || '待填'} ｜ 体感评分 ${sm.score || '待填'}`);
      if (state.notes[it.id]) lines.push(`- **跟进备注**：${state.notes[it.id]}`);
      lines.push('');
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' }));
    a.download = `ulike_intent_brief_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}_v4.4.md`;
    a.click();
    App.showToast(`已导出 ${items.length} 款意向新品 Markdown 深化简报`);
  }

  App.fetchImageAsBase64 = fetchImageAsBase64;
  App.exportSinglePrdProposalHtml = exportSinglePrdProposalHtml;
  App.renderIntentWorkspace = renderIntentWorkspace;
  App.exportIntentCSV = exportIntentCSV;
  App.exportIntentMarkdown = exportIntentMarkdown;
})(typeof window !== 'undefined' ? window : globalThis);
