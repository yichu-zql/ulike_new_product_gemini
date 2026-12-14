/* ==========================================================================
   Ulike Hub v4.0 — Workspace 4: Industry Intelligence & Long-Cycle Radar
   1. Weekly Digest View: Top Period Key Information Overview (`1..N` pure summary,
      modeled on Image 6) + Clean Distilled News Cards with Main-vs-Extension Synergy
   2. Permanent Long-Cycle Module: Elevated to 10-Year Macro Historical Evolution
      Big Events (`historicalEras`) on Top + Recent Period Marginal Updates Below
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { BUNDLE, PRODUCT_MAP, TIER_META, state, esc } = App;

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
          ${eras.map((era, idx) => {
            const isCurrent = idx === eras.length - 1;
            return `
              <div class="lc-era-card ${isCurrent ? 'is-current' : ''}">
                <span class="lc-era-yr">${esc(era.eraPeriod)}</span>
                <div class="lc-era-title">${esc(era.eraTitle)}</div>
                <div class="lc-era-event">${esc(era.landmarkEvent)}</div>
                <div class="lc-era-law">${esc(era.industryLaw)}</div>
              </div>
            `;
          }).join('')}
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
        const eraText = (t.historicalEras || []).map((e) => `${e.eraTitle} ${e.landmarkEvent}`).join(' ');
        const hay = `${t.name} ${t.oneLineVerdict} ${t.ulikeAction} ${t.quantHeadline} ${eraText}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (visibleTracks.length && !visibleTracks.some((t) => t.id === state.selectedRadarTrackId)) {
      state.selectedRadarTrackId = visibleTracks[0].id;
    }
    const activeTrack = visibleTracks.find((t) => t.id === state.selectedRadarTrackId) || visibleTracks[0] || null;

    const catFilterBar = `
      <div class="lens-switch-bar" style="margin-bottom:14px;">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <strong style="font-size:12px;color:var(--fg-secondary);">监测主题分类：</strong>
          <button type="button" class="uf-pill ${state.radarCategory === 'ALL' ? 'active' : ''}" data-radar-cat="ALL">
            全部常驻主题 (${allTracks.length})
          </button>
          ${radarCats.map((rc) => {
            const cnt = allTracks.filter((t) => t.radarCategory === rc.id).length;
            return `
              <button type="button" class="uf-pill ${state.radarCategory === rc.id ? 'active' : ''}" data-radar-cat="${esc(rc.id)}">
                ${esc(rc.label)} (${cnt})
              </button>
            `;
          }).join('')}
        </div>
        <input type="search" class="uf-select" data-radar-search="1" value="${esc(state.radarQuery)}" placeholder="⌕ 搜长周期主题或历史事件…" aria-label="搜索长周期监测主题" style="width:235px;cursor:text;" />
      </div>
    `;

    // Left Scalable Directory List (Keeping calm pale 3px cross-period gauge bars)
    const dirListHtml = visibleTracks.map((trk) => {
      const isAct = activeTrack && activeTrack.id === trk.id;
      const stg = Number(trk.lifecycleStage) || 3;
      const litCls = trk.radarCategory === 'scene_mindset' ? 'lit-green' : 'lit';
      const eraCount = (trk.historicalEras || []).length;
      const msCount = (trk.recentUpdates || trk.milestones || []).length;

      return `
        <button type="button" class="lc-dir-item ${isAct ? 'active' : ''}" data-select-radartrack="${esc(trk.id)}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;flex-wrap:wrap;">
            <span class="plat-pill" style="font-weight:700;">${esc(trk.radarCategoryLabel || '常驻监测')}</span>
            <span class="rec-pill rec-重点推荐" style="font-size:10px;padding:1px 6px;">${esc(trk.lifecycleLabel || trk.statusBadge)}</span>
          </div>
          <div style="font-size:13px;font-weight:800;color:var(--fg);line-height:1.36;">${esc(trk.name)}</div>
          <div style="display:flex;justify-content:space-between;width:100%;font-size:11px;color:var(--fg-muted);flex-wrap:wrap;gap:4px;">
            <span>核心量化：<strong style="color:var(--fg-secondary);">${esc(trk.quantHeadline || trk.cumulativeGain)}</strong></span>
            <span>${eraCount} 历史代际 · ${msCount} 近期动态</span>
          </div>
          <div class="lc-stage-gauge" aria-hidden="true">
            ${[1, 2, 3, 4].map((idx) => `<span class="lc-sg-bar ${idx <= stg ? litCls : ''}"></span>`).join('')}
          </div>
        </button>
      `;
    }).join('');

    let detailHtml = '<div class="lc-canvas"><div style="text-align:center;padding:40px;color:var(--fg-muted);">未找到匹配的监测主题</div></div>';
    if (activeTrack) {
      // Zero truncation on related product chips!
      const relProds = (activeTrack.relatedProductIds || [])
        .map((pid) => PRODUCT_MAP.get(pid))
        .filter(Boolean)
        .map((p) => {
          const tm = TIER_META[p.tier] || TIER_META.MAIN;
          return `<button type="button" class="f-chip" style="font-size:11px;padding:3px 9px;" data-open-detail="${esc(p.id)}">🔗 [${esc(tm.short)}] ${esc(p.name)}</button>`;
        })
        .join(' ');

      const updates = activeTrack.recentUpdates || activeTrack.milestones || [];
      const msRows = updates.map((m) => `
        <tr>
          <td style="font-family:var(--font-mono);font-weight:700;white-space:nowrap;">${esc(m.periodLabel)}</td>
          <td><span class="rec-pill rec-协同推荐" style="font-size:10.5px;">${esc(m.signalTag)}</span></td>
          <td style="color:var(--fg);font-weight:600;">${esc(m.fact)}</td>
          <td style="color:var(--primary);font-weight:700;">${esc(m.action)}</td>
        </tr>
      `).join('');

      detailHtml = `
        <div class="lc-canvas">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;padding-bottom:11px;border-bottom:1px solid var(--border);">
            <div>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:5px;">
                <span class="tier-badge tier-MAIN">${esc(activeTrack.radarCategoryLabel)}</span>
                <span class="rec-pill rec-重点推荐">${esc(activeTrack.lifecycleLabel)}</span>
              </div>
              <h3 style="font-size:17.5px;font-weight:900;color:var(--fg);">${esc(activeTrack.name)}</h3>
            </div>
            <div style="font-size:11.5px;color:var(--fg-muted);">
              长周期跨度：2015–2026+ ｜ 最近周度更新：${esc(activeTrack.updatedAt || '2026-12-08')}
            </div>
          </div>

          <!-- Top Executive Verdict & Proactive Main-vs-Extension Strategy -->
          <div class="grid-2">
            <div class="info-tile" style="border-left:3px solid var(--fg-secondary);">
              <h5>趋势演进底层逻辑定性</h5>
              <strong style="font-size:12.5px;line-height:1.5;display:block;color:var(--fg);">${esc(activeTrack.oneLineVerdict || activeTrack.longTermSummary)}</strong>
            </div>
            <div class="info-tile" style="border-left:3px solid var(--primary);background:var(--primary-soft);border-color:var(--primary-border);">
              <h5 style="color:var(--primary);font-weight:700;">由莱集团定位匹配与主辅协同策略</h5>
              <strong style="font-size:12.5px;line-height:1.5;color:var(--fg);display:block;">${esc(activeTrack.ulikeAction)}</strong>
            </div>
          </div>

          ${relProds ? `
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span style="font-size:11.5px;font-weight:700;color:var(--fg-muted);">已布局关联机会新品（点击查看定义卡）：</span>
              ${relProds}
            </div>
          ` : ''}

          <!-- UPPER: 5-10 Year Historical Evolution Big Events (Replaces 3-week short line chart!) -->
          ${renderHistoricalErasSection(activeTrack)}

          <!-- LOWER: Recent Weekly Period Marginal Changes -->
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;">
              <strong style="font-size:13.5px;font-weight:800;color:var(--fg);">二、最近几期新变化追踪（承接历史脉络 · 共 ${updates.length} 期近期边际动态）</strong>
              <span style="font-size:11.5px;color:var(--fg-muted);">每周滚动沉淀最新市场与技术变化</span>
            </div>
            <div style="overflow-x:auto;">
              <table class="lc-ms-table">
                <thead>
                  <tr>
                    <th style="width:140px;">近期监测期数</th>
                    <th style="width:115px;">变化维度</th>
                    <th>当期新变化事实（精炼提纯）</th>
                    <th>对由莱选品与主辅协同的启示</th>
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
            <span>常驻长周期监测目录 (${visibleTracks.length})</span>
            <span style="font-weight:500;opacity:0.85;">点击切换主题</span>
          </div>
          <div>${dirListHtml}</div>
        </aside>
        ${detailHtml}
      </div>
    `;
  }

  function renderPeriodKeyInfoOverview(intel) {
    const periods = intel.periods || [];
    if (!periods.length) return '';

    if (state.intelPeriod !== 'ALL') {
      const pr = periods.find((p) => p.id === state.intelPeriod) || periods[0];
      const bullets = pr.keyInfoSummary || [];
      if (!bullets.length) return '';
      return `
        <section class="period-digest-box" aria-label="当期关键信息精要汇总">
          <div class="pdb-head">
            <strong style="font-size:15px;font-weight:800;color:var(--fg);">本期关键信息精要汇总（${esc(pr.label)}）：</strong>
            <span style="font-size:11.5px;color:var(--fg-muted);">仅提炼当期客观关键事实与趋势总结 · 15 秒速览全貌</span>
          </div>
          <div class="pdb-list">
            ${bullets.map((line, i) => `
              <div class="pdb-item">
                <span class="pdb-num">${i + 1}.</span>
                <span>${esc(line)}</span>
              </div>
            `).join('')}
          </div>
        </section>
      `;
    }

    // When viewing ALL periods, show Latest Period's numbered summary + collapsible previous periods' summaries!
    const latest = periods[0];
    const older = periods.slice(1);
    return `
      <section class="period-digest-box" aria-label="历期关键信息精要汇总">
        <div class="pdb-head">
          <strong style="font-size:15px;font-weight:800;color:var(--fg);">最新期关键信息精要汇总（${esc(latest.label)}）：</strong>
          <span style="font-size:11.5px;color:var(--fg-muted);">点击左侧具体期数可单独查看对应期数精要</span>
        </div>
        <div class="pdb-list">
          ${(latest.keyInfoSummary || []).map((line, i) => `
            <div class="pdb-item">
              <span class="pdb-num">${i + 1}.</span>
              <span>${esc(line)}</span>
            </div>
          `).join('')}
        </div>
        ${older.length ? `
          <details style="margin-top:11px;padding-top:9px;border-top:1px dashed var(--border);font-size:12.5px;">
            <summary style="cursor:pointer;font-weight:700;color:var(--primary);">展开查看往期（${older.map((o) => o.shortLabel || o.label).join(' / ')}）关键信息精要汇总</summary>
            <div style="display:flex;flex-direction:column;gap:12px;margin-top:10px;">
              ${older.map((op) => `
                <div style="background:var(--surface-subtle);border:1px solid var(--border);border-radius:9px;padding:10px 13px;">
                  <div style="font-weight:800;font-size:13px;margin-bottom:6px;color:var(--fg);">${esc(op.label)} · 关键信息精要汇总：</div>
                  <div class="pdb-list">
                    ${(op.keyInfoSummary || []).map((line, idx) => `
                      <div class="pdb-item" style="font-size:12.5px;">
                        <span class="pdb-num">${idx + 1}.</span>
                        <span>${esc(line)}</span>
                      </div>
                    `).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          </details>
        ` : ''}
      </section>
    `;
  }

  function renderLiveAuthorityFeedsPanel() {
    const feeds = BUNDLE.liveIntelFeeds || { connectors: [], fdaApprovals: [], rssHighlights: [] };
    const connectors = feeds.connectors || [];
    const fdaList = feeds.fdaApprovals || [];
    const rssList = feeds.rssHighlights || [];
    if (!connectors.length && !fdaList.length) return '';

    const statusBadge = (st, cnt) => {
      if (st === 'connected') return `<span class="rec-pill rec-重点推荐" style="background:var(--ok-bg);color:var(--ok);border-color:var(--ok-border);">● 已直连 (${cnt}条)</span>`;
      if (st === 'cached_fallback') return `<span class="rec-pill rec-协同推荐">● 缓存兜底 (${cnt}条)</span>`;
      return `<span class="plat-pill">⚙ 开源桥接就绪 · 填URL即开</span>`;
    };

    return `
      <section class="panel-card" style="margin-bottom:14px;border-left:4px solid var(--ok);">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <div>
            <strong style="font-size:14.5px;color:var(--fg);">📡 权威行业情报源 API 与开源桥接看板（openFDA 官方实时直连 + 青眼/聚美丽/雪球/头豹接口）</strong>
            <div style="font-size:11.5px;color:var(--fg-muted);margin-top:2px;">同步时间：${esc((feeds.syncedAt || '2026-12-14').replace('T', ' ').replace('Z', ' UTC'))} ｜ 零封号合规方案：公开 API 直连 + GitHub 开源 WeWe-RSS / RSSHub 私有化桥接</div>
          </div>
        </div>

        <div class="feed-conn-grid">
          ${connectors.map((c) => `
            <div class="feed-conn-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                <strong style="font-size:12px;color:var(--fg);">${esc(c.name)}</strong>
                ${statusBadge(c.status, c.fetchedCount)}
              </div>
              <div style="font-size:11px;color:var(--fg-secondary);line-height:1.45;margin-top:4px;">${esc(c.notes)}</div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:10.5px;color:var(--fg-muted);">
                <span>频率：${esc(c.cadence)}</span>
                ${c.githubProject ? `<a href="${esc(c.githubProject)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link">GitHub 开源项目 ↗</a>` : '<span>官方开放接口</span>'}
              </div>
            </div>
          `).join('')}
        </div>

        ${fdaList.length ? `
          <details open style="margin-top:11px;border-top:1px solid var(--border);padding-top:10px;">
            <summary style="cursor:pointer;font-size:12.5px;font-weight:800;color:var(--fg);margin-bottom:8px;">
              🇺🇸 openFDA 510(k) 实时抓取 · 最新全球家用激光 / LED / 生发光疗仪过审榜单（${fdaList.length} 条一手监管动态）
            </summary>
            <div style="overflow-x:auto;">
              <table class="lc-ms-table">
                <thead>
                  <tr>
                    <th style="width:100px;">获批日期</th>
                    <th style="width:92px;">510(k) K号</th>
                    <th style="width:230px;">申请企业（含竞品预警）</th>
                    <th>获批设备名称（点击直达 FDA 官网核验）</th>
                  </tr>
                </thead>
                <tbody>
                  ${fdaList.map((r) => `
                    <tr>
                      <td style="font-family:var(--font-mono);font-weight:700;white-space:nowrap;">${esc(r.decisionDate)}</td>
                      <td><a href="${esc(r.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link" style="font-family:var(--font-mono);">${esc(r.kNumber)} ↗</a></td>
                      <td style="font-weight:700;color:var(--fg);">${esc(r.applicant)}</td>
                      <td style="color:var(--fg-secondary);">${esc(r.deviceName)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </details>
        ` : ''}

        ${rssList.length ? `
          <details style="margin-top:9px;border-top:1px dashed var(--border);padding-top:8px;">
            <summary style="cursor:pointer;font-size:12px;font-weight:700;color:var(--primary);">
              📰 海外公开医疗器械 RSS 实时抓取快讯（MedTech Dive 等 · ${rssList.length} 条）
            </summary>
            <div style="display:flex;flex-direction:column;gap:5px;margin-top:7px;">
              ${rssList.map((it) => `
                <div style="font-size:12px;display:flex;justify-content:space-between;gap:10px;">
                  <a href="${esc(it.url)}" target="_blank" rel="noopener noreferrer" class="ref-inline-link">${esc(it.title)} ↗</a>
                  <span style="font-size:11px;color:var(--fg-muted);white-space:nowrap;">${esc(it.sourceName || 'RSS')}</span>
                </div>
              `).join('')}
            </div>
          </details>
        ` : ''}
      </section>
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
          <strong style="font-size:15px;">集团战略赛道行业资讯周报与长周期历史雷达</strong>
          <span style="font-size:12px;color:var(--fg-muted);margin-left:8px;">每期关键信息编号速览 + 十年产业历史演变大事件与近期新变化追踪</span>
        </div>
        <div class="uf-seg">
          <button type="button" class="uf-seg-btn ${state.intelMode === 'weekly' ? 'active' : ''}" data-intel-mode="weekly">按期周报与关键信息概览</button>
          <button type="button" class="uf-seg-btn ${state.intelMode === 'longcycle' ? 'active' : ''}" data-intel-mode="longcycle">常驻赛道长周期历史与演变 (${(intel.monitoredTracks || []).length})</button>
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
        ${(intel.periods || []).map((pr) => {
          const cnt = (intel.items || []).filter((i) => i.periodId === pr.id).length;
          return `
            <button type="button" class="period-node ${state.intelPeriod === pr.id ? 'active' : ''}" data-intel-period="${esc(pr.id)}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
                <strong style="font-size:12.5px;">${esc(pr.label)}</strong>
                ${pr.isLatest ? '<span class="tier-badge tier-MAIN" style="font-size:10px;padding:1px 5px;">最新</span>' : ''}
              </div>
              <div style="font-size:11.5px;color:var(--fg-muted);margin-top:3px;">${(pr.keyInfoSummary || []).length} 条精要 · ${cnt} 篇深度解读</div>
            </button>
          `;
        }).join('')}
        <button type="button" class="period-node ${state.intelPeriod === 'ALL' ? 'active' : ''}" data-intel-period="ALL">
          <div style="font-weight:800;font-size:12.5px;">全部历史期数汇总</div>
          <div style="font-size:11.5px;color:var(--fg-muted);margin-top:2px;">共 ${(intel.items || []).length} 篇战略资讯归档</div>
        </button>
      </div>
    `;

    const typeFilterBar = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
        <div class="uf-seg">
          <button type="button" class="uf-seg-btn ${state.intelTypeFilter === 'ALL' ? 'active' : ''}" data-intel-type="ALL">全部资讯体例</button>
          <button type="button" class="uf-seg-btn ${state.intelTypeFilter === 'observation' ? 'active' : ''}" data-intel-type="observation">🔎 编辑选品横向观察（带产品发现）</button>
          <button type="button" class="uf-seg-btn ${state.intelTypeFilter === 'news' ? 'active' : ''}" data-intel-type="news">📰 客观行业新闻（法规/巨头动态）</button>
        </div>
        <span style="font-size:11.5px;color:var(--fg-muted);">分清“跨产品横向观察”与“客观行业新闻”，巨头人事不强行硬绑新品</span>
      </div>
    `;

    const catPills = `
      <div class="subcat-strip" style="margin-bottom:12px;">
        <button type="button" class="uf-pill ${state.intelCategory === 'ALL' ? 'active' : ''}" data-intel-cat="ALL">全部 6 大资讯维度</button>
        ${(intel.categories || []).map((c) => `
          <button type="button" class="uf-pill ${state.intelCategory === c.id ? 'active' : ''}" data-intel-cat="${esc(c.id)}">
            ${esc(c.label)}
          </button>
        `).join('')}
      </div>
    `;

    const filteredIntel = (intel.items || []).filter((it) => {
      if (state.intelPeriod !== 'ALL' && it.periodId !== state.intelPeriod) return false;
      if (state.intelCategory !== 'ALL' && it.category !== state.intelCategory) return false;
      if (state.intelTypeFilter !== 'ALL' && (it.intelType || 'news') !== state.intelTypeFilter) return false;
      return true;
    });

    const cardsHtml = filteredIntel.map((it) => {
      const cMeta = catMap.get(it.category) || { label: it.category };
      const isObs = it.intelType === 'observation';
      const relList = (it.relatedProductIds || [])
        .map((pid) => PRODUCT_MAP.get(pid))
        .filter(Boolean);

      const relProdsHtml = (isObs && relList.length) ? `
        <div>
          <div style="font-size:11px;font-weight:700;color:var(--fg-muted);margin-bottom:5px;">顺着本条观察直接发现关联新品（点击直达 5 问定义卡）：</div>
          <div class="intel-mini-prod-grid">
            ${relList.map((p) => {
              const tm = TIER_META[p.tier] || TIER_META.MAIN;
              return `
                <button type="button" class="intel-mini-prod" data-open-detail="${esc(p.id)}">
                  <img src="${esc(p.refProduct.image)}" alt="${esc(p.shortName)}" loading="lazy" />
                  <div style="min-width:0;">
                    <div style="font-size:11.5px;font-weight:800;color:var(--fg);line-height:1.3;">${esc(p.shortName || p.name)}</div>
                    <div style="font-size:10.5px;color:var(--primary);font-weight:700;margin-top:1px;">${esc(tm.short)} · 规划 ¥${Number(p.recommendedPriceRMB || 0).toLocaleString()}</div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      ` : '';

      return `
        <article class="intel-card ${isObs ? 'intel-card-obs' : 'intel-card-news'}">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <span class="tier-badge ${isObs ? 'tier-MAIN' : 'tier-EXT'}" style="font-size:10.5px;">${esc(it.intelTypeLabel || (isObs ? '🔎 编辑选品观察' : '📰 客观行业新闻'))}</span>
              <span class="b-tag">${esc(cMeta.label)}</span>
              <span style="font-size:11.5px;color:var(--fg-muted);font-family:var(--font-mono);">${esc(it.periodLabel)}</span>
            </div>
            <a href="${esc(it.sourceUrl)}" target="_blank" rel="noopener" style="font-size:12px;font-weight:600;">来源：${esc(it.sourceName)} ↗</a>
          </div>

          <h3 style="font-size:15px;font-weight:800;line-height:1.42;color:var(--fg);">${esc(it.title)}</h3>
          <p style="font-size:12.8px;color:var(--fg-secondary);line-height:1.62;">${esc(it.summary)}</p>

          <div class="implication-box">
            <strong>${isObs ? '选品结构启示：' : '客观动态归档说明：'}</strong>${esc(it.ulikeImplication)}
          </div>

          ${relProdsHtml}
        </article>
      `;
    }).join('');

    document.getElementById('intel-mount').innerHTML = `
      ${modeHeader}
      <div class="intel-layout">
        <aside>${periodTreeHtml}</aside>
        <div>
          ${renderLiveAuthorityFeedsPanel()}
          ${renderPeriodKeyInfoOverview(intel)}
          ${typeFilterBar}
          ${catPills}
          ${cardsHtml || '<div class="panel-card" style="text-align:center;padding:40px;color:var(--fg-muted);">该期数/体例/分类下暂无资讯记录</div>'}
        </div>
      </div>
    `;
  }

  App.renderIntelWorkspace = renderIntelWorkspace;
})(typeof window !== 'undefined' ? window : globalThis);
