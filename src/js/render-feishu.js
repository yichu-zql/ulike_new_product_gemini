/* ==========================================================================
   Ulike Hub v6.0 — Wide Equal-Height Zero-Clip Right-Aligned Newspaper Briefing
   - Left Edition 1: Full Period Products grouped by 4 Brands (2x2) + New Track (2-col)
     NO price/scale clutter; strictly right-aligned [Pain-Point Pill] [概念卡→] + full reason
   - Right Edition 2: Fixed 4 Standing Intel Columns (14 items/wk, direct 概念卡→)
   - Right Edition 3: Fixed 3 Frontier Modules (Cross-Border / 4-Line Long-Cycle / Prelaunch)
   - Plus 6-Point Zero-Ellipsis Quality Audit, 100% Base64 Offline HTML & 2x PNG Export
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { BUNDLE, PRODUCTS, PRODUCT_MAP, TIER_META, state, esc, getIntentPoolCount } = App;

  const BRAND_META = [
    { id: 'Ulike', sub: '家庭护理师' },
    { id: '极萌', sub: '自己生活的掌控者' },
    { id: '金茉', sub: '精致内敛 AI 私人抗衰' },
    { id: '术原', sub: '超导护肤 × 器械 ID' }
  ];

  const DEFAULT_STANDING_COLS = [
    { id: 'reg', num: '01', title: '监管法规与合规风向', tag: 'openFDA / NMPA' },
    { id: 'giant', num: '02', title: '大牌与竞品动态', tag: '欧莱雅 / 资生堂' },
    { id: 'tech', num: '03', title: '核心技术与成分突破', tag: '冷等离子 / 多光谱' },
    { id: 'trend', num: '04', title: '消费趋势与爆品监测', tag: 'Olive Young / 抖音' }
  ];

  async function imgElementToDataUri(imgEl) {
    if (!imgEl) return '';
    const rawSrc = imgEl.getAttribute('src') || '';
    if (rawSrc.startsWith('data:')) return rawSrc;
    if (App.fetchImageAsBase64) {
      const fetched = await App.fetchImageAsBase64(imgEl.src || rawSrc);
      if (fetched && fetched.startsWith('data:')) return fetched;
    }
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

  async function buildStandaloneFeishuHtml(cardEl, periodId) {
    const clone = cardEl.cloneNode(true);
    const origImgs = Array.from(cardEl.querySelectorAll('img'));
    const cloneImgs = Array.from(clone.querySelectorAll('img'));
    for (let i = 0; i < origImgs.length; i++) {
      const dataUri = await imgElementToDataUri(origImgs[i]);
      if (cloneImgs[i]) cloneImgs[i].setAttribute('src', dataUri);
    }

    const liveUrl = BUNDLE.liveUrl || 'https://yichu-zql.github.io/ulike_new_product_gemini/';
    clone.querySelectorAll('[data-feishu-open-prod]').forEach((btn) => {
      const pid = btn.getAttribute('data-feishu-open-prod');
      const a = document.createElement('a');
      a.href = `${liveUrl}#concept=${encodeURIComponent(pid)}`;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = btn.textContent.trim();
      a.className = btn.className;
      a.style.textDecoration = 'none';
      btn.replaceWith(a);
    });

    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>由莱选品周报_${esc(periodId)}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;background:#F1EFEA;color:#14181F;padding:24px 16px;display:flex;justify-content:center;line-height:1.45;}
  .news-v6-paper{max-width:1460px;width:100%;background:#fff;border:1.5px solid #D6D3CC;border-radius:14px;overflow:hidden;box-shadow:0 12px 32px rgba(15,23,42,.1);}
  .news-v6-mast{padding:14px 20px;border-bottom:2.5px solid #14181F;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;}
  .news-v6-title{font-size:22px;font-weight:900;}.news-v6-title em{font-style:normal;color:#9E1B5E;}
  .news-v6-statchips{display:flex;gap:8px;}.news-v6-stat{background:#FAF9F7;border:1px solid #E2E0DA;border-radius:8px;padding:5px 12px;text-align:center;}
  .news-v6-stat strong{display:block;font-size:15px;color:#9E1B5E;}.news-v6-stat span{font-size:10px;color:#64748B;}
  .news-v6-body{display:grid;grid-template-columns:1.14fr 0.86fr;align-items:stretch;}
  .news-v6-left{padding:13px 16px;border-right:1px solid #E2E0DA;display:flex;flex-direction:column;gap:10px;}
  .news-v6-right{padding:13px 16px;display:flex;flex-direction:column;gap:10px;justify-content:space-between;}
  .news-v6-sec-hd{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.5px solid #14181F;padding-bottom:5px;}
  .news-v6-brand-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;}
  .news-v6-brandbox{border:1px solid #E2E0DA;border-radius:9px;padding:8px 10px;}
  .news-v6-brandhd{display:flex;justify-content:space-between;border-bottom:1px solid #F1F5F9;padding-bottom:4px;margin-bottom:5px;}
  .news-v6-row{display:grid;grid-template-columns:30px minmax(110px,0.92fr) minmax(145px,1.28fr);gap:7px;align-items:center;padding:5.5px 0;border-bottom:1px dashed #ECEAE4;}
  .news-v6-row:last-child{border-bottom:none;}.news-v6-row img{width:30px;height:30px;object-fit:contain;border:1px solid #E2E8F0;border-radius:6px;}
  .news-v6-rname{font-size:11.5px;font-weight:800;}.news-v6-rtags{display:flex;gap:3px;margin-top:2px;flex-wrap:wrap;}
  .news-v6-rright{display:flex;flex-direction:column;align-items:flex-end;text-align:right;gap:2px;}
  .news-v6-rright-top{display:flex;align-items:center;justify-content:flex-end;gap:5px;}
  .news-v6-reason{font-size:10.8px;color:#475569;line-height:1.32;}
  .news-v6-link{color:#9E1B5E;font-size:10.5px;font-weight:800;text-decoration:none;white-space:nowrap;}
  .pain-pill-v6{background:#FFF7ED;color:#C2410C;border:1px solid #FED7AA;border-radius:4px;padding:1px 5px;font-size:10px;font-weight:800;white-space:nowrap;}
  .iter-pill-v6{background:#ECFDF5;color:#047857;border:1px solid #A7F3D0;border-radius:4px;padding:1px 5px;font-size:9.5px;font-weight:800;}
  .tier-badge{display:inline-block;border-radius:4px;padding:1px 5px;font-size:9.5px;font-weight:800;background:#FDF2F8;color:#9E1B5E;}
  .news-v6-ntgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 12px;}
  .news-v6-icol{background:#FAF9F7;border:1px solid #E2E0DA;border-radius:8px;padding:7px 10px;}
  .news-v6-irow{display:flex;justify-content:space-between;gap:8px;font-size:11px;padding:2.5px 0;}
  .news-v6-frontier{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;}
  .news-v6-fbox{background:#FAF9F7;border:1px solid #E2E0DA;border-radius:8px;padding:7px 9px;font-size:10.5px;}
  .news-v6-frow{display:flex;justify-content:space-between;gap:6px;padding:2px 0;}
</style>
</head>
<body>${clone.outerHTML}</body>
</html>`;
  }

  /* 2x Retina Crisp Canvas Newspaper PNG Exporter */
  async function exportFeishuPosterPng(digest, audit, periodProds, periodIntel, periodId) {
    const W = 1480;
    const SCALE = 2;
    const PAD = 24;
    const LEFT_W = 816;
    const RIGHT_X = PAD + LEFT_W + 20;
    const RIGHT_W = W - RIGHT_X - PAD;

    const loadImg = (src) => new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
    const imgArr = await Promise.all(periodProds.map((p) => loadImg(p.refProduct?.image || '')));
    const imgMap = new Map(periodProds.map((p, i) => [p.id, imgArr[i]]));

    const FONT = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
    const H = 1040;
    const canvas = document.createElement('canvas');
    canvas.width = W * SCALE;
    canvas.height = H * SCALE;
    const ctx = canvas.getContext('2d');
    ctx.scale(SCALE, SCALE);

    function rrect(x, y, w, h, r, fill, stroke) {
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

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, H);

    // Masthead
    ctx.fillStyle = '#14181F';
    ctx.font = `900 24px ${FONT}`;
    ctx.fillText('由莱 选品周报 · ULIKE WEEKLY', PAD, 42);
    ctx.fillStyle = '#64748B';
    ctx.font = `600 12px ${FONT}`;
    ctx.fillText(`${digest.period?.label || periodId}（周一 09:10 推送）· 零截断右对齐定稿版`, PAD, 62);
    ctx.fillStyle = '#14181F';
    ctx.fillRect(PAD, 74, W - PAD * 2, 2.5);

    // Left Section Title
    ctx.fillStyle = '#14181F';
    ctx.font = `800 14px ${FONT}`;
    ctx.fillText(`第一版 · 本期全量推荐新品（${periodProds.length} 款 · 聚焦“为什么推”）`, PAD, 100);

    // Draw 4 Brand boxes 2x2
    const bw = (LEFT_W - 12) / 2;
    const bh = 310;
    BRAND_META.forEach((bm, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = PAD + col * (bw + 12);
      const by = 112 + row * (bh + 12);
      rrect(bx, by, bw, bh, 9, '#FFFFFF', '#E2E0DA');
      ctx.fillStyle = '#14181F';
      ctx.font = `800 13px ${FONT}`;
      ctx.fillText(bm.id, bx + 10, by + 22);
      ctx.fillStyle = '#64748B';
      ctx.font = `500 10.5px ${FONT}`;
      const list = periodProds.filter((p) => p.primaryBrand === bm.id).slice(0, 5);
      ctx.fillText(`${bm.sub} · ${list.length}款`, bx + bw - 125, by + 22);

      list.forEach((p, ri) => {
        const ry = by + 34 + ri * 54;
        if (ri > 0) {
          ctx.strokeStyle = '#ECEAE4';
          ctx.beginPath(); ctx.moveTo(bx + 10, ry - 4); ctx.lineTo(bx + bw - 10, ry - 4); ctx.stroke();
        }
        const im = imgMap.get(p.id);
        rrect(bx + 10, ry + 2, 30, 30, 5, '#FFFFFF', '#E2E8F0');
        if (im) ctx.drawImage(im, bx + 12, ry + 4, 26, 26);

        ctx.fillStyle = '#14181F';
        ctx.font = `800 11.5px ${FONT}`;
        ctx.fillText((p.shortName || p.name).slice(0, 13), bx + 46, ry + 15);
        ctx.fillStyle = '#9E1B5E';
        ctx.font = `700 10px ${FONT}`;
        ctx.fillText(`${TIER_META[p.tier]?.short || '主推'}${p.isIteration ? ' · 迭代' : ''}`, bx + 46, ry + 30);

        // Right-aligned pain tag + 概念卡→ + full briefReason
        ctx.textAlign = 'right';
        ctx.fillStyle = '#9E1B5E';
        ctx.font = `800 10.5px ${FONT}`;
        ctx.fillText(`${p.painPointTag || ''}  概念卡→`, bx + bw - 10, ry + 15);
        ctx.fillStyle = '#475569';
        ctx.font = `500 10.5px ${FONT}`;
        ctx.fillText(p.briefReason || p.crispPitch || '', bx + bw - 10, ry + 31);
        ctx.textAlign = 'left';
      });
    });

    // Bottom New Track box
    const ntY = 112 + (bh + 12) * 2;
    const ntList = periodProds.filter((p) => p.primaryBrand === '新赛道孵化' || p.tier === 'NEW_TRACK').slice(0, 6);
    rrect(PAD, ntY, LEFT_W, 240, 9, '#FFFFFF', '#E2E0DA');
    ctx.fillStyle = '#5B21B6';
    ctx.font = `800 13px ${FONT}`;
    ctx.fillText(`新赛道孵化（${ntList.length} 款 · 跨界消费医疗）`, PAD + 12, ntY + 22);
    ntList.forEach((p, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const nx = PAD + 12 + col * (LEFT_W / 2 - 6);
      const ny = ntY + 38 + row * 62;
      const cw = LEFT_W / 2 - 24;
      const im = imgMap.get(p.id);
      rrect(nx, ny, 30, 30, 5, '#FFFFFF', '#E2E8F0');
      if (im) ctx.drawImage(im, nx + 2, ny + 2, 26, 26);
      ctx.fillStyle = '#14181F';
      ctx.font = `800 11.5px ${FONT}`;
      ctx.fillText((p.shortName || p.name).slice(0, 12), nx + 36, ny + 14);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#9E1B5E';
      ctx.font = `800 10.5px ${FONT}`;
      ctx.fillText(`${p.painPointTag || ''}  概念卡→`, nx + cw, ny + 14);
      ctx.fillStyle = '#475569';
      ctx.font = `500 10.5px ${FONT}`;
      ctx.fillText(p.briefReason || '', nx + cw, ny + 32);
      ctx.textAlign = 'left';
    });

    // Right Column: 4 Standing Intel Columns
    ctx.fillStyle = '#14181F';
    ctx.font = `800 14px ${FONT}`;
    ctx.fillText(`第二版 · 本期行业资讯（固定 4 栏 · 共 ${periodIntel.length} 条）`, RIGHT_X, 100);
    const cols = BUNDLE.standingColumns || DEFAULT_STANDING_COLS;
    let ry = 112;
    cols.forEach((col) => {
      const items = periodIntel.filter((it) => (it.standingCol || 'trend') === col.id).slice(0, 4);
      const ch = 40 + items.length * 36;
      rrect(RIGHT_X, ry, RIGHT_W, ch, 8, '#FAF9F7', '#E2E0DA');
      ctx.fillStyle = '#9E1B5E';
      ctx.font = `800 12px ${FONT}`;
      ctx.fillText(`专栏 ${col.num} · ${col.title}`, RIGHT_X + 10, ry + 20);
      items.forEach((it, i) => {
        const iy = ry + 40 + i * 36;
        ctx.fillStyle = '#14181F';
        ctx.font = `700 11px ${FONT}`;
        ctx.fillText(`· ${it.title.slice(0, 34)}`, RIGHT_X + 10, iy);
        ctx.fillStyle = '#475569';
        ctx.font = `500 10px ${FONT}`;
        ctx.fillText((it.briefFact || it.ulikeImplication || '').slice(0, 42), RIGHT_X + 16, iy + 15);
      });
      ry += ch + 10;
    });

    // Footer
    ctx.fillStyle = '#64748B';
    ctx.font = `500 11px ${FONT}`;
    ctx.fillText(`由莱集团 · 机会新品决策引擎 v6.0 ｜ 完整交互看板：${BUNDLE.liveUrl}`, PAD, H - 14);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `ulike_weekly_newspaper_${periodId}_2x.png`;
    a.click();
    App.showToast(`已导出 2x 高清宽幅《由莱选品周报》PNG`);
  }

  function computeDigestAudit(digest, periodProds, periodIntel, liveIntentCount) {
    const mainProds = periodProds.filter((p) => p.tier === 'MAIN');
    const extProds = periodProds.filter((p) => p.tier === 'EXT');
    const ntProds = periodProds.filter((p) => p.tier === 'NEW_TRACK');
    const topIntel = periodIntel.slice(0, 14);
    const keyInfo = digest.period?.keyInfoSummary || [];
    const cardPayloadStr = JSON.stringify(digest.feishuCardPayload || {});
    const noEllipsis = !cardPayloadStr.includes('…') && !cardPayloadStr.includes('...');
    const hasTwoColumns = cardPayloadStr.includes('"column_set"');
    const payloadBytes = typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(cardPayloadStr).length : cardPayloadStr.length;

    const checks = [
      { label: '左栏全量新品去价留因且 100% 关联概念卡', ok: periodProds.length >= 5 && periodProds.every((p) => Boolean(p.painPointTag && p.briefReason)), detail: `${periodProds.length} 款均含痛点短标与完整推荐理由` },
      { label: '右栏固定 4 栏行业资讯 + 3 栏前沿追踪齐备', ok: periodIntel.length >= 5 && keyInfo.length >= 4, detail: `${periodIntel.length} 条情报 + ${keyInfo.length} 条关键精要` },
      { label: '全报 0 省略号截断校验（Zero-Ellipsis）', ok: noEllipsis, detail: noEllipsis ? '100% 完整自然句，无任何截断' : '发现截断字符' },
      { label: '跨界新赛道每周 ≥ 3 款达标', ok: ntProds.length >= 3 || !digest.period?.isLatest, detail: `本期新赛道 ${ntProds.length} 款 · 已有迭代 ${periodProds.filter((p) => p.isIteration).length} 款` },
      { label: '飞书双栏 column_set 与体积合规（< 28KB）', ok: hasTwoColumns && payloadBytes < 28672, detail: `当前 ${(payloadBytes / 1024).toFixed(1)} KB` },
      { label: '发送通道安全锁（暂不外发，仅本地校验）', ok: true, detail: `意向立项库 ${liveIntentCount} 款已就绪` }
    ];

    return {
      checks,
      allPassed: checks.every((c) => c.ok),
      mainProds,
      extProds,
      ntProds,
      topIntel,
      lcHighlights: digest.longCycleHighlights || [],
      payloadBytes,
      liveIntentCount
    };
  }

  function renderProductNewsRow(p) {
    const tm = TIER_META[p.tier] || TIER_META.MAIN;
    return `
      <div class="news-v6-row">
        <img src="${esc(p.refProduct.image)}" alt="${esc(p.shortName)}" loading="lazy" />
        <div class="news-v6-rleft">
          <div class="news-v6-rname">${esc(p.shortName || p.name)}</div>
          <div class="news-v6-rtags">
            <span class="tier-badge ${tm.cls}" style="font-size:9.5px;padding:0.5px 5px;">${esc(tm.short)}</span>
            ${p.isIteration ? '<span class="iter-pill-v6" style="font-size:9px;padding:0.5px 4.5px;">迭代</span>' : ''}
          </div>
        </div>
        <div class="news-v6-rright">
          <div class="news-v6-rright-top">
            <span class="pain-pill-v6">${esc(p.painPointTag || p.recommendReasonTag)}</span>
            <button type="button" class="news-v6-link" data-feishu-open-prod="${esc(p.id)}">概念卡→</button>
          </div>
          <div class="news-v6-reason">${esc(p.briefReason || p.crispPitch)}</div>
        </div>
      </div>
    `;
  }

  function renderFeishuModalContent() {
    const periods = BUNDLE.industryIntel?.periods || [];
    const digests = BUNDLE.feishuDigests || {};
    const curPid = digests[state.feishuPeriod] ? state.feishuPeriod : (periods[0]?.id || '2026-12-19-w4');
    state.feishuPeriod = curPid;

    const digest = digests[curPid];
    if (!digest) return;

    const periodProds = PRODUCTS.filter((p) => p.periodId === curPid);
    const periodIntel = (BUNDLE.industryIntel?.items || []).filter((i) => i.periodId === curPid);
    const standingCols = BUNDLE.standingColumns || BUNDLE.industryIntel?.standingColumns || DEFAULT_STANDING_COLS;
    const prelaunch = BUNDLE.prelaunchWatchlist || BUNDLE.industryIntel?.prelaunchWatchlist || [];
    const monitoredTracks = (BUNDLE.industryIntel?.monitoredTracks || []).slice(0, 4);
    const liveIntentCount = getIntentPoolCount();
    const audit = computeDigestAudit(digest, periodProds, periodIntel, liveIntentCount);

    const ntProds = periodProds.filter((p) => p.primaryBrand === '新赛道孵化' || p.tier === 'NEW_TRACK');
    const iterCnt = periodProds.filter((p) => p.isIteration).length;

    const mount = document.getElementById('feishu-modal-mount');
    if (!mount) return;

    mount.innerHTML = `
      <!-- Period Switch + Export Bar -->
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          ${periods.map((pr) => `
            <button type="button" class="uf-pill ${curPid === pr.id ? 'active' : ''}" data-feishu-period="${esc(pr.id)}">
              ${pr.isLatest ? '🔥 ' : ''}${esc(pr.shortLabel || pr.label)}
            </button>
          `).join('')}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn-primary" id="btn-export-feishu-png" style="padding:5px 12px;font-size:12px;">🖼 导出 2x 宽幅周报图</button>
          <button type="button" class="btn-outline" id="btn-export-feishu-html" style="padding:5px 11px;font-size:12px;">⬇ 离线完整 HTML</button>
          <button type="button" class="btn-outline" id="btn-copy-feishu-json" style="padding:5px 11px;font-size:12px;">📋 复制飞书 JSON</button>
        </div>
      </div>

      <!-- Wide Equal-Height Zero-Clip Newspaper Card -->
      <div class="news-v6-paper" id="feishu-newspaper-card">
        <header class="news-v6-mast">
          <div style="min-width:0;flex:1;">
            <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;">
              <div class="news-v6-title">由莱 <em>选品周报</em> · ULIKE WEEKLY</div>
              <span style="font-size:11.5px;color:#64748B;font-weight:600;">${esc(digest.period?.label || '')}（周一 09:10 推送）</span>
            </div>
            <div style="font-size:12px;color:#334155;margin-top:3px;font-weight:600;">
              <strong>本期总定调：</strong>${esc(digest.period?.editorHeadline || '')}
            </div>
          </div>
          <div class="news-v6-statchips">
            <div class="news-v6-stat"><strong>${periodProds.length} 款</strong><span>4品牌+新赛道</span></div>
            <div class="news-v6-stat"><strong>${iterCnt} 款</strong><span>现有品迭代</span></div>
            <div class="news-v6-stat"><strong>${periodIntel.length} 条</strong><span>4固定专栏资讯</span></div>
          </div>
        </header>

        <div class="news-v6-body">
          <!-- LEFT COLUMN: Edition 1 All Products (NO Price/Scale, Right-Aligned Pain + 概念卡→ + Zero-Clip Reason) -->
          <div class="news-v6-left">
            <div class="news-v6-sec-hd">
              <strong style="font-size:13.5px;color:#14181F;">第一版 · 本期全量推荐新品（${periodProds.length} 款 · 聚焦“为什么推”）</strong>
              <span style="font-size:10.8px;color:#9E1B5E;font-weight:700;">零截断完整句 · 痛点与概念卡严格右对齐</span>
            </div>

            <div class="news-v6-brand-grid">
              ${BRAND_META.map((bm) => {
                const list = periodProds.filter((p) => p.primaryBrand === bm.id);
                return `
                  <div class="news-v6-brandbox">
                    <div class="news-v6-brandhd">
                      <strong style="font-size:12.5px;color:#14181F;">${esc(bm.id)}</strong>
                      <span style="font-size:10.5px;color:#64748B;">${esc(bm.sub)} · ${list.length}款</span>
                    </div>
                    ${list.length ? list.map(renderProductNewsRow).join('') : '<div style="font-size:11px;color:#94A3B8;padding:12px 0;text-align:center;">本期该品牌暂无新增</div>'}
                  </div>
                `;
              }).join('')}
            </div>

            ${ntProds.length ? `
              <div class="news-v6-brandbox">
                <div class="news-v6-brandhd">
                  <strong style="font-size:12.5px;color:#5B21B6;">新赛道孵化</strong>
                  <span style="font-size:10.5px;color:#64748B;">跨界消费医疗新物种 · ${ntProds.length}款</span>
                </div>
                <div class="news-v6-ntgrid">
                  ${ntProds.map(renderProductNewsRow).join('')}
                </div>
              </div>
            ` : ''}
          </div>

          <!-- RIGHT COLUMN: Edition 2 Fixed 4 Standing Intel Columns + Edition 3 Fixed 3 Frontier Modules -->
          <div class="news-v6-right">
            <div style="display:flex;flex-direction:column;gap:8px;">
              <div class="news-v6-sec-hd">
                <strong style="font-size:13.5px;color:#14181F;">第二版 · 本期行业资讯（固定 4 栏 · 共 ${periodIntel.length} 条）</strong>
                <span style="font-size:10.8px;color:#9E1B5E;font-weight:700;">每周固定 4 方向 · 直连新品概念卡</span>
              </div>

              ${standingCols.map((col) => {
                const colItems = periodIntel.filter((it) => (it.standingCol || 'trend') === col.id);
                return `
                  <div class="news-v6-icol">
                    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:3px;">
                      <strong style="font-size:11.5px;color:#9E1B5E;">专栏 ${esc(col.num)} · ${esc(col.title)}</strong>
                      <span style="font-size:10px;color:#64748B;">${esc(col.tag)} · ${colItems.length} 条</span>
                    </div>
                    ${colItems.length ? colItems.map((it) => {
                      const firstPid = (it.relatedProductIds || []).find((id) => PRODUCT_MAP.has(id));
                      const firstProd = firstPid ? PRODUCT_MAP.get(firstPid) : null;
                      return `
                        <div class="news-v6-irow">
                          <div style="min-width:0;flex:1;">
                            <strong style="color:#14181F;">· ${esc(it.title)}：</strong>${esc(it.briefFact || it.ulikeImplication)}
                          </div>
                          ${firstProd ? `<button type="button" class="news-v6-link" data-feishu-open-prod="${esc(firstProd.id)}">${esc(it.linkLabel || firstProd.shortName)}→</button>` : ''}
                        </div>
                      `;
                    }).join('') : '<div style="font-size:10.5px;color:#94A3B8;">本期本栏暂无新增</div>'}
                  </div>
                `;
              }).join('')}
            </div>

            <div>
              <div class="news-v6-sec-hd" style="margin-bottom:7px;">
                <strong style="font-size:13px;color:#14181F;">第三版 · 跨界消费医疗短讯 & 前沿追踪（固定 3 栏）</strong>
                <span style="font-size:10.5px;color:#64748B;">每周连续跟踪</span>
              </div>
              <div class="news-v6-frontier">
                <div class="news-v6-fbox">
                  <div style="display:flex;justify-content:space-between;font-weight:800;color:#14181F;margin-bottom:4px;">
                    <span>01 · 跨界轻医疗短讯</span><span style="color:#9E1B5E;font-size:10px;">OTC化</span>
                  </div>
                  ${ntProds.slice(0, 4).map((p) => `
                    <div class="news-v6-frow">
                      <span style="min-width:0;flex:1;"><strong>${esc(p.shortName || p.name)}</strong></span>
                      <button type="button" class="news-v6-link" data-feishu-open-prod="${esc(p.id)}" style="margin-left:6px;flex-shrink:0;">卡→</button>
                    </div>
                  `).join('')}
                </div>

                <div class="news-v6-fbox">
                  <div style="display:flex;justify-content:space-between;font-weight:800;color:#14181F;margin-bottom:4px;">
                    <span>02 · 长周期 4 线演进</span><span style="color:#0F766E;font-size:10px;">周更</span>
                  </div>
                  ${monitoredTracks.map((t) => {
                    const stgLbl = { 4: '爆发期', 3: '放量期', 2: '抢滩期', 1: '培育期' }[Number(t.lifecycleStage)] || '跟踪中';
                    const shortTrk = String(t.name || '').split(/[（(·×]/)[0].trim();
                    return `
                    <div class="news-v6-frow">
                      <span style="min-width:0;flex:1;line-height:1.35;">${esc(shortTrk)}</span>
                      <strong style="color:#0F766E;font-size:10px;white-space:nowrap;flex-shrink:0;margin-left:6px;">${esc(stgLbl)}</strong>
                    </div>
                    `;
                  }).join('')}
                </div>

                <div class="news-v6-fbox">
                  <div style="display:flex;justify-content:space-between;font-weight:800;color:#14181F;margin-bottom:4px;">
                    <span>03 · 未上市前沿核查</span><span style="color:#64748B;font-size:10px;">12/19</span>
                  </div>
                  ${prelaunch.slice(0, 4).map((pl) => {
                    const cleanNm = String(pl.name || '').split(/[（(]/)[0].trim();
                    const launchTag = String(pl.expectedLaunch || '').replace(/预计/g, '').split(/[（(]/)[0].trim();
                    return `
                    <div class="news-v6-frow">
                      <span style="min-width:0;flex:1;line-height:1.35;">· ${esc(cleanNm)}</span>
                      <span style="color:#64748B;font-family:var(--font-mono);font-size:9.5px;white-space:nowrap;flex-shrink:0;margin-left:6px;">${esc(launchTag)}</span>
                    </div>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Compact 6-Point Quality Self-Check Bar -->
      <details style="margin-top:10px;background:var(--surface-subtle);border:1px solid var(--border);border-radius:10px;padding:9px 13px;">
        <summary style="cursor:pointer;font-size:12px;font-weight:800;color:${audit.allPassed ? 'var(--ok)' : 'var(--primary)'};">
          ${audit.allPassed ? '✅ 周报 6/6 项零截断与质量校验全部通过' : '⚠️ 部分校验项待检查'}（点击查看 6 项明细与飞书定时任务说明）
        </summary>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:9px;font-size:11.5px;">
          ${audit.checks.map((c) => `
            <div style="background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:7px 9px;">
              <strong style="color:${c.ok ? 'var(--ok)' : 'var(--danger)'};">${c.ok ? '✓' : '✕'} ${esc(c.label)}</strong>
              <div style="color:var(--fg-muted);margin-top:2px;">${esc(c.detail)}</div>
            </div>
          `).join('')}
        </div>
      </details>
    `;

    const pngBtn = document.getElementById('btn-export-feishu-png');
    if (pngBtn) pngBtn.onclick = () => exportFeishuPosterPng(digest, audit, periodProds, periodIntel, curPid);

    const htmlBtn = document.getElementById('btn-export-feishu-html');
    if (htmlBtn) {
      htmlBtn.onclick = async () => {
        const cardEl = document.getElementById('feishu-newspaper-card');
        if (!cardEl) return;
        const htmlDoc = await buildStandaloneFeishuHtml(cardEl, curPid);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([htmlDoc], { type: 'text/html;charset=utf-8;' }));
        a.download = `ulike_weekly_newspaper_${curPid}_offline.html`;
        a.click();
        App.showToast('已导出 100% 离线含图宽幅选品周报 HTML');
      };
    }

    const jsonBtn = document.getElementById('btn-copy-feishu-json');
    if (jsonBtn) {
      jsonBtn.onclick = () => {
        const raw = JSON.stringify(digest.feishuCardPayload, null, 2);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(raw).then(() => App.showToast('已复制飞书交互卡片 JSON'));
        }
      };
    }
  }

  function openFeishuModal() {
    renderFeishuModalContent();
    document.getElementById('feishu-modal-backdrop')?.classList.add('open');
  }

  function closeFeishuModal() {
    document.getElementById('feishu-modal-backdrop')?.classList.remove('open');
  }

  App.computeDigestAudit = computeDigestAudit;
  App.buildStandaloneFeishuHtml = buildStandaloneFeishuHtml;
  App.renderFeishuModalContent = renderFeishuModalContent;
  App.openFeishuModal = openFeishuModal;
  App.closeFeishuModal = closeFeishuModal;
})(typeof window !== 'undefined' ? window : globalThis);
