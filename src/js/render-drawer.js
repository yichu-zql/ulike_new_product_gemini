/* ==========================================================================
   Ulike Hub v3.1 — Slide-Over Detail Drawer (Definition Card, Peach Visual
   Metaphor Hammer, Tech-to-Crack, Category Breakthrough & Side-by-Side PK)
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { PRODUCTS, PRODUCT_MAP, TIER_META, state, esc, isInIntentPool, marketLevelBadge } = App;

  function openDrawer(id) {
    const item = PRODUCT_MAP.get(id);
    if (!item) return;
    state.activeDrawerId = id;

    const tMeta = TIER_META[item.tier] || TIER_META.MAIN;
    const inIntent = isInIntentPool(item.id);
    const dBtn = document.getElementById('drawer-intent-btn');
    dBtn.className = `intent-btn ${inIntent ? 'active' : ''}`;
    dBtn.textContent = inIntent ? '★ 已在意向库（点击移出）' : '☆ 加入意向立项库';

    const listIds = state.currentFilteredIds.length ? state.currentFilteredIds : PRODUCTS.map((p) => p.id);
    const posIdx = listIds.indexOf(id);
    document.getElementById('drawer-pos-indicator').textContent = posIdx >= 0 ? `${posIdx + 1} / ${listIds.length}` : '';

    const brandTags = item.tier === 'NEW_TRACK'
      ? `<span class="b-tag b-新赛道孵化" style="font-size:12px;padding:3px 9px;">${esc(item.recommendedBrandLine || '新赛道孵化')}</span>`
      : (item.brands || []).map((b) => `<span class="b-tag" style="font-size:12px;padding:3px 9px;">${esc(b)}</span>`).join(' ');
    const refLinks = (item.refProduct?.links || []).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener" style="font-weight:700;">${esc(l.title)} ↗</a>`).join(' · ');

    const def = item.definitionCard || {};
    const vis = item.visualHammer || {};
    const mem = vis.memoryAnchor || {};
    const cb = item.categoryBreakthrough || {};
    const nt = item.newTrackMeta;

    document.getElementById('drawer-content').innerHTML = `
      <!-- Hero Reference Benchmark & Strategic Positioning -->
      <div class="d-hero">
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div class="d-photo-frame">
            <img src="${esc(item.refProduct.image)}" alt="${esc(item.refProduct.brandModel)}" />
          </div>
          <div class="info-tile">
            <h5>对标参考原品 & 官方真实售价</h5>
            <div style="font-weight:800;font-size:13px;margin-bottom:3px;">${esc(item.refProduct.brandModel)}</div>
            <div style="font-family:var(--font-mono);font-size:13.5px;font-weight:800;color:var(--primary);margin-bottom:4px;">${esc(item.refProduct.priceDisplay)}</div>
            <div style="font-size:12px;color:var(--fg-secondary);line-height:1.45;">${esc(item.refProduct.salesOrProof)}</div>
            <div style="margin-top:6px;font-size:12px;">${refLinks}</div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:11px;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="tier-badge ${tMeta.cls}" style="font-size:12px;padding:3px 10px;">${esc(tMeta.label)}</span>
            ${brandTags}
            <span class="rec-pill rec-${esc(item.recommendDegree)}">${esc(item.recommendDegree)}</span>
            <span class="tech-pill">${esc(item.opportunityTrackName)}</span>
            <span class="tech-pill">${esc(item.periodLabel)}</span>
          </div>

          <h2 style="font-size:21px;font-weight:800;line-height:1.32;">${esc(item.name)}</h2>

          ${item.signalUpgrade ? `<div class="signal-upgrade-strip" style="border-radius:8px;">${esc(item.signalUpgrade)}</div>` : ''}
          ${(item.parentTrack || (item.tier === 'EXT' && item.synergyAnchor)) ? `<div class="info-tile" style="border-left:3px solid var(--primary);"><strong>🔗 主辅协同与引流逻辑：</strong>${esc(item.parentTrack || item.synergyAnchor)}</div>` : ''}

          <div class="grid-3">
            <div class="info-tile"><h5>单品机会盘 ${marketLevelBadge(item.market.level)}</h5><strong style="font-size:13.5px;">${esc(item.market.headline)}</strong></div>
            <div class="info-tile"><h5>我方技术基础 & 指导价带</h5><strong style="font-size:13px;">${esc(item.market.capabilityFit)}（规划约 ¥${esc(item.recommendedPriceRMB || 1299)}）</strong></div>
            <div class="info-tile"><h5>形态 & 主销平台</h5><strong style="font-size:13px;">${esc(item.formFactor)}（${esc((item.platforms || []).join('/'))}）</strong></div>
          </div>

          <div class="info-tile" style="background:var(--primary-soft);border-color:var(--primary-border);">
            <h5 style="color:var(--primary);font-weight:700;">集团品牌落位逻辑 & 1亿+商业营收模型</h5>
            <p style="font-size:12.5px;margin-bottom:4px;"><strong>战略协同：</strong>${esc(item.brandReason)}</p>
            <p style="font-size:12.5px;"><strong>商业测算：</strong>${esc(item.market.revenueTarget)}</p>
          </div>

          <!-- First-Principles Category Breakthrough -->
          <div class="info-tile" style="border-left:4px solid var(--newtrack);">
            <h5 style="color:var(--newtrack);font-weight:800;">★ 品类破界与新物种升级逻辑（还原真实用户体验与情绪动机）</h5>
            <div style="font-size:12.5px;display:flex;flex-direction:column;gap:4px;margin-top:3px;">
              <div><strong>1. 旧品类功能边界：</strong><span style="color:var(--fg-secondary);">${esc(cb.oldBoundary)}</span></div>
              <div><strong>2. 真实用户新动机：</strong><span style="color:var(--fg-secondary);">${esc(cb.newMotive)}</span></div>
              <div style="color:var(--newtrack);font-weight:800;"><strong>3. 破界新物种定义：</strong>${esc(cb.newSpecies)}</div>
            </div>
          </div>
        </div>
      </div>

      ${nt ? `
      <section class="mod-section" style="border-color:var(--newtrack-border);">
        <div class="mod-head" style="background:var(--newtrack-soft);">
          <strong style="color:var(--newtrack);font-size:15px;">🌟 集团新赛道 / 建议独立新品牌孵化论证卡 · ${esc(nt.trackName)}</strong>
          <span class="tier-badge tier-NEW_TRACK">${esc(item.recommendedBrandLine || '独立新品牌储备')}</span>
        </div>
        <div class="mod-body">
          <div class="grid-3">
            <div class="info-tile"><h5>新赛道主打定位</h5><p style="font-size:12.5px;">${esc(nt.trackPositioning)}</p></div>
            <div class="info-tile"><h5>与由莱集团母定位及能力关联</h5><p style="font-size:12.5px;">${esc(nt.groupSynergy)}</p></div>
            <div class="info-tile"><h5>为何建议独立于现有四大品牌</h5><p style="font-size:12.5px;">${esc(nt.whyIndependentBrand)}</p></div>
          </div>
        </div>
      </section>
      ` : ''}

      <!-- Core Module 01: 机会新品 · 产品定义卡 & 待攻克工程点 -->
      <section class="mod-section">
        <div class="mod-head">
          <strong style="font-size:15px;">模块 01 · 机会新品产品定义卡 / 轻量 PRD（${esc(def.conceptName || item.name)}）</strong>
          <button type="button" class="btn-outline" data-export-single-prd="${esc(item.id)}" style="padding:4px 10px;font-size:12px;">⬇ 导出一页纸提案卡</button>
        </div>
        <div class="mod-body">
          <div class="implication-box" style="font-size:13.5px;font-weight:700;">
            一句话产品定义：${esc(def.oneLiner)}
          </div>

          <div class="grid-2">
            <div class="info-tile" style="background:var(--danger-bg);border-color:var(--danger-border);">
              <h5 style="color:var(--danger);font-weight:800;">✕ 市面现有方案 / 竞品劝退痛点（Before）</h5>
              <p style="font-size:12.5px;">${esc(def.uxIteration?.beforePain)}</p>
            </div>
            <div class="info-tile" style="background:var(--ok-bg);border-color:var(--ok-border);">
              <h5 style="color:var(--ok);font-weight:800;">✓ 由莱差异化微创新重构（After）</h5>
              <p style="font-size:12.5px;margin-bottom:6px;">${esc(def.uxIteration?.afterInnovation)}</p>
              <div class="pill-stack">${(def.uxIteration?.tags || []).map((t) => `<span class="rec-pill rec-重点推荐">✦ ${esc(t)}</span>`).join('')}</div>
            </div>
          </div>

          <div class="grid-2">
            <div class="info-tile">
              <h5>硬件工业设计锚点 & 耗材绑定复购机制</h5>
              <p style="font-size:12.5px;">${esc(def.idAndConsumable)}</p>
            </div>
            <div class="info-tile">
              <h5>⚙ 核心待攻克技术点 & 海内外双轨合规</h5>
              <p style="font-size:12.5px;margin-bottom:5px;"><strong>工程攻克重点：</strong>${esc(item.techToCrack)}</p>
              <p style="font-size:12px;color:var(--fg-secondary);"><strong>6大技术与合规：</strong>${esc(item.primaryTechType)} ｜ ${esc(item.dualCompliance)}</p>
            </div>
          </div>

          <div class="info-tile">
            <h5>拟定商业定价带与核心首发渠道</h5>
            <p style="font-size:13px;font-weight:700;">${esc(def.pricingAndChannel)}</p>
          </div>

          <div>
            <div style="font-size:12px;font-weight:700;color:var(--fg-muted);margin-bottom:8px;">30 秒极简用户体验闭环（4 步零摩擦坚持）</div>
            <div class="steps-row">
              ${(def.steps || []).map((s, idx) => `
                <div class="info-tile">
                  <div style="font-family:var(--font-mono);font-size:11px;font-weight:800;color:var(--primary);margin-bottom:3px;">STEP 0${idx + 1}</div>
                  <div style="font-size:12px;">${esc(s)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- Core Module 02: 可视化宣传锤画板 (Topped by the new "给桃子剃毛" Memory Anchor!) -->
      <section class="mod-section">
        <div class="mod-head">
          <strong style="font-size:15px;">模块 02 · 营销可视化与宣传锤画板 · ${esc(mem.symbol || vis.hookTitle)}</strong>
          <span style="font-size:12px;color:var(--fg-muted);">功效记忆点联想 + 抖音/小红书前3秒转化验证</span>
        </div>
        <div class="mod-body">
          ${mem.symbol ? `
          <!-- 1:1 Benchmark "给桃子剃毛" Style Memory Anchor Callout -->
          <div class="peach-callout-grid">
            <div style="font-size:12.5px;font-weight:800;color:var(--fg-muted);line-height:1.45;">
              宣传可视化<br>记忆点方向
            </div>
            <div class="peach-callout-box">
              <div style="margin-bottom:5px;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;">
                <strong style="font-size:15.5px;color:var(--primary);font-weight:900;">${esc(mem.symbol)}</strong>
                <span style="font-size:12.5px;color:var(--fg-muted);font-weight:600;">对应卖点：${esc(mem.sellingPoint)}</span>
              </div>
              <div style="font-size:13.5px;color:var(--fg);line-height:1.58;font-weight:500;">
                ${esc(mem.vividAnalogy)}
              </div>
            </div>
          </div>
          ` : ''}

          <div class="grid-2">
            <div class="info-tile">
              <h5 style="color:var(--fg);font-weight:700;">⚡ 黄金前 3 秒痛点视觉钩子</h5>
              <p style="font-size:12.5px;">${esc(vis.threeSecHook)}</p>
            </div>
            <div class="info-tile">
              <h5 style="color:var(--fg);font-weight:700;">🔬 硬核科技原理透视动效（CG）</h5>
              <p style="font-size:12.5px;">${esc(vis.mechanismVisual)}</p>
            </div>
            <div class="info-tile" style="background:var(--warn-bg);border-color:var(--warn-border);">
              <h5 style="color:var(--warn-fg);font-weight:800;">🧪 直播间 10 秒肉眼可见极端对比实验</h5>
              <p style="font-size:12.5px;color:var(--warn-fg);font-weight:600;">${esc(vis.liveExperiment)}</p>
            </div>
            <div class="info-tile">
              <h5 style="color:var(--fg);font-weight:700;">📱 达人种草切角 & 平台真实搜索词</h5>
              <p style="font-size:12.5px;margin-bottom:5px;">${esc(vis.seedingAngles)}</p>
              <p style="font-size:11.5px;color:var(--fg-muted);">${esc(item.targetAudience?.searchKeywords)}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Market Sizing Formula & Persona -->
      <section class="mod-section">
        <div class="mod-head">
          <strong style="font-size:14.5px;">三级市场规模测算依据、增速与目标人群画像</strong>
        </div>
        <div class="mod-body">
          <div class="grid-2">
            <div class="info-tile">
              <h5>市场规模测算明细（${esc(item.market.level)}）</h5>
              <p style="font-size:12.5px;margin-bottom:5px;">${esc(item.market.detail)}</p>
              <p style="font-size:12px;color:var(--fg-muted);"><strong>增速指标：</strong>${esc(item.market.growth)}</p>
            </div>
            <div class="info-tile">
              <h5>具象人群画像 & 机会窗口</h5>
              <p style="font-size:12.5px;margin-bottom:6px;">${esc(item.targetAudience?.persona)}</p>
              <p style="font-size:12px;color:var(--fg-secondary);"><strong>未满足痛点：</strong>${esc(item.opportunityAndDemand)}</p>
            </div>
          </div>
        </div>
      </section>
    `;

    document.getElementById('drawer-backdrop').classList.add('open');
    const drawer = document.getElementById('detail-drawer');
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    state.activeDrawerId = null;
    document.getElementById('drawer-backdrop').classList.remove('open');
    const drawer = document.getElementById('detail-drawer');
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function stepDrawer(delta) {
    if (!state.activeDrawerId) return;
    const listIds = state.currentFilteredIds.length ? state.currentFilteredIds : PRODUCTS.map((p) => p.id);
    const idx = listIds.indexOf(state.activeDrawerId);
    if (idx < 0) return;
    openDrawer(listIds[(idx + delta + listIds.length) % listIds.length]);
  }

  function openPkModal() {
    const items = state.pkList.map((id) => PRODUCT_MAP.get(id)).filter(Boolean);
    if (items.length < 2) {
      App.showToast('请至少勾选 2 款新品进行并排立项 PK');
      return;
    }
    const cols = items.map((it) => `
      <th style="width:${Math.floor(82 / items.length)}%;vertical-align:top;white-space:normal;">
        <div style="display:flex;flex-direction:column;gap:6px;">
          <img src="${esc(it.refProduct.image)}" alt="" style="height:96px;object-fit:contain;background:#fff;border-radius:8px;padding:4px;border:1px solid var(--border);" />
          <strong style="font-size:13.5px;color:var(--fg);">${esc(it.name)}</strong>
          <div><span class="tier-badge ${TIER_META[it.tier]?.cls}">${esc(TIER_META[it.tier]?.short)}</span> ${it.brands.map((b) => `<span class="b-tag b-${esc(b)}">${esc(b)}</span>`).join(' ')}</div>
        </div>
      </th>
    `).join('');

    const specs = [
      ['所属机会赛道', (it) => `<strong>${esc(it.opportunityTrackName)}</strong><br/><span style="color:var(--fg-muted);font-size:11.5px;">${esc(it.subCategory)}</span>`],
      ['对标原品 & 售价', (it) => `<strong>${esc(it.refProduct.brandModel)}</strong><br/><span style="color:var(--primary);font-weight:700;">${esc(it.refProduct.priceDisplay)}</span>`],
      ['机会盘规模 & 增速', (it) => `${marketLevelBadge(it.market.level)} <strong>${esc(it.market.headline)}</strong><br/><span style="font-size:11.5px;color:var(--fg-muted);">${esc(it.market.growth)}</span>`],
      ['★ 品类破界新物种', (it) => `<strong style="color:var(--newtrack);">${esc(it.categoryBreakthrough?.newSpecies)}</strong>`],
      ['🎬 记忆点可视化方向', (it) => `<strong style="color:var(--primary);">${esc(it.visualHammer?.memoryAnchor?.symbol || '')}</strong>（${esc(it.visualHammer?.memoryAnchor?.sellingPoint || '')}）<br/><span style="font-size:11.5px;">${esc(it.visualHammer?.memoryAnchor?.vividAnalogy || '')}</span>`],
      ['⚙ 待攻克技术 & 合规', (it) => `<strong>${esc(it.techToCrack)}</strong><br/><span style="font-size:11.5px;color:var(--fg-muted);">${esc(it.dualCompliance)}</span>`]
    ];

    const trs = specs.map(([k, fn]) => `
      <tr>
        <td style="font-weight:700;background:var(--surface-subtle);width:150px;">${esc(k)}</td>
        ${items.map((it) => `<td style="white-space:normal;">${fn(it)}</td>`).join('')}
      </tr>
    `).join('');

    document.getElementById('pk-table-mount').innerHTML = `
      <div class="full-table-scroll">
        <table class="full-table" style="min-width:760px;">
          <thead><tr><th>立项 PK 维度</th>${cols}</tr></thead>
          <tbody>${trs}</tbody>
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
