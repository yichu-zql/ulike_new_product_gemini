/* ==========================================================================
   Ulike Hub v3.0 — Workspace 4: Industry Intelligence (Weekly Digest + Long-Cycle Radar)
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { BUNDLE, PRODUCT_MAP, state, esc } = App;

  function renderSparklineSvg(series) {
    if (!series || !series.length) return '';
    const W = 280, H = 58, PAD = 10;
    const vals = series.map((s) => Number(s.value) || 0);
    const minV = Math.min(...vals) - 5;
    const maxV = Math.max(...vals) + 5;
    const pts = series.map((s, idx) => {
      const x = PAD + (idx / Math.max(1, series.length - 1)) * (W - PAD * 2);
      const y = H - PAD - ((s.value - minV) / Math.max(1, maxV - minV)) * (H - PAD * 2);
      return { x: x.toFixed(1), y: y.toFixed(1), label: s.period, val: s.value, note: s.note };
    });
    const poly = pts.map((p) => `${p.x},${p.y}`).join(' ');
    return `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:300px;height:58px;background:var(--surface-subtle);border:1px solid var(--border);border-radius:8px;">
        <polyline fill="none" stroke="var(--primary)" stroke-width="2.2" points="${poly}" />
        ${pts.map((p) => `
          <circle cx="${p.x}" cy="${p.y}" r="3.8" fill="var(--primary)">
            <title>${esc(p.label)}: 指数 ${p.val} (${esc(p.note)})</title>
          </circle>
        `).join('')}
      </svg>
    `;
  }

  function renderIntelWorkspace() {
    const intel = BUNDLE.industryIntel || { periods: [], categories: [], monitoredTracks: [], items: [] };
    const catMap = new Map((intel.categories || []).map((c) => [c.id, c]));

    const modeHeader = `
      <div class="role-bar" style="margin-bottom:16px;">
        <div>
          <strong style="font-size:15px;">📰 集团战略赛道行业资讯与长周期风向雷达</strong>
          <span style="font-size:12px;color:var(--fg-muted);margin-left:8px;">涵盖市场大盘、新技术成分、新锐跨界、法规械字号、AI/情绪创新范式及巨头高管人事变动</span>
        </div>
        <div class="view-toggle">
          <button type="button" class="view-btn ${state.intelMode === 'weekly' ? 'active' : ''}" data-intel-mode="weekly">📅 按期周报归档视图</button>
          <button type="button" class="view-btn ${state.intelMode === 'longcycle' ? 'active' : ''}" data-intel-mode="longcycle">📈 6大常驻赛道长周期演变雷达</button>
        </div>
      </div>
    `;

    // Mode B: Long-Cycle Monitored Tracks Timeline (Solves multi-period scaling!)
    if (state.intelMode === 'longcycle') {
      const trackCards = (intel.monitoredTracks || []).map((trk) => {
        const trkItems = (intel.items || []).filter((it) => it.trackId === trk.id);
        const timelineHtml = trkItems.map((it) => {
          const cMeta = catMap.get(it.category) || { label: it.category };
          const relProds = (it.relatedProductIds || [])
            .map((pid) => PRODUCT_MAP.get(pid))
            .filter(Boolean)
            .map((p) => `<button type="button" class="subcat-chip" style="font-size:11px;padding:2px 8px;" data-open-detail="${esc(p.id)}">🔗 ${esc(p.name.slice(0, 16))}…</button>`)
            .join(' ');
          return `
            <div class="timeline-item">
              <div style="font-size:11px;color:var(--fg-muted);display:flex;gap:6px;align-items:center;margin-bottom:2px;">
                <span style="font-family:var(--font-mono);font-weight:700;">${esc(it.periodLabel)}</span>
                <span class="plat-pill">${esc(cMeta.label)}</span>
              </div>
              <div style="font-size:13px;font-weight:700;color:var(--fg);margin-bottom:3px;">${esc(it.title)}</div>
              <div style="font-size:12px;color:var(--primary);margin-bottom:4px;">↳ 启示：${esc(it.ulikeImplication)}</div>
              <div style="display:flex;flex-wrap:wrap;gap:4px;">${relProds}</div>
            </div>
          `;
        }).join('');

        return `
          <article class="panel-card" style="display:flex;flex-direction:column;gap:12px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
              <div>
                <span class="rec-pill rec-重点推荐" style="margin-bottom:5px;display:inline-block;">${esc(trk.statusBadge)}</span>
                <h3 style="font-size:15.5px;font-weight:800;">${esc(trk.name)}</h3>
                <div style="font-size:11.5px;color:var(--fg-muted);">监测指标：${esc(trk.keyMetricName)}</div>
              </div>
              ${renderSparklineSvg(trk.metricSeries)}
            </div>

            <div class="implication-box">
              <strong>长周期演进研判：</strong>${esc(trk.longTermSummary)}
            </div>

            <div>
              <div style="font-size:12px;font-weight:700;color:var(--fg-muted);margin-bottom:8px;">跨期关键事件演变时间轴（共 ${trkItems.length} 个里程碑节点）</div>
              <div class="timeline-list">${timelineHtml}</div>
            </div>
          </article>
        `;
      }).join('');

      document.getElementById('intel-mount').innerHTML = `
        ${modeHeader}
        <div class="track-radar-grid">${trackCards}</div>
      `;
      return;
    }

    // Mode A: Weekly Period Digest View
    const periodTreeHtml = `
      <div class="period-tree">
        <button type="button" class="period-node ${state.intelPeriod === 'ALL' ? 'active' : ''}" data-intel-period="ALL">
          <div style="font-weight:800;font-size:13px;">全部历史期数汇总</div>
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
        <button type="button" class="subcat-chip ${state.intelCategory === 'ALL' ? 'active' : ''}" data-intel-cat="ALL">全部 6 大资讯维度</button>
        ${(intel.categories || []).map((c) => `
          <button type="button" class="subcat-chip ${state.intelCategory === c.id ? 'active' : ''}" data-intel-cat="${esc(c.id)}">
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
