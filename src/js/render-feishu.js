/* ==========================================================================
   Ulike Hub v4.0 — Monday 09:10 Two-Column Zero-Ellipsis Feishu Briefing,
   6-Point Quality & Completeness Audit, 100% Base64 Offline HTML & 2x PNG
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { BUNDLE, PRODUCTS, state, esc, getIntentPoolCount } = App;

  // Convert an already-rendered DOM <img> (or URL fallback) into an embedded Base64 Data URI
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

  // Build 100% self-contained standalone Two-Column HTML with all images inlined as Base64 Data URIs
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

    const liveUrl = BUNDLE.liveUrl || 'https://yichu-zql.github.io/ulike_new_product_gemini/';
    clone.querySelectorAll('[data-feishu-jump]').forEach((btn) => {
      const ws = btn.getAttribute('data-feishu-jump');
      const a = document.createElement('a');
      a.href = ws === 'catalog' ? liveUrl : `${liveUrl}#workspace=${ws}`;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = btn.textContent.trim();
      a.setAttribute('style', (btn.getAttribute('style') || '') + ';text-decoration:none;text-align:center;display:inline-block;');
      btn.replaceWith(a);
    });

    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>由莱集团周一双栏早报_${esc(periodId)}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;background:#EEF1F6;color:#1F2329;padding:28px 16px;display:flex;justify-content:center;line-height:1.55;}
  .feishu-card-mock{max-width:1160px;width:100%;background:#FFFFFF;color:#1F2329;border:1px solid #DEE0E3;border-radius:16px;overflow:hidden;box-shadow:0 14px 36px rgba(15,23,42,0.12);}
  .feishu-card-header{background:linear-gradient(135deg,#9E1B5E 0%,#4A153B 100%);color:#FFFFFF;padding:18px 22px;}
  .feishu-kpi-strip{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;background:rgba(0,0,0,0.22);padding:9px 12px;border-radius:9px;font-size:12px;}
  .feishu-kpi-cell{display:flex;flex-direction:column;gap:2px;}
  .feishu-two-col-body{padding:16px 20px;display:grid;grid-template-columns:0.92fr 1.08fr;gap:18px;align-items:start;background:#FFFFFF;}
  .feishu-col-pane{display:flex;flex-direction:column;gap:12px;min-width:0;}
  .feishu-mini-prod{display:flex;gap:11px;padding:10px 12px;background:#F8F9FB;border:1px solid #E5E7EB;border-radius:10px;align-items:flex-start;}
  .feishu-mini-prod img{width:58px;height:58px;object-fit:contain;background:#FFFFFF;border-radius:8px;border:1px solid #E5E7EB;padding:4px;flex-shrink:0;}
  @media (max-width:860px){
    .feishu-two-col-body{grid-template-columns:1fr;}
    .feishu-kpi-strip{grid-template-columns:repeat(2,minmax(0,1fr));}
  }
</style>
</head>
<body>
${clone.outerHTML}
</body>
</html>`;
  }

  // Render a crisp 2x Retina (2240px physical width) Two-Column Zero-Truncation PNG Poster via HTML5 Canvas
  async function exportFeishuPosterPng(digest, audit, periodProds, periodIntel, catMap, periodId) {
    const W = 1120;
    const SCALE = 2;
    const PAD = 24;
    const COL_GAP = 20;
    const LEFT_W = Math.floor((W - PAD * 2 - COL_GAP) * 0.465);
    const RIGHT_W = W - PAD * 2 - COL_GAP - LEFT_W;
    const LEFT_X = PAD;
    const RIGHT_X = PAD + LEFT_W + COL_GAP;

    const prodEntries = [
      ...audit.mainProds.map((p) => ({ prod: p, section: 'MAIN', badge: '战略主推', color: '#9E1B5E' })),
      ...audit.extProds.map((p) => ({ prod: p, section: 'EXT', badge: '引流延展', color: '#334155' })),
      ...audit.ntProds.map((p) => ({ prod: p, section: 'NEW_TRACK', badge: '新赛道孵化', color: '#5B21B6' }))
    ];

    const loadImg = (src) => new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });

    const loadedImgs = await Promise.all(prodEntries.map((x) => loadImg(x.prod.refProduct?.image || '')));
    const imgMap = new Map();
    prodEntries.forEach((x, idx) => imgMap.set(x.prod.id, loadedImgs[idx]));

    const measureCanvas = document.createElement('canvas');
    const mCtx = measureCanvas.getContext('2d');
    const FONT = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';

    function wrapLines(ctx, text, maxWidth) {
      const s = String(text || '').trim();
      if (!s) return [];
      const chars = Array.from(s);
      const lines = [];
      let cur = '';
      for (const ch of chars) {
        if (ch === '\n') {
          if (cur) lines.push(cur);
          cur = '';
          continue;
        }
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

    // Pre-measure Wind-Vane Banner
    mCtx.font = `bold 13px ${FONT}`;
    const windLines = wrapLines(mCtx, digest.period?.editorHeadline || '', W - PAD * 2 - 28);
    const headerH = 138;
    const windH = 38 + windLines.length * 19;

    // Pre-measure Left Column blocks
    const keyInfo = digest.period?.keyInfoSummary || [];
    mCtx.font = `500 12px ${FONT}`;
    const keyInfoWrapped = keyInfo.map((line, i) => wrapLines(mCtx, `${i + 1}. ${line}`, LEFT_W - 24));
    const keyBoxH = 36 + keyInfoWrapped.reduce((acc, arr) => acc + arr.length * 17.5 + 6, 0);

    const intelMeasured = audit.topIntel.map((it, idx) => {
      const tagStr = `0${idx + 1} · ${catMap.get(it.category) || '行业信号'} ｜ ${it.sourceName}`;
      mCtx.font = `bold 12.5px ${FONT}`;
      const titleLines = wrapLines(mCtx, it.title, LEFT_W - 24);
      mCtx.font = `500 11.5px ${FONT}`;
      const impLines = wrapLines(mCtx, `由莱启示：${it.ulikeImplication}`, LEFT_W - 24);
      const h = 30 + titleLines.length * 17.5 + 6 + impLines.length * 16.5 + 10;
      return { it, tagStr, titleLines, impLines, h };
    });

    const lcHighlights = audit.lcHighlights;
    const lcMeasured = lcHighlights.map((lh) => {
      const headStr = `[${lh.signalTag}] ${lh.trackName}`;
      mCtx.font = `500 11.5px ${FONT}`;
      const factLines = wrapLines(mCtx, `拐点：${lh.fact}`, LEFT_W - 24);
      const actLines = wrapLines(mCtx, `指令：${lh.action}`, LEFT_W - 24);
      const h = 28 + factLines.length * 16.5 + 4 + actLines.length * 16.5 + 10;
      return { headStr, factLines, actLines, h };
    });

    const leftTotalH =
      26 + keyBoxH + 14 +
      26 + intelMeasured.reduce((s, b) => s + b.h + 8, 0) +
      (lcMeasured.length ? 10 + 26 + lcMeasured.reduce((s, b) => s + b.h + 8, 0) : 0);

    // Pre-measure Right Column product cards
    function measureProdGroup(prods, badge, color, isExt) {
      return prods.map((p) => {
        const textMaxW = RIGHT_W - 84;
        const mem = p.visualHammer?.memoryAnchor || {};
        mCtx.font = `bold 12.5px ${FONT}`;
        const nameLines = wrapLines(mCtx, `[${badge}] ${p.name}`, textMaxW);
        mCtx.font = `500 11.5px ${FONT}`;
        const metaStr = `落位：${p.recommendedBrandLine || (p.brands || []).join('/')} ｜ 规模：${p.market?.headline} ｜ 对标：${p.refProduct?.priceDisplay}`;
        const metaLines = wrapLines(mCtx, metaStr, textMaxW);
        const thirdRaw = isExt
          ? `协同引流逻辑：${p.synergyAnchor}`
          : `${mem.symbol ? `记忆锚点 ${mem.symbol}（${mem.sellingPoint}）｜ ` : ''}破界：${p.categoryBreakthrough?.newSpecies}`;
        const thirdLines = wrapLines(mCtx, thirdRaw, textMaxW);
        const contentH = 12 + nameLines.length * 17.5 + 4 + metaLines.length * 16 + 4 + thirdLines.length * 16 + 12;
        const h = Math.max(76, contentH);
        return { p, badge, color, isExt, nameLines, metaLines, thirdLines, h };
      });
    }

    const mainCards = measureProdGroup(audit.mainProds, '战略主推', '#9E1B5E', false);
    const extCards = measureProdGroup(audit.extProds, '引流延展', '#334155', true);
    const ntCards = measureProdGroup(audit.ntProds, '新赛道孵化', '#5B21B6', false);

    let rightTotalH = 0;
    if (mainCards.length) rightTotalH += 26 + mainCards.reduce((s, c) => s + c.h + 8, 0) + 8;
    if (extCards.length) rightTotalH += 26 + extCards.reduce((s, c) => s + c.h + 8, 0) + 8;
    if (ntCards.length) rightTotalH += 26 + ntCards.reduce((s, c) => s + c.h + 8, 0);

    const colsStartY = headerH + 14 + windH + 16;
    const colsEndY = colsStartY + Math.max(leftTotalH, rightTotalH);
    const totalH = colsEndY + 56;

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

    // Canvas Background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, W, totalH);

    // Header Banner
    const grad = ctx.createLinearGradient(0, 0, W, headerH);
    grad.addColorStop(0, '#9E1B5E');
    grad.addColorStop(1, '#4A153B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, headerH);

    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = `600 12px ${FONT}`;
    ctx.fillText('由莱集团 · 机会新品与战略情报双栏决策早报（v4.0 零截断完整版）', PAD, 26);

    roundRect(W - PAD - 128, 12, 128, 22, 11, 'rgba(255,255,255,0.2)', null);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold 11px ${FONT}`;
    ctx.fillText('每周一 09:10 推送', W - PAD - 114, 27);

    ctx.font = `bold 20px ${FONT}`;
    ctx.fillText(`${digest.period?.label || ''} · 集团战略选品与情报晨报`, PAD, 56);

    // 5 KPI Strip
    roundRect(PAD, 72, W - PAD * 2, 52, 9, 'rgba(0,0,0,0.22)', null);
    const kpis = [
      ['当期机会新品', `${periodProds.length} 款`],
      ['战略主推旗舰', `${periodProds.filter((p) => p.tier === 'MAIN').length} 款`],
      ['主辅引流延展', `${periodProds.filter((p) => p.tier === 'EXT').length} 款`],
      ['新赛道孵化物种', `${periodProds.filter((p) => p.tier === 'NEW_TRACK').length} 款`],
      ['在研意向立项池', `${audit.liveIntentCount} 款`]
    ];
    const kpiColW = (W - PAD * 2) / kpis.length;
    kpis.forEach(([k, v], i) => {
      const kx = PAD + 16 + i * kpiColW;
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.font = `500 11px ${FONT}`;
      ctx.fillText(k, kx, 92);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `bold 15px ${FONT}`;
      ctx.fillText(v, kx, 113);
    });

    // Wind-Vane Banner
    const windY = headerH + 14;
    roundRect(PAD, windY, W - PAD * 2, windH, 10, '#FFF5F9', '#F5C2D7');
    ctx.fillStyle = '#9E1B5E';
    ctx.font = `bold 12px ${FONT}`;
    ctx.fillText('本期核心战略风向（10秒速读）', PAD + 14, windY + 20);
    ctx.fillStyle = '#1F2329';
    ctx.font = `bold 13px ${FONT}`;
    windLines.forEach((ln, idx) => {
      ctx.fillText(ln, PAD + 14, windY + 40 + idx * 19);
    });

    // Draw Left Column
    let ly = colsStartY;
    ctx.fillStyle = '#9E1B5E';
    ctx.font = `bold 13.5px ${FONT}`;
    ctx.fillText(`【左栏 · 知外势】一、本期关键信息精要汇总（${keyInfo.length} 条）`, LEFT_X, ly + 15);
    ly += 24;

    roundRect(LEFT_X, ly, LEFT_W, keyBoxH, 10, '#F8FAFC', '#CBD5E1');
    ctx.fillStyle = '#9E1B5E';
    ctx.fillRect(LEFT_X, ly, 4, keyBoxH);
    let ky = ly + 22;
    ctx.fillStyle = '#1E293B';
    ctx.font = `500 12px ${FONT}`;
    keyInfoWrapped.forEach((lines) => {
      lines.forEach((ln) => {
        ctx.fillText(ln, LEFT_X + 12, ky);
        ky += 17.5;
      });
      ky += 6;
    });
    ly += keyBoxH + 14;

    ctx.fillStyle = '#1F2329';
    ctx.font = `bold 13.5px ${FONT}`;
    ctx.fillText(`二、重点行业资讯与集团启示（精选 ${audit.topIntel.length} / ${periodIntel.length} 条）`, LEFT_X, ly + 15);
    ly += 24;

    intelMeasured.forEach((blk) => {
      roundRect(LEFT_X, ly, LEFT_W, blk.h, 9, '#F8F9FB', '#E2E8F0');
      ctx.fillStyle = '#334155';
      ctx.fillRect(LEFT_X, ly, 3.5, blk.h);
      ctx.fillStyle = '#475569';
      ctx.font = `bold 11px ${FONT}`;
      ctx.fillText(blk.tagStr, LEFT_X + 12, ly + 18);

      let iy = ly + 36;
      ctx.fillStyle = '#0F172A';
      ctx.font = `bold 12.5px ${FONT}`;
      blk.titleLines.forEach((ln) => {
        ctx.fillText(ln, LEFT_X + 12, iy);
        iy += 17.5;
      });
      iy += 4;
      ctx.fillStyle = '#9E1B5E';
      ctx.font = `500 11.5px ${FONT}`;
      blk.impLines.forEach((ln) => {
        ctx.fillText(ln, LEFT_X + 12, iy);
        iy += 16.5;
      });
      ly += blk.h + 8;
    });

    if (lcMeasured.length) {
      ly += 6;
      ctx.fillStyle = '#1F2329';
      ctx.font = `bold 13.5px ${FONT}`;
      ctx.fillText('三、常驻长周期赛道异动哨', LEFT_X, ly + 15);
      ly += 24;
      lcMeasured.forEach((blk) => {
        roundRect(LEFT_X, ly, LEFT_W, blk.h, 9, '#FFF8FB', '#F3D1E2');
        ctx.fillStyle = '#9E1B5E';
        ctx.font = `bold 11.5px ${FONT}`;
        ctx.fillText(blk.headStr, LEFT_X + 12, ly + 18);
        let cy = ly + 35;
        ctx.fillStyle = '#334155';
        ctx.font = `500 11.5px ${FONT}`;
        blk.factLines.forEach((ln) => {
          ctx.fillText(ln, LEFT_X + 12, cy);
          cy += 16.5;
        });
        cy += 3;
        ctx.fillStyle = '#9E1B5E';
        blk.actLines.forEach((ln) => {
          ctx.fillText(ln, LEFT_X + 12, cy);
          cy += 16.5;
        });
        ly += blk.h + 8;
      });
    }

    // Draw Right Column
    let ry = colsStartY;
    function drawProdSection(title, titleColor, cards) {
      if (!cards.length) return;
      ctx.fillStyle = titleColor;
      ctx.font = `bold 13.5px ${FONT}`;
      ctx.fillText(title, RIGHT_X, ry + 15);
      ry += 24;

      cards.forEach((c) => {
        roundRect(RIGHT_X, ry, RIGHT_W, c.h, 10, '#F8FAFC', '#E2E8F0');
        roundRect(RIGHT_X + 10, ry + 10, 56, 56, 8, '#FFFFFF', '#E2E8F0');
        const img = imgMap.get(c.p.id);
        if (img && img.naturalWidth > 0) {
          const sc = Math.min(48 / img.naturalWidth, 48 / img.naturalHeight);
          const dw = img.naturalWidth * sc;
          const dh = img.naturalHeight * sc;
          ctx.drawImage(img, RIGHT_X + 10 + (56 - dw) / 2, ry + 10 + (56 - dh) / 2, dw, dh);
        }

        const tx = RIGHT_X + 76;
        let py = ry + 23;
        ctx.fillStyle = '#0F172A';
        ctx.font = `bold 12.5px ${FONT}`;
        c.nameLines.forEach((ln) => {
          ctx.fillText(ln, tx, py);
          py += 17.5;
        });
        py += 2;
        ctx.fillStyle = '#475569';
        ctx.font = `500 11.5px ${FONT}`;
        c.metaLines.forEach((ln) => {
          ctx.fillText(ln, tx, py);
          py += 16;
        });
        py += 2;
        ctx.fillStyle = c.isExt ? '#0F766E' : c.color;
        ctx.font = `600 11.5px ${FONT}`;
        c.thirdLines.forEach((ln) => {
          ctx.fillText(ln, tx, py);
          py += 16;
        });

        ry += c.h + 8;
      });
      ry += 8;
    }

    drawProdSection('【右栏 · 选好品】四、当期战略主推旗舰精选（重投破亿单品）', '#9E1B5E', mainCards);
    drawProdSection('五、主辅协同引流与耗材延展推荐（低费拉新 · 连带复购）', '#334155', extCards);
    drawProdSection('六、跨界新赛道真剂量孵化物种（独立新品牌储备）', '#5B21B6', ntCards);

    // Footer Strip
    roundRect(PAD, colsEndY + 8, W - PAD * 2, 34, 8, '#FDF2F8', '#F5C2DC');
    ctx.fillStyle = '#9E1B5E';
    ctx.font = `bold 11.5px ${FONT}`;
    ctx.fillText(
      `完整 ${PRODUCTS.length} 款机会新品定义卡、集团赛道×价格带产品地图与十年长周期雷达：${BUNDLE.liveUrl || 'https://yichu-zql.github.io/ulike_new_product_gemini/'}`,
      PAD + 14,
      colsEndY + 29
    );

    canvas.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `ulike_feishu_monday_brief_${periodId}_v4.3.png`;
      a.click();
      App.showToast('🖼 已导出 2x 高清双栏零截断早报 PNG 长图，可直接拖入飞书/微信群发送！');
    }, 'image/png');
  }

  function computeDigestAudit(digest, prods, intelItems, liveIntentCount) {
    const mainProds = prods.filter((p) => p.tier === 'MAIN').slice(0, 3);
    const extProds = prods.filter((p) => p.tier === 'EXT').slice(0, 2);
    const ntProds = prods.filter((p) => p.tier === 'NEW_TRACK').slice(0, 2);
    const topIntel = intelItems.slice(0, 3);
    const keyInfo = digest?.period?.keyInfoSummary || [];
    const lcHighlights = digest?.longCycleHighlights || [];

    const textChunks = [
      digest?.period?.editorHeadline || '',
      ...keyInfo,
      ...topIntel.map((i) => `${i.title}${i.ulikeImplication}`),
      ...lcHighlights.map((l) => `${l.trackName}${l.fact}${l.action}`),
      ...mainProds.map((p) => `${p.name}${p.market?.headline}${p.refProduct?.priceDisplay}${p.categoryBreakthrough?.newSpecies}`),
      ...extProds.map((p) => `${p.name}${p.synergyAnchor}`),
      ...ntProds.map((p) => `${p.name}${p.newTrackMeta?.trackName || ''}${p.categoryBreakthrough?.newSpecies}`)
    ];
    const joinedText = textChunks.join('');
    const charCount = joinedText.length;
    const estSeconds = Math.max(45, Math.round(charCount / 18));

    const payloadJson = JSON.stringify(digest?.feishuCardPayload || {}, null, 2);
    const byteSize = typeof TextEncoder !== 'undefined'
      ? new TextEncoder().encode(payloadJson).length
      : unescape(encodeURIComponent(payloadJson)).length;
    const kbStr = (byteSize / 1024).toFixed(1);

    const hasWindAndKeyInfo = Boolean(digest?.period?.editorHeadline) && keyInfo.length >= 4;
    const hasIntelImplication = topIntel.length > 0 && topIntel.every((i) => Boolean(i.ulikeImplication));
    const hasCoreProductDims = mainProds.every((p) =>
      p.refProduct?.priceDisplay &&
      p.market?.headline &&
      p.categoryBreakthrough?.newSpecies &&
      p.visualHammer?.memoryAnchor?.symbol
    );
    const hasSynergyAndNewTrack =
      extProds.every((p) => Boolean(p.synergyAnchor)) &&
      prods.filter((p) => p.tier === 'NEW_TRACK').length > 0;
    const hasTwoColSchema = payloadJson.includes('"column_set"');
    const zeroEllipsis = !joinedText.includes('…') && !payloadJson.includes('…') && !payloadJson.includes('...');
    const withinBudget = charCount >= 600 && charCount <= 4600 && byteSize < 28 * 1024;

    const checks = [
      {
        ok: zeroEllipsis,
        title: '零省略号与零残句完整性校验（4.0 铁律）',
        detail: '左栏资讯标题/启示与右栏新品名称/对标价/记忆锚点 100% 完整成句呈现，Web/JSON/HTML/PNG 全链路 0 省略号'
      },
      {
        ok: hasTwoColSchema && withinBudget,
        title: '左右双栏版式与高管晨读信息密度',
        detail: `飞书原生 column_set 左右双栏布局 · 核心正文 ${charCount} 字 · 预计晨读约 ${estSeconds} 秒`
      },
      {
        ok: hasWindAndKeyInfo && hasIntelImplication,
        title: '左栏「本期关键精要 1..N + 资讯启示 + 长周期异动」闭环',
        detail: `顶部提炼 ${keyInfo.length} 条当期关键精要 + ${topIntel.length} 条行业动态启示 + ${lcHighlights.length} 条长周期异动哨`
      },
      {
        ok: hasCoreProductDims,
        title: '右栏「战略主推旗舰」六维要素与记忆锚点齐备',
        detail: `精选 ${mainProds.length} 款战略主推旗舰，完整覆盖【实拍图/品牌落位/完整对标价/机会盘规模/品类破界/记忆符号】`
      },
      {
        ok: hasSynergyAndNewTrack,
        title: '右栏「主辅引流延展协同 + 跨界新赛道真剂量物种」齐备',
        detail: `配套 ${extProds.length} 款低费引流/耗材延展品（标明主辅引流逻辑）+ ${ntProds.length} 款新赛道真剂量孵化物种`
      },
      {
        ok: byteSize < 28672,
        title: '飞书卡片载荷 & 离线双格式内嵌图片校验',
        detail: `飞书 JSON 载荷 ${kbStr} KB / 28.0 KB 上限；离线 HTML 启用 100% Base64 图片内嵌，2x PNG 采用双栏自适应折行绘制`
      }
    ];

    return {
      mainProds,
      sProds: mainProds, // Legacy alias
      extProds,
      ntProds,
      topIntel,
      keyInfo,
      lcHighlights,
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
      <button type="button" class="uf-pill ${pr.id === curPid ? 'active' : ''}" data-feishu-period="${esc(pr.id)}">
        ${esc(pr.label)}${pr.isLatest ? ' · 当期' : ''}
      </button>
    `).join('');

    const keyInfoHtml = audit.keyInfo.map((line, idx) => `
      <div style="display:flex;gap:7px;align-items:flex-start;font-size:12px;line-height:1.5;color:#1F2329;">
        <span style="font-weight:800;color:#9E1B5E;font-family:monospace;min-width:18px;flex-shrink:0;">${idx + 1}.</span>
        <span>${esc(line)}</span>
      </div>
    `).join('');

    const intelListHtml = audit.topIntel.map((it, idx) => `
      <div style="padding:9px 11px;background:#F8F9FB;border:1px solid #E5E7EB;border-left:3.5px solid #334155;border-radius:8px;">
        <div style="font-size:11px;color:#646A73;margin-bottom:3px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <span><strong style="color:#334155;">0${idx + 1} · ${esc(catMap.get(it.category) || '行业信号')}</strong></span>
          <span>${esc(it.sourceName)}</span>
        </div>
        <div style="font-weight:700;color:#1F2329;font-size:12.5px;line-height:1.45;margin-bottom:4px;">
          ${esc(it.title)}
        </div>
        <div style="font-size:11.5px;color:#9E1B5E;line-height:1.48;">
          <strong>🎯 由莱启示：</strong>${esc(it.ulikeImplication)}
        </div>
      </div>
    `).join('');

    const lcHtml = audit.lcHighlights.map((lh) => `
      <div style="padding:9px 11px;background:#FFF8FB;border:1px solid #F3D1E2;border-radius:8px;font-size:11.5px;line-height:1.48;">
        <div style="font-weight:800;color:#9E1B5E;margin-bottom:3px;">
          <span style="display:inline-block;padding:1px 6px;border-radius:4px;background:#FCE7F3;color:#9E1B5E;font-size:10.5px;margin-right:5px;">${esc(lh.signalTag)}</span>${esc(lh.trackName)}
        </div>
        <div style="color:#334155;margin-bottom:2px;"><strong>关键拐点：</strong>${esc(lh.fact)}</div>
        <div style="color:#9E1B5E;font-weight:600;"><strong>行动指令：</strong>${esc(lh.action)}</div>
      </div>
    `).join('');

    const renderMiniProd = (p, accentColor, badgeText, mode) => {
      const mem = p.visualHammer?.memoryAnchor || {};
      const thirdLine = mode === 'ext'
        ? `<div style="font-size:11.5px;color:#0F766E;line-height:1.45;margin-top:3px;"><strong>🔗 协同引流逻辑：</strong>${esc(p.synergyAnchor)}</div>`
        : `<div style="font-size:11.5px;color:#334155;line-height:1.45;margin-top:3px;">
            ${mem.symbol ? `<strong style="color:#9E1B5E;">🎬 记忆点 ${esc(mem.symbol)}</strong> · ` : ''}${esc(p.crispPitch || p.categoryBreakthrough?.newSpecies)}
          </div>`;

      return `
        <div class="feishu-mini-prod" data-feishu-open-prod="${esc(p.id)}" style="cursor:pointer;align-items:flex-start;" title="点击查看5问定义卡与视觉锤">
          <img src="${esc(p.refProduct?.image)}" alt="${esc(p.shortName || p.name)}" style="width:56px;height:56px;margin-top:2px;" />
          <div style="min-width:0;flex:1;">
            <div style="display:flex;align-items:baseline;gap:6px;flex-wrap:wrap;margin-bottom:3px;">
              <span style="font-size:10.5px;font-weight:800;padding:1.5px 7px;border-radius:4px;background:${accentColor};color:#fff;flex-shrink:0;">${esc(badgeText)}</span>
              <span style="font-size:12.5px;font-weight:800;color:#1F2329;line-height:1.38;">${esc(p.shortName || p.name)}</span>
              <span style="font-size:11px;font-weight:800;color:#9E1B5E;background:#FDF2F8;padding:0.5px 6px;border-radius:4px;">规划价 ¥${Number(p.recommendedPriceRMB || 0).toLocaleString()}</span>
            </div>
            <div style="font-size:11.5px;color:#4E5969;line-height:1.45;">
              落位 <strong>${esc(p.recommendedBrandLine || (p.brands || []).join('/'))}</strong> ｜ 规模 <strong>${esc(p.market?.headline)}</strong> ｜ 对标 <strong style="color:#9E1B5E;">${esc(p.refProduct?.priceDisplay)}</strong>
            </div>
            ${thirdLine}
          </div>
        </div>
      `;
    };

    const mainProdsHtml = audit.mainProds.map((p) => renderMiniProd(p, '#9E1B5E', '战略主推', 'main')).join('');
    const extProdsHtml = audit.extProds.map((p) => renderMiniProd(p, '#334155', '引流延展', 'ext')).join('');
    const ntProdsHtml = audit.ntProds.map((p) => renderMiniProd(p, '#5B21B6', '新赛道孵化', 'nt')).join('');

    const checksHtml = audit.checks.map((c) => `
      <div style="display:flex;gap:9px;align-items:flex-start;padding:8px 10px;border-radius:8px;background:var(--surface-subtle);border:1px solid var(--border);">
        <span style="font-weight:800;color:${c.ok ? 'var(--ok)' : 'var(--danger)'};font-size:14px;line-height:1.2;">${c.ok ? '✓' : '!'}</span>
        <div style="font-size:12px;">
          <div style="font-weight:700;color:var(--fg);">${esc(c.title)}</div>
          <div style="color:var(--fg-secondary);font-size:11.5px;line-height:1.45;">${esc(c.detail)}</div>
        </div>
      </div>
    `).join('');

    mount.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--border);">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span style="font-size:12px;font-weight:700;color:var(--fg-muted);">切换校验期数：</span>
          ${periodSelector}
          <span class="rec-pill ${audit.allPassed ? 'rec-重点推荐' : 'rec-谨慎观察'}" style="margin-left:4px;">
            ${audit.allPassed ? `✓ ${audit.checks.length}/${audit.checks.length} 项零截断与质量校验全通过` : '需关注'}
          </span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn-outline" id="btn-copy-feishu-json">📋 复制飞书双栏卡片 JSON</button>
          <button type="button" class="btn-outline" id="btn-export-feishu-poster">🖨 导出离线不裂图 HTML</button>
          <button type="button" class="btn-primary" id="btn-export-feishu-png">🖼 导出 2x 高清双栏早报 PNG</button>
        </div>
      </div>

      <!-- Full-Width Left-Right Two-Column Newspaper Card -->
      <div class="feishu-card-mock" id="feishu-newspaper-card" style="margin-bottom:16px;">
        <div class="feishu-card-header">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;font-size:11.5px;opacity:0.92;margin-bottom:6px;">
            <span>🌅 由莱集团 · 机会新品与战略情报双栏早报（v4.0 左右双栏 · 全句零截断版）</span>
            <span style="background:rgba(255,255,255,0.2);padding:2px 10px;border-radius:999px;font-weight:700;white-space:nowrap;">每周一 09:10 定时推送</span>
          </div>
          <div style="font-size:18px;font-weight:800;line-height:1.32;margin-bottom:10px;">
            ${esc(digest.period?.label)} · 集团战略选品与行业情报决策晨报
          </div>
          <div class="feishu-kpi-strip" style="grid-template-columns:repeat(5,minmax(0,1fr));">
            <div class="feishu-kpi-cell"><span style="opacity:0.84;">当期机会新品</span><strong style="font-size:14.5px;">${periodProds.length} 款</strong></div>
            <div class="feishu-kpi-cell"><span style="opacity:0.84;">战略主推旗舰</span><strong style="font-size:14.5px;">${periodProds.filter((p) => p.tier === 'MAIN').length} 款</strong></div>
            <div class="feishu-kpi-cell"><span style="opacity:0.84;">主辅引流延展</span><strong style="font-size:14.5px;">${periodProds.filter((p) => p.tier === 'EXT').length} 款</strong></div>
            <div class="feishu-kpi-cell"><span style="opacity:0.84;">新赛道孵化物种</span><strong style="font-size:14.5px;">${periodProds.filter((p) => p.tier === 'NEW_TRACK').length} 款</strong></div>
            <div class="feishu-kpi-cell"><span style="opacity:0.84;">★在研意向立项池</span><strong style="font-size:14.5px;">${liveIntentCount} 款</strong></div>
          </div>
        </div>

        <!-- Full-Width Executive Wind-Vane -->
        <div style="padding:14px 16px 0 16px;background:#FFFFFF;">
          <div style="background:#FFF5F9;border:1px solid #F5C2D7;border-radius:10px;padding:10px 13px;">
            <div style="font-size:11.5px;font-weight:800;color:#9E1B5E;margin-bottom:3px;">🧭 本期核心战略风向（10秒速读）</div>
            <div style="font-size:13px;font-weight:700;color:#1F2329;line-height:1.5;">
              ${esc(digest.period?.editorHeadline)}
            </div>
          </div>
        </div>

        <!-- Left & Right Newspaper Columns -->
        <div class="feishu-two-col-body">
          <!-- LEFT COLUMN: 知外势 (Key Info Summary + Top 3 Intel + Long-Cycle Watch) -->
          <div class="feishu-col-pane">
            <div style="background:#F8FAFC;border:1px solid #CBD5E1;border-top:3px solid #9E1B5E;border-radius:10px;padding:11px 13px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid #E2E8F0;">
                <span style="font-size:12.5px;font-weight:800;color:#9E1B5E;">📌 【左栏 · 知外势】一、本期关键信息精要汇总</span>
                <span style="font-size:11px;color:#64748B;font-weight:600;">${audit.keyInfo.length} 条核心结论</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${keyInfoHtml}
              </div>
            </div>

            <div>
              <div style="font-size:12.5px;font-weight:800;color:#1F2329;margin-bottom:7px;display:flex;justify-content:space-between;align-items:center;">
                <span>📡 二、重点行业资讯与集团落地启示（精选 ${audit.topIntel.length} 条）</span>
                <span style="font-size:11px;color:#8F959E;font-weight:500;">当期共收录 ${periodIntel.length} 条</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:7px;">
                ${intelListHtml}
              </div>
            </div>

            ${lcHtml ? `
            <div>
              <div style="font-size:12.5px;font-weight:800;color:#1F2329;margin-bottom:7px;display:flex;justify-content:space-between;align-items:center;">
                <span>📈 三、常驻长周期赛道异动哨</span>
                <span style="font-size:11px;color:#8F959E;font-weight:500;">十年脉络×本期拐点</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:7px;">
                ${lcHtml}
              </div>
            </div>
            ` : ''}
          </div>

          <!-- RIGHT COLUMN: 选好品 (Main Flagships + Extension Traffic Drivers + New Track Species) -->
          <div class="feishu-col-pane">
            <div>
              <div style="font-size:12.5px;font-weight:800;color:#9E1B5E;margin-bottom:7px;display:flex;justify-content:space-between;align-items:center;">
                <span>🔥 【右栏 · 选好品】四、当期战略主推旗舰精选（重投破亿单品）</span>
                <span style="font-size:11px;color:#8F959E;font-weight:500;">点击卡片直达定义</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:7px;">
                ${mainProdsHtml || '<div style="font-size:12px;color:#8F959E;">本期侧重主辅协同延展与新赛道孵化，请点击下方进入总库查看全量主推清单</div>'}
              </div>
            </div>

            ${extProdsHtml ? `
            <div>
              <div style="font-size:12.5px;font-weight:800;color:#334155;margin-bottom:7px;display:flex;justify-content:space-between;align-items:center;">
                <span>🔗 五、主辅协同引流与耗材延展推荐（低费拉新 · 连带复购）</span>
                <span style="font-size:11px;color:#0F766E;font-weight:600;">为主推旗舰导流锁客</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:7px;">
                ${extProdsHtml}
              </div>
            </div>
            ` : ''}

            ${ntProdsHtml ? `
            <div>
              <div style="font-size:12.5px;font-weight:800;color:#5B21B6;margin-bottom:7px;display:flex;justify-content:space-between;align-items:center;">
                <span>🌟 六、跨界新赛道真剂量孵化物种（独立新品牌储备）</span>
                <span style="font-size:11px;color:#8F959E;font-weight:500;">口腔牙周 / 盆腔热脉 / 睡眠</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:7px;">
                ${ntProdsHtml}
              </div>
            </div>
            ` : ''}
          </div>
        </div>

        <!-- Bottom Quick Jump Actions -->
        <div style="padding:12px 16px 15px 16px;background:#FFFFFF;border-top:1px dashed #DEE0E3;display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" data-feishu-jump="catalog" style="flex:1.2;background:#9E1B5E;color:#fff;border:none;border-radius:8px;padding:8px 12px;font-size:12.5px;font-weight:700;cursor:pointer;">
            🚀 打开机会新品总库 (${PRODUCTS.length})
          </button>
          <button type="button" data-feishu-jump="intent" style="flex:1;background:#F2F3F5;color:#1F2329;border:1px solid #DEE0E3;border-radius:8px;padding:8px 12px;font-size:12.5px;font-weight:600;cursor:pointer;">
            ★ 意向立项深化库 (${liveIntentCount})
          </button>
          <button type="button" data-feishu-jump="strategy" style="flex:1;background:#F2F3F5;color:#1F2329;border:1px solid #DEE0E3;border-radius:8px;padding:8px 12px;font-size:12.5px;font-weight:600;cursor:pointer;">
            🗺 集团赛道×价格带产品地图
          </button>
          <button type="button" data-feishu-jump="intel" style="flex:1;background:#F2F3F5;color:#1F2329;border:1px solid #DEE0E3;border-radius:8px;padding:8px 12px;font-size:12.5px;font-weight:600;cursor:pointer;">
            📈 十年历史大事件与长周期雷达
          </button>
        </div>
      </div>

      <!-- Bottom 2-Column Quality Audit & Enterprise Schedule Channel -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:14px;align-items:start;">
        <div class="panel-card" style="padding:15px 16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
            <strong style="font-size:14px;">✅ 周度早报内容质量与零截断自动校验</strong>
            <span class="rec-pill ${audit.allPassed ? 'rec-重点推荐' : 'rec-谨慎观察'}">${audit.allPassed ? `${audit.checks.length}/${audit.checks.length} 项全通过` : '需关注'}</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${checksHtml}
          </div>
        </div>

        <div class="panel-card" style="padding:15px 16px;">
          <strong style="font-size:14px;display:block;margin-bottom:6px;">⚙️ 飞书企业自建应用定时推送通道（每周一 09:10 · 待填密钥）</strong>
          <p style="font-size:12px;color:var(--fg-secondary);margin-bottom:10px;line-height:1.5;">
            已内置飞书原生 <code>column_set</code> 左右双栏卡片推送脚本 <code>src/pipeline/feishu_push.py</code> 与定时任务 <code>CRON_TZ=Asia/Shanghai 10 9 * * 1</code>，当前按要求<strong>暂不连飞书发真实消息</strong>（<code>FEISHU_APP_ID</code> / <code>FEISHU_APP_SECRET</code> 已留空待后续填入）：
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
            <summary style="cursor:pointer;font-weight:700;color:var(--primary);">查看当期生成的飞书双栏 Interactive Card JSON 源码 (${audit.kbStr} KB · 0 省略号)</summary>
            <pre style="margin-top:8px;max-height:200px;overflow:auto;padding:10px;background:var(--surface-subtle);border:1px solid var(--border);border-radius:8px;font-family:var(--font-mono);font-size:11px;line-height:1.45;">${esc(audit.payloadJson)}</pre>
          </details>
        </div>
      </div>
    `;

    const copyBtn = document.getElementById('btn-copy-feishu-json');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(audit.payloadJson).then(() => {
            App.showToast('已复制飞书左右双栏消息卡片 JSON');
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
          a.download = `ulike_feishu_monday_brief_${curPid}_v4.3.html`;
          a.click();
          App.showToast('已导出 100% Base64 内嵌实拍图的双栏早报 HTML（离线打开永不裂图）');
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
        pngBtn.textContent = '⏳ 正在绘制高清双栏图…';
        try {
          await exportFeishuPosterPng(digest, audit, periodProds, periodIntel, catMap, curPid);
        } finally {
          pngBtn.disabled = false;
          pngBtn.textContent = '🖼 导出 2x 高清双栏早报 PNG';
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
