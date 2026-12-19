/* ==========================================================================
   Ulike Hub v4.3 — Zero-Repetition 1-Minute 5-QA Product Definition Drawer
   (with "顺手看同场景关联款", Intent Reason + External Doc Link & PK Modal)
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { PRODUCT_MAP, TIER_META, state, esc, isInIntentPool, marketLevelBadge } = App;

  function openDrawer(id) {
    const item = PRODUCT_MAP.get(id);
    if (!item) return;
    state.activeDrawerId = id;

    const list = state.currentFilteredIds.length ? state.currentFilteredIds : [id];
    const idx = list.indexOf(id);
    const posEl = document.getElementById('drawer-pos-indicator');
    if (posEl) posEl.textContent = idx >= 0 ? `${idx + 1} / ${list.length}` : '';

    const inIntent = isInIntentPool(id);
    const intentBtn = document.getElementById('drawer-intent-btn');
    if (intentBtn) {
      intentBtn.className = `intent-btn ${inIntent ? 'active' : ''}`;
      intentBtn.textContent = inIntent ? '★ 已在意向立项库' : '☆ 加入意向立项库';
    }

    const tMeta = TIER_META[item.tier] || TIER_META.MAIN;
    const mem = item.visualHammer?.memoryAnchor || {};
    const qa = item.drawerQA || {};
    const cc = item.conceptCard || {};
    const sibling = item.siblingProductId ? PRODUCT_MAP.get(item.siblingProductId) : null;
    const reasonMeta = state.intentReasons[id] || {};
    const refUrl = item.refProduct?.productUrl || (item.refProduct?.links?.[0]?.url) || '';
    const fitScore = Number(item.fitScore || 85);
    const fitCls = fitScore >= 90 ? 'is-s' : fitScore >= 85 ? 'is-a' : 'is-b';
    const techDiffMap = {
      replicate: '🟢 现有产线直接复刻',
      tackle: '🟡 需局部技术攻坚',
      institute: '🔴 需新建研究院长期研发'
    };
    const techDiffLbl = techDiffMap[item.techDifficulty] || '🟡 需局部技术攻坚';

    const brandTags = item.tier === 'NEW_TRACK'
      ? `<span class="b-tag b-新赛道孵化">${esc(item.recommendedBrandLine || '新赛道孵化')}</span>`
      : (item.brands || []).map((b) => `<span class="b-tag">${esc(b)}</span>`).join(' ');

    const newTrackBlock = item.newTrackMeta ? `
      <section class="mod-section" style="border-color:var(--newtrack-border);">
        <div class="mod-head" style="background:var(--newtrack-soft);">
          <strong style="font-size:14px;color:var(--newtrack);">新赛道孵化论证 · 与集团战略定位承接</strong>
          <span class="tier-badge tier-NEW_TRACK">${esc(item.newTrackMeta.trackName)}</span>
        </div>
        <div class="mod-body">
          <div class="grid-3">
            <div class="info-tile"><h5>新赛道核心定位</h5><div>${esc(item.newTrackMeta.trackPositioning)}</div></div>
            <div class="info-tile"><h5>与集团母定位/技术关联</h5><div>${esc(item.newTrackMeta.groupSynergy)}</div></div>
            <div class="info-tile"><h5>为何建议独立/跨界孵化</h5><div>${esc(item.newTrackMeta.whyIndependentBrand)}</div></div>
          </div>
        </div>
      </section>
    ` : '';

    document.getElementById('drawer-content').innerHTML = `
      <!-- Top Hero: Photo + ShortName + Plan Price vs Overseas Benchmark + Market Scale -->
      <section class="d-hero">
        <div class="d-photo-frame">
          <img src="${esc(item.refProduct.image)}" alt="${esc(item.shortName || item.name)}" />
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;min-width:0;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="tier-badge ${tMeta.cls}">${esc(tMeta.label)}</span>
            <span class="period-chip">${esc(item.periodLabel)}</span>
            <span class="fit-score-pill ${fitCls}">战略匹配 ${fitScore}分</span>
            ${item.isP0Priority ? '<span class="rec-pill rec-重点推荐">🏆 P0 立项优推</span>' : ''}
            ${brandTags}
            <span class="tech-pill">${esc(item.primaryTechType)}</span>
            <span class="tech-pill">${esc(techDiffLbl)}</span>
          </div>
          <h2 style="font-size:20px;font-weight:900;line-height:1.3;color:var(--fg);">
            ${esc(item.shortName || item.name)}
            <span class="plan-price-badge" style="font-size:14px;margin-left:6px;vertical-align:middle;">我方规划价 ¥${Number(item.recommendedPriceRMB || 0).toLocaleString()}</span>
          </h2>
          <div style="font-size:12px;color:var(--fg-muted);">${esc(item.name)}</div>

          <div style="background:var(--surface-subtle);border:1px solid var(--border);border-radius:10px;padding:9px 12px;display:flex;flex-direction:column;gap:4px;font-size:12.5px;">
            <div>
              <strong>标杆原品与海外实价：</strong>
              ${refUrl
                ? `<a href="${esc(refUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link">🔗 ${esc(item.refProduct.brandModel)} ↗</a>`
                : esc(item.refProduct.brandModel)}
              ｜ <strong style="color:var(--primary);font-family:var(--font-mono);">${esc(item.refProduct.priceDisplay)}</strong>
            </div>
            <div><strong>市场规模（${esc(item.market.level)}）：</strong>${marketLevelBadge(item.market.level)} <strong>${esc(item.market.headline)}</strong> · ${esc(item.market.tierBucket || '')} · ${esc(item.market.growthShort || item.market.growth)}</div>
            ${item.market.formula ? `<div style="font-size:11.8px;color:var(--fg-secondary);"><strong>3步测算口径：</strong>${esc(item.market.formula)}</div>` : ''}
            <div><strong>推荐理由（${esc(item.recommendReasonTag || '核心胜率')}）：</strong><span style="color:var(--fg);font-weight:600;">${esc(item.recommendReason || item.crispPitch)}</span></div>
          </div>
        </div>
      </section>

      <!-- Consumer-Grade PPT Concept Card Preview (a~j + Twin Real Photo & Exploded Structural Diagram) -->
      ${cc.b_slogan ? (() => {
        const exp = item.explodedDiagram || {};
        const expCallouts = (exp.callouts || []).slice(0, 4);
        const pillars = (cc.rtbPillars || []).slice(0, 3);
        return `
      <section class="mod-section" style="border-color:var(--primary-border);">
        <div class="mod-head" style="background:var(--primary-soft);">
          <strong style="font-size:14px;color:var(--primary);">📋 标准产品定义概念卡（PPT「崔斯」a~j · 含工业结构拆解图）</strong>
          <button type="button" class="btn-primary" data-jump-intent-concept="${esc(item.id)}" style="padding:4px 10px;font-size:11.5px;">
            ★ 进入意向台在线编辑 / 导出 PPT →
          </button>
        </div>
        <div class="mod-body" style="padding:12px 16px;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
            <strong style="font-size:16px;font-weight:900;color:var(--fg);">${esc(cc.a_name || item.shortName)}</strong>
            <span style="font-size:13px;font-weight:800;color:var(--primary);">「${esc(cc.b_slogan)}」</span>
          </div>
          <div class="ppt-twin-visual" style="margin-bottom:10px;">
            <div class="ppt-vis-card">
              <div style="font-size:11px;font-weight:800;color:var(--fg-muted);">f1 · 产品实拍形态（${esc(item.primaryBrand)}）</div>
              <img src="${esc(item.refProduct.image)}" alt="${esc(cc.a_name || item.shortName)}" />
              <div style="font-size:11.5px;font-weight:700;color:var(--fg);">${esc(cc.f_formCaption)}</div>
            </div>
            <div class="ppt-vis-card">
              <div style="font-size:11px;font-weight:800;color:var(--primary);">f2 · ${esc(exp.title || '工业结构拆解图')}</div>
              <img src="${esc(exp.image || item.refProduct.image)}" alt="工业结构拆解图" />
              <div class="ppt-exploded-legend">
                ${expCallouts.map((c) => `<span><b>${esc(c.num)}</b> ${esc(c.part)}：${esc(c.spec)}</span>`).join('')}
              </div>
            </div>
          </div>
          <div class="grid-2" style="gap:10px;margin-bottom:8px;">
            <div class="info-tile">
              <h5>c. 核心洞察 · ${esc(cc.c_insightTitle || '直击老方案痛点')}</h5>
              <div style="font-size:12px;line-height:1.5;">
                <div style="color:var(--danger);margin-bottom:4px;">✕ 旧痛点：${esc(cc.c_oldPain)}</div>
                <div style="color:var(--ok);">✓ 新方案：${esc(cc.c_solution)}</div>
              </div>
            </div>
            <div class="info-tile">
              <h5>d/e/j. 核心宣称 · 频率与零负担承诺</h5>
              <div style="font-size:12px;line-height:1.5;">
                <div><strong>主宣称：</strong>${esc(cc.d_coreClaim)}</div>
                <div style="margin-top:3px;color:var(--fg-secondary);"><strong>使用频率：</strong>${esc(cc.e_usageFreq)}</div>
                <div style="margin-top:3px;color:var(--ok);font-weight:700;">🛡️ ${esc(cc.j_zeroBurden)}</div>
              </div>
            </div>
          </div>
          <div class="grid-3" style="gap:8px;">
            ${pillars.map((pl) => `
              <div class="info-tile" style="border-top:2.5px solid var(--primary);">
                <div style="display:flex;justify-content:space-between;align-items:baseline;gap:4px;">
                  <strong style="font-size:12px;color:var(--fg);">${esc(pl.title)}</strong>
                  <strong style="font-size:14px;color:var(--primary);font-family:var(--font-mono);white-space:nowrap;">${esc(pl.statBig)}</strong>
                </div>
                <div style="font-size:11.5px;color:var(--fg-secondary);margin-top:4px;line-height:1.45;">${esc(pl.desc)}</div>
              </div>
            `).join('')}
          </div>
          <div class="ppt-selfcheck-bar">
            <span><strong style="color:var(--ok);">✅ 12/19 品牌定位契合自检：</strong>${esc(item.brandFitSelfCheck || item.brandReason)}</span>
            <span style="font-size:11px;color:var(--fg-muted);">寻源：${esc(item.channelTrack)}</span>
          </div>
        </div>
      </section>
      `; })() : ''}

      <!-- Core 1-Minute Zero-Repetition 5-QA Table (All key decision facts upfront, zero accordion hiding!) -->
      <section class="mod-section">
        <div class="mod-head">
          <strong style="font-size:14.5px;">一分钟看懂产品定义卡（5 问直出 · 零重复文案）</strong>
          <span style="font-size:11.5px;color:var(--fg-muted);">单品可切目标：${esc(item.market.revenueTarget)}</span>
        </div>
        <div class="mod-body" style="padding:12px 16px;">
          <table class="qa-table">
            <tr>
              <th>怎么用</th>
              <td>${esc(qa.howToUse || item.listSummary?.designAndUsage)}</td>
            </tr>
            <tr>
              <th>推荐理由<br/><span style="font-size:10.5px;font-weight:500;color:var(--fg-muted);">${esc(item.recommendReasonTag || '核心破界')}</span></th>
              <td>${esc(item.recommendReason || qa.whatsNew || item.categoryBreakthrough?.newSpecies)}</td>
            </tr>
            <tr>
              <th>参考谁<br/><span style="font-size:10.5px;font-weight:500;color:var(--fg-muted);">原品链接与盘子</span></th>
              <td>
                ${refUrl ? `<div style="margin-bottom:4px;"><a href="${esc(refUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link">🔗 打开对标原品商品页：${esc(item.refProduct.productLinkTitle || item.refProduct.brandModel)} ↗</a></div>` : ''}
                <div>${esc(qa.benchmarkNote || item.refProduct.brandModel)}</div>
              </td>
            </tr>
            <tr>
              <th>由莱怎么做<br/><span style="font-size:10.5px;font-weight:500;color:var(--fg-muted);">定位/耗材/合规</span></th>
              <td>${esc(qa.ulikePlay || item.definitionCard?.pricingAndChannel)}<div style="margin-top:4px;font-size:12px;color:var(--fg-secondary);"><strong>硬件ID与耗材闭环：</strong>${esc(item.definitionCard?.idAndConsumable)} ｜ <strong>待攻克工程点：</strong>${esc(item.techToCrack)}</div></td>
            </tr>
            <tr>
              <th style="background:var(--primary-soft);color:var(--primary);">🎬 怎么展示<br/><span style="font-size:10.5px;font-weight:600;">记忆点视觉锤</span></th>
              <td style="background:var(--primary-soft);">
                <div><strong style="color:var(--primary);font-size:13.5px;">${esc(mem.symbol || '')}</strong> <span style="font-size:12px;color:var(--fg-secondary);">（对应卖点：${esc(mem.sellingPoint || '')}）</span></div>
                <div style="margin-top:4px;">${esc(mem.vividAnalogy || '')}</div>
                <div style="margin-top:5px;font-size:12px;color:var(--fg-secondary);">
                  <strong>前3秒痛点钩子：</strong>${esc(item.visualHammer?.threeSecHook)}<br/>
                  <strong>10秒直播对比实验：</strong>${esc(item.visualHammer?.liveExperiment)}
                </div>
              </td>
            </tr>
          </table>

          ${sibling ? `
            <div class="drawer-sib-card">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                <img src="${esc(sibling.refProduct.image)}" alt="${esc(sibling.shortName)}" />
                <div style="min-width:0;">
                  <div style="font-size:12.5px;font-weight:800;color:var(--ok);">🔗 顺手看同场景关联款：${esc(sibling.shortName)}（规划价 ¥${Number(sibling.recommendedPriceRMB).toLocaleString()}）</div>
                  <div style="font-size:11.8px;color:var(--fg-secondary);margin-top:2px;">${esc(item.siblingNote || sibling.crispPitch)}</div>
                </div>
              </div>
              <button type="button" class="btn-outline" data-open-detail="${esc(sibling.id)}" style="border-color:var(--ok);color:var(--ok);">切换查看 →</button>
            </div>
          ` : ''}
        </div>
      </section>

      ${newTrackBlock}

      <!-- Target Audience & Market Evidence -->
      <section class="mod-section">
        <div class="mod-head">
          <strong style="font-size:14px;">目标人群画像 · 规模口径依据 · 主销平台</strong>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">${(item.platforms || []).map((pl) => `<span class="plat-pill">${esc(pl)}</span>`).join('')}</div>
        </div>
        <div class="mod-body">
          <div class="grid-2">
            <div class="info-tile">
              <h5>精准目标人群画像</h5>
              <div style="font-size:12.5px;line-height:1.55;">${esc(item.targetAudience?.persona)}</div>
            </div>
            <div class="info-tile">
              <h5>市场规模与增速数据来源</h5>
              <div style="font-size:12.5px;line-height:1.55;">${esc(item.market?.growth)}<div style="margin-top:4px;font-size:11.5px;color:var(--fg-muted);">依据：${esc(item.market?.sourceNote)}</div></div>
            </div>
          </div>
          <div class="info-tile">
            <h5>4 步用户体验流程</h5>
            <div class="steps-row" style="margin-top:6px;">
              ${(item.definitionCard?.steps || []).map((st, i) => `
                <div style="background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-size:12px;">
                  <strong style="color:var(--primary);">STEP 0${i + 1}</strong>
                  <div style="margin-top:3px;color:var(--fg-secondary);line-height:1.45;">${esc(typeof st === 'string' ? st.replace(/^\d+\.\s*/, '') : st.detail)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- Collaborative Intent Reason & External Deep-Research Doc Mount -->
      <section class="drawer-intent-reason-box">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:13px;color:var(--intent-gold);">★ 意向立项留存：记录一句话看中理由、推荐人与外部专项研究文档链接</strong>
          <button type="button" class="btn-primary" data-export-single-prd="${esc(item.id)}" style="padding:4.5px 11px;font-size:11.5px;">⬇ 导出一页纸提案卡</button>
        </div>
        <div style="display:grid;grid-template-columns:150px 1fr 220px;gap:8px;">
          <input type="text" class="uf-select" data-intent-recommender="${esc(item.id)}" value="${esc(reasonMeta.recommender || '')}" placeholder="推荐人/业务组" style="background:var(--surface);cursor:text;" />
          <input type="text" class="uf-select" data-intent-reason="${esc(item.id)}" value="${esc(reasonMeta.reason || '')}" placeholder="一句话看中理由（自动同步至意向深化库）…" style="background:var(--surface);cursor:text;" />
          <input type="url" class="uf-select" data-intent-docurl="${esc(item.id)}" value="${esc(reasonMeta.docUrl || '')}" placeholder="挂回飞书专项研究文档 URL…" style="background:var(--surface);cursor:text;" />
        </div>
      </section>
    `;

    document.getElementById('drawer-backdrop').classList.add('open');
    const drawerEl = document.getElementById('detail-drawer');
    drawerEl.classList.add('open');
    drawerEl.setAttribute('aria-hidden', 'false');
    document.getElementById('drawer-content').scrollTop = 0;
  }

  function closeDrawer() {
    state.activeDrawerId = null;
    document.getElementById('drawer-backdrop')?.classList.remove('open');
    const drawerEl = document.getElementById('detail-drawer');
    if (drawerEl) {
      drawerEl.classList.remove('open');
      drawerEl.setAttribute('aria-hidden', 'true');
    }
  }

  function stepDrawer(delta) {
    if (!state.activeDrawerId) return;
    const list = state.currentFilteredIds.length ? state.currentFilteredIds : [state.activeDrawerId];
    const idx = list.indexOf(state.activeDrawerId);
    if (idx < 0) return;
    const nextIdx = (idx + delta + list.length) % list.length;
    openDrawer(list[nextIdx]);
  }

  function openPkModal() {
    const items = state.pkList.map((id) => PRODUCT_MAP.get(id)).filter(Boolean);
    if (!items.length) return;
    const rows = [
      ['标杆产品实拍', (it) => `<img src="${esc(it.refProduct.image)}" style="width:92px;height:74px;object-fit:contain;background:#fff;border-radius:8px;padding:4px;border:1px solid var(--border);"/>`],
      ['短名 & 业务分类', (it) => `<strong>${esc(it.shortName)}</strong><br/><span class="tier-badge ${(TIER_META[it.tier] || TIER_META.MAIN).cls}">${esc((TIER_META[it.tier] || TIER_META.MAIN).short)}</span>`],
      ['我方规划价 vs 海外实价', (it) => `<strong style="color:var(--primary);">规划 ¥${Number(it.recommendedPriceRMB).toLocaleString()}</strong><br/><span style="font-size:11.5px;color:var(--fg-muted);">对标 ${esc(it.refProduct.priceDisplay)}</span>`],
      ['适配品牌 & 主辅协同', (it) => `<strong>${esc(it.recommendedBrandLine || it.brands.join('/'))}</strong><br/><span style="font-size:11.5px;color:var(--ok);">${esc(it.synergyAnchor)}</span>`],
      ['市场机会盘规模', (it) => `${marketLevelBadge(it.market.level)} <strong>${esc(it.market.headline)}</strong><br/><span style="font-size:11.5px;color:var(--ok);">${esc(it.market.growthShort)}</span>`],
      ['推荐理由', (it) => esc(it.recommendReason || it.crispPitch)],
      ['🎬 记忆点视觉锤', (it) => `<strong style="color:var(--primary);">${esc(it.visualHammer?.memoryAnchor?.symbol)}</strong><br/>${esc(it.visualHammer?.memoryAnchor?.sellingPoint)}`],
      ['待攻克工程点与合规', (it) => `${esc(it.techToCrack)}<br/><span style="font-size:11.5px;color:var(--fg-muted);">${esc(it.dualCompliance)}</span>`]
    ];

    document.getElementById('pk-table-mount').innerHTML = `
      <div style="overflow-x:auto;">
        <table class="full-table" style="min-width:720px;">
          <thead>
            <tr>
              <th style="width:155px;">评审维度</th>
              ${items.map((it) => `<th>${esc(it.shortName)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${rows.map(([lbl, fn]) => `<tr><td style="font-weight:800;background:var(--surface-subtle);">${lbl}</td>${items.map((it) => `<td>${fn(it)}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
    document.getElementById('pk-modal-backdrop').classList.add('open');
  }

  App.openDrawer = openDrawer;
  App.closeDrawer = closeDrawer;
  App.stepDrawer = stepDrawer;
  App.openPkModal = openPkModal;
})(typeof window !== 'undefined' ? window : globalThis);
