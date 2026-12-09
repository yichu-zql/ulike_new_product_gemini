/* ==========================================================================
   Ulike Hub v3.0 — Workspace 3: Interactive Linked Strategy Bubble Chart & Heatmap
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { BUNDLE, PRODUCTS, PRODUCT_MAP, state, esc, isInIntentPool } = App;

  const BRAND_COLORS = {
    'Ulike': '#9E1B5E',
    '极萌': '#D97706',
    '金茉': '#0D9488',
    '术原': '#2563EB',
    '新赛道孵化': '#7C3AED'
  };

  function getFilteredStrategyProducts() {
    return PRODUCTS.filter((p) => {
      if (state.stratPeriod !== 'ALL' && p.periodId !== state.stratPeriod) return false;
      if (state.stratBrand !== 'ALL' && !(p.brands || []).includes(state.stratBrand)) return false;
      if (state.stratCategory !== 'ALL' && p.category !== state.stratCategory) return false;
      if (state.stratTrack !== 'ALL' && p.channelTrack !== state.stratTrack) return false;
      if (state.stratTech !== 'ALL' && p.primaryTechType !== state.stratTech) return false;
      return true;
    });
  }

  function renderStrategyWorkspace() {
    const filtered = getFilteredStrategyProducts();
    if (!filtered.some((p) => p.id === state.selectedBubbleId)) {
      state.selectedBubbleId = filtered[0] ? filtered[0].id : null;
    }

    const periods = BUNDLE.taxonomy?.periods || [];
    const cats = Array.from(new Set(PRODUCTS.map((p) => p.category)));
    const tracks = Array.from(new Set(PRODUCTS.map((p) => p.channelTrack)));
    const techs = BUNDLE.taxonomy?.techTypes || [];
    const brands = ['ALL', 'Ulike', '极萌', '金茉', '术原', '新赛道孵化'];

    const totalMarket = filtered.reduce((s, p) => s + (Number(p.market?.numericRMB) || 0), 0).toFixed(1);
    const heroCnt = filtered.filter((p) => p.tier === 'S' || p.tier === 'NEW_TRACK').length;
    const intentCnt = filtered.filter((p) => isInIntentPool(p.id)).length;

    // 1. Multi-Facet Interactive Filter & Stats Header
    const filterHtml = `
      <div class="filter-bar" style="margin-bottom:14px;">
        <div class="filter-left">
          <select class="f-select" id="st-period" aria-label="战略图期数选择">
            <option value="ALL" ${state.stratPeriod === 'ALL' ? 'selected' : ''}>全部期数总库 (${PRODUCTS.length}品)</option>
            ${periods.map((pr) => `<option value="${esc(pr.id)}" ${state.stratPeriod === pr.id ? 'selected' : ''}>${esc(pr.label)}</option>`).join('')}
          </select>

          <div class="brand-pills">
            ${brands.map((b) => `
              <button type="button" class="brand-pill ${state.stratBrand === b ? 'active' : ''}" data-strat-brand="${esc(b)}">
                ${b === 'ALL' ? '全部品牌/赛道' : (b === '新赛道孵化' ? '🌟新赛道' : esc(b))}
              </button>
            `).join('')}
          </div>

          <select class="f-select" id="st-cat" aria-label="战略图赛道分类">
            <option value="ALL">全部一级赛道</option>
            ${cats.map((c) => `<option value="${esc(c)}" ${state.stratCategory === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>

          <select class="f-select" id="st-track" aria-label="战略图寻源方向">
            <option value="ALL">全部寻源方向</option>
            ${tracks.map((t) => `<option value="${esc(t)}" ${state.stratTrack === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
          </select>

          <select class="f-select" id="st-tech" aria-label="战略图技术类型">
            <option value="ALL">全部6大技术类型</option>
            ${techs.map((t) => `<option value="${esc(t)}" ${state.stratTech === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
          </select>

          <button type="button" class="btn-outline" id="st-reset" style="padding:4px 10px;font-size:12px;">重置图表筛选</button>
        </div>

        <div style="display:flex;gap:12px;font-size:12px;flex-wrap:wrap;">
          <span>命中：<strong>${filtered.length}</strong> 款</span>
          <span>S级+新赛道：<strong style="color:var(--primary);">${heroCnt}</strong> 款</span>
          <span>累计参考可切盘：<strong>≈${totalMarket} 亿¥</strong></span>
          <span>已在意向库：<strong style="color:var(--intent-gold);">${intentCnt}</strong> 款</span>
        </div>
      </div>
    `;

    // 2. Interactive SVG Bubble Matrix
    const W = 820, H = 375, PAD_L = 108, PAD_R = 34, PAD_T = 30, PAD_B = 46;
    const plotW = W - PAD_L - PAD_R;
    const plotH = H - PAD_T - PAD_B;

    function xPos(rmb) {
      const clamped = Math.max(3.5, Math.min(50, Number(rmb) || 10));
      const minL = Math.log10(3.5), maxL = Math.log10(50);
      return PAD_L + ((Math.log10(clamped) - minL) / (maxL - minL)) * plotW;
    }

    function yPos(capStr, idx) {
      let base = PAD_T + plotH * 0.52;
      if (String(capStr).startsWith('强')) base = PAD_T + plotH * 0.22;
      else if (String(capStr).startsWith('中')) base = PAD_T + plotH * 0.55;
      else base = PAD_T + plotH * 0.84;
      const offset = ((idx % 7) - 3) * 7.5;
      return base + offset;
    }

    const xTicks = [4, 7, 10, 15, 25, 45];
    const filteredIds = new Set(filtered.map((p) => p.id));

    const bubblesSvg = PRODUCTS.map((it, idx) => {
      const isMatch = filteredIds.has(it.id);
      const isSelected = it.id === state.selectedBubbleId;
      const cx = xPos(it.market?.numericRMB).toFixed(1);
      const cy = yPos(it.market?.capabilityFit, idx).toFixed(1);
      const baseR = it.tier === 'S' || it.tier === 'NEW_TRACK' ? 11.5 : it.tier === 'A' ? 9.5 : 7.5;
      const r = isSelected ? baseR + 3.5 : baseR;
      const col = BRAND_COLORS[it.brands[0]] || '#8F1D58';
      const opacity = isMatch ? (isSelected ? 1 : 0.86) : 0.10;
      const stroke = isSelected ? 'var(--fg)' : (isInIntentPool(it.id) ? '#F59E0B' : '#FFFFFF');
      const sw = isSelected ? 3 : (isInIntentPool(it.id) ? 2.2 : 1.2);

      return `
        <g data-select-bubble="${esc(it.id)}" style="cursor:${isMatch ? 'pointer' : 'default'};">
          ${isSelected ? `<circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="none" stroke="${col}" stroke-width="1.5" stroke-dasharray="3 2" />` : ''}
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" fill-opacity="${opacity}" stroke="${stroke}" stroke-width="${sw}">
            <title>${esc(it.name)} (${esc(it.brands.join('/'))}) — ${esc(it.market?.headline)}</title>
          </circle>
        </g>
      `;
    }).join('');

    // Selected Product Live Card Dock beside Bubble Chart
    const selItem = state.selectedBubbleId ? PRODUCT_MAP.get(state.selectedBubbleId) : null;
    const dockHtml = selItem
      ? `<div>
           <div style="font-size:12px;font-weight:700;color:var(--primary);margin-bottom:8px;display:flex;justify-content:space-between;">
             <span>🎯 当前选中气泡新品卡片</span>
             <span style="color:var(--fg-muted);font-weight:500;">点击左侧任意气泡秒切</span>
           </div>
           ${App.renderProductCard(selItem)}
         </div>`
      : `<div class="panel-card" style="display:flex;align-items:center;justify-content:center;color:var(--fg-muted);">当前筛选下无匹配气泡，请重置筛选条件</div>`;

    // 3. Brand x Sub-Category White-Space Strategic Heatmap
    const subCats = (BUNDLE.taxonomy?.subCategories || []).map((s) => s.name);
    const brandCols = ['Ulike', '极萌', '金茉', '术原', '新赛道孵化'];

    const heatRows = subCats.map((sc) => {
      const cells = brandCols.map((br) => {
        const cnt = filtered.filter((p) => p.subCategory === sc && (p.brands || []).includes(br)).length;
        const bg = cnt === 0
          ? 'transparent'
          : cnt === 1
            ? 'var(--primary-soft)'
            : 'var(--primary)';
        const fg = cnt === 0 ? 'var(--fg-muted)' : (cnt === 1 ? 'var(--primary)' : '#FFFFFF');
        return `
          <td class="heatmap-cell" data-heat-subcat="${esc(sc)}" data-heat-brand="${esc(br)}"
              style="background:${bg};color:${fg};" title="点击跳转到总库查看：${esc(br)} × ${esc(sc)} (${cnt}款)">
            ${cnt === 0 ? '· 空白' : `${cnt} 款`}
          </td>`;
      }).join('');
      return `<tr><td style="text-align:left;font-weight:700;padding-left:10px;">${esc(sc)}</td>${cells}</tr>`;
    }).join('');

    document.getElementById('strategy-mount').innerHTML = `
      ${filterHtml}

      <div class="strategy-top-layout">
        <div class="panel-card" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <h3 style="font-size:16px;font-weight:800;margin-bottom:3px;">战略机会分布气泡矩阵（点击气泡右侧即时查看该品卡片 · 点击下方品牌联动高亮）</h3>
            <p style="font-size:12px;color:var(--fg-muted);margin-bottom:12px;">横轴：国内细分/可切市场规模（对数坐标 4亿–48亿¥） ｜ 纵轴：我方现有技术与供应链基础（强 / 中 / 弱） ｜ 金圈 = 已入意向立项库</p>
          </div>

          <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;border:1px solid var(--border);border-radius:12px;background:var(--surface-subtle);">
            <rect x="${xPos(10)}" y="${PAD_T}" width="${PAD_L + plotW - xPos(10)}" height="${plotH * 0.68}" fill="var(--chart-zone-bg)" rx="8" />
            <text x="${xPos(10) + 10}" y="${PAD_T + 18}" font-size="11" fill="var(--ok)" font-weight="700">★ 集团破亿大单品黄金立项区（可切≥10亿¥ × 强/中能力基础）</text>

            <line x1="${PAD_L}" y1="${PAD_T + plotH * 0.38}" x2="${W - PAD_R}" y2="${PAD_T + plotH * 0.38}" stroke="var(--chart-grid)" stroke-dasharray="4 4" />
            <line x1="${PAD_L}" y1="${PAD_T + plotH * 0.70}" x2="${W - PAD_R}" y2="${PAD_T + plotH * 0.70}" stroke="var(--chart-grid)" stroke-dasharray="4 4" />

            <text x="14" y="${PAD_T + plotH * 0.22 + 4}" font-size="12" font-weight="700" fill="currentColor">强 · 量产复用</text>
            <text x="14" y="${PAD_T + plotH * 0.55 + 4}" font-size="12" font-weight="700" fill="currentColor" opacity="0.78">中 · 技术储备</text>
            <text x="14" y="${PAD_T + plotH * 0.84 + 4}" font-size="12" font-weight="700" fill="currentColor" opacity="0.58">弱 · 前沿预研</text>

            ${xTicks.map((v) => `
              <line x1="${xPos(v)}" y1="${PAD_T}" x2="${xPos(v)}" y2="${H - PAD_B}" stroke="var(--chart-grid)" />
              <text x="${xPos(v)}" y="${H - 16}" text-anchor="middle" font-size="11.5" fill="currentColor" opacity="0.7">${v}亿¥</text>
            `).join('')}

            ${bubblesSvg}
          </svg>

          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;align-items:center;font-size:12px;">
            <span style="color:var(--fg-muted);">点击品牌图例联动筛选：</span>
            ${Object.entries(BRAND_COLORS).map(([b, col]) => `
              <button type="button" class="subcat-chip ${state.stratBrand === b ? 'active' : ''}" data-strat-brand="${esc(state.stratBrand === b ? 'ALL' : b)}">
                <span style="width:9px;height:9px;border-radius:50%;background:${col};display:inline-block;"></span>
                ${b === '新赛道孵化' ? '🌟 新赛道孵化' : esc(b)}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Live Interactive Selected Product Card Dock -->
        <div>${dockHtml}</div>
      </div>

      <!-- Strategic White-Space Matrix & New-Track Positioning -->
      <div class="grid-2" style="margin-bottom:18px;">
        <div class="panel-card">
          <h3 style="font-size:15.5px;font-weight:800;margin-bottom:4px;">四大品牌 + 🌟新赛道 × 10大二级品类 攻防与空白机会热力图</h3>
          <p style="font-size:12px;color:var(--fg-muted);margin-bottom:12px;">点击任意有数字的单元格可直接跳转总库查看对应新品；标记「· 空白」处代表可定向挖掘的跨界空白点。</p>
          <div style="overflow-x:auto;">
            <table class="heatmap-table">
              <thead>
                <tr>
                  <th style="text-align:left;padding-left:10px;">二级所属品类</th>
                  <th>Ulike</th>
                  <th>极萌</th>
                  <th>金茉</th>
                  <th>术原</th>
                  <th style="color:var(--newtrack);">🌟新赛道孵化</th>
                </tr>
              </thead>
              <tbody>${heatRows}</tbody>
            </table>
          </div>
        </div>

        <div class="panel-card" style="display:flex;flex-direction:column;gap:12px;">
          <div>
            <h3 style="font-size:15.5px;font-weight:800;margin-bottom:4px;">🌟 集团新赛道 / 准新品牌孵化定位与母集团战略承接关系</h3>
            <p style="font-size:12px;color:var(--fg-muted);">围绕集团“美丽与健康共融的全球消费医疗集团”母定位，每周独立挖掘 ≥3 款跳出现有四品牌心智框框的准新品牌机会（摒弃纯男士窄赛道，聚焦大众高频刚需×光电升维与身心轻医疗）：</p>
          </div>
          <div class="info-tile" style="border-left:3px solid var(--newtrack);">
            <h5 style="color:var(--newtrack);font-weight:700;">方向 01：高频大众刚需个护 × 光电科技升维（重点主航道）</h5>
            <p style="font-size:12.5px;">延续集团红光吹风机成功逻辑，将650nm红光/红外/光纤护龈/水力发电红光植入<strong>100%日活的直卷造型梳、梳妆镜、淋浴花洒与冲牙器</strong>，零习惯教育成本、零收纳吃灰摩擦，可独立孵化「光学科技生活个护新品牌」。</p>
          </div>
          <div class="info-tile" style="border-left:3px solid var(--primary);">
            <h5 style="color:var(--primary);font-weight:700;">方向 02：科技睡眠与神经情绪疗愈（Sleep & Mood-Tech）</h5>
            <p style="font-size:12.5px;">围绕“皮肤-大脑轴降皮质醇抗衰”，以670nm零蓝光日落灯+呼吸光晕+无水纯精油微雾胶囊占据中产卧室床头，建立“外照胶原光+内养美容觉”高粘性耗材订阅新物种。</p>
          </div>
          <div class="info-tile" style="border-left:3px solid var(--ok);">
            <h5 style="color:var(--ok);font-weight:700;">方向 03：家庭模块化深层激光轻康复（Home Light-Medical）</h5>
            <p style="font-size:12.5px;">复用集团半导体激光器与二类械注册护城河，以AirPods级三核无线磁吸808nm深层激光豆覆盖运动关节劳损与父母长辈孝心医疗礼赠，兑现消费医疗集团第二曲线。</p>
          </div>
        </div>
      </div>
    `;

    // Bind local strategy select listeners
    const bindSel = (id, key) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', (e) => { state[key] = e.target.value; renderStrategyWorkspace(); });
    };
    bindSel('st-period', 'stratPeriod');
    bindSel('st-cat', 'stratCategory');
    bindSel('st-track', 'stratTrack');
    bindSel('st-tech', 'stratTech');

    const rst = document.getElementById('st-reset');
    if (rst) {
      rst.addEventListener('click', () => {
        state.stratPeriod = 'ALL';
        state.stratBrand = 'ALL';
        state.stratCategory = 'ALL';
        state.stratTrack = 'ALL';
        state.stratTech = 'ALL';
        renderStrategyWorkspace();
      });
    }
  }

  App.renderStrategyWorkspace = renderStrategyWorkspace;
})(typeof window !== 'undefined' ? window : globalThis);
