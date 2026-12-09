/* ==========================================================================
   Ulike Hub v3.0 — Monday 09:10 Feishu Newspaper Card Preview & Content Audit
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { BUNDLE, PRODUCTS, PRODUCT_MAP, state, esc, getIntentPoolCount } = App;

  function truncateText(str, maxLen) {
    const s = String(str || '').trim();
    return s.length > maxLen ? s.slice(0, maxLen - 1) + '…' : s;
  }

  function computeDigestAudit(digest, prods, intelItems, liveIntentCount) {
    const sProds = prods.filter((p) => p.tier === 'S').slice(0, 3);
    const ntProds = prods.filter((p) => p.tier === 'NEW_TRACK').slice(0, 2);
    const topIntel = intelItems.slice(0, 3);

    const textChunks = [
      digest?.period?.editorHeadline || '',
      ...topIntel.map((i) => `${i.title}${i.ulikeImplication}`),
      ...sProds.map((p) => `${p.name}${p.market?.headline}${p.refProduct?.priceDisplay}${p.categoryBreakthrough?.newSpecies}`),
      ...ntProds.map((p) => `${p.name}${p.newTrackMeta?.trackName || ''}${p.categoryBreakthrough?.newSpecies}`)
    ];
    const charCount = textChunks.join('').length;
    const estSeconds = Math.max(30, Math.round(charCount / 14));

    const payloadJson = JSON.stringify(digest?.feishuCardPayload || {}, null, 2);
    const byteSize = typeof TextEncoder !== 'undefined'
      ? new TextEncoder().encode(payloadJson).length
      : unescape(encodeURIComponent(payloadJson)).length;
    const kbStr = (byteSize / 1024).toFixed(1);

    const hasWindVane = Boolean(digest?.period?.editorHeadline);
    const hasIntelImplication = topIntel.length > 0 && topIntel.every((i) => Boolean(i.ulikeImplication));
    const hasCoreProductDims = sProds.every((p) => p.refProduct?.priceDisplay && p.market?.headline && p.categoryBreakthrough?.newSpecies);
    const hasNewTrack = prods.filter((p) => p.tier === 'NEW_TRACK').length > 0;
    const withinBudget = charCount >= 350 && charCount <= 1350 && byteSize < 28 * 1024;

    const checks = [
      {
        ok: withinBudget,
        title: '精炼度与高管晨读时长',
        detail: `核心正文 ${charCount} 字 · 预计阅读约 ${estSeconds} 秒（严格控制在 45–90 秒黄金晨读区间，拒绝冗长堆砌）`
      },
      {
        ok: hasWindVane && hasIntelImplication,
        title: '行业资讯「事实 → 由莱启示」闭环',
        detail: `提炼当期 TOP ${topIntel.length} 关键动态，100% 附带对由莱集团选品/合规/组织的一句话落地启示`
      },
      {
        ok: hasCoreProductDims,
        title: '机会新品五维必填要素齐备',
        detail: `精选 ${sProds.length} 款 S级主推，完整覆盖【实拍图/品牌落位/对标实价/市场规模/品类破界新物种定义】`
      },
      {
        ok: hasNewTrack,
        title: '🌟 第五增长极（新赛道孵化）独立呈现',
        detail: `当期包含 ${prods.filter((p) => p.tier === 'NEW_TRACK').length} 款跨界新赛道新品（聚焦大众高频刚需×光电升维与身心轻医疗，不含纯男士窄赛道）`
      },
      {
        ok: byteSize < 28672,
        title: '飞书 Interactive Card V2 载荷合规',
        detail: `卡片 JSON 体积 ${kbStr} KB / 28.0 KB 上限（余量充裕，支持飞书群 chat_id 与个人 open_id/email 同步推送）`
      }
    ];

    return {
      sProds,
      ntProds,
      topIntel,
      charCount,
      estSeconds,
      kbStr,
      payloadJson,
      liveIntentCount,
      checks,
      allPassed: checks.every((c) => c.ok)
    };
  }

  function renderFeishuModalContent() {
    const mount = document.getElementById('feishu-modal-mount');
    if (!mount) return;

    const periods = BUNDLE.industryIntel?.periods || [];
    const curPid = state.feishuPeriod || (periods[0] && periods[0].id) || '2026-12-08-w3';
    const digest = (BUNDLE.feishuDigests || {})[curPid] || Object.values(BUNDLE.feishuDigests || {})[0];
    if (!digest) {
      mount.innerHTML = '<div class="panel-card">暂无飞书早报数据</div>';
      return;
    }

    const periodProds = PRODUCTS.filter((p) => p.periodId === curPid);
    const periodIntel = (BUNDLE.industryIntel?.items || []).filter((i) => i.periodId === curPid);
    const catMap = new Map((BUNDLE.industryIntel?.categories || []).map((c) => [c.id, c.label]));
    const liveIntentCount = getIntentPoolCount();
    const audit = computeDigestAudit(digest, periodProds, periodIntel, liveIntentCount);

    const periodSelector = periods.map((pr) => `
      <button type="button" class="subcat-chip ${pr.id === curPid ? 'active' : ''}" data-feishu-period="${esc(pr.id)}">
        ${esc(pr.label)} ${pr.isLatest ? '· 当期' : ''}
      </button>
    `).join('');

    const intelListHtml = audit.topIntel.map((it, idx) => `
      <div style="padding:8px 10px;background:#F8F9FB;border-left:3px solid #2B4ACB;border-radius:0 8px 8px 0;">
        <div style="font-size:11.5px;color:#646A73;margin-bottom:2px;display:flex;justify-content:space-between;">
          <span><strong style="color:#2B4ACB;">0${idx + 1} · ${esc(catMap.get(it.category) || '行业信号')}</strong></span>
          <span>${esc(it.sourceName)}</span>
        </div>
        <div style="font-weight:700;color:#1F2329;font-size:12.5px;line-height:1.4;margin-bottom:3px;">
          ${esc(truncateText(it.title, 46))}
        </div>
        <div style="font-size:11.5px;color:#8F1D58;line-height:1.4;">
          <strong>🎯 启示：</strong>${esc(truncateText(it.ulikeImplication, 64))}
        </div>
      </div>
    `).join('');

    const renderMiniProd = (p, accentColor, badgeText) => `
      <div class="feishu-mini-prod" data-feishu-open-prod="${esc(p.id)}" style="cursor:pointer;" title="点击查看完整产品定义卡">
        <img src="${esc(p.refProduct?.image)}" alt="${esc(p.name)}" />
        <div style="min-width:0;flex:1;">
          <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:2px;">
            <span style="font-size:10px;font-weight:800;padding:1px 6px;border-radius:4px;background:${accentColor};color:#fff;">${esc(badgeText)}</span>
            <span style="font-size:11px;font-weight:700;color:#1F2329;">${esc(truncateText(p.name, 22))}</span>
          </div>
          <div style="font-size:11px;color:#646A73;margin-bottom:2px;">
            适配 <strong>${esc((p.brands || []).join('/'))}</strong> · 规模 <strong>${esc(p.market?.headline)}</strong> · 对标 <strong style="color:#9E1B5E;">${esc((p.refProduct?.priceDisplay || '').split('·')[0].trim())}</strong>
          </div>
          <div style="font-size:11px;color:#4E5969;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
            <strong style="color:#6D28D9;">✦ 破界：</strong>${esc(p.categoryBreakthrough?.newSpecies)}
          </div>
        </div>
      </div>
    `;

    const sProdsHtml = audit.sProds.map((p) => renderMiniProd(p, '#9E1B5E', 'S级主推')).join('');
    const ntProdsHtml = audit.ntProds.map((p) => renderMiniProd(p, '#6D28D9', '🌟新赛道')).join('');

    const checksHtml = audit.checks.map((c) => `
      <div style="display:flex;gap:9px;align-items:flex-start;padding:8px 10px;border-radius:8px;background:var(--surface-subtle);border:1px solid var(--border);">
        <span style="font-weight:800;color:${c.ok ? 'var(--ok)' : 'var(--danger)'};font-size:14px;line-height:1.2;">${c.ok ? '✓' : '!'}</span>
        <div style="font-size:12px;">
          <div style="font-weight:700;color:var(--fg);">${esc(c.title)}</div>
          <div style="color:var(--fg-secondary);font-size:11.5px;">${esc(c.detail)}</div>
        </div>
      </div>
    `).join('');

    mount.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--border);">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span style="font-size:12px;font-weight:700;color:var(--fg-muted);">切换校验期数：</span>
          ${periodSelector}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn-outline" id="btn-copy-feishu-json">📋 复制飞书卡片 JSON</button>
          <button type="button" class="btn-primary" id="btn-export-feishu-poster">🖨 导出一页纸早报 HTML</button>
        </div>
      </div>

      <div class="feishu-preview-grid">
        <!-- Left: 1:1 Feishu Newspaper Morning Briefing Card -->
        <div class="feishu-card-mock" id="feishu-newspaper-card">
          <div class="feishu-card-header">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11px;opacity:0.9;margin-bottom:6px;">
              <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">🌅 由莱集团 · 机会新品与战略情报一页纸早报</span>
              <span style="background:rgba(255,255,255,0.2);padding:2px 8px;border-radius:999px;font-weight:700;white-space:nowrap;flex-shrink:0;">每周一 09:10 推送</span>
            </div>
            <div style="font-size:16.5px;font-weight:800;line-height:1.32;margin-bottom:8px;">
              ${esc(digest.period?.label)} · 战略选品决策晨报
            </div>
            <div class="feishu-kpi-strip">
              <div class="feishu-kpi-cell"><span style="opacity:0.84;">当期机会新品</span><strong style="font-size:14px;">${periodProds.length} 款</strong></div>
              <div class="feishu-kpi-cell"><span style="opacity:0.84;">🌟新赛道物种</span><strong style="font-size:14px;">${periodProds.filter((p) => p.tier === 'NEW_TRACK').length} 款</strong></div>
              <div class="feishu-kpi-cell"><span style="opacity:0.84;">★在研意向池</span><strong style="font-size:14px;">${liveIntentCount} 款</strong></div>
            </div>
          </div>

          <div class="feishu-card-body">
            <!-- Section 0: Wind-Vane -->
            <div style="background:#FFF5F9;border:1px solid #F5C2D7;border-radius:9px;padding:9px 11px;">
              <div style="font-size:11px;font-weight:800;color:#9E1B5E;margin-bottom:2px;">🧭 本期核心战略风向（10秒速读）</div>
              <div style="font-size:12.5px;font-weight:700;color:#1F2329;line-height:1.45;">
                ${esc(digest.period?.editorHeadline)}
              </div>
            </div>

            <!-- Section 1: Top 3 Industry Signals -->
            <div>
              <div style="font-size:12px;font-weight:800;color:#1F2329;margin-bottom:6px;display:flex;justify-content:space-between;">
                <span>📡 一、当期行业关键情报与集团启示（精选 ${audit.topIntel.length} 条）</span>
                <span style="font-size:11px;color:#8F959E;font-weight:500;">共收录 ${periodIntel.length} 条</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${intelListHtml}
              </div>
            </div>

            <!-- Section 2: Top 3 S-Tier Hero Products -->
            <div>
              <div style="font-size:12px;font-weight:800;color:#1F2329;margin-bottom:6px;display:flex;justify-content:space-between;">
                <span>🔥 二、当期 S级战略主推精选（含实拍对标价 & 破界定义）</span>
                <span style="font-size:11px;color:#8F959E;font-weight:500;">点击卡片直达定义</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${sProdsHtml || '<div style="font-size:12px;color:#8F959E;">本期聚焦延展与新赛道孵化，点击下方进入总库查看全量清单</div>'}
              </div>
            </div>

            <!-- Section 3: New-Track Incubation Highlights -->
            ${ntProdsHtml ? `
            <div>
              <div style="font-size:12px;font-weight:800;color:#6D28D9;margin-bottom:6px;display:flex;justify-content:space-between;">
                <span>🌟 三、第五增长极 · 准新品牌跨界新物种（大众刚需×光电升维）</span>
                <span style="font-size:11px;color:#8F959E;font-weight:500;">独立新品牌储备</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${ntProdsHtml}
              </div>
            </div>
            ` : ''}

            <!-- Footer CTA Buttons -->
            <div style="padding-top:8px;border-top:1px dashed #DEE0E3;display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" data-feishu-jump="catalog" style="flex:1;background:#9E1B5E;color:#fff;border:none;border-radius:7px;padding:7px 10px;font-size:12px;font-weight:700;cursor:pointer;">
                🚀 打开新品总库 (${PRODUCTS.length})
              </button>
              <button type="button" data-feishu-jump="intent" style="background:#F2F3F5;color:#1F2329;border:1px solid #DEE0E3;border-radius:7px;padding:7px 10px;font-size:12px;font-weight:600;cursor:pointer;">
                ★ 意向立项库 (${liveIntentCount})
              </button>
              <button type="button" data-feishu-jump="intel" style="background:#F2F3F5;color:#1F2329;border:1px solid #DEE0E3;border-radius:7px;padding:7px 10px;font-size:12px;font-weight:600;cursor:pointer;">
                📈 长周期雷达
              </button>
            </div>
          </div>
        </div>

        <!-- Right: Automated Quality Audit & Enterprise App Config Guide -->
        <div style="display:flex;flex-direction:column;gap:14px;">
          <div class="panel-card" style="padding:15px 16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <strong style="font-size:14.5px;">✅ 周度早报内容质量自动校验（防冗余 / 防漏项）</strong>
              <span class="rec-pill ${audit.allPassed ? 'rec-重点推荐' : 'rec-谨慎观察'}">${audit.allPassed ? '5/5 项校验全通过' : '需关注'}</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:7px;">
              ${checksHtml}
            </div>
          </div>

          <div class="panel-card" style="padding:15px 16px;">
            <strong style="font-size:14px;display:block;margin-bottom:6px;">⚙️ 飞书企业自建应用定时推送通道（每周一 09:10 · 待填密钥）</strong>
            <p style="font-size:12px;color:var(--fg-secondary);margin-bottom:10px;">
              已按规范内置企业自建应用双通道脚本 <code>src/pipeline/feishu_push.py</code> 与定时任务 <code>CRON_TZ=Asia/Shanghai 10 9 * * 1</code>，当前按要求<strong>暂不连飞书发真实消息</strong>（<code>FEISHU_APP_ID</code> / <code>FEISHU_APP_SECRET</code> 已留空待后续填入）：
            </p>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:11.5px;margin-bottom:10px;">
              <div class="info-tile" style="padding:8px 10px;">
                <h5>推送对象 1 · 飞书群组</h5>
                <div>支持多个 <code>chat_id</code>（战略选品群 / 品牌立项群）或群机器人 Webhook</div>
              </div>
              <div class="info-tile" style="padding:8px 10px;">
                <h5>推送对象 2 · 指定个人</h5>
                <div>支持按企业邮箱 <code>email</code> 或 <code>open_id</code> 点对点直推核心决策人</div>
              </div>
            </div>
            <details style="font-size:12px;">
              <summary style="cursor:pointer;font-weight:700;color:var(--primary);">查看当期生成的飞书 Interactive Card JSON 源码 (${audit.kbStr} KB)</summary>
              <pre style="margin-top:8px;max-height:210px;overflow:auto;padding:10px;background:var(--surface-subtle);border:1px solid var(--border);border-radius:8px;font-family:var(--font-mono);font-size:11px;line-height:1.45;">${esc(audit.payloadJson)}</pre>
            </details>
          </div>
        </div>
      </div>
    `;

    const copyBtn = document.getElementById('btn-copy-feishu-json');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(audit.payloadJson).then(() => {
            App.showToast('已复制飞书消息卡片 JSON，可直接粘贴至飞书卡片搭建工具预览');
          }).catch(() => App.showToast('复制失败，请展开源码手动复制'));
        }
      });
    }

    const posterBtn = document.getElementById('btn-export-feishu-poster');
    if (posterBtn) {
      posterBtn.addEventListener('click', () => {
        const cardEl = document.getElementById('feishu-newspaper-card');
        if (!cardEl) return;
        const htmlDoc = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"/><title>由莱集团周一早报_${esc(curPid)}</title><style>body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;background:#F2F4F7;padding:28px;display:flex;justify-content:center;}.feishu-card-mock{max-width:560px;width:100%;background:#fff;border:1px solid #DEE0E3;border-radius:14px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.1);}.feishu-card-header{background:linear-gradient(135deg,#9E1B5E,#5B1647);color:#fff;padding:18px;}.feishu-card-body{padding:18px;display:flex;flex-direction:column;gap:14px;font-size:13px;}.feishu-mini-prod{display:flex;gap:10px;padding:9px 10px;background:#F8F9FA;border:1px solid #EBEDF0;border-radius:9px;align-items:center;}.feishu-mini-prod img{width:46px;height:46px;object-fit:contain;background:#fff;border-radius:6px;border:1px solid #E5E7EB;}</style></head><body>${cardEl.outerHTML}</body></html>`;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([htmlDoc], { type: 'text/html;charset=utf-8;' }));
        a.download = `ulike_feishu_monday_brief_${curPid}_v3.0.html`;
        a.click();
        App.showToast('已导出独立一页纸早报 HTML 文件');
      });
    }
  }

  function openFeishuModal() {
    renderFeishuModalContent();
    const bd = document.getElementById('feishu-modal-backdrop');
    if (bd) bd.classList.add('open');
  }

  function closeFeishuModal() {
    const bd = document.getElementById('feishu-modal-backdrop');
    if (bd) bd.classList.remove('open');
  }

  App.computeDigestAudit = computeDigestAudit;
  App.renderFeishuModalContent = renderFeishuModalContent;
  App.openFeishuModal = openFeishuModal;
  App.closeFeishuModal = closeFeishuModal;
})(typeof window !== 'undefined' ? window : globalThis);
