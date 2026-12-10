/* ==========================================================================
   Ulike Hub v3.1 — Workspace 4: Industry Intelligence
   (Weekly Digest + Redesigned 4-Category Master-Detail Long-Cycle Radar)
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { BUNDLE, PRODUCT_MAP, state, esc } = App;

  function renderAnnotatedTrendSvg(trk) {
    const series = trk.metricSeries || [];
    if (!series.length) return '';

    const W = 820, H = 148, PAD_L = 56, PAD_R = 46, PAD_T = 18, PAD_B = 34;
    const plotW = W - PAD_L - PAD_R;
    const plotH = H - PAD_T - PAD_B;

    const vals = series.map((s) => Number(s.value) || 100);
    const minV = Math.min(80, ...vals);
    const maxV = Math.max(220, Math.ceil((Math.max(...vals) + 25) / 50) * 50);

    const yFor = (v) => PAD_T + plotH - ((v - minV) / Math.max(1, maxV - minV)) * plotH;
    const xFor = (idx) => PAD_L + 36 + (idx / Math.max(1, series.length - 1)) * (plotW - 84);

    const pts = series.map((s, idx) => ({
      idx,
      x: xFor(idx),
      y: yFor(Number(s.value) || 100),
      period: s.period,
      periodId: s.periodId || '',
      value: s.value,
      note: s.note || ''
    }));

    const polyPoints = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const yTicks = [100, Math.round((100 + maxV) / 2), maxV];
    const splitX = pts.length >= 2 ? ((pts[0].x + pts[1].x) / 2).toFixed(1) : (PAD_L + 160);

    const nodesSvg = pts.map((p, idx) => {
      const isLatest = idx === pts.length - 1;
      const isSelected = state.selectedRadarPointPeriodId && state.selectedRadarPointPeriodId === p.periodId;
      // Alternate label vertical placement (above / below) so labels NEVER overlap!
      const placeBelow = idx === 2;
      const labelY = placeBelow ? Math.min(PAD_T + plotH - 4, p.y + 18) : Math.max(PAD_T + 13, p.y - 11);
      const anchor = isLatest ? 'end' : 'middle';
      const labelX = isLatest ? p.x + 28 : p.x;
      const dotColor = isLatest ? 'var(--ok)' : (idx === 0 ? 'var(--fg-muted)' : 'var(--primary)');

      return `
        <g data-radar-point="${esc(p.periodId)}" style="cursor:${p.periodId && p.periodId !== 'baseline' ? 'pointer' : 'default'};">
          ${isSelected ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="11" fill="none" stroke="var(--primary)" stroke-width="1.8" stroke-dasharray="3 2" />` : ''}
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isLatest ? 6.5 : 5}" fill="${dotColor}" stroke="var(--surface)" stroke-width="1.8">
            <title>${esc(p.period)}：${esc(p.note)}</title>
          </circle>
          <text x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="${anchor}" font-size="10.8" font-weight="${isLatest ? '800' : '700'}" fill="${isLatest ? 'var(--ok)' : 'var(--fg)'}">
            ${esc(p.note)}
          </text>
          <text x="${p.x.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" font-weight="${isLatest || isSelected ? '800' : '600'}" fill="${isLatest ? 'var(--ok)' : 'var(--fg-secondary)'}">
            ${esc(p.period)}
          </text>
        </g>
      `;
    }).join('');

    return `
      <div style="background:var(--surface-subtle);border:1px solid var(--border);border-radius:11px;padding:11px 14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;font-size:11.5px;">
          <div>
            <strong>📈 跨期演进量化追踪图</strong>
            <span style="color:var(--fg-muted);margin-left:6px;">纵轴含义：${esc(trk.chartUnitDesc || trk.keyMetricName)}（点击圆点高亮下方对应拐点事件）</span>
          </div>
          <span style="color:var(--ok);font-weight:800;">累计演进涨幅 ${esc(trk.cumulativeGain || '+100%')}</span>
        </div>
        <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;max-height:152px;display:block;">
          <!-- Lifecycle Stage Shaded Zones -->
          <rect x="${PAD_L}" y="${PAD_T}" width="${splitX - PAD_L - 4}" height="${plotH}" fill="var(--surface-muted)" opacity="0.55" rx="5" />
          <text x="${PAD_L + 10}" y="${PAD_T + 14}" font-size="10.2" font-weight="700" fill="var(--fg-muted)">基线导入期</text>

          <rect x="${splitX}" y="${PAD_T}" width="${W - PAD_R - splitX}" height="${plotH}" fill="var(--chart-zone-bg)" rx="5" />
          <text x="${Number(splitX) + 12}" y="${PAD_T + 14}" font-size="10.5" font-weight="800" fill="var(--ok)">★ 当前所处：${esc(trk.lifecycleLabel || trk.statusBadge)}</text>

          ${yTicks.map((tv) => `
            <line x1="${PAD_L}" y1="${yFor(tv).toFixed(1)}" x2="${W - PAD_R}" y2="${yFor(tv).toFixed(1)}" stroke="var(--chart-grid)" stroke-dasharray="${tv === 100 ? '' : '3 3'}" />
            <text x="${PAD_L - 8}" y="${(yFor(tv) + 3.5).toFixed(1)}" text-anchor="end" font-size="10.5" fill="var(--fg-muted)">${tv}</text>
          `).join('')}

          <polyline fill="none" stroke="var(--primary)" stroke-width="2.8" points="${polyPoints}" />
          ${nodesSvg}
        </svg>
      </div>
    `;
  }

  function renderLongCycleRadar(intel, modeHeader) {
    const radarCats = intel.radarCategories || [
      { id: 'regulation', label: '⚖️ 法规政策与洗牌' },
      { id: 'tech_ingredient', label: '🧬 核心技术与成分演进' },
      { id: 'scene_mindset', label: '🌊 跨界新场景与情绪心智' },
      { id: 'giant_landscape', label: '🏢 巨头战略与竞争格局' }
    ];
    const allTracks = intel.monitoredTracks || [];

    const visibleTracks = allTracks.filter((t) => {
      if (state.radarCategory !== 'ALL' && t.radarCategory !== state.radarCategory) return false;
      if (state.radarQuery) {
        const q = state.radarQuery.toLowerCase();
        const hay = `${t.name} ${t.oneLineVerdict} ${t.ulikeAction} ${t.quantHeadline}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (visibleTracks.length && !visibleTracks.some((t) => t.id === state.selectedRadarTrackId)) {
      state.selectedRadarTrackId = visibleTracks[0].id;
    }
    const activeTrack = visibleTracks.find((t) => t.id === state.selectedRadarTrackId) || visibleTracks[0] || null;

    // Top 4-Category Filter Bar
    const catFilterBar = `
      <div class="lens-switch-bar" style="margin-bottom:14px;">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <strong style="font-size:12px;">🗂 监测主题分类：</strong>
          <button type="button" class="pill-all-prominent ${state.radarCategory === 'ALL' ? 'active' : ''}" data-radar-cat="ALL">
            ✓ 全部常驻主题 (${allTracks.length})
          </button>
          ${radarCats.map((rc) => {
            const cnt = allTracks.filter((t) => t.radarCategory === rc.id).length;
            return `
              <button type="button" class="f-chip ${state.radarCategory === rc.id ? 'active' : ''}" data-radar-cat="${esc(rc.id)}">
                ${esc(rc.label)} (${cnt})
              </button>
            `;
          }).join('')}
        </div>
        <input type="search" class="f-select" data-radar-search="1" value="${esc(state.radarQuery)}" placeholder="⌕ 搜长周期监测主题 (支持持续扩容)…" aria-label="搜索长周期监测主题" style="width:235px;font-size:12px;" />
      </div>
    `;

    // Left Scalable Directory List (with subtle, muted stage bars per user instruction #1)
    const dirListHtml = visibleTracks.map((trk) => {
      const isAct = activeTrack && activeTrack.id === trk.id;
      const stg = Number(trk.lifecycleStage) || 3;
      const litCls = trk.radarCategory === 'scene_mindset' ? 'lit-green' : 'lit';
      const msCount = (trk.milestones || []).length;

      return `
        <button type="button" class="lc-dir-item ${isAct ? 'active' : ''}" data-select-radartrack="${esc(trk.id)}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;">
            <span class="plat-pill" style="font-weight:700;">${esc(trk.radarCategoryLabel || '常驻监测')}</span>
            <span class="rec-pill ${stg === 3 ? 'rec-重点推荐' : 'rec-谨慎观察'}" style="font-size:10px;padding:1px 6px;">${esc(trk.lifecycleLabel || trk.statusBadge)}</span>
          </div>
          <div style="font-size:13px;font-weight:800;color:var(--fg);line-height:1.35;">${esc(trk.name)}</div>
          <div style="display:flex;justify-content:space-between;width:100%;font-size:11px;color:var(--fg-muted);">
            <span>核心量化：<strong style="color:var(--fg-secondary);">${esc(trk.quantHeadline || trk.cumulativeGain)}</strong></span>
            <span>${msCount} 个跨期节点</span>
          </div>
          <div class="lc-stage-gauge" aria-hidden="true">
            ${[1, 2, 3, 4].map((idx) => `<span class="lc-sg-bar ${idx <= stg ? litCls : ''}"></span>`).join('')}
          </div>
        </button>
      `;
    }).join('');

    // Right Clean Structured Canvas (Zero Text Wall)
    let detailHtml = '<div class="lc-canvas"><div style="text-align:center;padding:40px;color:var(--fg-muted);">未找到匹配的监测主题</div></div>';
    if (activeTrack) {
      const relProds = (activeTrack.relatedProductIds || [])
        .map((pid) => PRODUCT_MAP.get(pid))
        .filter(Boolean)
        .map((p) => `<button type="button" class="f-chip is-nt" style="font-size:11px;padding:2px 8px;" data-open-detail="${esc(p.id)}">🔗 ${esc(p.name.slice(0, 15))}…</button>`)
        .join(' ');

      const msRows = (activeTrack.milestones || []).map((m) => {
        const isHl = state.selectedRadarPointPeriodId && state.selectedRadarPointPeriodId === m.periodId;
        return `
          <tr class="${isHl ? 'hl-row' : ''}">
            <td style="font-family:var(--font-mono);font-weight:700;white-space:nowrap;">${esc(m.periodLabel)}</td>
            <td><span class="rec-pill rec-推荐" style="font-size:10.5px;">${esc(m.signalTag)}</span></td>
            <td style="color:var(--fg);font-weight:600;">${esc(m.fact)}</td>
            <td style="color:var(--primary);font-weight:700;">${esc(m.action)}</td>
          </tr>
        `;
      }).join('');

      detailHtml = `
        <div class="lc-canvas">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;padding-bottom:11px;border-bottom:1px solid var(--border);">
            <div>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:5px;">
                <span class="tier-badge tier-S">${esc(activeTrack.radarCategoryLabel)}</span>
                <span class="rec-pill rec-重点推荐">${esc(activeTrack.lifecycleLabel)}</span>
              </div>
              <h3 style="font-size:18px;font-weight:900;color:var(--fg);">${esc(activeTrack.name)}</h3>
            </div>
            <div style="font-size:11.5px;color:var(--fg-muted);">
              首期建档：${esc(activeTrack.foundedAt || '2026-09')} ｜ 最近更新：${esc(activeTrack.updatedAt || '2026-12-08')}
            </div>
          </div>

          <!-- 1. Concise 3-Tile Executive Takeaway -->
          <div class="grid-3">
            <div class="info-tile" style="border-left:3px solid var(--tier-ext);">
              <h5>📌 趋势演进一句话定性</h5>
              <strong style="font-size:12.5px;line-height:1.45;display:block;">${esc(activeTrack.oneLineVerdict || activeTrack.longTermSummary)}</strong>
            </div>
            <div class="info-tile" style="border-left:3px solid var(--primary);">
              <h5>🎯 由莱直接行动指令</h5>
              <strong style="font-size:12.5px;line-height:1.45;color:var(--primary);display:block;">${esc(activeTrack.ulikeAction)}</strong>
            </div>
            <div class="info-tile" style="border-left:3px solid var(--ok);">
              <h5>🚀 已孵化关联机会新品（点击直达）</h5>
              <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:4px;">${relProds || '<span style="font-size:11.5px;color:var(--fg-muted);">持续寻源中</span>'}</div>
            </div>
          </div>

          <!-- 2. Self-Explanatory Annotated Lifecycle & Baseline-100 Trend Chart -->
          ${renderAnnotatedTrendSvg(activeTrack)}

          <!-- 3. Concise 4-Column Milestone Table -->
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;">
              <strong style="font-size:12.5px;color:var(--fg-secondary);">📋 跨期关键拐点与选品启示精炼记录（共 ${(activeTrack.milestones || []).length} 个节点）</strong>
              ${state.selectedRadarPointPeriodId ? `<button type="button" class="f-chip" data-radar-point="">取消节点高亮</button>` : ''}
            </div>
            <div style="overflow-x:auto;">
              <table class="lc-ms-table">
                <thead>
                  <tr>
                    <th style="width:140px;">监测期数</th>
                    <th style="width:110px;">信号子维度</th>
                    <th>关键拐点事实（一句话提炼）</th>
                    <th>对由莱选品/产品的直接启示</th>
                  </tr>
                </thead>
                <tbody>${msRows}</tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    document.getElementById('intel-mount').innerHTML = `
      ${modeHeader}
      ${catFilterBar}
      <div class="lc-master-detail">
        <aside class="lc-dir-shell">
          <div class="lc-dir-top">
            <span>📡 常驻长周期监测目录 (${visibleTracks.length})</span>
            <span style="font-weight:500;opacity:0.85;">点击切换 · 支持扩容</span>
          </div>
          <div>${dirListHtml}</div>
        </aside>
        ${detailHtml}
      </div>
    `;
  }

  function renderIntelWorkspace() {
    const activeEl = document.activeElement;
    const wasRadarSearch = activeEl && activeEl.getAttribute && activeEl.getAttribute('data-radar-search') === '1';
    const selStart = wasRadarSearch ? activeEl.selectionStart : null;
    const selEnd = wasRadarSearch ? activeEl.selectionEnd : null;

    const intel = BUNDLE.industryIntel || { periods: [], categories: [], monitoredTracks: [], items: [] };
    const catMap = new Map((intel.categories || []).map((c) => [c.id, c]));

    const modeHeader = `
      <div class="role-bar" style="margin-bottom:14px;">
        <div>
          <strong style="font-size:15px;">📰 集团战略赛道行业资讯与长周期风向雷达</strong>
          <span style="font-size:12px;color:var(--fg-muted);margin-left:8px;">覆盖法规洗牌、核心技术成分、跨界光电场景与巨头高管战略动向</span>
        </div>
        <div class="view-toggle">
          <button type="button" class="view-btn ${state.intelMode === 'weekly' ? 'active' : ''}" data-intel-mode="weekly">📅 按期周报归档视图</button>
          <button type="button" class="view-btn ${state.intelMode === 'longcycle' ? 'active' : ''}" data-intel-mode="longcycle">📈 常驻赛道长周期演变雷达 (${(intel.monitoredTracks || []).length})</button>
        </div>
      </div>
    `;

    if (state.intelMode === 'longcycle') {
      renderLongCycleRadar(intel, modeHeader);
      if (wasRadarSearch) {
        const nextInp = document.querySelector('input[data-radar-search="1"]');
        if (nextInp) {
          nextInp.focus({ preventScroll: true });
          try { if (selStart != null) nextInp.setSelectionRange(selStart, selEnd); } catch (e) {}
        }
      }
      return;
    }

    // Mode A: Weekly Period Digest View
    const periodTreeHtml = `
      <div class="period-tree">
        <button type="button" class="period-node ${state.intelPeriod === 'ALL' ? 'active' : ''}" data-intel-period="ALL">
          <div style="font-weight:800;font-size:13px;">✓ 全部历史期数汇总</div>
          <div style="font-size:11.5px;color:var(--fg-muted);">共 ${(intel.items || []).length} 条战略资讯</div>
        </button>
        ${(intel.periods || []).map((pr) => {
          const cnt = (intel.items || []).filter((i) => i.periodId === pr.id).length;
          return `
            <button type="button" class="period-node ${state.intelPeriod === pr.id ? 'active' : ''}" data-intel-period="${esc(pr.id)}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:12.5px;">${esc(pr.label)}</strong>
                ${pr.isLatest ? '<span class="tier-badge tier-S" style="font-size:10px;padding:1px 5px;">最新</span>' : ''}
              </div>
              <div style="font-size:11.5px;color:var(--fg-muted);margin-top:3px;">收录 ${cnt} 条核心动态</div>
            </button>
          `;
        }).join('')}
      </div>
    `;

    const catPills = `
      <div class="subcat-strip" style="margin-bottom:14px;">
        <button type="button" class="pill-all-prominent ${state.intelCategory === 'ALL' ? 'active' : ''}" data-intel-cat="ALL">✓ 全部 6 大资讯维度</button>
        ${(intel.categories || []).map((c) => `
          <button type="button" class="f-chip ${state.intelCategory === c.id ? 'active' : ''}" data-intel-cat="${esc(c.id)}">
            ${esc(c.label)}
          </button>
        `).join('')}
      </div>
    `;

    const filteredIntel = (intel.items || []).filter((it) => {
      if (state.intelPeriod !== 'ALL' && it.periodId !== state.intelPeriod) return false;
      if (state.intelCategory !== 'ALL' && it.category !== state.intelCategory) return false;
      return true;
    });

    const activePeriodObj = (intel.periods || []).find((p) => p.id === state.intelPeriod) || intel.periods?.[0];
    const headlineBanner = activePeriodObj ? `
      <div class="role-banner" style="margin-bottom:14px;">
        <div>
          <div style="font-size:12px;font-weight:700;color:var(--primary);">💡 ${esc(state.intelPeriod === 'ALL' ? '最新一期核心风向研判' : activePeriodObj.label + ' 核心风向')}</div>
          <div style="font-size:13.5px;font-weight:700;margin-top:2px;">${esc(activePeriodObj.editorHeadline)}</div>
        </div>
      </div>
    ` : '';

    const cardsHtml = filteredIntel.map((it) => {
      const cMeta = catMap.get(it.category) || { label: it.category };
      const relProds = (it.relatedProductIds || [])
        .map((pid) => PRODUCT_MAP.get(pid))
        .filter(Boolean)
        .map((p) => `<button type="button" class="subcat-chip" style="font-size:11.5px;" data-open-detail="${esc(p.id)}">🚀 关联机会新品：${esc(p.name)}</button>`)
        .join(' ');

      return `
        <article class="intel-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <span class="tier-badge tier-EXT">${esc(cMeta.label)}</span>
              <span class="rec-pill ${it.impactLevel === '高优战略信号' ? 'rec-重点推荐' : 'rec-谨慎观察'}">${esc(it.impactLevel)}</span>
              <span style="font-size:11.5px;color:var(--fg-muted);font-family:var(--font-mono);">${esc(it.periodLabel)}</span>
            </div>
            <a href="${esc(it.sourceUrl)}" target="_blank" rel="noopener" style="font-size:12px;font-weight:600;">来源：${esc(it.sourceName)} ↗</a>
          </div>

          <h3 style="font-size:15.5px;font-weight:800;line-height:1.4;">${esc(it.title)}</h3>
          <p style="font-size:13px;color:var(--fg-secondary);line-height:1.65;">${esc(it.summary)}</p>

          <div class="implication-box">
            <strong>🎯 对由莱集团的选品与战略启示：</strong>${esc(it.ulikeImplication)}
          </div>

          ${relProds ? `<div style="display:flex;flex-wrap:wrap;gap:6px;padding-top:4px;">${relProds}</div>` : ''}
        </article>
      `;
    }).join('');

    document.getElementById('intel-mount').innerHTML = `
      ${modeHeader}
      <div class="intel-layout">
        <aside>${periodTreeHtml}</aside>
        <div>
          ${headlineBanner}
          ${catPills}
          ${cardsHtml || '<div class="panel-card" style="text-align:center;padding:40px;color:var(--fg-muted);">该期数/分类下暂无资讯记录</div>'}
        </div>
      </div>
    `;
  }

  App.renderIntelWorkspace = renderIntelWorkspace;
})(typeof window !== 'undefined' ? window : globalThis);
