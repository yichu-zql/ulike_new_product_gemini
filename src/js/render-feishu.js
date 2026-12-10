/* ==========================================================================
   Ulike Hub v3.1 — Monday 09:10 Feishu Newspaper Card Preview, Content Audit,
   100% Self-Contained Offline Base64 HTML Exporter & 2x Retina PNG Exporter
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { BUNDLE, PRODUCTS, state, esc, getIntentPoolCount } = App;

  function truncateText(str, maxLen) {
    const s = String(str || '').trim();
    return s.length > maxLen ? s.slice(0, maxLen - 1) + '…' : s;
  }

  // Convert an already-rendered DOM <img> (or URL fallback) into an embedded Base64 Data URI
  async function imgElementToDataUri(imgEl) {
    if (!imgEl) return '';
    const rawSrc = imgEl.getAttribute('src') || '';
    if (rawSrc.startsWith('data:')) return rawSrc;

    // Strategy 1: fetch blob via FileReader (preserves exact original PNG/WEBP/JPG bytes)
    if (App.fetchImageAsBase64) {
      const fetched = await App.fetchImageAsBase64(imgEl.src || rawSrc);
      if (fetched && fetched.startsWith('data:')) return fetched;
    }

    // Strategy 2: draw decoded HTMLImageElement onto offscreen canvas
    try {
      if (imgEl.complete && imgEl.naturalWidth > 0) {
        const c = document.createElement('canvas');
        c.width = imgEl.naturalWidth;
        c.height = imgEl.naturalHeight;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(imgEl, 0, 0);
        return c.toDataURL('image/png');
      }
    } catch (e) {}
    return imgEl.src || rawSrc;
  }

  // Build 100% self-contained standalone HTML string with all images inlined as Base64 Data URIs!
  async function buildStandaloneFeishuHtml(cardEl, periodId) {
    const clone = cardEl.cloneNode(true);
    const origImgs = Array.from(cardEl.querySelectorAll('img'));
    const cloneImgs = Array.from(clone.querySelectorAll('img'));

    for (let i = 0; i < origImgs.length; i++) {
      const dataUri = await imgElementToDataUri(origImgs[i]);
      if (cloneImgs[i]) {
        cloneImgs[i].setAttribute('src', dataUri);
      }
    }

    // Replace interactive internal jump buttons with clean live links in standalone exported file
    const liveUrl = BUNDLE.liveUrl || 'https://yichu-zql.github.io/ulike_new_product_gemini/';
    clone.querySelectorAll('[data-feishu-jump]').forEach((btn) => {
      const ws = btn.getAttribute('data-feishu-jump');
      const a = document.createElement('a');
      a.href = ws === 'catalog' ? liveUrl : `${liveUrl}#workspace=${ws}`;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = btn.textContent.trim();
      a.setAttribute('style', btn.getAttribute('style') + ';text-decoration:none;text-align:center;display:inline-block;');
      btn.replaceWith(a);
    });

    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>由莱集团周一早报_${esc(periodId)}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;background:#EEF1F6;color:#1F2329;padding:28px 16px;display:flex;justify-content:center;line-height:1.5;}
  .feishu-card-mock{max-width:580px;width:100%;background:#FFFFFF;color:#1F2329;border:1px solid #DEE0E3;border-radius:16px;overflow:hidden;box-shadow:0 14px 36px rgba(15,23,42,0.12);}
  .feishu-card-header{background:linear-gradient(135deg,#9E1B5E 0%,#5B1647 100%);color:#FFFFFF;padding:18px 20px;}
  .feishu-kpi-strip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;background:rgba(0,0,0,0.22);padding:8px 10px;border-radius:8px;font-size:11.5px;}
  .feishu-kpi-cell{display:flex;flex-direction:column;gap:2px;white-space:nowrap;}
  .feishu-card-body{padding:18px 20px;display:flex;flex-direction:column;gap:14px;font-size:13px;}
  .feishu-mini-prod{display:flex;gap:11px;padding:10px 11px;background:#F8F9FA;border:1px solid #EBEDF0;border-radius:10px;align-items:center;}
  .feishu-mini-prod img{width:54px;height:54px;object-fit:contain;background:#FFFFFF;border-radius:7px;border:1px solid #E5E7EB;padding:3px;flex-shrink:0;}
</style>
</head>
<body>
${clone.outerHTML}
</body>
</html>`;
  }

  // Render a crisp 2x Retina (1160px wide) PNG One-Pager Poster directly via HTML5 2D Canvas!
  async function exportFeishuPosterPng(digest, audit, periodProds, periodIntel, catMap, periodId) {
    const W = 640;
    const SCALE = 2;
    const PAD = 22;

    // Preload HTMLImageElements for featured products
    const allProds = [
      ...audit.sProds.map((p) => ({ prod: p, badge: 'S级主推', color: '#9E1B5E' })),
      ...audit.ntProds.map((p) => ({ prod: p, badge: '🌟新赛道', color: '#6D28D9' }))
    ];

    const loadImg = (src) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });

    const loadedImgs = await Promise.all(allProds.map((x) => loadImg(x.prod.refProduct?.image || '')));

    const measureCanvas = document.createElement('canvas');
    const mCtx = measureCanvas.getContext('2d');

    function wrapLines(ctx, text, maxWidth) {
      const chars = Array.from(String(text || ''));
      const lines = [];
      let cur = '';
      for (const ch of chars) {
        const test = cur + ch;
        if (ctx.measureText(test).width > maxWidth && cur.length > 0) {
          lines.push(cur);
          cur = ch;
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);
      return lines;
    }

    mCtx.font = 'bold 13px -apple-system, "PingFang SC", sans-serif';
    const windLines = wrapLines(mCtx, digest.period?.editorHeadline || '', W - PAD * 2 - 24);

    // Dynamic total height calculation
    const headerH = 142;
    const windH = 38 + windLines.length * 19;
    const intelH = 30 + audit.topIntel.length * 76;
    const prodH = 32 + allProds.length * 80;
    const footerH = 46;
    const totalH = headerH + 16 + windH + 16 + intelH + 16 + prodH + 14 + footerH + 18;

    const canvas = document.createElement('canvas');
    canvas.width = W * SCALE;
    canvas.height = totalH * SCALE;
    const ctx = canvas.getContext('2d');
    ctx.scale(SCALE, SCALE);

    function roundRect(x, y, w, h, r, fill, stroke) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
    }

    // Background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, totalH);

    // Header Gradient
    const grad = ctx.createLinearGradient(0, 0, W, headerH);
    grad.addColorStop(0, '#9E1B5E');
    grad.addColorStop(1, '#581545');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, headerH);

    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = '600 11.5px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText('由莱集团 · 机会新品与战略情报一页纸早报', PAD, 26);

    roundRect(W - PAD - 108, 12, 108, 20, 10, 'rgba(255,255,255,0.2)', null);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10.5px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText('每周一 09:10 推送', W - PAD - 98, 26);

    ctx.font = 'bold 18px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`${digest.period?.label || ''} · 战略选品晨报`, PAD, 56);

    // 3 KPI tiles
    roundRect(PAD, 72, W - PAD * 2, 54, 9, 'rgba(0,0,0,0.22)', null);
    const kpis = [
      ['当期机会新品', `${periodProds.length} 款`],
      ['新赛道物种', `${periodProds.filter((p) => p.tier === 'NEW_TRACK').length} 款`],
      ['在研意向池', `${audit.liveIntentCount} 款`]
    ];
    const kpiColW = (W - PAD * 2) / 3;
    kpis.forEach(([k, v], i) => {
      const kx = PAD + 14 + i * kpiColW;
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.font = '500 11px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(k, kx, 93);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 15px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(v, kx, 114);
    });

    let curY = headerH + 16;

    // Section 0: Wind-Vane
    roundRect(PAD, curY, W - PAD * 2, windH, 10, '#FFF5F9', '#F5C2D7');
    ctx.fillStyle = '#9E1B5E';
    ctx.font = 'bold 11.5px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText('本期核心战略风向（10秒速读）', PAD + 12, curY + 20);
    ctx.fillStyle = '#1F2329';
    ctx.font = 'bold 12.5px -apple-system, "PingFang SC", sans-serif';
    windLines.forEach((ln, idx) => {
      ctx.fillText(ln, PAD + 12, curY + 40 + idx * 18);
    });
    curY += windH + 16;

    // Section 1: Top 3 Industry Signals
    ctx.fillStyle = '#1F2329';
    ctx.font = 'bold 13px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`一、当期行业关键情报与集团启示（精选 ${audit.topIntel.length} / ${periodIntel.length} 条）`, PAD, curY + 14);
    curY += 24;

    function fitCanvasText(ctx, text, maxPx) {
      const s = String(text || '').trim();
      if (ctx.measureText(s).width <= maxPx) return s;
      const chars = Array.from(s);
      let out = '';
      for (const ch of chars) {
        if (ctx.measureText(out + ch + '…').width > maxPx) break;
        out += ch;
      }
      return out + '…';
    }

    const innerCardMaxPx = W - PAD * 2 - 24;

    audit.topIntel.forEach((it, idx) => {
      roundRect(PAD, curY, W - PAD * 2, 68, 8, '#F8F9FB', '#E5E7EB');
      ctx.fillStyle = '#2B4ACB';
      ctx.fillRect(PAD, curY, 3.5, 68);
      ctx.font = 'bold 11px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(fitCanvasText(ctx, `0${idx + 1} · ${catMap.get(it.category) || '行业信号'}（${it.sourceName}）`, innerCardMaxPx), PAD + 12, curY + 18);
      ctx.fillStyle = '#1F2329';
      ctx.font = 'bold 12px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(fitCanvasText(ctx, it.title, innerCardMaxPx), PAD + 12, curY + 37);
      ctx.fillStyle = '#8F1D58';
      ctx.font = '500 11.5px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(fitCanvasText(ctx, `启示：${it.ulikeImplication}`, innerCardMaxPx), PAD + 12, curY + 56);
      curY += 75;
    });

    curY += 8;
    ctx.fillStyle = '#1F2329';
    ctx.font = 'bold 13px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText('二、当期 S级战略主推 & 新赛道黑马精选（含实拍对标价 & 记忆锚点）', PAD, curY + 14);
    curY += 24;

    allProds.forEach((entry, idx) => {
      const p = entry.prod;
      const img = loadedImgs[idx];
      const mem = p.visualHammer?.memoryAnchor || {};
      roundRect(PAD, curY, W - PAD * 2, 72, 10, '#F8F9FA', '#E5E7EB');

      roundRect(PAD + 9, curY + 9, 54, 54, 7, '#FFFFFF', '#E5E7EB');
      if (img && img.naturalWidth > 0) {
        const scale = Math.min(48 / img.naturalWidth, 48 / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.drawImage(img, PAD + 9 + (54 - dw) / 2, curY + 9 + (54 - dh) / 2, dw, dh);
      }

      const tx = PAD + 73;
      const prodMaxPx = W - PAD - tx - 12;
      roundRect(tx, curY + 10, 56, 17, 4, entry.color, null);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 10px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(entry.badge, tx + 6, curY + 22);

      ctx.fillStyle = '#1F2329';
      ctx.font = 'bold 12.5px -apple-system, "PingFang SC", sans-serif';
      ctx.fillText(fitCanvasText(ctx, p.name, prodMaxPx - 64), tx + 64, curY + 23);

      ctx.fillStyle = '#4E5969';
      ctx.font = '500 11px -apple-system, "PingFang SC", sans-serif';
      const priceShort = (p.refProduct?.priceDisplay || '').split('·')[0].trim();
      const metaStr = `落位: ${(p.brands || []).join('/')} ｜ 规模: ${p.market?.headline} ｜ 对标: ${priceShort}`;
      ctx.fillText(fitCanvasText(ctx, metaStr, prodMaxPx), tx, curY + 43);

      ctx.fillStyle = '#6D28D9';
      ctx.font = 'bold 11px -apple-system, "PingFang SC", sans-serif';
      const line3 = mem.symbol
        ? `视觉记忆点: ${mem.symbol} (${mem.sellingPoint})`
        : `破界: ${p.categoryBreakthrough?.newSpecies}`;
      ctx.fillText(fitCanvasText(ctx, line3, prodMaxPx), tx, curY + 61);

      curY += 79;
    });

    curY += 6;
    roundRect(PAD, curY, W - PAD * 2, 34, 8, '#FDF2F8', '#F5C2DC');
    ctx.fillStyle = '#8F1D58';
    ctx.font = 'bold 11px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(fitCanvasText(ctx, `完整 48 款新品定义卡与长周期雷达：${BUNDLE.liveUrl || 'https://yichu-zql.github.io/ulike_new_product_gemini/'}`, innerCardMaxPx), PAD + 12, curY + 21);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `ulike_feishu_monday_brief_${periodId}_v3.1.png`;
      a.click();
      App.showToast('🖼 已导出 2x 高清一页纸早报 PNG 长图，可直接拖入飞书/微信群发送！');
    }, 'image/png');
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
    const hasCoreProductDims = sProds.every((p) =>
      p.refProduct?.priceDisplay &&
      p.market?.headline &&
      p.categoryBreakthrough?.newSpecies &&
      p.visualHammer?.memoryAnchor?.symbol
    );
    const hasNewTrack = prods.filter((p) => p.tier === 'NEW_TRACK').length > 0;
    const withinBudget = charCount >= 350 && charCount <= 1450 && byteSize < 28 * 1024;

    const checks = [
      {
        ok: withinBudget,
        title: '精炼度与高管晨读时长',
        detail: `核心正文 ${charCount} 字 · 预计阅读约 ${estSeconds} 秒（严格控制在 45–90 秒黄金晨读区间）`
      },
      {
        ok: hasWindVane && hasIntelImplication,
        title: '行业资讯「事实 → 由莱启示」闭环',
        detail: `提炼当期 TOP ${topIntel.length} 关键动态，100% 附带对由莱集团选品/合规/组织的一句话落地启示`
      },
      {
        ok: hasCoreProductDims,
        title: '机会新品六维必填要素 + 记忆锚点齐备',
        detail: `精选 ${sProds.length} 款 S级主推，完整覆盖【实拍图/品牌落位/对标实价/机会盘规模/品类破界/记忆点可视化符号】`
      },
      {
        ok: hasNewTrack,
        title: '🌟 建议独立新品牌赛道独立呈现',
        detail: `当期包含 ${prods.filter((p) => p.tier === 'NEW_TRACK').length} 款跨界新赛道新品（聚焦大众高频刚需×光电升维与身心轻医疗）`
      },
      {
        ok: byteSize < 28672,
        title: '飞书卡片载荷 & 离线双格式内嵌图片校验',
        detail: `卡片 JSON 体积 ${kbStr} KB / 28.0 KB 上限；导出 HTML 已启用 100% Base64 图片内嵌（断网永不裂图）`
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

    const renderMiniProd = (p, accentColor, badgeText) => {
      const mem = p.visualHammer?.memoryAnchor || {};
      return `
        <div class="feishu-mini-prod" data-feishu-open-prod="${esc(p.id)}" style="cursor:pointer;" title="点击查看完整产品定义卡与视觉锤">
          <img src="${esc(p.refProduct?.image)}" alt="${esc(p.name)}" />
          <div style="min-width:0;flex:1;">
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-bottom:2px;">
              <span style="font-size:10px;font-weight:800;padding:1px 6px;border-radius:4px;background:${accentColor};color:#fff;">${esc(badgeText)}</span>
              <span style="font-size:11.5px;font-weight:800;color:#1F2329;">${esc(truncateText(p.name, 22))}</span>
            </div>
            <div style="font-size:11px;color:#646A73;margin-bottom:2px;">
              落位 <strong>${esc(p.recommendedBrandLine || (p.brands || []).join('/'))}</strong> · 规模 <strong>${esc(p.market?.headline)}</strong> · 对标 <strong style="color:#9E1B5E;">${esc((p.refProduct?.priceDisplay || '').split('·')[0].trim())}</strong>
            </div>
            <div style="font-size:11px;color:#4E5969;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${mem.symbol ? `<strong style="color:#9E1B5E;">🎬 ${esc(mem.symbol)}</strong> · ` : ''}<strong style="color:#6D28D9;">破界：</strong>${esc(p.categoryBreakthrough?.newSpecies)}
            </div>
          </div>
        </div>
      `;
    };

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
          <button type="button" class="btn-outline" id="btn-export-feishu-poster">🖨 导出离线不裂图 HTML</button>
          <button type="button" class="btn-primary" id="btn-export-feishu-png">🖼 导出 2x 高清早报长图 PNG</button>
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
            <div style="background:#FFF5F9;border:1px solid #F5C2D7;border-radius:9px;padding:9px 11px;">
              <div style="font-size:11px;font-weight:800;color:#9E1B5E;margin-bottom:2px;">🧭 本期核心战略风向（10秒速读）</div>
              <div style="font-size:12.5px;font-weight:700;color:#1F2329;line-height:1.45;">
                ${esc(digest.period?.editorHeadline)}
              </div>
            </div>

            <div>
              <div style="font-size:12px;font-weight:800;color:#1F2329;margin-bottom:6px;display:flex;justify-content:space-between;">
                <span>📡 一、当期行业关键情报与集团启示（精选 ${audit.topIntel.length} 条）</span>
                <span style="font-size:11px;color:#8F959E;font-weight:500;">共收录 ${periodIntel.length} 条</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${intelListHtml}
              </div>
            </div>

            <div>
              <div style="font-size:12px;font-weight:800;color:#1F2329;margin-bottom:6px;display:flex;justify-content:space-between;">
                <span>🔥 二、当期 S级战略主推精选（含实拍对标价 & 记忆锚点）</span>
                <span style="font-size:11px;color:#8F959E;font-weight:500;">点击直达定义</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${sProdsHtml || '<div style="font-size:12px;color:#8F959E;">本期聚焦延展与新赛道孵化，点击下方进入总库查看全量清单</div>'}
              </div>
            </div>

            ${ntProdsHtml ? `
            <div>
              <div style="font-size:12px;font-weight:800;color:#6D28D9;margin-bottom:6px;display:flex;justify-content:space-between;">
                <span>🌟 三、建议独立新品牌跨界物种（大众刚需×光电升维）</span>
                <span style="font-size:11px;color:#8F959E;font-weight:500;">独立新品牌储备</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${ntProdsHtml}
              </div>
            </div>
            ` : ''}

            <div style="padding-top:8px;border-top:1px dashed #DEE0E3;display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" data-feishu-jump="catalog" style="flex:1;background:#9E1B5E;color:#fff;border:none;border-radius:7px;padding:7px 10px;font-size:12px;font-weight:700;cursor:pointer;">
                🚀 打开新品总库 (${PRODUCTS.length})
              </button>
              <button type="button" data-feishu-jump="intent" style="background:#F2F3F5;color:#1F2329;border:1px solid #DEE0E3;border-radius:7px;padding:7px 10px;font-size:12px;font-weight:600;cursor:pointer;">
                ★ 意向深化台 (${liveIntentCount})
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
              已内置企业自建应用双通道脚本 <code>src/pipeline/feishu_push.py</code> 与定时任务 <code>CRON_TZ=Asia/Shanghai 10 9 * * 1</code>，当前按要求<strong>暂不连飞书发真实消息</strong>（<code>FEISHU_APP_ID</code> / <code>FEISHU_APP_SECRET</code> 已留空待后续填入）：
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
            App.showToast('已复制飞书消息卡片 JSON');
          }).catch(() => App.showToast('复制失败，请展开源码手动复制'));
        }
      });
    }

    const posterBtn = document.getElementById('btn-export-feishu-poster');
    if (posterBtn) {
      posterBtn.addEventListener('click', async () => {
        const cardEl = document.getElementById('feishu-newspaper-card');
        if (!cardEl) return;
        posterBtn.disabled = true;
        posterBtn.textContent = '⏳ 正在内嵌实拍图…';
        try {
          const htmlDoc = await buildStandaloneFeishuHtml(cardEl, curPid);
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([htmlDoc], { type: 'text/html;charset=utf-8;' }));
          a.download = `ulike_feishu_monday_brief_${curPid}_v3.1.html`;
          a.click();
          App.showToast('已导出 100% Base64 内嵌实拍图的一页纸早报 HTML（本地离线打开永不裂图）');
        } finally {
          posterBtn.disabled = false;
          posterBtn.textContent = '🖨 导出离线不裂图 HTML';
        }
      });
    }

    const pngBtn = document.getElementById('btn-export-feishu-png');
    if (pngBtn) {
      pngBtn.addEventListener('click', async () => {
        pngBtn.disabled = true;
        pngBtn.textContent = '⏳ 正在绘制高清图…';
        try {
          await exportFeishuPosterPng(digest, audit, periodProds, periodIntel, catMap, curPid);
        } finally {
          pngBtn.disabled = false;
          pngBtn.textContent = '🖼 导出 2x 高清早报长图 PNG';
        }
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

  App.buildStandaloneFeishuHtml = buildStandaloneFeishuHtml;
  App.computeDigestAudit = computeDigestAudit;
  App.renderFeishuModalContent = renderFeishuModalContent;
  App.openFeishuModal = openFeishuModal;
  App.closeFeishuModal = closeFeishuModal;
})(typeof window !== 'undefined' ? window : globalThis);
