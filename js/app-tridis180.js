/**
 * ============================================================================
 * UI CONTROLLER — NHÁNH 2.0: FAM TRIDIS™ 180 (HỆ THỐNG BỘ DAO 1 - 2 - 3)
 * ============================================================================
 * Cô lập 100% với Nhánh 1.0 (SPEEDCRYO).
 * Hiển thị:
 *  - Mô phỏng 3D thực tế 6 góc nhìn với ghim định vị 1 (Vàng), 2 (Hồng), 3 (Xanh lá)
 *  - Sơ đồ mặt cắt xếp chồng trục Dao 2 (Dao khoanh + Vòng đệm + Chêm nhỏ + Lược)
 *  - Bảng kiểm đếm BOM, phân tích chuyển đổi dùng chung 10↔20 mm, Pre-Run Audit & SOP
 * ============================================================================
 */

window.Tridis180App = (function () {
  'use strict';

  const DB = window.TRIDIS180_DB;
  const ENG = window.Tridis180Engine;
  const $ = (id) => document.getElementById(id);

  let initialized = false;
  let selectedSizeMm = 10;
  let activeView3DId = 'closeup-123';
  let activeSopMode = 'disassembly';
  const sopCheckedState = {
    disassembly: new Set(),
    assembly: new Set(),
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // -------------------- 1. MÔ PHỎNG 3D VỊ TRÍ DAO 1 (VÀNG) - 2 (HỒNG) - 3 (XANH LÁ) --------------------
  function render3DStage(containerId, kit, viewId, auditObj) {
    const el = $(containerId);
    if (!el || !kit) return;

    const view = DB.views3D.find((v) => v.id === viewId) || DB.views3D[0];
    const fmt = ENG.fmt;
    const hl = auditObj ? auditObj.posHighlights : { 1: false, 2: false, 3: false };

    if (!view.hasColorPins) {
      el.innerHTML = `
        <div class="tridis-3d-stage">
          <img class="tridis-3d-plain-img" src="${view.src}" alt="${escapeHtml(view.title)}" />
          <div class="tridis-3d-caption">
            <span>📷 ${escapeHtml(view.title)}</span>
            <span style="font-family:var(--mono);color:#38bdf8;">Bộ đang chọn: ${kit.label}</span>
          </div>
        </div>
      `;
      return;
    }

    const [vw, vh] = view.viewBox;
    const cardW = 328;
    const cardH = 82;

    const posSpecs = {
      1: {
        num: '1',
        title: '1 • DAO 1 (VÀNG) & MIẾNG CHÊM',
        line1: `${kit.dao1.grooves} rãnh × ${fmt(kit.dao1.grooveWidthMm)} mm (FAM ${kit.dao1.famPartNo})`,
        line2: auditObj
          ? auditObj.checks.dao1.msg
          : `Miếng chêm góc: ${fmt(kit.dao1.shimThicknessMm)} mm (${kit.dao1.shimPartNo})`,
        color: '#facc15',
        alert: !!hl[1],
      },
      2: {
        num: '2',
        title: '2 • DAO KHOANH (HỒNG)',
        line1: `${kit.dao2.knives} dao (${fmt(kit.dao2.knifeThicknessMm)}mm) • FAM ${kit.dao2.famAssemblyNo}`,
        line2: auditObj
          ? !auditObj.checks.comb.ok
            ? auditObj.checks.comb.msg
            : !auditObj.checks.wedge.ok
            ? auditObj.checks.wedge.msg
            : auditObj.checks.dao2.msg
          : `Lược ${kit.dao2.comb.pieceSizeMm}mm (${kit.dao2.comb.famPartNo}) • ${kit.dao2.comb.slots} khe`,
        color: '#FB9586',
        alert: !!hl[2],
      },
      3: {
        num: '3',
        title: '3 • DAO TRÁI KHẾ (XANH LÁ)',
        line1: `Khối ${kit.dao3.blades} cánh (FAM ${kit.dao3.famAssemblyNo})`,
        line2: auditObj ? auditObj.checks.dao3.msg : `Mặt bích 2 tấm (${kit.dao3.famFlangePartNo})`,
        color: '#4ade80',
        alert: !!hl[3],
      },
    };

    const calloutsSvg = [1, 2, 3]
      .map((n) => {
        const pin = view.pins[n];
        const info = posSpecs[n];
        const stroke = info.alert ? '#ff4d6d' : info.color;
        const cardFill = info.alert ? 'rgba(62, 8, 22, 0.93)' : 'rgba(6, 13, 26, 0.90)';
        const anchorX = pin.cardX + cardW;
        const anchorY = pin.cardY + cardH / 2;

        return `
          <g ${info.alert ? 'filter="url(#pinAlertGlow)" class="svg-neon-pulse"' : ''}>
            <!-- Đường dẫn chỉ thẳng vào vị trí màu trên mô hình 3D -->
            <polyline
              points="${anchorX},${anchorY} ${anchorX + 26},${anchorY} ${pin.targetX},${pin.targetY}"
              fill="none"
              stroke="#020617"
              stroke-width="4.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              opacity="0.7"
            />
            <polyline
              points="${anchorX},${anchorY} ${anchorX + 26},${anchorY} ${pin.targetX},${pin.targetY}"
              fill="none"
              stroke="${stroke}"
              stroke-width="2.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />

            <!-- Vòng tròn ghim số ngay trên chi tiết 3D -->
            <circle cx="${pin.targetX}" cy="${pin.targetY}" r="14" fill="rgba(2,6,23,0.88)" stroke="${stroke}" stroke-width="3" />
            <text x="${pin.targetX}" y="${pin.targetY + 5}" text-anchor="middle" fill="${stroke}" font-size="14" font-family="JetBrains Mono" font-weight="800">${info.num}</text>

            <!-- Thẻ thông số HUD góc trái không che cụm dao -->
            <rect x="${pin.cardX}" y="${pin.cardY}" width="${cardW}" height="${cardH}" rx="9" fill="${cardFill}" stroke="${stroke}" stroke-width="${info.alert ? 2.6 : 1.8}" />
            <circle cx="${pin.cardX + 20}" cy="${pin.cardY + 21}" r="11" fill="${stroke}" />
            <text x="${pin.cardX + 20}" y="${pin.cardY + 25}" text-anchor="middle" fill="#020617" font-size="12.5" font-family="JetBrains Mono" font-weight="800">${info.num}</text>
            <text x="${pin.cardX + 38}" y="${pin.cardY + 25}" fill="${stroke}" font-size="12" font-family="JetBrains Mono" font-weight="800">${escapeHtml(info.title)}${info.alert ? ' [!]' : ''}</text>
            <text x="${pin.cardX + 14}" y="${pin.cardY + 46}" fill="#f8fafc" font-size="12" font-family="JetBrains Mono" font-weight="700">${escapeHtml(info.line1)}</text>
            <text x="${pin.cardX + 14}" y="${pin.cardY + 64}" fill="${info.alert ? '#fda4af' : '#cbd5e1'}" font-size="11" font-family="Inter" font-weight="600">${escapeHtml(info.line2)}</text>
          </g>
        `;
      })
      .join('');

    el.innerHTML = `
      <div class="tridis-3d-stage">
        <svg class="tridis-3d-svg" viewBox="0 0 ${vw} ${vh}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeHtml(view.title)}">
          <defs>
            <filter id="pinAlertGlow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <image href="${view.src}" x="0" y="0" width="${vw}" height="${vh}" preserveAspectRatio="xMidYMid meet" />

          <!-- Thanh tiêu đề nổi góc phải trên (bảng màu cá nhân hóa #0672E1 + #FEFEFE + #FB9586) -->
          <rect x="${vw - 344}" y="14" width="326" height="36" rx="8" fill="#0672E1" stroke="#FB9586" stroke-width="2" />
          <text x="${vw - 181}" y="37" text-anchor="middle" fill="#FEFEFE" font-size="13.5" font-family="JetBrains Mono" font-weight="800">HẠT LỰU ${escapeHtml(kit.label)}</text>

          ${calloutsSvg}
        </svg>
        <div class="tridis-3d-caption">
          <span>🎯 ${escapeHtml(view.title)}</span>
          <span style="font-family:var(--mono);color:#fde047;">1=Vàng · <span style="color:#fb7185;">2=Hồng</span> · <span style="color:#4ade80;">3=Xanh lá</span></span>
        </div>
      </div>
    `;
  }

  // -------------------- 2. SƠ ĐỒ MẶT CẮT XẾP CHỒNG TRỤC DAO 2 (DAO KHOANH) --------------------
  function renderDao2StackSvg(containerId, plan) {
    const el = $(containerId);
    if (!el || !plan) return;

    const kit = plan.kit;
    const seq = plan.stackSequence;
    const fmt = ENG.fmt;
    const isLight =
      document.body.classList.contains('light-theme') ||
      (document.body.classList.contains('branch-theme-tridis') &&
        !document.body.classList.contains('tridis-dark-mode'));

    const bgPanel = isLight ? '#FEFEFE' : '#071122';
    const textMain = isLight ? '#0B1F3A' : '#FEFEFE';
    const textSub = isLight ? '#4D6B8E' : '#94a3b8';
    const shaftFill = isLight ? '#CBD5E1' : '#1e293b';
    const spacerFill = isLight ? '#94A3B8' : '#334155';
    const endRingFill = '#0672E1';
    const knifeFill = '#f43f5e';
    const shimFill = '#FB9586';
    const dao1Fill = '#eab308';

    const totalMm = plan.metrics.totalStackMm;
    const drawStartX = 90;
    const drawWidth = 700;
    const scale = drawWidth / Math.max(180, totalMm);

    let cursorX = drawStartX;
    const knifeCenters = [];
    const piecesSvg = seq
      .map((item) => {
        const w = Math.max(1.6, item.mm * scale);
        const x = cursorX;
        cursorX += w;

        if (item.type === 'knife') {
          knifeCenters.push(x + w / 2);
          return `<rect x="${x.toFixed(2)}" y="96" width="${w.toFixed(2)}" height="96" rx="1" fill="${knifeFill}" />`;
        }
        if (item.type === 'endRing') {
          return `<rect x="${x.toFixed(2)}" y="114" width="${w.toFixed(2)}" height="60" rx="2" fill="${endRingFill}" opacity="0.9" />`;
        }
        if (item.type === 'shim') {
          return `<rect x="${x.toFixed(2)}" y="118" width="${w.toFixed(2)}" height="52" rx="1" fill="${shimFill}" />`;
        }
        return `<rect x="${x.toFixed(2)}" y="122" width="${w.toFixed(2)}" height="44" rx="1" fill="${spacerFill}" stroke="${bgPanel}" stroke-width="0.6" />`;
      })
      .join('');

    // Vẽ thanh Dao 1 (Vàng) phía trên với đúng số rãnh (19 rãnh cho cả 10mm & 20mm!)
    let groovePositions = [];
    if (kit.sizeMm === 20 && knifeCenters.length >= 2) {
      // Bộ 20mm: 19 rãnh (có thêm 9 rãnh trung gian nằm ngay chỗ chêm nhỏ 2,2 mm!)
      for (let i = 0; i < knifeCenters.length; i++) {
        groovePositions.push(knifeCenters[i]);
        if (i < knifeCenters.length - 1) {
          groovePositions.push((knifeCenters[i] + knifeCenters[i + 1]) / 2);
        }
      }
    } else {
      groovePositions = knifeCenters.slice();
    }

    const dao1BarSvg = `
      <rect x="${drawStartX - 8}" y="54" width="${drawWidth + 16}" height="20" rx="4" fill="${dao1Fill}" opacity="0.9" />
      ${groovePositions
        .map(
          (gx) =>
            `<rect x="${(gx - 2.2).toFixed(2)}" y="64" width="4.4" height="11" fill="${bgPanel}" />`
        )
        .join('')}
    `;

    el.innerHTML = `
      <svg class="tunnel-svg" viewBox="0 0 880 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sơ đồ xếp chồng trục Dao 2 bộ ${kit.label}">
        <rect x="8" y="8" width="864" height="234" rx="9" fill="${bgPanel}" stroke="${isLight ? '#cbd5e1' : 'rgba(130,165,255,0.22)'}" />

        <!-- Tiêu đề Dao 1 + Miếng chêm góc đi kèm ở trên -->
        <text x="320" y="29" text-anchor="middle" fill="${isLight ? '#92400E' : '#fde047'}" font-size="11" font-family="JetBrains Mono" font-weight="800">
          1. DAO 1 (VÀNG): ${kit.dao1.grooves} RÃNH × ${fmt(kit.dao1.grooveWidthMm)} MM (FAM ${kit.dao1.famPartNo})
        </text>
        <rect x="572" y="13" width="286" height="24" rx="6" fill="rgba(251, 149, 134, 0.24)" stroke="#FB9586" stroke-width="1.4" />
        <text x="715" y="29" text-anchor="middle" fill="${isLight ? '#9A2417' : '#FB9586'}" font-size="10.5" font-family="JetBrains Mono" font-weight="800">
          MIẾNG CHÊM DAO 1: ${fmt(kit.dao1.shimThicknessMm)} MM (FAM ${kit.dao1.shimPartNo})
        </text>
        ${dao1BarSvg}

        <!-- Trục tâm Inox d25 -->
        <rect x="44" y="134" width="792" height="20" rx="4" fill="${shaftFill}" />
        <text x="66" y="148" text-anchor="middle" fill="${textSub}" font-size="9.5" font-family="JetBrains Mono" font-weight="700">d25</text>

        <!-- Toàn bộ các vòng xếp chồng theo đúng tỉ lệ thực -->
        ${piecesSvg}

        <!-- Chú thích công thức bước cắt & lược ở dưới -->
        <text x="440" y="212" text-anchor="middle" fill="${textMain}" font-size="11" font-family="JetBrains Mono" font-weight="700">
          CÔNG THỨC TRỤC DAO 2: ${escapeHtml(kit.dao2.gapFormulaLabel)} • CHÊM GÓC LƯỢC = ${fmt(kit.dao2.wedgeMm)} MM
        </text>

        <!-- Chú giải màu (Legend) -->
        <g transform="translate(105, 224)">
          <rect x="0" y="-8" width="10" height="10" rx="2" fill="${endRingFill}" />
          <text x="15" y="1" fill="${textSub}" font-size="10" font-family="Inter">Vòng đầu/cuối (${escapeHtml(kit.dao2.endRings.spec)})</text>

          <rect x="240" y="-8" width="10" height="10" rx="2" fill="${knifeFill}" />
          <text x="255" y="1" fill="${textSub}" font-size="10" font-family="Inter">${kit.dao2.knives} Dao tròn (${fmt(kit.dao2.knifeThicknessMm)}mm)</text>

          <rect x="425" y="-8" width="10" height="10" rx="2" fill="${spacerFill}" />
          <text x="440" y="1" fill="${textSub}" font-size="10" font-family="Inter">Vòng đệm (${fmt(kit.dao2.spacers[0].thicknessMm)}mm)</text>

          ${
            kit.sizeMm === 20
              ? `<rect x="575" y="-8" width="10" height="10" rx="2" fill="${shimFill}" />
                 <text x="590" y="1" fill="${shimFill}" font-size="10" font-family="Inter" font-weight="700">9 Chêm nhỏ Ø31 (2,2mm)</text>`
              : `<rect x="575" y="-8" width="10" height="10" rx="2" fill="#22c55e" />
                 <text x="590" y="1" fill="${textSub}" font-size="10" font-family="Inter">Dao 3: ${kit.dao3.blades} cánh</text>`
          }
        </g>
      </svg>
    `;
  }

  // -------------------- TAB 01: CẬP NHẬT CHỌN SIZE / MẶT HÀNG --------------------
  function renderSizePills() {
    const bar = $('trSizePillBar');
    if (!bar) return;
    bar.innerHTML = ENG.getAvailableSizes()
      .map(
        (sz) =>
          `<button type="button" class="size-pill-btn ${sz === selectedSizeMm ? 'active' : ''}" data-size-mm="${sz}">${sz}mm</button>`
      )
      .join('');

    bar.querySelectorAll('.size-pill-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedSizeMm = Number(btn.dataset.sizeMm);
        const match = ENG.getAllProducts().find((p) => p.sizeMm === selectedSizeMm);
        if ($('trProduct') && match) $('trProduct').value = match.id;
        renderSizePills();
        updateSelectTab();
      });
    });
  }

  function populateProductDropdown() {
    const sel = $('trProduct');
    if (!sel) return;
    const prevVal = sel.value || `dice-${selectedSizeMm}`;
    const prods = ENG.getAllProducts();
    sel.innerHTML = prods
      .map(
        (p) =>
          `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}</option>`
      )
      .join('');
    if ([...sel.options].some((o) => o.value === prevVal)) {
      sel.value = prevVal;
    } else {
      const match = prods.find((p) => p.sizeMm === selectedSizeMm);
      if (match) sel.value = match.id;
    }
  }

  function renderView3DTabs() {
    const wrap = $('trView3DTabs');
    if (!wrap) return;
    wrap.innerHTML = DB.views3D
      .map(
        (v) =>
          `<button type="button" class="view3d-tab-btn ${v.id === activeView3DId ? 'active' : ''}" data-view3d="${v.id}">${escapeHtml(v.shortLabel)}</button>`
      )
      .join('');
    wrap.querySelectorAll('.view3d-tab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        activeView3DId = b.dataset.view3d;
        renderView3DTabs();
        updateSelectTab();
      });
    });
  }

  function updateSelectTab() {
    if (!$('trProduct')) return;
    const prodId = $('trProduct').value;
    const plan = ENG.evaluateKitPlan({
      productId: prodId,
      sizeMm: selectedSizeMm,
      rawBlockMm: Number($('trRawBlockMm').value),
    });

    if (plan.sizeMm !== selectedSizeMm) {
      selectedSizeMm = plan.sizeMm;
      renderSizePills();
    }

    const kit = plan.kit;
    const fmt = ENG.fmt;
    const td = DB.toolDiagrams;

    $('trProductHint').textContent = plan.product
      ? `${plan.product.category} • ${plan.product.note}`
      : `Hạt lựu ${kit.label} (${kit.groupTag})`;

    $('trSpecTag').textContent = `Hạt lựu ${kit.label}`;
    $('trGroupTag').textContent = kit.groupTag;
    $('trStackTag').textContent = `Tổng chồng Dao 2: ${fmt(plan.metrics.totalStackMm)} mm`;

    // 1. Render 3D view
    render3DStage('trSelect3DWrap', kit, activeView3DId, null);

    // 2. Alerts
    $('trSelectAlerts').innerHTML = plan.alerts
      .map(
        (a) =>
          `<div class="alert-item ${a.level}"><strong>${escapeHtml(a.title)}:</strong> ${escapeHtml(a.detail)}</div>`
      )
      .join('');

    // 3. Three Blade Cards (1 Yellow + FAM Slicing & Shims, 2 Pink + FAM Circular, 3 Green + FAM Crosscut)
    const d1 = kit.dao1;
    const d2 = kit.dao2;
    const d3 = kit.dao3;
    $('trBladeCards').innerHTML = `
      <div class="blade-card stage-dao1">
        <div class="blade-stage-label">
          <span class="pos-color-pill pos-1">1 • MÀU VÀNG</span>
          <span>FAM ${escapeHtml(d1.famPartNo)}</span>
        </div>
        <div class="fam-tool-thumb-box">
          <div class="fam-tool-thumb-row">
            <img class="fam-tool-thumb-img" src="${td.dao1Slicing.src}" alt="Dao 1 nguyên khối FAM" />
            <img class="fam-tool-thumb-img" src="${td.dao1Shims.src}" alt="Miếng chêm góc Dao 1 FAM" />
          </div>
          <div class="fam-tool-thumb-cap">Trái: Dao 1 nguyên khối (Pos. 6) • Phải: Miếng chêm góc (Pos. 3) trên Giá đỡ 5–20mm (523.136)</div>
        </div>
        <div class="blade-code-main">${d1.grooves} rãnh × ${fmt(d1.grooveWidthMm)} mm</div>
        <div class="fam-shim-callout">
          <span>🧩 Miếng chêm Dao 1 (Pos. 3):</span>
          <span>${fmt(d1.shimThicknessMm)} mm • FAM ${escapeHtml(d1.shimPartNo)}</span>
        </div>
        <div class="blade-meta-row"><span>Tấm đệm cố định (Pos. 1)</span><strong>2,25 mm (406.480)</strong></div>
        <div class="blade-meta-row"><span>Khe mở góc chuẩn FAM</span><strong>0,6 – 0,8 mm</strong></div>
        <div class="blade-meta-row"><span>Liên thông bộ</span><strong>${d1.sharedWithSize ? `Dùng chung bộ ${d1.sharedWithSize} mm` : 'Riêng theo size'}</strong></div>
      </div>

      <div class="blade-card stage-dao2">
        <div class="blade-stage-label">
          <span class="pos-color-pill pos-2">2 • MÀU HỒNG</span>
          <span>FAM ${escapeHtml(d2.famAssemblyNo)}</span>
        </div>
        <div class="fam-tool-thumb-box">
          <img class="fam-tool-thumb-img" src="${td.dao2Circular.src}" alt="Trục Dao 2 Dao khoanh FAM" />
          <div class="fam-tool-thumb-cap">Dao tròn (7: ${escapeHtml(d2.famKnifePartNo)}) • Đệm (8) • Vòng đầu/cuối (9: ${escapeHtml(d2.endRings.famPartNo)}) • Đĩa nối (4: 400.690)</div>
        </div>
        <div class="blade-code-main">${d2.knives} dao × ${fmt(d2.knifeThicknessMm)} mm</div>
        <div class="blade-sub-name">${d2.spacers.map((s) => `${s.count}×${fmt(s.thicknessMm)}mm (${s.famPartNo})`).join(' + ')}</div>
        <div class="comb-lock-pill">🔒 Lược ${d2.comb.pieceSizeMm}mm (${escapeHtml(d2.comb.famPartNo)}) • ${d2.comb.slots} khe × ${fmt(d2.comb.slotWidthMm)}</div>
        <div class="blade-meta-row"><span>Vòng đầu &amp; cuối</span><strong>${escapeHtml(d2.endRings.spec)}</strong></div>
      </div>

      <div class="blade-card stage-dao3">
        <div class="blade-stage-label">
          <span class="pos-color-pill pos-3">3 • MÀU XANH LÁ</span>
          <span>FAM ${escapeHtml(d3.famAssemblyNo)}</span>
        </div>
        <div class="fam-tool-thumb-box">
          <img class="fam-tool-thumb-img" src="${td.dao3Crosscut.src}" alt="Khối Dao 3 Dao trái khế FAM" />
          <div class="fam-tool-thumb-cap">Thân 1 khối (1) • Mặt bích 2 tấm (2: ${escapeHtml(d3.famFlangePartNo)}) • Lưỡi dao cong (4: ${escapeHtml(d3.famKnifePartNo)})</div>
        </div>
        <div class="blade-code-main">${d3.blades} cánh</div>
        <div class="blade-sub-name">${escapeHtml(d3.desc)}</div>
        <div class="blade-meta-row"><span>Mã lưỡi cong (Pos. 4)</span><strong>FAM ${escapeHtml(d3.famKnifePartNo)} × ${d3.blades}</strong></div>
        <div class="blade-meta-row"><span>Mặt bích 2 tấm (Pos. 2)</span><strong>FAM ${escapeHtml(d3.famFlangePartNo)} × 2</strong></div>
      </div>
    `;

    // 4. Dao 2 Stack SVG + KPIs
    renderDao2StackSvg('trDao2StackSvg', plan);
    $('trKpiStrip').innerHTML = `
      <div class="kpi-box">
        <div class="kpi-label">Bước cắt trục Dao 2</div>
        <div class="kpi-val cyan">${fmt(plan.metrics.pitchMm)} mm</div>
        <div class="kpi-sub">Khớp chuẩn size ${kit.sizeMm} mm</div>
      </div>
      <div class="kpi-box">
        <div class="kpi-label">Tổng chiều dài chồng trục</div>
        <div class="kpi-val green">${fmt(plan.metrics.totalStackMm)} mm</div>
        <div class="kpi-sub">Bề rộng cắt: ${fmt(plan.metrics.spanMm)} mm</div>
      </div>
      <div class="kpi-box">
        <div class="kpi-label">Tổng chi tiết cụm Dao 2</div>
        <div class="kpi-val amber">${plan.metrics.totalDao2Pieces} món</div>
        <div class="kpi-sub">${d2.knives} dao + ${plan.metrics.totalSpacerPieces} đệm + 2 đầu + lược/chêm</div>
      </div>
      <div class="kpi-box ${plan.highlights.rawInput ? 'neon-alert-card' : ''}">
        <div class="kpi-label">Khối hàng đầu vào</div>
        <div class="kpi-val">${plan.rawBlockMm} mm</div>
        <div class="kpi-sub">Giới hạn buồng: ≤ 180 mm</div>
      </div>
    `;

    // 5. BOM Table
    const bomTbody = document.querySelector('#trBomTable tbody');
    if (bomTbody) {
      bomTbody.innerHTML = plan.bom
        .map((r) => {
          const pillCls = r.pos === 1 ? 'pos-1' : r.pos === 2 ? 'pos-2' : 'pos-3';
          return `
            <tr>
              <td><span class="pos-color-pill ${pillCls}">${escapeHtml(r.posBadge)}</span></td>
              <td style="text-align:left;font-family:var(--font);font-weight:700;color:var(--text-0);white-space:normal;">${escapeHtml(r.partName)}</td>
              <td style="font-weight:800;color:var(--cyan);">${escapeHtml(r.qty)}</td>
              <td style="color:var(--amber);font-weight:700;">${escapeHtml(r.spec)}</td>
              <td style="text-align:left;font-family:var(--font);font-size:11.5px;color:var(--text-2);white-space:normal;">${escapeHtml(r.note)}</td>
            </tr>
          `;
        })
        .join('');
    }

    // 6. Changeover Diff
    const prevSize = Number($('trPrevSize').value);
    const diff = ENG.compareChangeover(prevSize, kit.sizeMm);
    $('trChangeoverTimeTag').textContent = diff.sameSize
      ? 'Cùng Size (0 phút đổi dao)'
      : `Đổi ${diff.fromKit.sizeMm} → ${diff.toKit.sizeMm} mm (~${diff.estMinutes} phút)`;

    if (diff.sameSize) {
      $('trChangeoverDiff').innerHTML = `
        <div class="alert-item ok">
          <strong>Cùng bộ Size ${kit.label}:</strong> Không cần tháo đổi bất kỳ chi tiết nào trên 3 vị trí Dao 1 – Dao 2 – Dao 3.
        </div>
      `;
    } else {
      const keptHtml = diff.kept
        .map((k) => `<div class="kept-row">✅ <span>${escapeHtml(k)}</span></div>`)
        .join('');
      const changeHtml = diff.changes
        .map(
          (c) => `
          <div class="diff-row">
            <div><strong>${escapeHtml(c.part)}</strong></div>
            <div class="diff-arrow">${escapeHtml(c.from)} → ${escapeHtml(c.to)}</div>
          </div>
        `
        )
        .join('');
      $('trChangeoverDiff').innerHTML = `
        <div class="diff-list">
          ${keptHtml}
          ${changeHtml}
        </div>
      `;
    }
  }

  // -------------------- TAB 02: PRE-RUN AUDIT & SOP CHECKLIST --------------------
  function populateAuditDropdowns() {
    const sizes = DB.kits;
    const fmt = ENG.fmt;

    $('auditTargetSize').innerHTML = sizes
      .map((k) => `<option value="${k.sizeMm}">Bộ chuẩn Size ${k.label}</option>`)
      .join('');
    $('auditTargetSize').value = String(selectedSizeMm);

    $('auditInstDao1').innerHTML = sizes
      .map(
        (k) =>
          `<option value="${k.sizeMm}">${k.dao1.grooves} rãnh × ${fmt(k.dao1.grooveWidthMm)} mm (Bộ ${k.sizeMm} mm${k.dao1.sharedWithSize ? ' — chung ' + k.dao1.sharedWithSize + 'mm' : ''})</option>`
      )
      .join('');

    $('auditInstDao2').innerHTML = sizes
      .map(
        (k) =>
          `<option value="${k.sizeMm}">Chồng bộ ${k.sizeMm} mm (${k.dao2.knives} dao × ${fmt(k.dao2.knifeThicknessMm)} mm)</option>`
      )
      .join('');

    $('auditInstComb').innerHTML = sizes
      .map(
        (k) =>
          `<option value="${k.sizeMm}">Lược ${k.dao2.comb.pieceSizeMm} mm — ${k.dao2.comb.slots} khe × ${fmt(k.dao2.comb.slotWidthMm)} mm (Bộ ${k.sizeMm} mm)</option>`
      )
      .join('');

    const uniqueWedges = [...new Set(sizes.map((k) => k.dao2.wedgeMm))];
    $('auditInstWedge').innerHTML = uniqueWedges
      .map((w) => `<option value="${w}">Tấm chêm góc ${fmt(w)} mm</option>`)
      .join('');

    $('auditInstDao3').innerHTML = sizes
      .map((k) => `<option value="${k.sizeMm}">Khối ${k.dao3.blades} cánh (Bộ ${k.sizeMm} mm)</option>`)
      .join('');
  }

  function syncAuditToMatchingTarget() {
    const kit = ENG.getKit(Number($('auditTargetSize').value));
    $('auditInstDao1').value = String(kit.sizeMm);
    $('auditInstDao2').value = String(kit.sizeMm);
    $('auditInstComb').value = String(kit.sizeMm);
    $('auditInstWedge').value = String(kit.dao2.wedgeMm);
    $('auditInstDao3').value = String(kit.sizeMm);
    $('auditCounted').checked = true;
    $('auditHandTurn').checked = true;
    $('auditGuards').checked = true;
    updateAuditTab();
  }

  function loadAuditDemoError() {
    // Tình huống thực tế dễ nhầm nhất: chạy bộ 20 mm, giữ nguyên Dao 1 & Lược 10 mm (đúng!),
    // nhưng QUÊN đổi tấm chêm góc (vẫn để 1,25 mm thay vì 2,25 mm) và QUÊN đổi Dao 3 (vẫn để 26 cánh thay vì 13 cánh)!
    $('auditTargetSize').value = '20';
    $('auditInstDao1').value = '10';
    $('auditInstDao2').value = '20';
    $('auditInstComb').value = '10';
    $('auditInstWedge').value = '1.25';
    $('auditInstDao3').value = '10';
    $('auditCounted').checked = true;
    $('auditHandTurn').checked = false;
    $('auditGuards').checked = true;
    updateAuditTab();
  }

  function updateAuditTab() {
    if (!$('auditTargetSize')) return;
    const targetSize = Number($('auditTargetSize').value);
    const audit = ENG.auditInstalledKit(targetSize, {
      dao1SizeMm: Number($('auditInstDao1').value),
      dao2SizeMm: Number($('auditInstDao2').value),
      combSizeMm: Number($('auditInstComb').value),
      wedgeMm: Number($('auditInstWedge').value),
      dao3SizeMm: Number($('auditInstDao3').value),
      partsCounted: $('auditCounted').checked,
      handTurnChecked: $('auditHandTurn').checked,
      guardsClosed: $('auditGuards').checked,
    });

    render3DStage('trAudit3DWrap', audit.targetKit, 'closeup-123', audit);

    const tag = $('auditStatusTag');
    if (audit.canRun) {
      tag.textContent = '✓ ĐẠT CHUẨN CHẠY MÁY';
      tag.style.color = 'var(--green)';
      $('trAuditBanner').innerHTML = `
        <div class="status-banner ok">
          <div class="status-banner-title">✅ BỘ DAO 1 – 2 – 3 KHỚP 100% VỚI SIZE ${audit.targetKit.label}</div>
          <div style="font-size:12.5px;color:var(--text-1);">
            Đã kiểm chứng đồng bộ: Dao 1 (${escapeHtml(audit.checks.dao1.msg)}) • Dao 2 &amp; Lược/Chêm góc • Dao 3 (${audit.targetKit.dao3.blades} cánh) và đủ 3 chốt an toàn cơ khí.
          </div>
        </div>
      `;
      $('trAuditIssues').innerHTML = '';
    } else {
      tag.textContent = `⛔ CẤM CHẠY (${audit.issueCount} LỖI)`;
      tag.style.color = 'var(--neon-red-bright)';
      $('trAuditBanner').innerHTML = `
        <div class="status-banner danger neon-alert-card">
          <div class="status-banner-title">⛔ CẤM CẤP ĐIỆN KHỞI ĐỘNG — PHÁT HIỆN ${audit.issueCount} ĐIỂM LỆCH BỘ DAO / CHÊM!</div>
          <div style="font-size:12.5px;color:var(--text-0);">
            Xem vị trí báo đỏ nhấp nháy trên mô hình 3D phía trên và xử lý triệt để các mục dưới đây khi tủ điện vẫn khóa LOTO.
          </div>
        </div>
      `;
      $('trAuditIssues').innerHTML = audit.issues
        .map(
          (i) =>
            `<div class="alert-item ${i.level}"><strong>${escapeHtml(i.title)}</strong><br />${escapeHtml(i.detail)}</div>`
        )
        .join('');
    }
  }

  function renderSopChecklist() {
    const steps = DB.sopSteps[activeSopMode] || [];
    const checked = sopCheckedState[activeSopMode];

    $('btnSopDisassembly').classList.toggle('active', activeSopMode === 'disassembly');
    $('btnSopDisassembly').classList.toggle('disassembly-active', activeSopMode === 'disassembly');
    $('btnSopAssembly').classList.toggle('active', activeSopMode === 'assembly');

    const doneCount = checked.size;
    const pct = steps.length ? Math.round((doneCount / steps.length) * 100) : 0;
    $('sopProgressFill').style.width = `${pct}%`;
    $('sopProgressText').textContent =
      doneCount === steps.length && steps.length > 0
        ? `✅ Hoàn tất ${doneCount} / ${steps.length} bước!`
        : `${doneCount} / ${steps.length} bước hoàn tất (${pct}%)`;

    $('trSopChecklist').innerHTML = steps
      .map((s) => {
        const isDone = checked.has(s.step);
        const posPill =
          s.posRef === 1
            ? '<span class="pos-color-pill pos-1">1 • VÀNG (DAO 1)</span>'
            : s.posRef === 2
            ? '<span class="pos-color-pill pos-2">2 • HỒNG (DAO KHOANH)</span>'
            : s.posRef === 3
            ? '<span class="pos-color-pill pos-3">3 • XANH LÁ (DAO TRÁI KHẾ)</span>'
            : '';

        return `
          <label class="sop-step-card ${s.critical ? 'critical-step' : ''} ${isDone ? 'done' : ''}">
            <input type="checkbox" class="sop-checkbox" data-sop-step="${s.step}" ${isDone ? 'checked' : ''} />
            <div class="sop-step-body">
              <div class="sop-step-head">
                <span class="sop-step-num">BƯỚC 0${s.step}</span>
                ${posPill}
                <span class="sop-step-title">${escapeHtml(s.title)}</span>
                ${s.critical && !isDone ? '<span class="neon-badge">BẮT BUỘC</span>' : ''}
              </div>
              <div class="sop-step-detail">${escapeHtml(s.detail)}</div>
              <div class="sop-ppe-tag">🦺 Kiểm soát: ${escapeHtml(s.ppe)}</div>
            </div>
          </label>
        `;
      })
      .join('');

    $('trSopChecklist')
      .querySelectorAll('.sop-checkbox')
      .forEach((cb) => {
        cb.addEventListener('change', () => {
          const stepNum = Number(cb.dataset.sopStep);
          if (cb.checked) checked.add(stepNum);
          else checked.delete(stepNum);
          renderSopChecklist();
        });
      });
  }

  // -------------------- TAB 03: BẢNG TỔNG HỢP 7 BỘ DAO & QUẢN LÝ MẶT HÀNG --------------------
  function renderMatrixTable() {
    const tbody = document.querySelector('#trMatrixTable tbody');
    if (!tbody) return;
    const fmt = ENG.fmt;

    tbody.innerHTML = DB.kits
      .map((k) => {
        const stackMm = ENG.calcTotalStackMm(k);
        const spacerDesc = k.dao2.spacers
          .map((s) => `${s.count} vòng × ${fmt(s.thicknessMm)} mm`)
          .join('<br />+ ');
        return `
          <tr>
            <td><strong>${escapeHtml(k.label)}</strong></td>
            <td style="text-align:left;white-space:normal;">
              <strong class="dao1-cell-text">${k.dao1.grooves} rãnh × ${fmt(k.dao1.grooveWidthMm)} mm</strong>
              <div style="font-size:10.5px;color:var(--text-2);font-family:var(--mono);">FAM ${k.dao1.famPartNo} • Chêm ${fmt(k.dao1.shimThicknessMm)}mm (${k.dao1.shimPartNo})</div>
              ${k.dao1.sharedWithSize ? `<div style="font-size:10.5px;color:var(--cyan);font-family:var(--font);">Dùng chung bộ ${k.dao1.sharedWithSize} mm</div>` : ''}
            </td>
            <td style="text-align:left;white-space:normal;">
              <strong class="dao2-cell-text">${k.dao2.knives} dao × ${fmt(k.dao2.knifeThicknessMm)} mm</strong>
              <div style="font-size:11px;color:var(--text-2);">${spacerDesc}</div>
            </td>
            <td style="text-align:left;white-space:normal;font-size:11.5px;">${escapeHtml(k.dao2.endRings.spec)}</td>
            <td style="text-align:left;white-space:normal;">
              <div>Lược ${k.dao2.comb.pieceSizeMm} mm (${k.dao2.comb.slots} khe × ${fmt(k.dao2.comb.slotWidthMm)})</div>
              <strong style="color:var(--amber);">Chêm góc: ${fmt(k.dao2.wedgeMm)} mm</strong>
            </td>
            <td style="color:var(--green);font-weight:800;">${k.dao3.blades} cánh</td>
            <td>${fmt(stackMm)} mm</td>
            <td>
              <button type="button" class="matrix-apply-btn" data-pick-size="${k.sizeMm}">Xem bộ →</button>
            </td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll('.matrix-apply-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedSizeMm = Number(btn.dataset.pickSize);
        const match = ENG.getAllProducts().find((p) => p.sizeMm === selectedSizeMm);
        if ($('trProduct') && match) $('trProduct').value = match.id;
        renderSizePills();
        updateSelectTab();
        if (window.WordToolNav && typeof window.WordToolNav.switchTab === 'function') {
          window.WordToolNav.switchTab('tridis-select');
        }
      });
    });
  }

  function renderProductsTable() {
    const tbody = document.querySelector('#trProductsTable tbody');
    if (!tbody) return;
    const fmt = ENG.fmt;
    const prods = ENG.getAllProducts();

    tbody.innerHTML = prods
      .map((p) => {
        const k = ENG.getKit(p.sizeMm);
        return `
          <tr>
            <td>${escapeHtml(p.code)}</td>
            <td style="text-align:left;font-family:var(--font);font-weight:700;color:var(--text-0);white-space:normal;">${escapeHtml(p.name)}</td>
            <td><strong style="color:var(--cyan);">${escapeHtml(k.label)}</strong></td>
            <td style="font-size:11.5px;">D1:${k.dao1.grooves}r • D2:${k.dao2.knives}d/chêm ${fmt(k.dao2.wedgeMm)} • D3:${k.dao3.blades}c</td>
            <td style="text-align:left;font-family:var(--font);font-size:11.5px;color:var(--text-2);white-space:normal;">${escapeHtml(p.note || '')}</td>
            <td>
              <button type="button" class="matrix-apply-btn" data-run-prod="${escapeHtml(p.id)}">Chọn →</button>
              ${
                p.isCustom
                  ? `<button type="button" class="matrix-apply-btn" style="border-color:var(--neon-red);color:var(--neon-red-bright);margin-left:4px;" data-del-prod="${escapeHtml(p.id)}">✕</button>`
                  : ''
              }
            </td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll('[data-run-prod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.runProd;
        populateProductDropdown();
        $('trProduct').value = pid;
        updateSelectTab();
        if (window.WordToolNav && typeof window.WordToolNav.switchTab === 'function') {
          window.WordToolNav.switchTab('tridis-select');
        }
      });
    });

    tbody.querySelectorAll('[data-del-prod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ENG.removeCustomProduct(btn.dataset.delProd);
        populateProductDropdown();
        renderProductsTable();
      });
    });
  }

  function renderReferenceCards() {
    const m = DB.machine;
    $('trMachineSpecs').innerHTML = `
      <div class="spec-kv"><div class="spec-kv-label">Model &amp; Bề rộng trống</div><div class="spec-kv-val">${escapeHtml(m.modelCode)}</div></div>
      <div class="spec-kv"><div class="spec-kv-label">7 Bộ Size hạt lựu thực tế</div><div class="spec-kv-val" style="color:var(--green);">5 · 6 · 8 · 10 · 12 · 15 · 20 mm</div></div>
      <div class="spec-kv"><div class="spec-kv-label">Nhóm dao tròn mỏng 1,0 mm</div><div class="spec-kv-val">Size 5, 6, 8 mm (Rãnh 2,4 mm)</div></div>
      <div class="spec-kv"><div class="spec-kv-label">Nhóm dao tròn dày 2,2 mm</div><div class="spec-kv-val">Size 10, 12, 15, 20 mm (Rãnh 4,0 mm)</div></div>
      <div class="spec-kv"><div class="spec-kv-label">Liên thông đặc biệt 10 ↔ 20 mm</div><div class="spec-kv-val" style="color:var(--amber);">Chung Dao 1 (19r) + Lược 10 + 18 đệm 7,8</div></div>
      <div class="spec-kv"><div class="spec-kv-label">Bộ giá đỡ gắn lược</div><div class="spec-kv-val">Tấm cắt 5 – 20 mm (Theo máy)</div></div>
    `;

    $('trSafetyPoints').innerHTML = m.safetyPoints
      .map(
        (sp) =>
          `<div class="alert-item ${sp.level === 'danger' ? 'neon-warn' : sp.level}"><strong>[${escapeHtml(sp.code)}] ${escapeHtml(sp.name)}:</strong> ${escapeHtml(sp.detail)}</div>`
      )
      .join('');

    $('trTroubleGrid').innerHTML = DB.troubleshooting
      .map(
        (tr) => `
        <div class="trouble-card ${tr.severity}">
          <div class="trouble-title">⚠️ ${escapeHtml(tr.symptom)}</div>
          <div class="trouble-cause"><strong>Nguyên nhân:</strong> ${escapeHtml(tr.causes)}</div>
          <div class="trouble-action"><strong>Xử lý chuẩn:</strong> ${escapeHtml(tr.action)}</div>
        </div>
      `
      )
      .join('');
  }

  // -------------------- KHỞI TẠO --------------------
  function init() {
    if (initialized || !DB || !ENG || !$('trSizePillBar')) return;
    initialized = true;

    renderSizePills();
    populateProductDropdown();
    renderView3DTabs();

    $('trPrevSize').innerHTML = DB.kits
      .map((k) => `<option value="${k.sizeMm}">Đang lắp bộ ${k.label}</option>`)
      .join('');
    $('trPrevSize').value = '20'; // Mặc định so sánh 20mm -> 10mm để thấy ngay logic dùng chung!

    $('trProduct').addEventListener('change', () => {
      if ($('trProduct').value !== 'direct-size') {
        const found = ENG.getAllProducts().find((p) => p.id === $('trProduct').value);
        if (found) {
          selectedSizeMm = found.sizeMm;
          $('trRawBlockMm').value = found.maxBlockMm || 120;
          renderSizePills();
        }
      }
      updateSelectTab();
    });
    $('trRawBlockMm').addEventListener('input', updateSelectTab);
    $('trPrevSize').addEventListener('change', updateSelectTab);

    $('btnTrGoSop').addEventListener('click', () => {
      $('auditTargetSize').value = String(selectedSizeMm);
      syncAuditToMatchingTarget();
      if (window.WordToolNav && typeof window.WordToolNav.switchTab === 'function') {
        window.WordToolNav.switchTab('tridis-sop');
      }
    });

    // Tab 02 Audit & SOP
    populateAuditDropdowns();
    syncAuditToMatchingTarget();

    $('auditTargetSize').addEventListener('change', updateAuditTab);
    [
      'auditInstDao1',
      'auditInstDao2',
      'auditInstComb',
      'auditInstWedge',
      'auditInstDao3',
      'auditCounted',
      'auditHandTurn',
      'auditGuards',
    ].forEach((id) => {
      $(id).addEventListener('change', updateAuditTab);
    });
    $('btnAuditMatch').addEventListener('click', syncAuditToMatchingTarget);
    $('btnAuditDemoMismatch').addEventListener('click', loadAuditDemoError);

    $('btnSopDisassembly').addEventListener('click', () => {
      activeSopMode = 'disassembly';
      renderSopChecklist();
    });
    $('btnSopAssembly').addEventListener('click', () => {
      activeSopMode = 'assembly';
      renderSopChecklist();
    });
    $('btnSopReset').addEventListener('click', () => {
      sopCheckedState[activeSopMode].clear();
      renderSopChecklist();
    });
    renderSopChecklist();

    // Tab 03 Matrix & Quick Product Add
    $('newProdSize').innerHTML = DB.kits
      .map((k) => `<option value="${k.sizeMm}">Bộ ${k.label}</option>`)
      .join('');
    $('newProdSize').value = '15';

    $('btnAddCustomProd').addEventListener('click', () => {
      const nameVal = $('newProdName').value.trim();
      if (!nameVal) {
        $('newProdName').focus();
        return;
      }
      ENG.addCustomProduct({
        code: $('newProdCode').value.trim(),
        name: nameVal,
        sizeMm: Number($('newProdSize').value),
        note: $('newProdNote').value.trim(),
      });
      $('newProdCode').value = '';
      $('newProdName').value = '';
      $('newProdNote').value = '';
      populateProductDropdown();
      renderProductsTable();
    });

    renderMatrixTable();
    renderProductsTable();
    renderReferenceCards();
    updateSelectTab();
  }

  function onThemeChanged() {
    if (!initialized) return;
    updateSelectTab();
    updateAuditTab();
  }

  function onTabActivated(tabId) {
    if (!initialized) init();
    if (tabId === 'tridis-select') updateSelectTab();
    if (tabId === 'tridis-sop') updateAuditTab();
    if (tabId === 'tridis-matrix') {
      renderMatrixTable();
      renderProductsTable();
    }
  }

  return {
    init,
    onThemeChanged,
    onTabActivated,
  };
})();
