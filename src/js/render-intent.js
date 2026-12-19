/* ==========================================================================
   Ulike Hub v5.0 — Workspace 2: Master-Detail Intent Deepening Workbench
   - 1:1 faithful PPT「崔斯项目」Consumer-Grade Product Definition Concept Card (a~j)
   - Companion Modules: ① 营销可视化视觉锤画板  ② 行业头部 TOP 竞品痛点拆解
   - Supports online a~j editing, 1:1 PPT HTML export, CSV/MD export & Compact Table
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { PRODUCTS, PRODUCT_MAP, TIER_META, state, esc, isInIntentPool } = App;

  function getRefUrl(item) {
    return (item.refProduct && (item.refProduct.productUrl || (item.refProduct.links && item.refProduct.links[0] && item.refProduct.links[0].url))) || '';
  }

  function highlightRedNumbers(text) {
    return esc(text || '').replace(/([+-]?\d+(?:\.\d+)?(?:%|℃|倍|x|mm|ml|mg|nm|亿|万|\+))/gi, '<span class="ppt-red-num">$1</span>');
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
    const cc = item.conceptCard || {};
    const ct = item.competitorTeardown || {};
    const edit = state.prdEdits[item.id] || {};
    const mem = item.visualHammer?.memoryAnchor || {};
    const imgDataUri = await fetchImageAsBase64(item.refProduct?.image || '');
    const expDataUri = await fetchImageAsBase64(item.explodedDiagram?.image || item.refProduct?.image || '');
    const expCallouts = (item.explodedDiagram?.callouts || []).slice(0, 4);
    const refUrl = getRefUrl(item);

    const aName = edit.a_name || cc.a_name || item.shortName || item.name;
    const bSlogan = edit.b_slogan || cc.b_slogan || '';
    const dClaim = edit.d_coreClaim || cc.d_coreClaim || '';
    const pillars = cc.rtbPillars || [];

    const html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"/>
<title>由莱标准产品定义概念卡_${esc(aName)}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;background:#F6F5F2;color:#1A1D24;padding:28px;line-height:1.58;}
  .sheet{max-width:1080px;margin:0 auto;background:#fff;border:1.5px solid #D6D3CC;border-radius:16px;padding:28px 32px;box-shadow:0 12px 32px rgba(15,23,42,.06);}
  .grid{display:grid;grid-template-columns:44% 56%;gap:28px;}
  .left{display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px;padding-right:22px;border-right:1px dashed #E2E0DA;}
  h1{font-size:28px;font-weight:900;color:#0F172A;}
  .slogan{font-size:17px;font-weight:700;border-bottom:2px solid #0F172A;padding-bottom:3px;}
  .insight{background:#FAFAF8;border:1px solid #E5E7EB;border-radius:10px;padding:12px 15px;font-size:13px;color:#334155;width:100%;}
  .claim{color:#DC2626;font-size:16px;font-weight:900;background:#FEF2F2;border:1px solid #FECACA;border-radius:10px;padding:11px 14px;width:100%;}
  .bot{display:grid;grid-template-columns:0.95fr 1.25fr;gap:12px;width:100%;align-items:center;}
  .usage{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;padding:12px;font-size:12.5px;white-space:pre-line;font-weight:600;}
  .form{border:1px solid #E2E8F0;border-radius:10px;padding:12px;}
  .form img{width:130px;height:130px;object-fit:contain;}
  .rtb{display:flex;flex-direction:column;gap:14px;justify-content:space-between;}
  .rtb-row{display:grid;grid-template-columns:1fr 126px;gap:12px;align-items:center;padding-bottom:12px;border-bottom:1px solid #F1F5F9;}
  .vis{height:78px;border-radius:10px;background:#FDF2F8;border:1px solid #F3C6DE;color:#9E1B5E;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:6px;}
  .vis strong{font-size:19px;font-weight:900;}
  .vis span{font-size:10.5px;font-weight:700;margin-top:3px;}
  .zero{background:#F0FDF4;border:1px solid #BBF7D0;border-radius:10px;padding:10px 14px;font-size:13.5px;color:#166534;font-weight:800;}
  .ppt-red-num{color:#DC2626;font-weight:900;}
  .foot{margin-top:20px;padding-top:16px;border-top:1.5px solid #E2E0DA;display:grid;grid-template-columns:1fr 1fr;gap:14px;font-size:12.5px;}
  .fbox{background:#FAFAF8;border:1px solid #E2E0DA;border-radius:10px;padding:12px 14px;}
</style></head><body>
  <div class="sheet">
    <div style="display:flex;justify-content:space-between;margin-bottom:18px;font-size:12px;color:#64748B;">
      <span>由莱集团 · 标准产品定义概念卡（崔斯模板 a~j）｜ 归属：${esc(item.primaryBrand)} · ${esc(item.brandProductLine)}</span>
      <span>规划价 ¥${Number(item.recommendedPriceRMB || 0).toLocaleString()} ｜ 战略匹配度 ${esc(item.fitScore)}分 ｜ ${esc(item.market?.headline)}</span>
    </div>
    <div class="grid">
      <div class="left">
        <h1>${esc(aName)}</h1>
        <div class="slogan">${esc(bSlogan)}</div>
        <div class="insight"><strong>${esc(cc.c_insightTitle)}</strong><br/>${esc(cc.c_oldPain)}<br/><strong>${esc(cc.c_solution)}</strong></div>
        <div class="claim">${esc(dClaim)}</div>
        <div class="bot">
          <div class="usage">${esc(cc.e_usageFreq)}</div>
          <div class="form">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center;">
              <div><img src="${imgDataUri}" alt="${esc(aName)}" style="width:110px;height:110px;object-fit:contain;" /><div style="font-size:11px;color:#64748B;">产品实拍图</div></div>
              <div><img src="${expDataUri}" alt="结构拆解图" style="width:128px;height:110px;object-fit:contain;" /><div style="font-size:11px;color:#9E1B5E;font-weight:700;">结构拆解图</div></div>
            </div>
            <div style="font-size:11.5px;font-weight:700;margin-top:6px;text-decoration:underline;">${esc(cc.f_formCaption)}</div>
            <div style="font-size:10.5px;color:#475569;text-align:left;margin-top:5px;">${expCallouts.map((c) => `<b>${esc(c.num)}</b> ${esc(c.part)}`).join(' ｜ ')}</div>
          </div>
        </div>
      </div>
      <div class="rtb">
        ${pillars.map((p) => `
          <div class="rtb-row">
            <div><strong style="font-size:15.5px;display:block;margin-bottom:4px;">${esc(p.title)}</strong><div style="font-size:13px;color:#334155;">${highlightRedNumbers(p.desc)}</div></div>
            <div class="vis"><strong>${esc(p.statBig)}</strong><span>${esc(p.statLabel)}</span></div>
          </div>
        `).join('')}
        <div class="zero">4. ${highlightRedNumbers(cc.j_zeroBurden)}</div>
      </div>
    </div>
    <div class="foot">
      <div class="fbox"><strong style="color:#9E1B5E;">🎬 营销可视化视觉锤 · ${esc(mem.symbol)}</strong><p style="margin-top:4px;">${esc(mem.vividAnalogy)}</p></div>
      <div class="fbox"><strong style="color:#0F766E;">⚔️ 头部 TOP 竞品痛点拆解 · ${refUrl ? `<a href="${esc(refUrl)}">${esc(ct.topBrandModel)}</a>` : esc(ct.topBrandModel)}</strong><p style="margin-top:4px;">✕ ${esc(ct.competitorPain)}<br/>✓ ${esc(ct.ourBreakthrough)}</p></div>
    </div>
  </div>
</body></html>`;

    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8;' }));
    a.download = `ulike_concept_card_${item.id}_v6.0.html`;
    a.click();
    App.showToast(`已导出 PPT 标准一页纸概念卡：${aName}`);
  }

  function renderPptConceptCard(item, isEditing) {
    const cc = item.conceptCard || {};
    const exp = item.explodedDiagram || {};
    const callouts = (exp.callouts || []).slice(0, 4);
    const edit = state.prdEdits[item.id] || {};
    const aName = edit.a_name || cc.a_name || item.shortName || item.name;
    const bSlogan = edit.b_slogan || cc.b_slogan || '';
    const dClaim = edit.d_coreClaim || cc.d_coreClaim || '';
    const pillars = cc.rtbPillars || [];
    const visThemes = ['vis-blue', 'vis-rose', 'vis-teal'];

    return `
      <section class="ppt-sheet" aria-label="崔斯标准产品定义概念卡">
        <!-- Left Column: a / b / c / d / e / Twin Visual f (Product Photo + Exploded Structural Diagram) -->
        <div class="ppt-left">
          <div style="width:100%;">
            <span class="ppt-idx">a</span>
            ${isEditing
              ? `<input type="text" class="f-select" data-prd-field="a_name" data-prd-id="${esc(item.id)}" value="${esc(aName)}" style="width:85%;font-size:16px;font-weight:800;" />`
              : `<span class="ppt-title">${esc(aName)}</span>`}
          </div>

          <div style="width:100%;">
            <span class="ppt-idx">b</span>
            ${isEditing
              ? `<input type="text" class="f-select" data-prd-field="b_slogan" data-prd-id="${esc(item.id)}" value="${esc(bSlogan)}" style="width:85%;" />`
              : `<span class="ppt-slogan">${esc(bSlogan)}</span>`}
          </div>

          <div class="ppt-insight">
            <strong><span class="ppt-idx">c</span>${esc(cc.c_insightTitle)}</strong>
            <div>${esc(cc.c_oldPain)}</div>
            <div style="margin-top:4px;font-weight:700;color:var(--fg);">${esc(cc.c_solution)}</div>
          </div>

          <div class="ppt-claim">
            <span class="ppt-idx">d</span>
            ${isEditing
              ? `<textarea rows="2" class="f-select" data-prd-field="d_coreClaim" data-prd-id="${esc(item.id)}" style="width:92%;vertical-align:top;">${esc(dClaim)}</textarea>`
              : esc(dClaim)}
          </div>

          <!-- Twin Visual Block: f1 Real Product Photo + f2 Industrial Exploded Structural Diagram -->
          <div class="ppt-twin-visual">
            <div class="ppt-vis-card">
              <div style="font-size:10.5px;font-weight:800;color:var(--fg-muted);display:flex;justify-content:space-between;">
                <span><span class="ppt-idx">f1</span>产品实拍形态</span>
                <span>${esc(item.primaryBrand)}</span>
              </div>
              <img src="${esc(item.refProduct.image)}" alt="${esc(aName)}" data-open-detail="${esc(item.id)}" style="cursor:pointer;" />
              <div style="font-size:11px;font-weight:700;color:var(--fg);line-height:1.35;">${esc(cc.f_formCaption)}</div>
              <div style="font-size:10.5px;color:var(--fg-muted);border-top:1px dashed var(--border);padding-top:4px;white-space:pre-line;"><span class="ppt-idx">e</span>${esc(cc.e_usageFreq)}</div>
            </div>

            <div class="ppt-vis-card">
              <div style="font-size:10.5px;font-weight:800;color:var(--primary);display:flex;justify-content:space-between;">
                <span><span class="ppt-idx">f2</span>工业结构拆解图</span>
                <span>核心架构</span>
              </div>
              <img src="${esc(exp.image || item.refProduct.image)}" alt="${esc(exp.title || '结构拆解图')}" />
              <div class="ppt-exploded-legend">
                ${callouts.map((c) => `<span><b>${esc(c.num)}</b> ${esc(c.part)}</span>`).join('')}
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: g / h / i / j Quantified RTB Pillars -->
        <div class="ppt-right">
          ${pillars.map((pl, idx) => {
            const letter = ['g', 'h', 'i'][idx] || 'g';
            return `
              <div class="ppt-rtb-row">
                <div>
                  <div class="ppt-rtb-h"><span class="ppt-idx">${letter}</span>${esc(pl.title)}</div>
                  <div class="ppt-rtb-p">${highlightRedNumbers(pl.desc)}</div>
                </div>
                <div class="ppt-rtb-vis ${visThemes[idx % 3]}">
                  <strong>${esc(pl.statBig)}</strong>
                  <span>${esc(pl.statLabel)}</span>
                </div>
              </div>
            `;
          }).join('')}

          <div class="ppt-zero-bar">
            <span class="ppt-idx">j</span>4. ${highlightRedNumbers(cc.j_zeroBurden)}
          </div>
        </div>
      </section>
      <div class="ppt-selfcheck-bar">
        <span><strong style="color:var(--ok);">✅ 12/19 品牌定位契合自检：</strong>${esc(item.brandFitSelfCheck || item.brandReason)}</span>
        <span style="font-size:11px;color:var(--fg-muted);">寻源：<strong>${esc(item.channelTrack)}</strong></span>
      </div>
    `;
  }

  function renderHammerTab(item, isEditing) {
    const edit = state.prdEdits[item.id] || {};
    const mem = item.visualHammer?.memoryAnchor || {};
    const memSymbol = edit.memSymbol || mem.symbol || '';
    const memPoint = edit.memPoint || mem.sellingPoint || '';
    const memAnalogy = edit.memAnalogy || mem.vividAnalogy || '';

    return `
      <section class="ifc-mod ifc-mod-hl" style="padding:18px 20px;">
        <div class="ifc-mod-title" style="color:var(--primary);font-size:15px;">🎬 配套模块 ① · 营销可视化画板（「给桃子剃毛」式记忆点视觉锤）</div>
        ${isEditing ? `
          <input type="text" class="f-select" data-prd-field="memSymbol" data-prd-id="${esc(item.id)}" value="${esc(memSymbol)}" placeholder="记忆点符号" />
          <input type="text" class="f-select" data-prd-field="memPoint" data-prd-id="${esc(item.id)}" value="${esc(memPoint)}" placeholder="对应卖点" />
          <textarea rows="3" class="f-select" data-prd-field="memAnalogy" data-prd-id="${esc(item.id)}" style="width:100%;">${esc(memAnalogy)}</textarea>
        ` : `
          <div class="ifc-mem-card" style="padding:13px 15px;">
            <div style="font-size:16px;font-weight:900;color:var(--primary);margin-bottom:5px;">核心记忆点符号：${esc(memSymbol)}</div>
            <div style="font-size:13px;color:var(--fg);line-height:1.6;">
              <strong>对应功效卖点：</strong>${esc(memPoint)}<br/>
              <strong>视觉化画面类比：</strong>${esc(memAnalogy)}
            </div>
          </div>
        `}
        <div class="ifc-grid-2">
          <div class="info-tile" style="background:var(--surface);">
            <h5 style="color:var(--primary);">黄金前 3 秒短视频痛点钩子</h5>
            <div style="font-size:13px;line-height:1.6;">${esc(item.visualHammer?.threeSecHook)}</div>
          </div>
          <div class="info-tile" style="background:var(--surface);">
            <h5 style="color:var(--primary);">10 秒直播间极端对比实验</h5>
            <div style="font-size:13px;line-height:1.6;">${esc(item.visualHammer?.liveExperiment)}</div>
          </div>
        </div>
      </section>
    `;
  }

  function renderCompetitorTab(item) {
    const ct = item.competitorTeardown || {};
    const refUrl = getRefUrl(item);
    return `
      <section class="ifc-mod" style="padding:18px 20px;">
        <div class="ifc-mod-title" style="font-size:15px;">⚔️ 配套模块 ② · 行业头部 TOP 竞品痛点拆解与破局对比</div>
        <div style="display:flex;gap:14px;align-items:center;background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:12px;">
          <img src="${esc(item.refProduct.image)}" alt="${esc(ct.topBrandModel)}" style="width:68px;height:68px;object-fit:contain;background:#fff;border:1px solid var(--border);border-radius:8px;padding:4px;" />
          <div style="min-width:0;flex:1;">
            <div style="font-size:14px;font-weight:900;">
              ${refUrl
                ? `<a href="${esc(refUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link">🔗 ${esc(ct.topBrandModel || item.refProduct.brandModel)} ↗</a>`
                : esc(ct.topBrandModel || item.refProduct.brandModel)}
              <span style="margin-left:8px;font-family:var(--font-mono);color:var(--primary);">${esc(ct.topPrice || item.refProduct.priceDisplay)}</span>
            </div>
            <div style="font-size:12.5px;color:var(--fg-secondary);margin-top:4px;line-height:1.5;">${esc(ct.proof || item.refProduct.salesOrProof)}</div>
          </div>
        </div>
        <div class="ifc-grid-2">
          <div class="ifc-pain" style="padding:12px 14px;font-size:13px;">
            <strong style="display:block;margin-bottom:4px;">✕ TOP 标杆竞品核心未解决痛点</strong>
            ${esc(ct.competitorPain)}
          </div>
          <div class="ifc-gain" style="padding:12px 14px;font-size:13px;">
            <strong style="display:block;margin-bottom:4px;">✓ 由莱集团差异化破局与重构方案</strong>
            ${esc(ct.ourBreakthrough)}
          </div>
        </div>
        <div style="font-size:12.5px;color:var(--fg-secondary);background:var(--surface);border:1px solid var(--border);border-radius:9px;padding:10px 13px;line-height:1.55;">
          <strong>📊 三步透明市场测算公式：</strong>${esc(item.market?.formula)}<br/>
          <strong>⚙ 工程技术攻克点：</strong>${esc(item.techToCrack)} ｜ <strong>双轨合规：</strong>${esc(item.dualCompliance)}
        </div>
      </section>
    `;
  }

  function renderFocusCanvas(item) {
    const sm = state.samples[item.id] || {};
    const rm = state.intentReasons[item.id] || {};
    const noteVal = state.notes[item.id] || '';
    const isEditing = state.editingPrdId === item.id;
    const mem = item.visualHammer?.memoryAnchor || {};
    const ct = item.competitorTeardown || {};
    const refUrl = getRefUrl(item);
    const activeTab = state.intentSubTab || 'concept';

    const mainTabHtml = activeTab === 'hammer'
      ? renderHammerTab(item, isEditing)
      : (activeTab === 'competitor' ? renderCompetitorTab(item) : renderPptConceptCard(item, isEditing));

    return `
      <section class="intent-focus-canvas" aria-label="单品崔斯产品定义概念卡工作台">
        <!-- Top 3-Module Tab Switcher + Key Meta Pills + Actions -->
        <div class="ppt-topbar">
          <div class="uf-seg">
            <button type="button" class="uf-seg-btn ${activeTab === 'concept' ? 'active' : ''}" data-intent-subtab="concept">📋 标准产品定义概念卡 (a~j)</button>
            <button type="button" class="uf-seg-btn ${activeTab === 'hammer' ? 'active' : ''}" data-intent-subtab="hammer">🎬 营销可视化画板</button>
            <button type="button" class="uf-seg-btn ${activeTab === 'competitor' ? 'active' : ''}" data-intent-subtab="competitor">⚔️ TOP 竞品痛点拆解</button>
          </div>
          <div class="ifc-actions">
            <span class="plan-price-badge">规划价 ¥${Number(item.recommendedPriceRMB || 0).toLocaleString()}</span>
            <span class="fit-score-pill">匹配 ${esc(item.fitScore)}分</span>
            <button type="button" class="btn-outline ${isEditing ? 'is-active' : ''}" data-toggle-prd-edit="${esc(item.id)}" style="padding:5px 10px;font-size:12px;">
              ${isEditing ? '✓ 完成微调' : '✎ 编辑概念卡'}
            </button>
            <button type="button" class="btn-primary" data-export-single-prd="${esc(item.id)}" style="padding:5px 11px;font-size:12px;">
              ⬇ 导出 PPT 一页纸
            </button>
            <button type="button" class="btn-outline ifc-remove-btn" data-toggle-intent="${esc(item.id)}" style="padding:5px 9px;font-size:12px;" title="移出意向深化库">
              ✕ 移出
            </button>
          </div>
        </div>

        ${mainTabHtml}

        <!-- Always-visible Companion Strip below Concept Card -->
        ${activeTab === 'concept' ? `
          <div class="ppt-companion-strip">
            <div class="ppt-comp-card" style="border-left:3.5px solid var(--primary);">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
                <strong style="font-size:12.5px;color:var(--fg);">🎬 配套 ① · 营销可视化视觉锤</strong>
                <strong style="font-size:12px;color:var(--primary);">${esc(mem.symbol || '')}</strong>
              </div>
              <div style="font-size:12px;color:var(--fg-secondary);line-height:1.52;">${esc(mem.vividAnalogy || item.visualHammer?.liveExperiment)}</div>
            </div>
            <div class="ppt-comp-card" style="border-left:3.5px solid var(--ok);">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;flex-wrap:wrap;">
                <strong style="font-size:12.5px;color:var(--fg);">⚔️ 配套 ② · 头部 TOP 竞品痛点拆解</strong>
                ${refUrl ? `<a href="${esc(refUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link" style="font-size:11.5px;">🔗 ${esc((ct.topBrandModel || '').slice(0, 26))} ↗</a>` : ''}
              </div>
              <div style="font-size:12px;color:var(--fg-secondary);line-height:1.52;">
                <span style="color:var(--danger);"><strong>✕ 竞品槽点：</strong>${esc(ct.competitorPain)}</span><br/>
                <span style="color:var(--ok);"><strong>✓ 我方破局：</strong>${esc(ct.ourBreakthrough)}</span>
              </div>
            </div>
          </div>
        ` : ''}

        <!-- Compact 1-Line Collaborative Memo & Teardown Bar -->
        <div class="ifc-memo-bar">
          <strong style="color:var(--intent-gold);white-space:nowrap;">✍️ 意向备忘</strong>
          <input type="text" class="uf-select" data-intent-recommender="${esc(item.id)}" value="${esc(rm.recommender || '')}" placeholder="推荐人/业务组" style="background:var(--surface);cursor:text;" />
          <input type="text" class="uf-select" data-intent-reason="${esc(item.id)}" value="${esc(rm.reason || '')}" placeholder="一句话看中理由 / 拆机BOM与评审结论…" style="background:var(--surface);cursor:text;" />
          <input type="url" class="uf-select" data-intent-docurl="${esc(item.id)}" value="${esc(rm.docUrl || '')}" placeholder="挂回外部飞书专项立项文档 URL…" style="background:var(--surface);cursor:text;" />
          ${rm.docUrl
            ? `<a href="${esc(rm.docUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline" style="padding:4px 10px;font-size:11.5px;text-decoration:none;white-space:nowrap;">打开文档 ↗</a>`
            : `<input type="text" class="uf-select" data-sample-bom="${esc(item.id)}" value="${esc(sm.bom || '')}" placeholder="BOM(如¥165)" style="width:98px;background:var(--surface);cursor:text;" />`}
        </div>
        <div style="display:none;"><input data-note-id="${esc(item.id)}" value="${esc(noteVal)}" /></div>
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
                <th style="width:230px;">意向新品（点击看概念卡）</th>
                <th style="width:140px;">唯一主归属 & 规划价</th>
                <th style="width:205px;">头部 TOP 对标品（直达）</th>
                <th style="width:265px;">核心利益点 Slogan & 视觉锤</th>
                <th>看中理由 & 飞书文档</th>
                <th style="width:125px;">快捷操作</th>
              </tr>
            </thead>
            <tbody>
              ${visible.map((it) => {
                const rm = state.intentReasons[it.id] || {};
                const mem = it.visualHammer?.memoryAnchor || {};
                const cc = it.conceptCard || {};
                const refUrl = getRefUrl(it);
                return `
                  <tr>
                    <td>
                      <div style="display:flex;align-items:center;gap:9px;">
                        <img src="${esc(it.refProduct.image)}" alt="${esc(it.shortName)}" data-select-intent-focus="${esc(it.id)}"
                             style="width:40px;height:40px;object-fit:contain;background:#fff;border:1px solid var(--border);border-radius:7px;padding:2px;cursor:pointer;flex-shrink:0;" />
                        <div style="min-width:0;">
                          <div style="font-weight:800;color:var(--fg);cursor:pointer;line-height:1.3;" data-select-intent-focus="${esc(it.id)}">${esc(it.shortName || it.name)}</div>
                          <div style="font-size:11px;color:var(--ok);font-weight:700;">战略匹配 ${esc(it.fitScore)}分</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style="font-weight:700;">${esc(it.primaryBrand)} · ${esc(it.productRole)}</div>
                      <div style="font-family:var(--font-mono);font-size:12px;font-weight:800;color:var(--primary);">规划价 ¥${Number(it.recommendedPriceRMB || 0).toLocaleString()}</div>
                    </td>
                    <td>
                      ${refUrl
                        ? `<a href="${esc(refUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link">🔗 ${esc(it.refProduct.brandModel)} ↗</a>`
                        : esc(it.refProduct.brandModel)}
                      <div style="font-size:11px;color:var(--fg-muted);margin-top:2px;">${esc(it.refProduct.priceDisplay.split('·')[0].trim())}</div>
                    </td>
                    <td>
                      <div style="font-size:12px;font-weight:700;color:var(--fg);">${esc(cc.b_slogan || it.recommendReason)}</div>
                      <div style="font-size:11px;color:var(--primary);font-weight:700;margin-top:3px;">🎬 ${esc(mem.symbol || '')}</div>
                    </td>
                    <td>
                      <div style="font-size:12px;color:var(--fg);">${rm.reason ? esc(rm.reason) : '<span style="color:var(--fg-muted);">待填写看中理由</span>'}</div>
                      ${rm.docUrl ? `<a href="${esc(rm.docUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link" style="font-size:11px;margin-top:2px;display:inline-block;">📄 打开飞书文档 ↗</a>` : ''}
                    </td>
                    <td>
                      <div style="display:flex;flex-direction:column;gap:5px;">
                        <button type="button" class="btn-detail" data-select-intent-focus="${esc(it.id)}" style="width:100%;">查看概念卡 →</button>
                        <button type="button" class="btn-outline" data-export-single-prd="${esc(it.id)}" style="padding:3px 7px;font-size:11px;">⬇ 导出PPT卡</button>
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
      : poolAll.filter((it) => it.primaryBrand === state.intentBrandFilter || (it.brands || []).includes(state.intentBrandFilter));

    const q = (state.intentSearch || '').trim().toLowerCase();
    const visible = q
      ? brandFiltered.filter((it) => {
          const rm = state.intentReasons[it.id] || {};
          const hay = `${it.shortName} ${it.name} ${it.refProduct?.brandModel} ${it.recommendReason} ${rm.reason || ''}`.toLowerCase();
          return hay.includes(q);
        })
      : brandFiltered;

    state.currentFilteredIds = visible.map((i) => i.id);

    if (visible.length && !visible.some((p) => p.id === state.intentSelectedId)) {
      state.intentSelectedId = visible[0].id;
    } else if (!visible.length) {
      state.intentSelectedId = null;
    }

    const activeItem = visible.find((p) => p.id === state.intentSelectedId) || visible[0] || null;
    const activeIdx = activeItem ? visible.findIndex((p) => p.id === activeItem.id) + 1 : 0;

    const toolbarHtml = `
      <div class="intent-clean-toolbar">
        <div class="ict-left">
          <strong class="ict-title">★ 意向深化库 · 崔斯标准概念卡 (${poolAll.length})</strong>
          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
            ${brands.map((b) => {
              const cnt = b === 'ALL' ? poolAll.length : poolAll.filter((it) => it.primaryBrand === b || (it.brands || []).includes(b)).length;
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
            <button type="button" class="uf-seg-btn ${state.intentViewMode !== 'table' ? 'active' : ''}" data-intent-view="focus">◧ 崔斯概念卡聚焦</button>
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

    const railItemsHtml = visible.map((it) => {
      const isSel = activeItem && it.id === activeItem.id;
      const rm = state.intentReasons[it.id] || {};
      const brandShort = it.primaryBrand === '新赛道孵化' ? '新赛道' : it.primaryBrand;
      return `
        <button type="button" class="intent-q-item ${isSel ? 'active' : ''}" data-select-intent-focus="${esc(it.id)}">
          <img src="${esc(it.refProduct.image)}" alt="${esc(it.shortName || it.name)}" loading="lazy" />
          <div style="min-width:0;flex:1;">
            <div class="iq-top">
              <strong class="iq-name">${esc(it.shortName || it.name)}</strong>
              ${rm.docUrl ? '<span class="iq-doc-pill">📄 文档</span>' : `<span class="iq-fit-badge">${esc(it.fitScore)}分</span>`}
            </div>
            <div class="iq-meta">${esc(brandShort)} · 规划 ¥${Number(it.recommendedPriceRMB || 0).toLocaleString()}</div>
            <div class="iq-reason">${esc(rm.reason || it.conceptCard?.b_slogan || it.recommendReasonTag || '')}</div>
          </div>
        </button>
      `;
    }).join('');

    mount.innerHTML = `
      ${toolbarHtml}
      <div class="intent-master-detail">
        <aside class="intent-rail" aria-label="意向备选清单">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:800;color:var(--fg-secondary);">
            <span>意向清单（点选生成概念卡）</span>
            <span style="color:var(--primary);font-family:var(--font-mono);">${activeIdx} / ${visible.length}</span>
          </div>
          <input type="search" class="intent-rail-search" data-intent-search="1" value="${esc(state.intentSearch)}" placeholder="⌕ 检索意向新品…" aria-label="检索意向新品" />
          <div class="intent-rail-list">
            ${railItemsHtml || '<div style="text-align:center;padding:24px 10px;font-size:12px;color:var(--fg-muted);">无匹配意向品</div>'}
          </div>
        </aside>
        ${activeItem
          ? renderFocusCanvas(activeItem)
          : '<div class="panel-card" style="display:flex;align-items:center;justify-content:center;min-height:360px;color:var(--fg-muted);">当前筛选下暂无意向品</div>'}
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
      App.showToast('当前意向深化库为空');
      return;
    }
    const headers = [
      '序号', '战略匹配分', '唯一主归属品牌', '品牌品线', '产品角色', '短品名', '规划价RMB',
      'a_概念品名', 'b_核心总利益点', 'd_核心卖点主张', '参考TOP原品', '原品商品链接', '参考售价',
      '市场规模梯队', '可切规模', '三步测算公式', '营销视觉锤符号', '推荐人', '看中理由', '飞书文档'
    ];
    const rows = items.map((it, idx) => {
      const rm = state.intentReasons[it.id] || {};
      const mem = it.visualHammer?.memoryAnchor || {};
      const cc = it.conceptCard || {};
      return [
        idx + 1, it.fitScore, it.primaryBrand, it.brandProductLine, it.productRole, it.shortName, it.recommendedPriceRMB,
        cc.a_name || '', cc.b_slogan || '', cc.d_coreClaim || '', it.refProduct?.brandModel || '', getRefUrl(it),
        it.refProduct?.priceDisplay || '', it.market?.tierBucket || '', it.market?.headline || '', it.market?.formula || '',
        mem.symbol || '', rm.recommender || '', rm.reason || '', rm.docUrl || ''
      ];
    });
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `ulike_intent_concept_cards_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}_v5.0.csv`;
    a.click();
    App.showToast(`已导出 ${items.length} 款意向新品概念卡 CSV`);
  }

  function exportBlindReviewCSV() {
    const items = PRODUCTS.filter((it) => !isInIntentPool(it.id));
    const headers = [
      '序号', '战略匹配分', '技术难度档位', '是否第一优先级P0', '唯一主归属品牌', '短品名', '规划价RMB',
      '头部TOP对标原品', '原品直达链接', '推荐理由', '可切规模', '三步测算公式', '评估人打分(优/中/淘汰)', '评估意见'
    ];
    const diffLabels = { replicate: '现有产线直接复刻', tackle: '需局部技术攻坚', institute: '需建研究院长期研发' };
    const rows = items.map((it, idx) => [
      idx + 1, it.fitScore, diffLabels[it.techDifficulty] || it.techDifficulty, it.isP0Priority ? '🏆 P0第一优先级' : '',
      it.primaryBrand, it.shortName, it.recommendedPriceRMB, it.refProduct?.brandModel || '', getRefUrl(it),
      it.recommendReason || '', it.market?.headline || '', it.market?.formula || '', '', ''
    ]);
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `ulike_blind_review_non_intent_${items.length}skus_v5.0.csv`;
    a.click();
    App.showToast(`已导出 ${items.length} 款去意向品盲审评估表（供团队核对优质占比）`);
  }

  function exportIntentMarkdown() {
    const items = PRODUCTS.filter((it) => isInIntentPool(it.id));
    if (!items.length) {
      App.showToast('当前意向深化库为空');
      return;
    }
    const lines = [`# 由莱集团 · 意向新品崔斯标准概念卡汇编（共 ${items.length} 款）`, `> 版本：v5.0.0`, ''];
    items.forEach((it, idx) => {
      const cc = it.conceptCard || {};
      const mem = it.visualHammer?.memoryAnchor || {};
      lines.push(`## ${idx + 1}. ${cc.a_name || it.shortName}（${it.primaryBrand} · 规划价 ¥${it.recommendedPriceRMB} · 匹配 ${it.fitScore}分）`);
      lines.push(`- **核心利益点**：${cc.b_slogan}`);
      lines.push(`- **核心卖点主张**：${cc.d_coreClaim}`);
      lines.push(`- **对标 TOP 原品**：[${it.refProduct?.brandModel}](${getRefUrl(it)})（${it.refProduct?.priceDisplay}）`);
      lines.push(`- **三步市场测算**：${it.market?.formula}`);
      lines.push(`- **营销视觉锤**：${mem.symbol} —— ${mem.vividAnalogy}`);
      lines.push('');
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8;' }));
    a.download = `ulike_concept_cards_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}_v5.0.md`;
    a.click();
    App.showToast(`已导出 ${items.length} 款意向新品 Markdown 汇编`);
  }

  App.fetchImageAsBase64 = fetchImageAsBase64;
  App.exportSinglePrdProposalHtml = exportSinglePrdProposalHtml;
  App.renderIntentWorkspace = renderIntentWorkspace;
  App.exportIntentCSV = exportIntentCSV;
  App.exportBlindReviewCSV = exportBlindReviewCSV;
  App.exportIntentMarkdown = exportIntentMarkdown;
})(typeof window !== 'undefined' ? window : globalThis);
