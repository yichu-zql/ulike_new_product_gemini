/* ==========================================================================
   Ulike Hub v6.1 — Shared Reusable Components:
   1. Floating Collectible PPT-Faithful 《产品概念卡》 (Clean unified naming, 100% consumer voice)
   2. Action-Contrast Interactive 《营销可视化视觉锤》 (Real 16:9 Photo + Vector Callouts +
      Draggable Before/After Curtain + 3-Beat Clickable Storyboard + Lightbox Zoom, Zero Video UI)
   3. Standalone Concept Card Modal (for Iteration Tree directions & Custom Drafts) & Image Lightbox
   ========================================================================== */
(function (global) {
  'use strict';

  const App = global.UlikeApp;
  const { esc, state } = App;

  function highlightRedNumbers(text) {
    return esc(text || '').replace(
      /([+-]?\d+(?:\.\d+)?(?:%|℃|倍|x|mm|ml|mg|nm|分钟|秒|小时|周|天|\+))/gi,
      '<span class="ppt-red-num">$1</span>'
    );
  }

  /**
   * Universal structured multi-point formatter:
   * Detects ①②③④, 1. 2. 3., multi-step → chains, ｜ multi-dimension clauses, or 2+ ； clauses
   * and renders ultra-compact hanging-indent lines (zero run-on walls of text).
   */
  function formatStructuredPoints(rawText, opts) {
    const options = opts || {};
    const str = String(rawText || '').trim();
    if (!str) return '';
    const renderTxt = (s) => (options.highlight && App.highlightMatch ? App.highlightMatch(s) : esc(s));

    let items = [];
    if (/[①②③④⑤]/.test(str)) {
      const parts = str.split(/(?=[①②③④⑤])/).map((s) => s.trim()).filter(Boolean);
      if (parts.length >= 2) {
        items = parts.map((p) => {
          const m = p.match(/^([①②③④⑤])\s*(.*)$/);
          const body = (m ? m[2] : p).replace(/[；;。]+$/, '').trim();
          return { badge: m ? m[1] : '·', body };
        });
      }
    }
    if (!items.length && /(?:^|[\s；;])[1-5][\.、]\s*/.test(str) && str.includes('2')) {
      const parts = str.split(/(?:^|[\s；;]+)(?=[1-5][\.、]\s*)/).map((s) => s.trim()).filter(Boolean);
      if (parts.length >= 2) {
        items = parts.map((p, idx) => {
          const m = p.match(/^([1-5])[\.、]\s*(.*)$/);
          const body = (m ? m[2] : p).replace(/\s*→\s*$/, '').replace(/[；;]+$/, '').trim();
          return { badge: m ? `0${m[1]}` : `0${idx + 1}`, body };
        });
      }
    }
    if (!items.length && (str.match(/→/g) || []).length >= 2) {
      const parts = str.split(/\s*→\s*/).map((s) => s.replace(/^\d+[\.、]\s*/, '').trim()).filter(Boolean);
      if (parts.length >= 2) {
        items = parts.map((body, idx) => ({ badge: `0${idx + 1}`, body }));
      }
    }
    if (!items.length && /[｜|]/.test(str)) {
      const parts = str.split(/\s*[｜|]\s*/).map((s) => s.trim()).filter(Boolean);
      if (parts.length >= 2) {
        items = parts.map((body) => ({ badge: '•', body }));
      }
    }
    if (!items.length && (str.match(/；/g) || []).length >= 2 && !/[（(][^）)]*；/.test(str)) {
      const parts = str.split(/\s*；\s*/).map((s) => s.trim()).filter(Boolean);
      if (parts.length >= 2 && parts.every((p) => p.length >= 5)) {
        items = parts.map((body) => ({ badge: '•', body }));
      }
    }

    if (items.length < 2) {
      return renderTxt(str);
    }
    return `
      <div class="pt-stack ${options.grid2 ? 'is-grid2' : ''}">
        ${items.map((it) => `
          <div class="pt-line">
            <span class="pt-badge ${it.badge === '•' ? 'is-dot' : ''}">${esc(it.badge)}</span>
            <span class="pt-body">${renderTxt(it.body)}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  /**
   * Renders the single unified elevated floating collectible 《产品概念卡》.
   * Accepts either a full catalog Product object OR a standalone direction/draft ConceptCard object.
   */
  function renderFloatingConceptCard(source, opts) {
    const options = opts || {};
    const isProduct = Boolean(source && source.conceptCard);
    const cc = isProduct ? (source.conceptCard || {}) : (source || {});
    const edit = (isProduct && state.prdEdits && state.prdEdits[source.id]) ? state.prdEdits[source.id] : {};
    const isEditing = Boolean(options.isEditing && isProduct);

    const aName = edit.a_name || cc.a_name || (source && (source.shortName || source.name)) || '未命名新品';
    const bSlogan = edit.b_slogan || cc.b_slogan || '';
    const dClaim = edit.d_coreClaim || cc.d_coreClaim || '';
    const eUsage = edit.e_usageFreq || cc.e_usageFreq || '居家日常顺手使用 · 每次 3–5 分钟';
    const fCaption = cc.f_formCaption || `${(source && (source.primaryBrand || source.brand)) || '由莱'}专属人体工学形态`;
    const jZero = edit.j_zeroBurden || cc.j_zeroBurden || '0 繁琐步骤、0 额外负担，安全安心每天愿意顺手坚持。';

    const photoSrc = isProduct
      ? (source.refProduct?.image || '')
      : (cc.image || '');
    const exp = isProduct
      ? (source.explodedDiagram || {})
      : (cc.explodedDiagram || {});
    const expImg = exp.image || photoSrc;
    const expCallouts = (exp.callouts || []).slice(0, 4);
    const pillars = (cc.rtbPillars || []).slice(0, 3);
    const statThemes = ['fc-st-rose', 'fc-st-teal', 'fc-st-indigo'];
    const tagText = options.cornerBadge || '✨ 悬浮收藏级 · 产品概念卡';

    return `
      <article class="fc-float-card ${options.compact ? 'is-compact' : ''} ${options.sideBySide ? 'is-side-split' : ''}" aria-label="产品概念卡">
        <div class="fc-top-eyebrow">
          <span class="fc-eyebrow-brand">${esc(isProduct ? `${source.primaryBrand} · ${source.subCategory || ''}` : `${cc.brand || '由莱'} · ${cc.directionTag || '迭代升级概念'}`)}</span>
          <span class="fc-corner-pill">${esc(tagText)}</span>
        </div>

        <div class="fc-ppt-grid">
          <!-- Left Column: Exact PPT Vertical Flow -->
          <div class="fc-ppt-left">
            <div class="fc-title-block">
              ${isEditing
                ? `<input type="text" class="f-select fc-edit-inp" data-prd-field="a_name" data-prd-id="${esc(source.id)}" value="${esc(aName)}" aria-label="编辑产品名称" />`
                : `<h3 class="fc-title">${esc(aName)}</h3>`}
              ${isEditing
                ? `<input type="text" class="f-select fc-edit-inp" data-prd-field="b_slogan" data-prd-id="${esc(source.id)}" value="${esc(bSlogan)}" style="margin-top:6px;" aria-label="编辑核心口号" />`
                : `<div class="fc-slogan">「${esc(bSlogan)}」</div>`}
            </div>

            <div class="fc-insight-box">
              <div class="fc-insight-h">${esc(cc.c_insightTitle || '直击老方案的真实痛点')}</div>
              <div class="fc-insight-pain">${esc(cc.c_oldPain || '')}</div>
              <div class="fc-insight-solve">${esc(cc.c_solution || '')}</div>
            </div>

            <div class="fc-claim-box">
              ${isEditing
                ? `<textarea rows="2" class="f-select fc-edit-inp" data-prd-field="d_coreClaim" data-prd-id="${esc(source.id)}" aria-label="编辑核心承诺">${esc(dClaim)}</textarea>`
                : highlightRedNumbers(dClaim)}
            </div>

            <div class="fc-usage-strip">
              <strong class="fc-usage-h">使用方式与频次：</strong>
              <span class="fc-usage-body">${esc(String(eUsage).replace(/\s*\n+\s*/g, ' · '))}</span>
            </div>

            <div class="fc-vis-box">
              <div class="fc-vis-pair">
                <button type="button" class="fc-vis-thumb" data-lightbox-src="${esc(photoSrc)}" data-lightbox-title="${esc(aName)} · 产品实拍形态" data-lightbox-cap="${esc(fCaption)}">
                  <img src="${esc(photoSrc)}" alt="${esc(aName)}实拍形态" loading="lazy" />
                </button>
                <button type="button" class="fc-vis-thumb" data-lightbox-src="${esc(expImg)}" data-lightbox-title="${esc(aName)} · ${esc(exp.title || '工业结构拆解图')}" data-lightbox-cap="${esc(expCallouts.map((c) => `${c.num}${c.part}：${c.spec}`).join(' ｜ '))}">
                  <img src="${esc(expImg)}" alt="${esc(exp.title || '工业结构拆解图')}" loading="lazy" />
                </button>
              </div>
              <div class="fc-vis-caps">
                <span>产品实拍形态</span>
                <span style="color:var(--primary);">工业结构拆解 ⤢</span>
              </div>
              ${expCallouts.length ? `
                <div class="fc-exp-legend">
                  ${expCallouts.map((c) => `<span><b>${esc(c.num)}</b> ${esc(c.part)}</span>`).join('')}
                </div>
              ` : ''}
            </div>
          </div>

          <!-- Right Column: Exact PPT 1 / 2 / 3 Quantified RTB Pillars + 4. Zero-Burden -->
          <div class="fc-ppt-right">
            ${pillars.map((pl, idx) => `
              <div class="fc-rtb-row">
                <div class="fc-rtb-text">
                  <div class="fc-rtb-title">${esc(String(pl.title || '').match(/^\d/) ? pl.title : `${idx + 1}. ${pl.title || ''}`)}</div>
                  <div class="fc-rtb-desc">${highlightRedNumbers(pl.desc || '')}</div>
                </div>
                <div class="fc-stat-tile ${statThemes[idx % 3]}">
                  <strong>${esc(pl.statBig || '')}</strong>
                  <span>${esc(pl.statLabel || '')}</span>
                </div>
              </div>
            `).join('')}

            <div class="fc-zero-strip">
              <span class="fc-zero-ic" aria-hidden="true">🛡️</span>
              <span>4. 零负担安心承诺：${highlightRedNumbers(jZero)}</span>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  /**
   * Renders the full interactive 16:9 Before/After Curtain + 3-Beat Storyboard stage
   * (used inside the full-screen Visual Hammer Contrast Modal).
   */
  function renderVisualHammerInteractiveStage(item, opts) {
    const options = opts || {};
    const vh = item.visualHammer || {};
    const mem = vh.memoryAnchor || {};
    const comp = vh.comparison || {};
    const imgSrc = vh.image || item.refProduct?.image || '';
    const beats = (comp.beats && comp.beats.length === 3) ? comp.beats : [
      { time: '0s', label: '痛点对照', focus: 'left', text: vh.threeSecHook || '直观呈现传统方式的痛点与局限。' },
      { time: '3s', label: '同条件实证', focus: 'center', text: mem.vividAnalogy || '同条件控制变量对比瞬间差异。' },
      { time: '10s', label: '肉眼反差结论', focus: 'right', text: vh.liveExperiment || '左右对比一眼验证核心功效。' }
    ];
    const uid = `vh-${item.id}-${options.context || 'modal'}`;
    const leftSpot = comp.leftSpot || { x: 28, y: 46 };
    const rightSpot = comp.rightSpot || { x: 72, y: 52 };

    return `
      <div class="vh-v61-card is-modal-stage" data-vh-widget="${esc(uid)}" data-vh-pos="50" data-vh-focus="center">
        <div class="vh-v61-stage" data-vh-stage="1" style="--vh-split:50%;">
          <img src="${esc(imgSrc)}" alt="${esc(item.shortName)}营销可视化实证对比图" draggable="false" />
          <div class="vh-veil vh-veil-left" aria-hidden="true"></div>
          <div class="vh-veil vh-veil-right" aria-hidden="true"></div>

          <div class="vh-curtain-line" data-vh-handle="1" role="slider" tabindex="0" aria-label="拖拽对比左右对照组与实证效果" aria-valuemin="10" aria-valuemax="90" aria-valuenow="50">
            <span class="vh-curtain-knob">◀ 拖拽对比 ▶</span>
          </div>

          <div class="vh-ov-badge vh-ov-left">${esc(comp.leftTitle || '✕ 传统对照')}</div>
          <div class="vh-ov-badge vh-ov-right">${esc(comp.rightTitle || '✓ 我方实证')}</div>

          <span class="vh-hotspot vh-spot-l" style="left:${leftSpot.x}%;top:${leftSpot.y}%;" aria-hidden="true"></span>
          <span class="vh-hotspot vh-spot-r" style="left:${rightSpot.x}%;top:${rightSpot.y}%;" aria-hidden="true"></span>

          <div class="vh-ov-cap vh-cap-l">${esc(comp.leftCaption || '')}</div>
          <div class="vh-ov-cap vh-cap-r">${esc(comp.rightCaption || '')}</div>
        </div>

        <div class="vh-v61-beats" role="group" aria-label="三拍分镜互动演示">
          ${beats.map((b, idx) => `
            <button type="button" class="vh-beat-btn ${idx === 1 ? 'active' : ''}" data-vh-beat="${esc(b.focus)}" data-vh-idx="${idx}">
              <span class="vh-beat-tag">${idx === 1 ? '▶ ' : ''}${esc(b.time)} · ${esc(b.label)}</span>
              <span class="vh-beat-text">${esc(b.text)}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  /**
   * Compact Thumbnail Card for inline embedding inside 1-Screen-1-Product, Intent Module 02, and Drawer!
   * Takes minimal space (zero giant half-screen banner!) while 1 click opens the full interactive drag-contrast modal.
   */
  function renderVisualHammerWidget(item, opts) {
    const options = opts || {};
    if (options.fullStage) {
      return renderVisualHammerInteractiveStage(item, options);
    }
    const vh = item.visualHammer || {};
    const mem = vh.memoryAnchor || {};
    const comp = vh.comparison || {};
    const imgSrc = vh.image || item.refProduct?.image || '';
    const leftLbl = String(comp.leftTitle || '对照组').replace(/^[✕×]\s*/, '');
    const rightLbl = String(comp.rightTitle || '实证组').replace(/^[✓✔]\s*/, '');
    const maxLen = options.context === 'dossier' ? 54 : 86;
    const rawShort = String(mem.vividAnalogy || vh.threeSecHook || vh.liveExperiment || '').replace(/^【.*?】/, '').trim();
    const firstClause = rawShort.split(/(?<=[。！？!?；;])/)[0].trim() || rawShort;
    const conciseProof = firstClause.length <= maxLen ? firstClause : `${rawShort.slice(0, maxLen)}（点击看完整实证与分镜）`;
    const cleanHook = String(vh.hookTitle || '').replace(/^[「」]+|[「」]+$/g, '').trim();
    const expText = (cleanHook && !conciseProof.includes(cleanHook) && options.context !== 'dossier')
      ? `${cleanHook}：${conciseProof}`
      : conciseProof;

    return `
      <div class="vh-v61-card vh-mini-strip ${options.context === 'intent' ? 'is-intent-mini' : ''}" data-open-vh-modal="${esc(item.id)}" role="button" tabindex="0" title="点击放大交互式同条件实证对比与3拍分镜">
        <div class="vh-mini-thumb">
          <img src="${esc(imgSrc)}" alt="${esc(item.shortName)}同条件实证对比小图" loading="lazy" />
          <span class="vh-mini-splitline" aria-hidden="true"></span>
          <span class="vh-mini-zoom">放大拖拽对比 ⤢</span>
        </div>
        <div class="vh-mini-info">
          <div class="vh-mini-top">
            <span class="vh-v61-pill">🎬 实证视觉锤</span>
            <strong class="vh-mini-title">${esc(mem.symbol || item.shortName)}</strong>
          </div>
          <div class="vh-mini-vs">同条件对照：<span>${esc(leftLbl)}</span> <em>VS</em> <strong>${esc(rightLbl)}</strong></div>
          <div class="vh-mini-desc">${esc(expText)}</div>
        </div>
      </div>
    `;
  }

  function setVisualHammerPosition(widgetEl, pct, focusMode) {
    if (!widgetEl) return;
    const clamped = Math.max(12, Math.min(88, Math.round(pct)));
    const stage = widgetEl.querySelector('[data-vh-stage]');
    const handle = widgetEl.querySelector('[data-vh-handle]');
    if (stage) stage.style.setProperty('--vh-split', `${clamped}%`);
    if (handle) handle.setAttribute('aria-valuenow', String(clamped));
    widgetEl.setAttribute('data-vh-pos', String(clamped));
    const mode = focusMode || (clamped > 62 ? 'left' : (clamped < 38 ? 'right' : 'center'));
    widgetEl.setAttribute('data-vh-focus', mode);
    widgetEl.querySelectorAll('[data-vh-beat]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-vh-beat') === mode);
    });
  }

  function bindVisualHammerInteractions() {
    if (typeof document === 'undefined' || typeof document.addEventListener !== 'function' || global.__vhBound) return;
    global.__vhBound = true;

    let draggingWidget = null;

    function updateFromClientX(clientX) {
      if (!draggingWidget) return;
      const stage = draggingWidget.querySelector('[data-vh-stage]');
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setVisualHammerPosition(draggingWidget, pct, null);
    }

    document.addEventListener('pointerdown', (e) => {
      const stage = e.target.closest('[data-vh-stage]');
      if (!stage) return;
      const widget = stage.closest('[data-vh-widget]');
      if (!widget) return;
      e.preventDefault();
      draggingWidget = widget;
      widget.classList.add('is-dragging');
      updateFromClientX(e.clientX);
    });

    document.addEventListener('pointermove', (e) => {
      if (!draggingWidget) return;
      updateFromClientX(e.clientX);
    });

    const stopDrag = () => {
      if (!draggingWidget) return;
      draggingWidget.classList.remove('is-dragging');
      draggingWidget = null;
    };
    document.addEventListener('pointerup', stopDrag);
    document.addEventListener('pointercancel', stopDrag);

    document.addEventListener('click', (e) => {
      const beatBtn = e.target.closest('[data-vh-beat]');
      if (beatBtn) {
        const widget = beatBtn.closest('[data-vh-widget]');
        const focus = beatBtn.getAttribute('data-vh-beat') || 'center';
        const targetPct = focus === 'left' ? 76 : (focus === 'right' ? 24 : 50);
        setVisualHammerPosition(widget, targetPct, focus);
        return;
      }

      const vhModalTrigger = e.target.closest('[data-open-vh-modal]');
      if (vhModalTrigger) {
        e.stopPropagation();
        openVisualHammerModal(vhModalTrigger.getAttribute('data-open-vh-modal'));
        return;
      }

      const lbTrigger = e.target.closest('[data-lightbox-src]');
      if (lbTrigger) {
        e.stopPropagation();
        openLightboxImage(
          lbTrigger.getAttribute('data-lightbox-src'),
          lbTrigger.getAttribute('data-lightbox-title') || '高清实景大图',
          lbTrigger.getAttribute('data-lightbox-cap') || ''
        );
        return;
      }

      if (e.target.closest('#vh-lightbox-close') || e.target.id === 'vh-lightbox-backdrop') {
        closeLightboxImage();
        return;
      }

      if (e.target.closest('#standalone-concept-close') || e.target.id === 'standalone-concept-backdrop') {
        closeStandaloneConceptModal();
        return;
      }
    });
  }

  function ensureOverlaysExist() {
    if (typeof document === 'undefined') return;
    if (!document.getElementById('vh-lightbox-backdrop')) {
      const lb = document.createElement('div');
      lb.id = 'vh-lightbox-backdrop';
      lb.className = 'modal-backdrop';
      lb.innerHTML = `
        <div class="modal-box vh-lightbox-box" role="dialog" aria-modal="true" aria-label="高清大图预览">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px;">
            <strong id="vh-lightbox-title" style="font-size:15px;color:var(--fg);"></strong>
            <button type="button" class="btn-outline" id="vh-lightbox-close">✕ 关闭 (Esc)</button>
          </div>
          <div class="vh-lightbox-imgwrap" id="vh-lightbox-imgwrap"><img id="vh-lightbox-img" src="" alt="" /></div>
          <div id="vh-lightbox-interactive-mount" style="display:none;"></div>
          <div id="vh-lightbox-cap" style="font-size:12.5px;color:var(--fg-secondary);margin-top:10px;line-height:1.5;"></div>
        </div>
      `;
      document.body.appendChild(lb);
    }

    if (!document.getElementById('standalone-concept-backdrop')) {
      const sc = document.createElement('div');
      sc.id = 'standalone-concept-backdrop';
      sc.className = 'modal-backdrop';
      sc.innerHTML = `
        <div class="modal-box" role="dialog" aria-modal="true" aria-label="独立升级产品概念卡" style="max-width:1120px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px;flex-wrap:wrap;">
            <div>
              <strong id="standalone-concept-title" style="font-size:16px;font-weight:900;color:var(--fg);"></strong>
              <div id="standalone-concept-sub" style="font-size:12px;color:var(--fg-muted);margin-top:2px;"></div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <span id="standalone-concept-jump-slot"></span>
              <button type="button" class="btn-outline" id="standalone-concept-close">✕ 关闭</button>
            </div>
          </div>
          <div id="standalone-concept-mount"></div>
        </div>
      `;
      document.body.appendChild(sc);
    }
  }

  function openLightboxImage(src, title, caption) {
    ensureOverlaysExist();
    const bd = document.getElementById('vh-lightbox-backdrop');
    if (!bd) return;
    const imgWrap = document.getElementById('vh-lightbox-imgwrap');
    const interMount = document.getElementById('vh-lightbox-interactive-mount');
    if (imgWrap) imgWrap.style.display = 'flex';
    if (interMount) {
      interMount.style.display = 'none';
      interMount.innerHTML = '';
    }
    document.getElementById('vh-lightbox-img').src = src || '';
    document.getElementById('vh-lightbox-title').textContent = title || '高清实景大图';
    document.getElementById('vh-lightbox-cap').textContent = caption || '';
    bd.classList.add('open');
  }

  function openVisualHammerModal(productId) {
    ensureOverlaysExist();
    const bd = document.getElementById('vh-lightbox-backdrop');
    const item = App.PRODUCT_MAP && App.PRODUCT_MAP.get(productId);
    if (!bd || !item) return;
    const imgWrap = document.getElementById('vh-lightbox-imgwrap');
    const interMount = document.getElementById('vh-lightbox-interactive-mount');
    if (imgWrap) imgWrap.style.display = 'none';
    if (interMount) {
      interMount.style.display = 'block';
      interMount.innerHTML = renderVisualHammerInteractiveStage(item, { context: 'modal' });
    }
    const mem = item.visualHammer?.memoryAnchor || {};
    document.getElementById('vh-lightbox-title').textContent = `🎬 ${item.shortName || item.name} · 同条件实证对比视觉锤（${mem.symbol || ''}）`;
    document.getElementById('vh-lightbox-cap').textContent = item.visualHammer?.liveExperiment || mem.vividAnalogy || '';
    bd.classList.add('open');
  }

  function closeLightboxImage() {
    document.getElementById('vh-lightbox-backdrop')?.classList.remove('open');
  }

  function openStandaloneConceptModal(cardData) {
    ensureOverlaysExist();
    const bd = document.getElementById('standalone-concept-backdrop');
    if (!bd || !cardData) return;
    document.getElementById('standalone-concept-title').textContent = `${cardData.a_name} · 专属产品概念卡`;
    document.getElementById('standalone-concept-sub').textContent =
      `基于「${cardData.sourceTreeName || ''}」的 ${cardData.directionTag || '专属升级方向'} ｜ 规划价 ${cardData.priceLabel || ''}（${cardData.priceNote || ''}）`;

    const jumpSlot = document.getElementById('standalone-concept-jump-slot');
    if (jumpSlot) {
      jumpSlot.innerHTML = cardData.linkedCatalogId && App.PRODUCT_MAP && App.PRODUCT_MAP.has(cardData.linkedCatalogId)
        ? `<button type="button" class="btn-primary" data-open-optA="${esc(cardData.linkedCatalogId)}" onclick="document.getElementById('standalone-concept-backdrop').classList.remove('open')" style="padding:5px 11px;font-size:12px;">打开总库一屏一品 →</button>`
        : '';
    }
    document.getElementById('standalone-concept-mount').innerHTML = renderFloatingConceptCard(cardData, {
      cornerBadge: '✨ 独立升级方向 · 专属产品概念卡'
    });
    bd.classList.add('open');
  }

  function closeStandaloneConceptModal() {
    document.getElementById('standalone-concept-backdrop')?.classList.remove('open');
  }

  bindVisualHammerInteractions();

  App.highlightRedNumbers = highlightRedNumbers;
  App.formatStructuredPoints = formatStructuredPoints;
  App.renderFloatingConceptCard = renderFloatingConceptCard;
  App.renderVisualHammerWidget = renderVisualHammerWidget;
  App.setVisualHammerPosition = setVisualHammerPosition;
  App.openLightboxImage = openLightboxImage;
  App.openVisualHammerModal = openVisualHammerModal;
  App.closeLightboxImage = closeLightboxImage;
  App.openStandaloneConceptModal = openStandaloneConceptModal;
  App.closeStandaloneConceptModal = closeStandaloneConceptModal;
})(typeof window !== 'undefined' ? window : globalThis);
