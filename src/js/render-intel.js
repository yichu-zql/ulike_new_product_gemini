/* ==========================================================================
   Ulike Hub v6.0 — Workspace 4: Visual-First Fixed 4-Column Standing Intel
   (Zero Text Wall · Direct Product Concept Card Links · Collapsible openFDA)
   + 10-Year Historical Evolution Long-Cycle Radar
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { BUNDLE, PRODUCT_MAP, TIER_META, state, esc } = App;

  const DEFAULT_STANDING_COLS = [
    { id: 'reg', num: '01', title: '监管法规与合规风向', tag: 'openFDA / NMPA / EU MDR' },
    { id: 'giant', num: '02', title: '大牌与竞品动态', tag: '欧莱雅 / 资生堂 / FOREO' },
    { id: 'tech', num: '03', title: '核心技术与成分突破', tag: 'MedTech Dive / 院线皮肤科' },
    { id: 'trend', num: '04', title: '消费趋势与爆品监测', tag: 'Olive Young / TikTok / 抖音' }
  ];

  function renderHistoricalErasSection(trk) {
    const eras = trk.historicalEras || [];
    if (!eras.length) return '';
    return `
      <div class="lc-hist-panel">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:13.5px;font-weight:800;color:var(--fg);">一、历史发展演变大事件脉络（十年产业代际演进史）</strong>
          <span style="font-size:11.5px;color:var(--fg-muted);">拉高维度看清赛道从何而来、经历哪些分水岭、当前处于何种生态位</span>
        </div>
        <div class="lc-era-grid">
          ${eras.map((era, idx) => `
            <div class="lc-era-card ${idx === eras.length - 1 ? 'is-current' : ''}">
              <span class="lc-era-yr">${esc(era.eraPeriod)}</span>
              <div class="lc-era-title">${esc(era.eraTitle)}</div>
              <div class="lc-era-event">${esc(era.landmarkEvent)}</div>
              <div class="lc-era-law">${esc(era.industryLaw)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderLongCycleRadar(intel, modeHeader) {
    const radarCats = intel.radarCategories || [
      { id: 'regulation', label: '法规政策与洗牌' },
      { id: 'tech_ingredient', label: '核心技术与成分演进' },
      { id: 'scene_mindset', label: '跨界新场景与情绪心智' },
      { id: 'giant_landscape', label: '巨头战略与竞争格局' }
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

    const catFilterBar = `
      <div class="lens-switch-bar" style="margin-bottom:12px;">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <button type="button" class="uf-pill ${state.radarCategory === 'ALL' ? 'active' : ''}" data-radar-cat="ALL">全部主题 (${allTracks.length})</button>
          ${radarCats.map((rc) => `
            <button type="button" class="uf-pill ${state.radarCategory === rc.id ? 'active' : ''}" data-radar-cat="${esc(rc.id)}">
              ${esc(rc.label)} (${allTracks.filter((t) => t.radarCategory === rc.id).length})
            </button>
          `).join('')}
        </div>
        <input type="search" class="uf-select" data-radar-search="1" value="${esc(state.radarQuery)}" placeholder="⌕ 搜长周期主题或历史事件…" style="width:220px;cursor:text;" />
      </div>
    `;

    const dirListHtml = visibleTracks.map((trk) => {
      const isAct = activeTrack && activeTrack.id === trk.id;
      const stg = Number(trk.lifecycleStage) || 3;
      const litCls = trk.radarCategory === 'scene_mindset' ? 'lit-green' : 'lit';
      return `
        <button type="button" class="lc-dir-item ${isAct ? 'active' : ''}" data-select-radartrack="${esc(trk.id)}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;">
            <span class="plat-pill" style="font-weight:700;">${esc(trk.radarCategoryLabel || '常驻监测')}</span>
            <span class="rec-pill rec-重点推荐" style="font-size:10px;padding:1px 6px;">${esc(trk.lifecycleLabel || trk.statusBadge)}</span>
          </div>
          <div style="font-size:13px;font-weight:800;color:var(--fg);line-height:1.35;">${esc(trk.name)}</div>
          <div style="font-size:11px;color:var(--fg-muted);">量化：<strong>${esc(trk.quantHeadline || trk.cumulativeGain)}</strong></div>
          <div class="lc-stage-gauge" aria-hidden="true">
            ${[1, 2, 3, 4].map((idx) => `<span class="lc-sg-bar ${idx <= stg ? litCls : ''}"></span>`).join('')}
          </div>
        </button>
      `;
    }).join('');

    let detailHtml = '<div class="lc-canvas"><div style="text-align:center;padding:40px;color:var(--fg-muted);">未找到匹配的监测主题</div></div>';
    if (activeTrack) {
      const relProds = (activeTrack.relatedProductIds || [])
        .map((pid) => PRODUCT_MAP.get(pid))
        .filter(Boolean)
        .map((p) => `<button type="button" class="f-chip" style="font-size:11px;padding:3px 9px;" data-open-detail="${esc(p.id)}">🔗 ${esc(p.shortName || p.name)}</button>`)
        .join(' ');
      const updates = activeTrack.recentUpdates || activeTrack.milestones || [];
      detailHtml = `
        <div class="lc-canvas">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;padding-bottom:10px;border-bottom:1px solid var(--border);">
            <div>
              <div style="display:flex;gap:6px;margin-bottom:4px;">
                <span class="tier-badge tier-MAIN">${esc(activeTrack.radarCategoryLabel)}</span>
                <span class="rec-pill rec-重点推荐">${esc(activeTrack.lifecycleLabel)}</span>
              </div>
              <h3 style="font-size:17px;font-weight:900;color:var(--fg);">${esc(activeTrack.name)}</h3>
            </div>
            <span style="font-size:11.5px;color:var(--fg-muted);">跨度：2015–2026+</span>
          </div>
          <div class="grid-2">
            <div class="info-tile" style="border-left:3px solid var(--fg-secondary);">
              <h5>趋势演进底层逻辑定性</h5>
              <strong style="font-size:12.5px;line-height:1.5;display:block;">${esc(activeTrack.oneLineVerdict || activeTrack.longTermSummary)}</strong>
            </div>
            <div class="info-tile" style="border-left:3px solid var(--primary);background:var(--primary-soft);border-color:var(--primary-border);">
              <h5 style="color:var(--primary);">由莱定位匹配与应对策略</h5>
              <strong style="font-size:12.5px;line-height:1.5;display:block;">${esc(activeTrack.ulikeAction)}</strong>
            </div>
          </div>
          ${relProds ? `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"><span style="font-size:11.5px;font-weight:700;color:var(--fg-muted);">关联机会新品：</span>${relProds}</div>` : ''}
          ${renderHistoricalErasSection(activeTrack)}
          <div>
            <strong style="font-size:13.5px;font-weight:800;display:block;margin-bottom:7px;">二、最近几期边际变化追踪（共 ${updates.length} 期）</strong>
            <div style="overflow-x:auto;">
              <table class="lc-ms-table">
                <thead><tr><th style="width:130px;">监测期数</th><th style="width:105px;">维度</th><th>新变化事实</th><th>对由莱选品启示</th></tr></thead>
                <tbody>
                  ${updates.map((m) => `
                    <tr>
                      <td style="font-family:var(--font-mono);font-weight:700;white-space:nowrap;">${esc(m.periodLabel)}</td>
                      <td><span class="rec-pill rec-协同推荐" style="font-size:10.5px;">${esc(m.signalTag)}</span></td>
                      <td style="font-weight:600;">${esc(m.fact)}</td>
                      <td style="color:var(--primary);font-weight:700;">${esc(m.action)}</td>
                    </tr>
                  `).join('')}
                </tbody>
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
          <div class="lc-dir-top"><span>常驻长周期监测目录 (${visibleTracks.length})</span></div>
          <div>${dirListHtml}</div>
        </aside>
        ${detailHtml}
      </div>
    `;
  }

  function renderCollapsibleLiveFeeds() {
    const feeds = BUNDLE.liveIntelFeeds || { connectors: [], fdaApprovals: [], rssHighlights: [] };
    const connectors = feeds.connectors || [];
    const fdaList = feeds.fdaApprovals || [];
    const rssList = feeds.rssHighlights || [];
    if (!connectors.length && !fdaList.length) return '';

    return `
      <details class="panel-card" style="margin-top:12px;padding:11px 15px;border-left:3.5px solid var(--ok);">
        <summary style="cursor:pointer;font-size:12.5px;font-weight:800;color:var(--fg);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <span>📡 权威情报源 API 与 openFDA 510(k) 实时抓取明细分表（直连 ${fdaList.length} 条过审 + ${connectors.length} 路接口）</span>
          <span style="font-size:11px;color:var(--primary);font-weight:700;">点击展开核查原始数据源 ▾</span>
        </summary>
        <div class="feed-conn-grid" style="margin-top:10px;">
          ${connectors.map((c) => `
            <div class="feed-conn-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <strong style="font-size:12px;">${esc(c.name)}</strong>
                <span class="plat-pill">${c.status === 'connected' ? `● 已直连 (${c.fetchedCount})` : '⚙ 桥接就绪'}</span>
              </div>
              <div style="font-size:11px;color:var(--fg-secondary);margin-top:4px;line-height:1.45;">${esc(c.notes)}</div>
            </div>
          `).join('')}
        </div>
        ${fdaList.length ? `
          <div style="overflow-x:auto;margin-top:10px;">
            <table class="lc-ms-table">
              <thead><tr><th style="width:95px;">获批日期</th><th style="width:90px;">510(k) K号</th><th style="width:220px;">申请企业</th><th>获批设备名称</th></tr></thead>
              <tbody>
                ${fdaList.map((r) => `
                  <tr>
                    <td style="font-family:var(--font-mono);font-weight:700;">${esc(r.decisionDate)}</td>
                    <td><a href="${esc(r.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link">${esc(r.kNumber)} ↗</a></td>
                    <td style="font-weight:700;">${esc(r.applicant)}</td>
                    <td>${esc(r.deviceName)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}
        ${rssList.length ? `
          <div style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--border);font-size:11.5px;display:flex;flex-direction:column;gap:4px;">
            ${rssList.map((it) => `<a href="${esc(it.url)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link">📰 ${esc(it.title)} (${esc(it.sourceName || 'RSS')}) ↗</a>`).join('')}
          </div>
        ` : ''}
      </details>
    `;
  }

  function renderIntelWorkspace() {
    const activeEl = document.activeElement;
    const wasRadarSearch = activeEl && activeEl.getAttribute && activeEl.getAttribute('data-radar-search') === '1';
    const selStart = wasRadarSearch ? activeEl.selectionStart : null;
    const selEnd = wasRadarSearch ? activeEl.selectionEnd : null;

    const intel = BUNDLE.industryIntel || { periods: [], categories: [], monitoredTracks: [], items: [] };
    const standingCols = BUNDLE.standingColumns || intel.standingColumns || DEFAULT_STANDING_COLS;
    const periods = intel.periods || [];
    const feeds = BUNDLE.liveIntelFeeds || { fdaApprovals: [] };

    const modeHeader = `
      <div class="role-bar" style="margin-bottom:12px;">
        <div>
          <strong style="font-size:15px;">行业资讯 · 固定 4 大常设专栏 & 十年长周期历史雷达</strong>
          <span style="font-size:12px;color:var(--fg-muted);margin-left:8px;">每周固定 4 大方向持续追踪，不散乱不堆字，每条直达关联新品概念卡</span>
        </div>
        <div class="uf-seg">
          <button type="button" class="uf-seg-btn ${state.intelMode === 'weekly' ? 'active' : ''}" data-intel-mode="weekly">固定 4 栏周度情报</button>
          <button type="button" class="uf-seg-btn ${state.intelMode === 'longcycle' ? 'active' : ''}" data-intel-mode="longcycle">常驻长周期历史 (${(intel.monitoredTracks || []).length})</button>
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

    const activePeriodObj = periods.find((p) => p.id === state.intelPeriod) || periods[0];
    const itemsInPeriod = state.intelPeriod === 'ALL'
      ? (intel.items || [])
      : (intel.items || []).filter((it) => it.periodId === state.intelPeriod);

    const linkedItemsCnt = itemsInPeriod.filter((it) => (it.relatedProductIds || []).length > 0).length;

    const periodPillsHtml = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          ${periods.map((pr) => {
            const cnt = (intel.items || []).filter((i) => i.periodId === pr.id).length;
            return `
              <button type="button" class="uf-pill ${state.intelPeriod === pr.id ? 'active' : ''}" data-intel-period="${esc(pr.id)}">
                ${pr.isLatest ? '🔥 ' : ''}${esc(pr.shortLabel || pr.label)} (${cnt}条)
              </button>
            `;
          }).join('')}
          <button type="button" class="uf-pill ${state.intelPeriod === 'ALL' ? 'active' : ''}" data-intel-period="ALL">
            全部归档 (${(intel.items || []).length})
          </button>
        </div>
        <button type="button" class="btn-outline" id="btn-open-feishu-inline" data-open-feishu-modal="1" style="font-size:12px;padding:4px 11px;color:var(--primary);border-color:var(--primary-border);">
          📰 在周报视图中总览本期 →
        </button>
      </div>
    `;

    // Compact 3-KPI Visual Pulse
    const kpiStrip = `
      <div class="intel-v6-kpi">
        <div class="intel-v6-kpicard">
          <div><div style="font-size:11.5px;color:var(--fg-muted);">当期固定 4 栏情报</div><div style="font-size:12px;color:var(--fg-secondary);margin-top:2px;">${esc(state.intelPeriod === 'ALL' ? '全部 4 期汇总' : (activePeriodObj?.label || ''))}</div></div>
          <strong style="font-size:22px;font-weight:900;color:var(--primary);font-family:var(--font-mono);">${itemsInPeriod.length} 条</strong>
        </div>
        <div class="intel-v6-kpicard">
          <div><div style="font-size:11.5px;color:var(--fg-muted);">已直连新品概念卡</div><div style="font-size:12px;color:var(--fg-secondary);margin-top:2px;">外部变化顺手看机会新品</div></div>
          <strong style="font-size:22px;font-weight:900;color:var(--ok);font-family:var(--font-mono);">${linkedItemsCnt} 条</strong>
        </div>
        <div class="intel-v6-kpicard">
          <div><div style="font-size:11.5px;color:var(--fg-muted);">openFDA 510(k) 实时直连</div><div style="font-size:12px;color:var(--fg-secondary);margin-top:2px;">激光 / LED / 生发过审监测</div></div>
          <strong style="font-size:22px;font-weight:900;color:var(--fg);font-family:var(--font-mono);">${(feeds.fdaApprovals || []).length} 条</strong>
        </div>
      </div>
    `;

    // Compact 1-line Period Key Info Summary
    const keyBullets = (activePeriodObj && activePeriodObj.keyInfoSummary) || [];
    const summaryStrip = keyBullets.length ? `
      <section class="period-digest-box" style="margin-bottom:12px;padding:11px 14px;" aria-label="本期关键信息精要汇总">
        <div class="pdb-head" style="margin-bottom:7px;">
          <strong style="font-size:13.5px;font-weight:800;color:var(--fg);">本期关键信息精要汇总（${esc(activePeriodObj.label)}）</strong>
          <span style="font-size:11px;color:var(--fg-muted);">4 句速览当期核心风向</span>
        </div>
        <div class="pdb-list" style="gap:5px;">
          ${keyBullets.map((b, i) => `<div class="pdb-item" style="font-size:12.2px;"><span class="pdb-num">${i + 1}.</span><span>${esc(b)}</span></div>`).join('')}
        </div>
      </section>
    ` : '';

    // Permanent Fixed 4 Standing Intel Columns (2x2 clean grid)
    const colsGrid = `
      <section class="intel-v6-grid4" aria-label="固定四大常设行业资讯专栏">
        ${standingCols.map((col) => {
          const colItems = itemsInPeriod.filter((it) => (it.standingCol || 'trend') === col.id);
          return `
            <div class="intel-v6-col">
              <div class="intel-v6-colhead">
                <div style="display:flex;align-items:center;gap:7px;">
                  <span class="tier-badge tier-MAIN" style="font-size:10.5px;">专栏 ${esc(col.num)}</span>
                  <strong style="font-size:14px;color:var(--fg);">${esc(col.title)}</strong>
                </div>
                <span style="font-size:11px;color:var(--fg-muted);">${esc(col.tag)} · ${colItems.length} 条</span>
              </div>
              ${colItems.length ? colItems.map((it) => {
                const relProds = (it.relatedProductIds || []).map((pid) => PRODUCT_MAP.get(pid)).filter(Boolean);
                return `
                  <article class="intel-v6-item">
                    <div style="font-size:13px;font-weight:800;color:var(--fg);line-height:1.38;">${esc(it.title)}</div>
                    <div style="font-size:11.8px;color:var(--fg-secondary);line-height:1.48;">${esc(it.briefFact || it.summary)}</div>
                    <div style="font-size:11.5px;color:var(--primary);font-weight:600;line-height:1.42;">↳ 集团启示：${esc(it.ulikeImplication)}</div>
                    <div class="intel-v6-item-foot">
                      <a href="${esc(it.sourceUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:11px;color:var(--fg-muted);">${esc(it.sourceName)} ↗</a>
                      <div style="display:flex;gap:5px;flex-wrap:wrap;">
                        ${relProds.slice(0, 2).map((p) => `
                          <button type="button" class="btn-outline" data-open-detail="${esc(p.id)}" style="padding:2px 8px;font-size:11px;color:var(--primary);border-color:var(--primary-border);">
                            ${esc(p.shortName || p.name)} 概念卡 →
                          </button>
                        `).join('')}
                      </div>
                    </div>
                  </article>
                `;
              }).join('') : '<div style="font-size:12px;color:var(--fg-muted);padding:16px 0;text-align:center;">该期本专栏暂无更新</div>'}
            </div>
          `;
        }).join('')}
      </section>
    `;

    document.getElementById('intel-mount').innerHTML = `
      ${modeHeader}
      ${periodPillsHtml}
      ${kpiStrip}
      ${summaryStrip}
      ${colsGrid}
      ${renderCollapsibleLiveFeeds()}
    `;
  }

  App.renderIntelWorkspace = renderIntelWorkspace;
})(typeof window !== 'undefined' ? window : globalThis);
