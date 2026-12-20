/* ==========================================================================
   Ulike Hub v6.1 — Workspace 2: ★ 意向深化库 · 产品概念卡
   - Unified 《产品概念卡》 naming across all titles, buttons, aria-labels & exports
   - Strictly unique primaryBrand count pills summing cleanly to pool total
   - Clear 3-Module Architecture (each with Numbered Badge + Title + 1-Line Summary):
     01 · 消费者《产品概念卡》 (Shared Elevated Floating Collectible PPT-Faithful Card)
     02 · 营销可视化与头部竞品破局 (Interactive Action-Contrast Visual Hammer + Teardown)
     03 · 集团品牌契合自检与内部立项留存 (100% Isolated B2B Metrics, BOM, Feishu Doc Mount)
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { PRODUCTS, PRODUCT_MAP, TIER_META, state, esc, isInIntentPool } = App;

  function getRefUrl(item) {
    return (item.refProduct && (item.refProduct.productUrl || (item.refProduct.links && item.refProduct.links[0] && item.refProduct.links[0].url))) || '';
  }

  function highlightRedNumbers(text) {
    if (App.highlightRedNumbers) return App.highlightRedNumbers(text);
    return esc(text || '').replace(/([+-]?\d+(?:\.\d+)?(?:%|℃|倍|x|mm|ml|mg|nm|分钟|秒|\+))/gi, '<span class="ppt-red-num">$1</span>');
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
    const vhDataUri = await fetchImageAsBase64(item.visualHammer?.image || '');
    const expCallouts = (item.explodedDiagram?.callouts || []).slice(0, 4);
    const refUrl = getRefUrl(item);

    const aName = edit.a_name || cc.a_name || item.shortName || item.name;
    const bSlogan = edit.b_slogan || cc.b_slogan || '';
    const dClaim = edit.d_coreClaim || cc.d_coreClaim || '';
    const pillars = (cc.rtbPillars || []).slice(0, 3);

    const html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"/>
<title>由莱集团 · 产品概念卡_${esc(aName)}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;background:#F6F5F2;color:#14181F;padding:28px;line-height:1.58;}
  .sheet{max-width:1080px;margin:0 auto;background:#fff;border:1px solid #E4DDD4;border-top:4px solid #9E1B5E;border-radius:18px;padding:26px 30px;box-shadow:0 18px 42px -10px rgba(20,24,31,.12);}
  .grid{display:grid;grid-template-columns:45% 55%;gap:26px;}
  .left{display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;padding-right:22px;border-right:1px dashed #E2DCD2;}
  h1{font-size:25px;font-weight:900;color:#14181F;}
  .slogan{font-size:15.5px;font-weight:800;color:#9E1B5E;border-bottom:2px solid #F3C6DE;padding-bottom:3px;}
  .insight{background:#FAF9F7;border:1px solid #ECE8E0;border-radius:11px;padding:11px 14px;font-size:12.5px;color:#334155;width:100%;}
  .claim{color:#C81E1E;font-size:14.5px;font-weight:900;background:#FEF2F2;border:1px solid #FECACA;border-radius:11px;padding:10px 14px;width:100%;}
  .bot{display:grid;grid-template-columns:0.92fr 1.08fr;gap:10px;width:100%;align-items:stretch;}
  .usage{background:#F8FAFC;border:1px solid #E2E8F0;border-radius:11px;padding:10px 12px;font-size:12px;white-space:pre-line;text-align:left;}
  .form{background:#FAF9F7;border:1px solid #E7E5DF;border-radius:11px;padding:9px;}
  .form img{width:100%;height:105px;object-fit:contain;background:#fff;border:1px solid #ECEAE4;border-radius:7px;padding:4px;}
  .rtb{display:flex;flex-direction:column;gap:11px;justify-content:space-between;}
  .rtb-row{display:grid;grid-template-columns:1fr 122px;gap:14px;align-items:center;padding:11px 14px;background:#FAF9F7;border:1px solid #ECE8E0;border-radius:12px;}
  .vis{height:74px;border-radius:10px;background:#FDF2F8;border:1px solid #F3C6DE;color:#9E1B5E;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:6px;}
  .vis strong{font-size:20px;font-weight:900;}
  .vis span{font-size:10.5px;font-weight:700;margin-top:3px;}
  .zero{background:#F0FDF4;border:1px solid #BBF7D0;border-radius:10px;padding:10px 14px;font-size:13px;color:#166534;font-weight:800;}
  .ppt-red-num{color:#DC2626;font-weight:900;}
  .foot{margin-top:18px;padding-top:16px;border-top:1.5px dashed #E2E0DA;display:grid;grid-template-columns:1.15fr 0.85fr;gap:14px;font-size:12.5px;}
  .fbox{background:#FAF9F7;border:1px solid #E2E0DA;border-radius:12px;padding:12px 14px;}
</style></head><body>
  <div class="sheet">
    <div style="display:flex;justify-content:space-between;margin-bottom:16px;font-size:12px;color:#64748B;">
      <span>由莱集团 · 产品概念卡（纯消费者用研版）｜ 归属：${esc(item.primaryBrand)} · ${esc(item.brandProductLine)}</span>
      <span>规划价 ¥${Number(item.recommendedPriceRMB || 0).toLocaleString()} ｜ 战略匹配度 ${esc(item.fitScore)}分</span>
    </div>
    <div class="grid">
      <div class="left">
        <h1>${esc(aName)}</h1>
        <div class="slogan">「${esc(bSlogan)}」</div>
        <div class="insight"><strong>${esc(cc.c_insightTitle)}</strong><br/>${esc(cc.c_oldPain)}<br/><strong>${esc(cc.c_solution)}</strong></div>
        <div class="claim">${highlightRedNumbers(dClaim)}</div>
        <div class="bot">
          <div class="usage"><strong>使用方式与频次</strong><br/>${esc(cc.e_usageFreq)}</div>
          <div class="form">
            <div style="display:grid;grid-template-columns:1fr 1.15fr;gap:6px;">
              <div><img src="${imgDataUri}" alt="${esc(aName)}" /><div style="font-size:10px;color:#64748B;margin-top:3px;">产品实拍形态</div></div>
              <div><img src="${expDataUri}" alt="工业结构拆解图" /><div style="font-size:10px;color:#9E1B5E;font-weight:700;margin-top:3px;">工业结构拆解图</div></div>
            </div>
            <div style="font-size:10px;color:#475569;text-align:left;margin-top:6px;">${expCallouts.map((c) => `<b>${esc(c.num)}</b> ${esc(c.part)}`).join(' ｜ ')}</div>
          </div>
        </div>
      </div>
      <div class="rtb">
        ${pillars.map((p, idx) => `
          <div class="rtb-row">
            <div><strong style="font-size:14.5px;display:block;margin-bottom:3px;">${esc(String(p.title || '').match(/^\d/) ? p.title : `${idx + 1}. ${p.title || ''}`)}</strong><div style="font-size:12.5px;color:#475569;">${highlightRedNumbers(p.desc)}</div></div>
            <div class="vis"><strong>${esc(p.statBig)}</strong><span>${esc(p.statLabel)}</span></div>
          </div>
        `).join('')}
        <div class="zero">4. 零负担安心承诺：${highlightRedNumbers(cc.j_zeroBurden)}</div>
      </div>
    </div>
    <div class="foot">
      <div class="fbox">
        <strong style="color:#9E1B5E;">🎬 营销可视化视觉锤 · ${esc(mem.symbol)}</strong>
        ${vhDataUri ? `<img src="${vhDataUri}" alt="营销可视化对比图" style="width:100%;border-radius:8px;margin:8px 0;border:1px solid #E2E0DA;" />` : ''}
        <p>${esc(mem.vividAnalogy)}</p>
      </div>
      <div class="fbox">
        <strong style="color:#0F766E;">⚔ 头部 TOP 竞品痛点拆解 · ${refUrl ? `<a href="${esc(refUrl)}" style="color:#9E1B5E;">${esc(ct.topBrandModel)}</a>` : esc(ct.topBrandModel)}</strong>
        <p style="margin-top:8px;color:#B91C1C;">✕ 原品痛点：${esc(ct.competitorPain)}</p>
        <p style="margin-top:6px;color:#047857;">✓ 由莱破局：${esc(ct.ourBreakthrough)}</p>
        <p style="margin-top:10px;padding-top:8px;border-top:1px dashed #E2E0DA;color:#475569;"><strong>内部评审口径：</strong>${esc(item.brandFitSelfCheck || item.brandReason)}（${esc(item.market?.headline)}）</p>
      </div>
    </div>
  </div>
</body></html>`;

    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8;' }));
    a.download = `ulike_product_concept_card_${item.id}_v6.1.html`;
    a.click();
    App.showToast(`已导出独立离线《产品概念卡》：${aName}`);
  }

  function renderFocusCanvas(item) {
    const sm = state.samples[item.id] || {};
    const rm = state.intentReasons[item.id] || {};
    const noteVal = state.notes[item.id] || '';
    const isEditing = state.editingPrdId === item.id;
    const ct = item.competitorTeardown || {};
    const tm = TIER_META[item.tier] || TIER_META.MAIN;
    const refUrl = getRefUrl(item);

    return `
      <section class="intent-focus-v61" aria-label="单品产品概念卡深化工作台">
        <!-- Top Compact Product Identity & Action Strip -->
        <header class="intent-hero-strip">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0;">
            <span class="tier-badge ${tm.cls}">${esc(item.primaryBrand)} · ${esc(tm.short)}</span>
            <h2 style="font-size:18px;font-weight:900;color:var(--fg);">${esc(item.shortName || item.name)}</h2>
            <span class="fit-score-pill ${Number(item.fitScore) >= 90 ? 'is-s' : 'is-a'}">匹配 ${esc(item.fitScore)} 分</span>
            <span style="font-size:12.5px;color:var(--fg-muted);">我方规划价 <strong style="color:var(--primary);font-family:var(--font-mono);">¥${Number(item.recommendedPriceRMB || 0).toLocaleString()}</strong></span>
            ${refUrl
              ? `<span style="font-size:12px;color:var(--fg-muted);">· 标杆：<a href="${esc(refUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link">${esc(ct.topBrandModel || item.refProduct.brandModel)} ↗</a></span>`
              : ''}
          </div>
          <div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap;">
            <button type="button" class="btn-outline ${isEditing ? 'is-active' : ''}" data-toggle-prd-edit="${esc(item.id)}" style="padding:5px 11px;font-size:12px;">
              ${isEditing ? '✓ 完成微调' : '✎ 在线微调'}
            </button>
            <button type="button" class="btn-primary" data-export-single-prd="${esc(item.id)}" style="padding:5px 12px;font-size:12px;">
              ⬇ 导出概念卡 HTML
            </button>
            <button type="button" class="btn-outline ifc-remove-btn" data-toggle-intent="${esc(item.id)}" style="padding:5px 9px;font-size:12px;" title="移出意向深化库">
              ✕ 移出
            </button>
          </div>
        </header>

        <!-- MODULE 01: Floating Collectible PPT-Faithful Product Concept Card -->
        <section class="v61-mod-box" aria-label="模块01 消费者产品概念卡">
          <div class="v61-mod-hdr">
            <div class="v61-mod-hdr-l">
              <span class="v61-mod-num">01</span>
              <strong class="v61-mod-title">消费者《产品概念卡》</strong>
              <span class="v61-mod-summary">严格对标标准化用研 PPT 格式，升级为立体悬浮卡片样式，100% 纯消费者口吻，可直接用于用户测试与立项宣讲。</span>
            </div>
            <span class="pain-pill-v6" style="background:var(--primary-soft);color:var(--primary);border-color:var(--primary-border);">悬浮卡片 · 悬停微浮高亮</span>
          </div>
          ${App.renderFloatingConceptCard ? App.renderFloatingConceptCard(item, { isEditing, cornerBadge: '✨ 悬浮收藏级 · 产品概念卡' }) : ''}
        </section>

        <!-- MODULE 02: Compact Controlled-Proof Visual Hammer Thumbnail & Competitor Teardown -->
        <section class="v61-mod-box is-compact-v63" aria-label="模块02 营销可视化与头部竞品破局">
          <div class="v61-mod-hdr">
            <div class="v61-mod-hdr-l">
              <span class="v61-mod-num">02</span>
              <strong class="v61-mod-title">营销可视化与头部竞品破局</strong>
              <span class="v61-mod-summary">分品类同条件实证对比小图（点击放大拖拽幕帘 + 三拍分镜），右侧并排对照头部标杆短板与破局点。</span>
            </div>
          </div>
          <div class="intent-mod2-grid intent-mod2-v63">
            <div style="display:flex;flex-direction:column;">
              ${App.renderVisualHammerWidget ? App.renderVisualHammerWidget(item, { context: 'intent' }) : ''}
            </div>
            <div class="intent-comp-panel is-compact-v63">
              <div style="display:flex;gap:10px;align-items:center;padding-bottom:7px;border-bottom:1px solid var(--border);">
                <img src="${esc(item.refProduct.image)}" alt="${esc(ct.topBrandModel)}" style="width:46px;height:46px;object-fit:contain;background:#fff;border:1px solid var(--border);border-radius:8px;padding:2px;flex-shrink:0;" />
                <div style="min-width:0;flex:1;">
                  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;">
                    <strong style="font-size:12.8px;font-weight:900;color:var(--fg);">
                      ⚔ 头部竞品 · ${refUrl ? `<a href="${esc(refUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link">${esc(ct.topBrandModel || item.refProduct.brandModel)} ↗</a>` : esc(ct.topBrandModel || item.refProduct.brandModel)}
                    </strong>
                    <span style="font-size:11.8px;font-family:var(--font-mono);color:var(--primary);font-weight:800;">${esc(ct.topPrice || item.refProduct.priceDisplay)}</span>
                  </div>
                  <div style="font-size:11px;color:var(--fg-muted);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(ct.proof || item.refProduct.salesOrProof)}</div>
                </div>
              </div>
              <div class="intent-comp-vs2">
                <div class="ifc-pain" style="padding:7px 9px;font-size:11.6px;line-height:1.42;">
                  <strong style="display:block;margin-bottom:2px;">✕ 原品短板</strong>
                  ${esc(ct.competitorPain)}
                </div>
                <div class="ifc-gain" style="padding:7px 9px;font-size:11.6px;line-height:1.42;">
                  <strong style="display:block;margin-bottom:2px;">✓ 我方破局</strong>
                  ${esc(ct.ourBreakthrough)}
                </div>
              </div>
              <div style="background:var(--surface-subtle);border:1px solid var(--border);border-radius:8px;padding:6px 9px;font-size:11.2px;color:var(--fg-secondary);line-height:1.4;">
                <strong>📊 规模口径：</strong>${esc(item.market?.headline)}（${esc(item.market?.growthShort || '')}） · <span style="color:var(--fg-muted);">${esc(item.market?.formula)}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- MODULE 03: Isolated Internal Review, Objective Brand Fit & Feishu Doc Mount -->
        <section class="v61-mod-box is-compact-v63" aria-label="模块03 品牌契合判断与内部立项备忘">
          <div class="v61-mod-hdr">
            <div class="v61-mod-hdr-l">
              <span class="v61-mod-num">03</span>
              <strong class="v61-mod-title">品牌契合判断与内部立项备忘</strong>
              <span class="v61-mod-summary">商业测算、品牌契合度客观判断、BOM 预估与飞书文档独立归档，与上方消费者概念卡物理隔离。</span>
            </div>
          </div>
          <div class="intent-mod3-grid">
            <div class="intent-m3-card">
              <strong style="color:var(--ok);font-size:12.5px;">✓ 12/19 品牌契合判据与合规</strong>
              <div style="font-size:12px;color:var(--fg-secondary);margin-top:5px;line-height:1.52;">${esc(item.brandFitSelfCheck || item.brandReason)}</div>
              <div style="font-size:11.2px;color:var(--fg-muted);margin-top:5px;">
                <strong>工程攻克：</strong>${esc(item.techToCrack)} ｜ <strong>双轨合规：</strong>${esc(item.dualCompliance)}
              </div>
            </div>
            <div class="intent-m3-card">
              <strong style="color:var(--fg);font-size:12.5px;">⚙ 买样拆机与评审人记录</strong>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:7px;">
                <input type="text" class="uf-v6-sel" data-sample-bom="${esc(item.id)}" value="${esc(sm.bom || '')}" placeholder="预估 BOM (如 ¥185)" style="max-width:none;cursor:text;" />
                <input type="text" class="uf-v6-sel" data-sample-score="${esc(item.id)}" value="${esc(sm.score || '')}" placeholder="真机体测分 (如 9.2)" style="max-width:none;cursor:text;" />
              </div>
              <input type="text" class="uf-v6-sel" data-intent-recommender="${esc(item.id)}" value="${esc(rm.recommender || '')}" placeholder="推荐人 / 归属业务组…" style="width:100%;max-width:none;margin-top:6px;cursor:text;" />
            </div>
            <div class="intent-m3-card">
              <strong style="color:var(--fg);font-size:12.5px;">📎 飞书立项文档与看中理由</strong>
              <input type="text" class="uf-v6-sel" data-intent-reason="${esc(item.id)}" value="${esc(rm.reason || '')}" placeholder="一句话看中理由 / 评审结论…" style="width:100%;max-width:none;margin-top:7px;cursor:text;" />
              <div style="display:flex;gap:6px;margin-top:6px;">
                <input type="url" class="uf-v6-sel" data-intent-docurl="${esc(item.id)}" value="${esc(rm.docUrl || '')}" placeholder="粘贴飞书 PRD / 评审纪要 URL…" style="flex:1;max-width:none;cursor:text;" />
                ${rm.docUrl ? `<a href="${esc(rm.docUrl)}" target="_blank" rel="noopener noreferrer" class="btn-outline" style="padding:4px 9px;font-size:11.5px;text-decoration:none;white-space:nowrap;">打开 ↗</a>` : ''}
              </div>
            </div>
          </div>
          <div style="display:none;"><input data-note-id="${esc(item.id)}" value="${esc(noteVal)}" /></div>
        </section>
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
                <th style="width:230px;">意向新品（点击看产品概念卡）</th>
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
                        <button type="button" class="btn-outline" data-export-single-prd="${esc(it.id)}" style="padding:3px 7px;font-size:11px;">⬇ 导出概念卡</button>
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

    // Strictly match primaryBrand so counts sum accurately to poolAll.length!
    const brandFiltered = state.intentBrandFilter === 'ALL'
      ? poolAll
      : poolAll.filter((it) => it.primaryBrand === state.intentBrandFilter);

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
          <strong class="ict-title">★ 意向深化库 · 产品概念卡 (${poolAll.length})</strong>
          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
            ${brands.map((b) => {
              const cnt = b === 'ALL' ? poolAll.length : poolAll.filter((it) => it.primaryBrand === b).length;
              if (b !== 'ALL' && cnt === 0) return '';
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
            <button type="button" class="uf-seg-btn ${state.intentViewMode !== 'table' ? 'active' : ''}" data-intent-view="focus">✦ 产品概念卡聚焦</button>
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
            <span>意向清单（点选右侧聚焦）</span>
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
      '概念品名', '核心总利益点', '核心卖点主张', '参考TOP原品', '原品商品链接', '参考售价',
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
    a.download = `ulike_intent_concept_cards_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}_v6.1.csv`;
    a.click();
    App.showToast(`已导出 ${items.length} 款意向新品产品概念卡 CSV`);
  }

  function exportBlindReviewCSV() {
    const items = PRODUCTS.filter((it) => !isInIntentPool(it.id));
    const headers = [
      '序号', '战略匹配分', '技术难度档位', '是否第一优先级P0', '唯一主归属品牌', '短品名', '规划价RMB',
      '头部TOP对标原品', '原品直达链接', '推荐理由', '可切规模', '三步测算公式', '评估人打分(优/中/淘汰)', '评估意见'
    ];
    const diffLabels = { replicate: '现有产线直接复刻', tackle: '需局部技术攻坚', institute: '需建研究院长期研发' };
    const rows = items.map((it, idx) => [
      idx + 1, it.fitScore, diffLabels[it.techDifficulty] || it.techDifficulty, it.isP0Priority ? '高潜·产线直复' : '',
      it.primaryBrand, it.shortName, it.recommendedPriceRMB, it.refProduct?.brandModel || '', getRefUrl(it),
      it.recommendReason || '', it.market?.headline || '', it.market?.formula || '', '', ''
    ]);
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    a.download = `ulike_blind_review_non_intent_${items.length}skus_v6.1.csv`;
    a.click();
    App.showToast(`已导出 ${items.length} 款去意向品盲审评估表`);
  }

  function exportIntentMarkdown() {
    const items = PRODUCTS.filter((it) => isInIntentPool(it.id));
    if (!items.length) {
      App.showToast('当前意向深化库为空');
      return;
    }
    const lines = [`# 由莱集团 · 意向新品标准产品概念卡汇编（共 ${items.length} 款）`, `> 版本：v6.1.0`, ''];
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
    a.download = `ulike_product_concept_cards_${new Date().toISOString().slice(0, 10).replace(/-/g, '')}_v6.1.md`;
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
