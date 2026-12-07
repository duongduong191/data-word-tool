/**
 * ============================================================================
 * UI CONTROLLER — SPEEDCRYO OPS (JSSD-11 3-TẦNG CHỮ Z)
 * ============================================================================
 */

(function () {
  'use strict';

  const DB = window.SPEEDCRYO_DB;
  const ENG = window.SpeedCryoEngine;

  let lastRecommendation = null;
  let recChartInstance = null;
  let calChartInstance = null;
  let eshChartInstance = null;

  const $ = (id) => document.getElementById(id);

  // -------------------- THEME TOGGLE --------------------
  let speedCryoTheme = 'dark';
  let tridisDarkMode = false;

  function initTheme() {
    speedCryoTheme = localStorage.getItem('speedcryo_theme') || 'dark';
    tridisDarkMode = localStorage.getItem('tridis_dark_mode') === 'true';
    applyThemeForActiveBranch();
    $('btnToggleTheme').addEventListener('click', () => {
      const isTridis = document.body.classList.contains('branch-theme-tridis');
      if (isTridis) {
        tridisDarkMode = !tridisDarkMode;
        localStorage.setItem('tridis_dark_mode', String(tridisDarkMode));
      } else {
        speedCryoTheme = speedCryoTheme === 'light' ? 'dark' : 'light';
        localStorage.setItem('speedcryo_theme', speedCryoTheme);
      }
      applyThemeForActiveBranch();
      // Re-render charts for updated axis colors
      updateRecommend();
      updateCalibrate();
      renderEshChart();
      if (window.Tridis180App && typeof window.Tridis180App.onThemeChanged === 'function') {
        window.Tridis180App.onThemeChanged();
      }
    });
  }

  function applyThemeForActiveBranch() {
    const isTridis = document.body.classList.contains('branch-theme-tridis');
    if (isTridis) {
      document.body.classList.remove('light-theme');
      document.body.classList.toggle('tridis-dark-mode', tridisDarkMode);
      $('themeIcon').textContent = tridisDarkMode ? '☀️' : '🌙';
      $('themeLabel').textContent = tridisDarkMode ? 'Nền sáng #FEFEFE' : 'Nền tối Biển';
    } else {
      document.body.classList.remove('tridis-dark-mode');
      const isLight = speedCryoTheme === 'light';
      document.body.classList.toggle('light-theme', isLight);
      $('themeIcon').textContent = isLight ? '🌙' : '☀️';
      $('themeLabel').textContent = isLight ? 'Nền tối HUD' : 'Nền sáng';
    }
  }

  function getChartColors() {
    const isLight = document.body.classList.contains('light-theme');
    return {
      grid: isLight ? 'rgba(15,23,42,0.09)' : 'rgba(130,165,255,0.12)',
      text: isLight ? '#475569' : '#94a3b8',
      cyan: isLight ? '#0284c7' : '#38bdf8',
      green: isLight ? '#059669' : '#10b981',
      amber: isLight ? '#d97706' : '#f59e0b',
      red: isLight ? '#dc2626' : '#ef4444',
      accent: isLight ? '#2563eb' : '#638cff',
    };
  }

  // -------------------- LEFT NAVIGATION DRAWER (☰) --------------------
  function initDrawer() {
    const openBtn = $('btnOpenDrawer');
    const closeBtn = $('btnCloseDrawer');
    const backdrop = $('drawerBackdrop');
    const drawer = $('moduleDrawer');
    const branchCard = $('branchSpeedCryo');
    const branchToggle = $('btnToggleBranchSpeedCryo');
    const tridisBranchCard = $('branchTridis180');
    const tridisBranchToggle = $('btnToggleBranchTridis180');

    function setDrawerOpen(isOpen) {
      drawer.classList.toggle('open', isOpen);
      backdrop.classList.toggle('open', isOpen);
      openBtn.setAttribute('aria-expanded', String(isOpen));
    }

    openBtn.addEventListener('click', () => {
      const next = !drawer.classList.contains('open');
      setDrawerOpen(next);
    });
    closeBtn.addEventListener('click', () => setDrawerOpen(false));
    backdrop.addEventListener('click', () => setDrawerOpen(false));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) {
        setDrawerOpen(false);
      }
    });

    document.querySelectorAll('.branch-direct-btn, .drawer-nav-item').forEach((item) => {
      item.addEventListener('click', () => {
        if (item.dataset.drawerTab) {
          switchTab(item.dataset.drawerTab);
          setDrawerOpen(false);
        }
      });
    });
  }

  // -------------------- TAB & BRANCH NAVIGATION --------------------
  function initTabs() {
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTab(btn.dataset.tab);
      });
    });
  }

  function switchTab(tabId) {
    const isTridis = tabId && tabId.indexOf('tridis-') === 0;
    const speedBar = $('speedCryoTabBar');
    const tridisBar = $('tridisTabBar');
    const branchSpeed = $('branchSpeedCryo');
    const branchTridis = $('branchTridis180');
    const pill = $('activeBranchPill');
    const foot = $('drawerFootText');

    document.body.classList.toggle('branch-theme-tridis', isTridis);
    applyThemeForActiveBranch();

    if (speedBar) speedBar.classList.toggle('hidden-bar', isTridis);
    if (tridisBar) tridisBar.classList.toggle('hidden-bar', !isTridis);
    if (branchSpeed) branchSpeed.classList.toggle('branch-active', !isTridis);
    if (branchTridis) branchTridis.classList.toggle('branch-active', isTridis);

    if (pill) {
      pill.textContent = isTridis ? 'FAM TRIDIS 180 • MÁY CẮT' : 'SPEEDCRYO';
    }
    if (foot) {
      foot.textContent = isTridis
        ? 'WORD TOOL HELP US • Nhánh hiện tại: FAM TRIDIS™ 180'
        : 'WORD TOOL HELP US • Nhánh hiện tại: SPEEDCRYO';
    }

    document.querySelectorAll('.tab-btn').forEach((b) => {
      const isAct = b.dataset.tab === tabId;
      b.classList.toggle('active', isAct);
      b.setAttribute('aria-selected', String(isAct));
    });
    document.querySelectorAll('.drawer-nav-item').forEach((item) => {
      item.classList.toggle('active', item.dataset.drawerTab === tabId);
    });
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${tabId}`);
    });
    if (tabId === 'belts') {
      renderEshChart();
    }
    if (isTridis && window.Tridis180App && typeof window.Tridis180App.onTabActivated === 'function') {
      window.Tridis180App.onTabActivated(tabId);
    }
  }

  window.WordToolNav = { switchTab };

  // -------------------- SVG MÔ PHỎNG HẦM ĐÔNG (THEO HÌNH HMI 2 + LINE CHỮ Z) --------------------
  function renderFanIcon(cx, cy, r, durSec, isAlert, isLight) {
    const stroke = isAlert ? '#ff5c7c' : '#10b981';
    const fill = isAlert
      ? 'rgba(255, 92, 124, 0.22)'
      : isLight
      ? 'rgba(16, 185, 129, 0.16)'
      : 'rgba(16, 185, 129, 0.20)';
    const blade = isAlert ? '#ff7a96' : '#22c55e';
    const glowFilter = isAlert ? 'filter="url(#neonRedGlow)"' : '';
    return `
      <g transform="translate(${cx}, ${cy})" ${glowFilter}>
        <circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${isAlert ? 2.2 : 1.5}" class="${isAlert ? 'svg-neon-pulse' : ''}" />
        <g class="fan-rotor" style="--fan-dur:${durSec}s;">
          <path d="M 0 -1 L ${-r * 0.28} ${-r * 0.72} A ${r * 0.45} ${r * 0.45} 0 0 1 ${r * 0.28} ${-r * 0.72} Z" fill="${blade}" opacity="0.9"/>
          <path d="M 1 0 L ${r * 0.72} ${-r * 0.28} A ${r * 0.45} ${r * 0.45} 0 0 1 ${r * 0.72} ${r * 0.28} Z" fill="${blade}" opacity="0.9"/>
          <path d="M 0 1 L ${r * 0.28} ${r * 0.72} A ${r * 0.45} ${r * 0.45} 0 0 1 ${-r * 0.28} ${r * 0.72} Z" fill="${blade}" opacity="0.9"/>
          <path d="M -1 0 L ${-r * 0.72} ${r * 0.28} A ${r * 0.45} ${r * 0.45} 0 0 1 ${-r * 0.72} ${-r * 0.28} Z" fill="${blade}" opacity="0.9"/>
        </g>
        <circle r="2.6" fill="${stroke}" />
      </g>
    `;
  }

  function renderZTunnelSvg(containerId, opts) {
    const el = $(containerId);
    if (!el || !opts || !opts.beltEval) return;

    const { beltEval, zoneTemps, fanInfo, sprayInfo, highlights, o2Percent, demoldCheck } = opts;
    const hl = highlights || null;

    const b1 = beltEval.belts[0];
    const b2 = beltEval.belts[1];
    const b3 = beltEval.belts[2];

    const dur1 = Math.max(0.6, Math.min(4.5, 10 / Math.max(0.5, b1.speedMPerMin))).toFixed(2);
    const dur2 = Math.max(0.6, Math.min(4.5, 10 / Math.max(0.5, b2.speedMPerMin))).toFixed(2);
    const dur3 = Math.max(0.6, Math.min(4.5, 10 / Math.max(0.5, b3.speedMPerMin))).toFixed(2);

    const fanDurMap = { L: 3.4, M: 1.9, H: 1.05 };
    const durTop = fanDurMap[fanInfo.top.level] || 1.9;
    const durLeft = fanDurMap[fanInfo.left.level] || 1.4;
    const durRight = fanDurMap[fanInfo.right.level] || 1.4;

    const isLight = document.body.classList.contains('light-theme');
    const bodyFill = isLight ? '#edf6fc' : '#081326';
    const bodyStroke = isLight ? '#0ea5e9' : '#38bdf8';
    const innerLine = isLight ? '#94a3b8' : 'rgba(148, 163, 184, 0.32)';
    const textMain = isLight ? '#0f172a' : '#f8fbff';
    const textSub = isLight ? '#475569' : '#94a3b8';
    const beltTrack = isLight ? '#cbd5e1' : '#18243b';
    const pillBg = isLight ? '#ffffff' : '#061020';

    // Xác định các vùng highlight đỏ nhẹ neon (Tab 02 Hiệu chỉnh)
    const b1Alert = !!(hl && hl.belts[0].alert);
    const b2Alert = !!(hl && hl.belts[1].alert);
    const b3Alert = !!(hl && hl.belts[2].alert);
    const pile12 = !!(hl && hl.pileup12);
    const pile23 = !!(hl && hl.pileup23);
    const demoldAlert = !!(hl && hl.demoldRisk) || pile12;
    const fanAlert = !!(hl && hl.fans.alert);
    const fanTopAlert = !!(hl && (hl.fans.topAlert !== undefined ? hl.fans.topAlert : hl.fans.alert));
    const fanLeftAlert = !!(hl && (hl.fans.leftAlert !== undefined ? hl.fans.leftAlert : hl.fans.alert));
    const fanRightAlert = !!(hl && (hl.fans.rightAlert !== undefined ? hl.fans.rightAlert : hl.fans.alert));
    const sprayAlert = !!(hl && hl.sprayLower.alert);
    const chamberInletAlert = !!(hl && hl.chamberInlet && hl.chamberInlet.alert);
    const chamberLowerAlert = !!(hl && hl.chamberLower && hl.chamberLower.alert);
    const chamberOutletAlert = !!(hl && hl.chamberOutlet && hl.chamberOutlet.alert);
    const exhaustAlert = !!(hl && hl.exhaustO2.alert);
    const exhaustDanger = !!(hl && hl.exhaustO2.danger);
    const pressAlert = !!(hl && hl.ln2Press.alert);

    const b1Color = b1Alert ? '#ff5c7c' : '#f97316';
    const b2Color = b2Alert ? '#ff5c7c' : '#f97316';
    const b3Color = b3Alert ? '#ff5c7c' : '#10b981';

    const b1Label = b1Alert && hl.belts[0].changed
      ? `BELT 1 / INDEXING (11.91m) • ${hl.belts[0].oldV}v → ${b1.v}v (${b1.timeFormatted})  ⟶`
      : b1Alert && hl.belts[0].constrained
      ? `BELT 1 / INDEXING (11.91m) • ${b1.v}v [VƯỚNG BIÊN] • ${b1.timeFormatted}  ⟶`
      : `BELT 1 / INDEXING (11.91m) • ${b1.v}v • ${b1.timeFormatted} • ${b1.speedMPerMin.toFixed(2)} m/p  ⟶`;

    const b2Label = b2Alert && hl.belts[1].changed
      ? `⟵  BELT 2 / L2 (8.89m) • ${hl.belts[1].oldV}v → ${b2.v}v (${b2.timeFormatted})`
      : `⟵  BELT 2 / L2 (8.89m) • ${b2.v}v • ${b2.timeFormatted} • ${b2.speedMPerMin.toFixed(2)} m/p`;

    const b3Label = b3Alert && hl.belts[2].changed
      ? `BELT 3 / L3 (10.45m) • ${hl.belts[2].oldV}v → ${b3.v}v (${b3.timeFormatted})  ⟶`
      : `BELT 3 / L3 (10.45m) • ${b3.v}v • ${b3.timeFormatted} • ${b3.speedMPerMin.toFixed(2)} m/p  ⟶`;

    const spIn = sprayInfo.inlet;
    const spLo = sprayInfo.lower;
    const spOut = sprayInfo.outlet;
    const inletTempDisplay = chamberInletAlert && hl.chamberInlet.suggestedTempC
      ? `Inlet: ${zoneTemps.inlet}→${hl.chamberInlet.suggestedTempC}°C [!]`
      : `Inlet Area Temp: ${zoneTemps.inlet}°C`;
    const outletTempDisplay = chamberOutletAlert && hl.chamberOutlet.suggestedTempC
      ? `Outlet: ${zoneTemps.outlet}→${hl.chamberOutlet.suggestedTempC}°C [!]`
      : `Outlet Area Temp: ${zoneTemps.outlet}°C`;
    const lowerTempDisplay = chamberLowerAlert && hl.chamberLower.suggestedTempC
      ? `${zoneTemps.lower}→${hl.chamberLower.suggestedTempC}°C [!]`
      : `${zoneTemps.lower}°C`;
    const lowerSprayDisplay = sprayAlert && hl.sprayLower.suggestedSpray
      ? `Lower LN2: ${spLo.spray}s → ${hl.sprayLower.suggestedSpray}s/${spLo.cycle}s`
      : `Lower LN2: ${spLo.spray}s/${spLo.cycle}s (${Math.round((spLo.spray / spLo.cycle) * 100)}%)`;

    const demoldFootText = demoldCheck
      ? `ĐỊNH HÌNH CUỐI B1: ${demoldCheck.endBelt1TempC}°C (~${demoldCheck.endBelt1IcePct}% đông)`
      : `TỈ LỆ TỐC ĐỘ B1/B2: ${beltEval.ratio12.toFixed(2)}×`;

    el.innerHTML = `
      <svg class="tunnel-svg" viewBox="0 0 920 396" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="neonRedGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <!-- ===== HÀNG TRÊN CÙNG (GIỐNG HÌNH 2 HMI): 2 QUẠT EXHAUST + 2 CẢM BIẾN NHIỆT ĐỘ ===== -->
        ${renderFanIcon(54, 28, 14, 1.3, exhaustAlert, isLight)}
        <text x="75" y="24" font-family="JetBrains Mono" font-size="10" font-weight="700" fill="${exhaustAlert ? '#ff7a96' : textMain}">
          Inlet Exhaust: ${fanInfo.exhaustInlet} RPM
        </text>
        <text x="75" y="37" font-family="JetBrains Mono" font-size="9" fill="${exhaustAlert ? '#ff5c7c' : textSub}">
          ${exhaustDanger && o2Percent != null ? `⛔ O2 ${o2Percent}% (<17% SƠ TÁN!)` : exhaustAlert && o2Percent != null ? `⚠ O2 ${o2Percent}% (Thấp — Hút khí)` : 'Quạt hút tạo áp âm nhẹ'}
        </text>

        <!-- Inlet Area Temp -->
        <rect x="252" y="10" width="200" height="30" rx="6"
          fill="${chamberInletAlert ? 'rgba(255,92,124,0.22)' : pillBg}"
          stroke="${chamberInletAlert ? '#ff5c7c' : bodyStroke}"
          stroke-width="${chamberInletAlert ? 1.8 : 1.2}"
          ${chamberInletAlert ? 'filter="url(#neonRedGlow)"' : ''} />
        <text x="352" y="29" text-anchor="middle" font-family="JetBrains Mono" font-size="11.5" font-weight="700" fill="${chamberInletAlert ? '#ff7a96' : bodyStroke}">
          ${inletTempDisplay}
        </text>

        <!-- Outlet Area Temp -->
        <rect x="470" y="10" width="204" height="30" rx="6"
          fill="${chamberOutletAlert ? 'rgba(255,92,124,0.22)' : pillBg}"
          stroke="${chamberOutletAlert ? '#ff5c7c' : '#10b981'}"
          stroke-width="${chamberOutletAlert ? 1.8 : 1.2}"
          ${chamberOutletAlert ? 'filter="url(#neonRedGlow)"' : ''} />
        <text x="572" y="29" text-anchor="middle" font-family="JetBrains Mono" font-size="11.5" font-weight="700" fill="${chamberOutletAlert ? '#ff7a96' : '#10b981'}">
          ${outletTempDisplay}
        </text>

        <!-- Outlet Exhaust Fan góc trên phải -->
        ${renderFanIcon(866, 28, 14, 1.5, exhaustAlert, isLight)}
        <text x="845" y="24" text-anchor="end" font-family="JetBrains Mono" font-size="10" font-weight="700" fill="${exhaustAlert ? '#ff7a96' : textMain}">
          Outlet Exhaust: ${fanInfo.exhaustOutlet} RPM
        </text>
        <text x="845" y="37" text-anchor="end" font-family="JetBrains Mono" font-size="9.5" fill="${exhaustAlert ? '#ff5c7c' : textSub}">
          ${exhaustAlert ? '⚠ Kiểm tra thông gió' : 'Quạt hút thải đầu ra'}
        </text>

        <!-- ===== KHUNG THÂN HẦM ĐÔNG SPEEDCRYO (BỐ CỤC CHÍNH XÁC HÌNH 2) ===== -->
        <rect x="42" y="58" width="22" height="46" rx="2" fill="${pillBg}" stroke="${exhaustAlert ? '#ff5c7c' : innerLine}" stroke-width="1.4" />
        <rect x="856" y="58" width="22" height="142" rx="2" fill="${pillBg}" stroke="${exhaustAlert ? '#ff5c7c' : innerLine}" stroke-width="1.4" />

        <rect x="64" y="62" width="792" height="236" rx="4" fill="${bodyFill}" stroke="${bodyStroke}" stroke-width="1.6" />
        <rect x="74" y="70" width="772" height="220" rx="2" fill="none" stroke="#c084fc" stroke-width="1" stroke-dasharray="6 4" opacity="0.4" />

        <polyline points="72,70 198,286 762,286 848,186" fill="none" stroke="${bodyStroke}" stroke-width="1.6" opacity="0.65" />
        <line x1="295" y1="62" x2="295" y2="298" stroke="${innerLine}" stroke-width="1" />
        <line x1="575" y1="62" x2="575" y2="298" stroke="${innerLine}" stroke-width="1" />

        <!-- ===== HÀNG TRÊN TRONG HẦM: 2 QUẠT TOP + 2 DÀN PHUN LN2 TRÊN ===== -->
        <rect x="82" y="74" width="152" height="18" rx="4" fill="${pillBg}" stroke="rgba(56,189,248,0.45)" stroke-width="1" />
        <text x="158" y="86.5" text-anchor="middle" font-family="JetBrains Mono" font-size="9.5" font-weight="700" fill="#38bdf8">
          Inlet LN2: ${spIn.spray}s/${spIn.cycle}s (${Math.round((spIn.spray / spIn.cycle) * 100)}%)
        </text>
        <path d="M 90 100 q 6 -3.5 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0"
          fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round" opacity="0.85" />

        ${renderFanIcon(258, 86, 13, durTop, fanTopAlert, isLight)}
        <rect x="376" y="74" width="170" height="20" rx="4"
          fill="${fanTopAlert ? 'rgba(255,92,124,0.22)' : pillBg}"
          stroke="${fanTopAlert ? '#ff5c7c' : '#10b981'}" stroke-width="${fanTopAlert ? 1.5 : 1}" />
        <text x="461" y="87.5" text-anchor="middle" font-family="JetBrains Mono" font-size="9.5" font-weight="700"
          fill="${fanTopAlert ? '#ff7a96' : '#10b981'}">
          Top Fan: ${fanInfo.top.level} (${fanInfo.top.rpm} RPM)${fanTopAlert ? ' → H' : ''}
        </text>
        ${renderFanIcon(650, 86, 13, durTop, fanTopAlert, isLight)}

        <rect x="676" y="74" width="160" height="18" rx="4" fill="${pillBg}" stroke="rgba(56,189,248,0.45)" stroke-width="1" />
        <text x="756" y="86.5" text-anchor="middle" font-family="JetBrains Mono" font-size="9.5" font-weight="700" fill="#38bdf8">
          Outlet LN2: ${spOut.spray}s/${spOut.cycle}s (${Math.round((spOut.spray / spOut.cycle) * 100)}%)
        </text>
        <path d="M 435 100 q 6 -3.5 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0"
          fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round" opacity="0.85" />
        <line x1="278" y1="96" x2="632" y2="96" stroke="#c084fc" stroke-width="1.6" stroke-dasharray="5 3" opacity="0.55" />

        <!-- ===== 4 QUẠT TUẦN HOÀN LEFT / RIGHT ===== -->
        ${renderFanIcon(316, 154, 12, durLeft, fanLeftAlert, isLight)}
        ${renderFanIcon(118, 226, 13, durLeft, fanLeftAlert, isLight)}
        <rect x="76" y="246" width="114" height="20" rx="4"
          fill="${fanLeftAlert ? 'rgba(255,92,124,0.22)' : pillBg}"
          stroke="${fanLeftAlert ? '#ff5c7c' : '#10b981'}" stroke-width="${fanLeftAlert ? 1.5 : 1}" />
        <text x="133" y="259.5" text-anchor="middle" font-family="JetBrains Mono" font-size="9" font-weight="700"
          fill="${fanLeftAlert ? '#ff7a96' : '#10b981'}">
          Left: ${fanInfo.left.level} (${fanInfo.left.rpm})${fanLeftAlert ? '→H' : ''}
        </text>

        ${renderFanIcon(602, 154, 12, durRight, fanRightAlert, isLight)}
        ${renderFanIcon(790, 222, 13, durRight, fanRightAlert, isLight)}
        <rect x="724" y="240" width="120" height="20" rx="4"
          fill="${fanRightAlert ? 'rgba(255,92,124,0.22)' : pillBg}"
          stroke="${fanRightAlert ? '#ff5c7c' : '#10b981'}" stroke-width="${fanRightAlert ? 1.5 : 1}" />
        <text x="784" y="253.5" text-anchor="middle" font-family="JetBrains Mono" font-size="9" font-weight="700"
          fill="${fanRightAlert ? '#ff7a96' : '#10b981'}">
          Right: ${fanInfo.right.level} (${fanInfo.right.rpm})${fanRightAlert ? '→H' : ''}
        </text>

        <!-- ===== KHU VỰC GIỮA HẦM: TUNNEL LOWER TEMP + DÀN PHUN LOWER LN2 ===== -->
        <rect x="364" y="202" width="192" height="22" rx="5"
          fill="${chamberLowerAlert ? 'rgba(255,92,124,0.24)' : pillBg}"
          stroke="${chamberLowerAlert ? '#ff5c7c' : '#638cff'}"
          stroke-width="${chamberLowerAlert ? 1.8 : 1.2}"
          ${chamberLowerAlert ? 'filter="url(#neonRedGlow)"' : ''} />
        <text x="460" y="217" text-anchor="middle" font-family="JetBrains Mono" font-size="11.5" font-weight="800"
          fill="${chamberLowerAlert ? '#ff7a96' : '#8aa5ff'}">
          Lower: ${lowerTempDisplay}
        </text>

        <path d="M 366 232 q 6 -3.5 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0 t 12 0"
          fill="none" stroke="${sprayAlert ? '#ff5c7c' : '#38bdf8'}" stroke-width="2.5" stroke-linecap="round"
          ${sprayAlert ? 'filter="url(#neonRedGlow)"' : ''} />
        <text x="460" y="246" text-anchor="middle" font-family="JetBrains Mono" font-size="9.5" font-weight="700"
          fill="${sprayAlert ? '#ff7a96' : '#38bdf8'}">
          ${lowerSprayDisplay}
        </text>

        <!-- ===== 3 LINE ĐƯỜNG ĐI BĂNG TẢI CHỮ Z (RÓT -> ĐỊNH HÌNH -> THÁO KHUÔN -> L2/L3) ===== -->
        <text x="4" y="130" font-family="Inter" font-size="10" font-weight="800" fill="#f97316">RÓT LIỆU</text>
        <text x="4" y="143" font-family="JetBrains Mono" font-size="8.8" fill="${textSub}">(Schneider)</text>

        <text x="862" y="274" font-family="Inter" font-size="10.5" font-weight="800" fill="#10b981">XẢ HÀNG</text>
        <text x="862" y="287" font-family="JetBrains Mono" font-size="9" fill="${textSub}">(-10~-13°C)</text>

        <!-- BELT 1 (Tầng khuôn — Indexing: 11.912m, trái -> phải) -->
        <line x1="62" y1="134" x2="796" y2="134" stroke="${b1Alert ? 'rgba(255,92,124,0.34)' : beltTrack}" stroke-width="12" stroke-linecap="round" />
        <line x1="62" y1="134" x2="796" y2="134" stroke="${b1Color}" stroke-width="${b1Alert ? 4.6 : 4}" stroke-dasharray="10 8"
          class="flow-right" style="--flow-dur:${dur1}s;" ${b1Alert ? 'filter="url(#neonRedGlow)"' : ''} />
        <rect x="134" y="110" width="530" height="17" rx="3" fill="${b1Alert ? 'rgba(255,92,124,0.22)' : pillBg}" opacity="0.93" />
        <text x="142" y="122" font-family="JetBrains Mono" font-size="10.2" font-weight="700" fill="${b1Alert ? '#ff7a96' : textMain}">
          ${b1Label}
        </text>

        <!-- TRẠM THÁO KHUÔN (Demolding 1 & 2) chuyển Belt 1 -> Belt 2 (bên phải) -->
        <path d="M 796 134 C 824 134, 824 184, 796 184" fill="none"
          stroke="${demoldAlert ? '#ff5c7c' : '#f97316'}" stroke-width="${demoldAlert ? 4.8 : 4}" stroke-dasharray="6 4"
          ${demoldAlert ? 'filter="url(#neonRedGlow)"' : ''} />
        <rect x="782" y="150" width="68" height="18" rx="4"
          fill="${demoldAlert ? 'rgba(255,92,124,0.26)' : pillBg}"
          stroke="${demoldAlert ? '#ff5c7c' : '#f97316'}" stroke-width="${demoldAlert ? 1.6 : 1}"
          ${demoldAlert ? 'filter="url(#neonRedGlow)"' : ''} />
        <text x="816" y="162" text-anchor="middle" font-family="JetBrains Mono" font-size="8.5" font-weight="800"
          fill="${demoldAlert ? '#ff7a96' : '#f97316'}">
          ${demoldAlert ? '⚠ DEMOLD' : 'DEMOLD'}
        </text>

        <!-- BELT 2 (Tầng giữa — Belt L2: 8.886m, phải -> trái) -->
        <line x1="215" y1="184" x2="796" y2="184" stroke="${b2Alert ? 'rgba(255,92,124,0.34)' : beltTrack}" stroke-width="12" stroke-linecap="round" />
        <line x1="215" y1="184" x2="796" y2="184" stroke="${b2Color}" stroke-width="${b2Alert ? 4.6 : 4}" stroke-dasharray="10 8"
          class="flow-left" style="--flow-dur:${dur2}s;" ${b2Alert ? 'filter="url(#neonRedGlow)"' : ''} />
        <rect x="336" y="160" width="430" height="17" rx="3" fill="${b2Alert ? 'rgba(255,92,124,0.22)' : pillBg}" opacity="0.93" />
        <text x="344" y="172" font-family="JetBrains Mono" font-size="10.2" font-weight="700" fill="${b2Alert ? '#ff7a96' : textMain}">
          ${b2Label}
        </text>

        <!-- Khúc chuyển tiếp rơi Belt 2 -> Belt 3 (bên trái) -->
        <path d="M 215 184 C 190 184, 190 278, 215 278" fill="none"
          stroke="${pile23 ? '#ff5c7c' : '#f97316'}" stroke-width="${pile23 ? 4.8 : 4}" stroke-dasharray="6 4"
          ${pile23 ? 'filter="url(#neonRedGlow)"' : ''} />
        ${
          pile23
            ? `<circle cx="196" cy="231" r="10" fill="#ff5c7c" filter="url(#neonRedGlow)" class="svg-neon-pulse" />
               <text x="196" y="235" text-anchor="middle" font-family="JetBrains Mono" font-size="12" font-weight="800" fill="#fff">!</text>`
            : ''
        }

        <!-- BELT 3 (Tầng dưới — Belt L3: 10.450m, trái -> phải ra cửa xả) -->
        <line x1="215" y1="278" x2="848" y2="278" stroke="${b3Alert ? 'rgba(255,92,124,0.34)' : beltTrack}" stroke-width="12" stroke-linecap="round" />
        <line x1="215" y1="278" x2="848" y2="278" stroke="${b3Color}" stroke-width="${b3Alert ? 4.6 : 4}" stroke-dasharray="10 8"
          class="flow-right" style="--flow-dur:${dur3}s;" ${b3Alert ? 'filter="url(#neonRedGlow)"' : ''} />
        <polygon points="846,271 860,278 846,285" fill="${b3Color}" />
        <rect x="234" y="255" width="465" height="17" rx="3" fill="${b3Alert ? 'rgba(255,92,124,0.22)' : pillBg}" opacity="0.93" />
        <text x="242" y="267" font-family="JetBrains Mono" font-size="10.2" font-weight="700" fill="${b3Alert ? '#ff7a96' : textMain}">
          ${b3Label}
        </text>

        <!-- ===== KHUNG CHÂN ĐỠ & CỤM VAN ỐNG ĐÁY MÁY ===== -->
        <line x1="72" y1="304" x2="848" y2="304" stroke="${innerLine}" stroke-width="3" />
        ${[84, 152, 342, 456, 568, 762]
          .map(
            (x) => `
          <line x1="${x}" y1="304" x2="${x}" y2="332" stroke="${innerLine}" stroke-width="2.4" />
          <line x1="${x}" y1="320" x2="${x + 14}" y2="304" stroke="${innerLine}" stroke-width="1.3" />
          <rect x="${x - 6}" y="331" width="12" height="4" rx="1.5" fill="#f97316" />
        `
          )
          .join('')}

        <line x1="240" y1="322" x2="660" y2="322" stroke="${pressAlert ? '#ff5c7c' : '#64748b'}" stroke-width="2.5" />
        <circle cx="456" cy="320" r="10" fill="${pressAlert ? 'rgba(255,92,124,0.24)' : pillBg}" stroke="${pressAlert ? '#ff5c7c' : '#10b981'}" stroke-width="1.8" />
        <text x="456" y="323.5" text-anchor="middle" font-family="JetBrains Mono" font-size="8.5" font-weight="800" fill="${pressAlert ? '#ff7a96' : '#10b981'}">LN2</text>

        <!-- Chân thông số tổng hợp -->
        <text x="460" y="358" text-anchor="middle" font-family="JetBrains Mono" font-size="10.8" font-weight="700" fill="${textMain}">
          CHỮ Z: 31.25m  |  TỔNG NGÂM: ${beltEval.totalFormatted}  |  ${demoldFootText}  |  AN TOÀN: ≥ -40°C
        </text>
        <text x="460" y="378" text-anchor="middle" font-family="Inter" font-size="10.2" fill="${textSub}">
          ${hl ? 'Các vị trí phát sáng ĐỎ NHẸ NEON là điểm vượt giới hạn (-40°C / O2) hoặc cần vận hành cân chỉnh lại trên 2 màn hình HMI.' : '2 màn hình độc lập (không liên động): Siemens điều khiển Hầm LN2 (≥ -40°C) • Schneider điều khiển Rót, Tháo khuôn & 3 Băng tải.'}
        </text>
      </svg>
    `;
  }

  // -------------------- BIỂU ĐỒ ĐƯỜNG CONG HẠ NHIỆT --------------------
  function renderCoolingChart(canvasId, sim, targetMin, targetMax, existingInstance) {
    const canvas = $(canvasId);
    if (!canvas || typeof Chart === 'undefined') return null;
    if (existingInstance) existingInstance.destroy();

    const c = getChartColors();
    const labels = sim.points.map((p) => p.timeMin);
    const coreData = sim.points.map((p) => p.tempC);
    const zoneData = sim.points.map((p) => p.zoneTempC);
    const upperTargetLine = sim.points.map(() => targetMax);
    const lowerTargetLine = sim.points.map(() => targetMin);

    return new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Nhiệt độ tâm sản phẩm (°C)',
            data: coreData,
            borderColor: c.cyan,
            backgroundColor: 'rgba(56, 189, 248, 0.14)',
            borderWidth: 2.8,
            pointRadius: 0,
            tension: 0.25,
            fill: false,
          },
          {
            label: 'Nhiệt độ buồng đông (°C)',
            data: zoneData,
            borderColor: c.accent,
            borderWidth: 1.5,
            borderDash: [5, 5],
            pointRadius: 0,
            stepped: true,
            fill: false,
          },
          {
            label: `Ngưỡng đạt trên (${targetMax}°C)`,
            data: upperTargetLine,
            borderColor: c.green,
            borderWidth: 1.3,
            borderDash: [4, 4],
            pointRadius: 0,
            fill: false,
          },
          {
            label: `Ngưỡng đạt dưới (${targetMin}°C)`,
            data: lowerTargetLine,
            borderColor: c.green,
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            borderWidth: 1.3,
            borderDash: [4, 4],
            pointRadius: 0,
            fill: '-1',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            labels: { color: c.text, font: { family: 'Inter', size: 11 }, boxWidth: 14 },
          },
          tooltip: {
            callbacks: {
              title: (items) => {
                const idx = items[0].dataIndex;
                const pt = sim.points[idx];
                return `Phút ${pt.timeMin} (${ENG.formatSeconds(pt.timeSec)}) — ${pt.belt}`;
              },
              label: (item) => `${item.dataset.label}: ${item.parsed.y}°C`,
            },
          },
        },
        scales: {
          x: {
            title: { display: true, text: 'Thời gian trong hầm (phút)', color: c.text, font: { size: 11 } },
            ticks: { color: c.text, maxTicksLimit: 10 },
            grid: { color: c.grid },
          },
          y: {
            title: { display: true, text: 'Nhiệt độ (°C)', color: c.text, font: { size: 11 } },
            ticks: { color: c.text },
            grid: { color: c.grid },
          },
        },
      },
    });
  }

  // -------------------- TAB 1: ĐỀ XUẤT CÀI ĐẶT --------------------
  function initRecommendTab() {
    // Populate products
    const prodSel = $('recProduct');
    const calProdSel = $('calProduct');
    DB.products.forEach((p) => {
      prodSel.add(new Option(p.name, p.id));
      calProdSel.add(new Option(p.name, p.id));
    });

    // Populate modes
    const modeWrap = $('recModeList');
    Object.values(DB.operatingModes).forEach((m) => {
      const lbl = document.createElement('label');
      lbl.className = `mode-opt ${m.id === 'balanced' ? 'selected' : ''}`;
      lbl.dataset.mode = m.id;
      lbl.innerHTML = `
        <input type="radio" name="recMode" value="${m.id}" ${m.id === 'balanced' ? 'checked' : ''} />
        <div class="mode-opt-title">
          <span>${m.name}</span>
          <span class="mode-opt-temps">${m.temps.inlet} / ${m.temps.lower} / ${m.temps.outlet}°C</span>
        </div>
        <div class="mode-opt-desc">${m.desc}</div>
      `;
      lbl.addEventListener('click', () => {
        document.querySelectorAll('#recModeList .mode-opt').forEach((n) => n.classList.remove('selected'));
        lbl.classList.add('selected');
        lbl.querySelector('input').checked = true;
        // Đồng bộ Fan Speed mặc định theo chế độ mới chọn (vận hành vẫn chỉnh tay lại được ngay)
        $('recFanTop').value = m.fan.top;
        $('recFanLeft').value = m.fan.left;
        $('recFanRight').value = m.fan.right;
        updateRecommend();
      });
      modeWrap.appendChild(lbl);
    });

    // Khởi tạo Fan Speed 3 vị trí theo chế độ mặc định (balanced)
    $('recFanTop').value = DB.operatingModes.balanced.fan.top;
    $('recFanLeft').value = DB.operatingModes.balanced.fan.left;
    $('recFanRight').value = DB.operatingModes.balanced.fan.right;

    function populateCuts(productId) {
      const prod = DB.products.find((p) => p.id === productId) || DB.products[0];
      const cutSel = $('recCut');
      cutSel.innerHTML = '';
      prod.cuts.forEach((c) => {
        cutSel.add(new Option(c.name, c.id));
      });
      // Default select slice 18mm if present
      if (prod.cuts.length > 1) cutSel.selectedIndex = 1;
      syncCutDefaults();
    }

    function syncCutDefaults() {
      const prod = DB.products.find((p) => p.id === $('recProduct').value) || DB.products[0];
      const cut = prod.cuts.find((c) => c.id === $('recCut').value) || prod.cuts[0];
      $('recThickness').value = cut.thicknessMm;
      $('recInletTemp').value = prod.defaultInletTemp;
      $('recTargetTemp').value = prod.targetCoreTemp.ideal;
      updateRecommend();
    }

    prodSel.addEventListener('change', () => populateCuts(prodSel.value));
    $('recCut').addEventListener('change', syncCutDefaults);

    ['recThickness', 'recInletTemp', 'recTargetTemp', 'recFanTop', 'recFanLeft', 'recFanRight', 'recAntiPileup'].forEach((id) => {
      $(id).addEventListener('input', updateRecommend);
      $(id).addEventListener('change', updateRecommend);
    });

    $('btnSendToCalibrate').addEventListener('click', () => {
      loadRecommendIntoCalibrate();
      switchTab('calibrate');
    });

    populateCuts(DB.products[0].id);
  }

  function updateRecommend() {
    const modeChecked = document.querySelector('input[name="recMode"]:checked');
    const modeId = modeChecked ? modeChecked.value : 'balanced';

    const res = ENG.computeRecommendation({
      productId: $('recProduct').value,
      cutId: $('recCut').value,
      thicknessMm: $('recThickness').value,
      inletTempC: $('recInletTemp').value,
      targetCoreTempC: $('recTargetTemp').value,
      modeId,
      fanTop: $('recFanTop').value,
      fanLeft: $('recFanLeft').value,
      fanRight: $('recFanRight').value,
      antiPileup: $('recAntiPileup').checked,
    });
    lastRecommendation = res;

    // KPIs
    $('recKpiTotalTime').textContent = res.beltPlan.totalFormatted;
    $('recKpiRangeSub').textContent = `Lý thuyết ${res.beltPlan.requestedFormatted} • 31.25m`;
    $('recKpiTargetTemp').textContent = `${res.inputs.targetCoreTempC}°C`;
    $('recKpiIcePct').textContent = `Đóng băng ~${res.thermalSummary.iceFractionPct}% lượng nước`;
    $('recKpiCrystalTime').textContent =
      res.thermalSummary.crystalZoneSec !== null
        ? ENG.formatSeconds(res.thermalSummary.crystalZoneSec)
        : '—';
    $('recKpiDeltaH').textContent = `${res.thermalSummary.deltaHKj} kJ/kg`;
    $('recKpiChamberAvg').textContent = `Buồng TB ${res.thermalSummary.tChamberAvg}°C • h=${res.thermalSummary.hEff}`;

    // Belt cards
    const pileTag = $('recPileupTag');
    pileTag.textContent = res.beltPlan.pileupLevel === 'ok' ? 'Cân bằng chống dồn hàng' : 'Cảnh báo lệch tốc độ';
    pileTag.style.color = res.beltPlan.pileupLevel === 'ok' ? 'var(--green)' : 'var(--amber)';

    $('recBeltCards').innerHTML = res.beltPlan.belts
      .map(
        (b, idx) => `
      <div class="belt-card b${idx + 1}">
        <div class="belt-card-top">
          <span class="belt-name">${b.name}</span>
          <span class="belt-len">${b.lengthM.toFixed(2)} m</span>
        </div>
        <div class="belt-rpm">${b.v}<small> vòng (v)</small></div>
        <div class="belt-meta">
          <span>⏱ ${b.timeFormatted}</span>
          <span>⚡ ${b.speedMPerMin.toFixed(2)} m/phút</span>
        </div>
      </div>
    `
      )
      .join('');

    // Advisories + pileup message
    const allAlerts = [...res.advisories];
    if (res.beltPlan.pileupLevel !== 'ok') {
      allAlerts.push({ level: res.beltPlan.pileupLevel, text: res.beltPlan.pileupMessage });
    }
    $('recAdvisories').innerHTML = allAlerts
      .map((a) => `<div class="alert-item ${a.level}">${a.text}</div>`)
      .join('');

    // Siemens Smart Line + Schneider Magelis 2-HMI panel (Giữ chuẩn form gốc từng dòng cho 3 vị trí quạt & 3 vùng xả LN2)
    const hmi = res.hmiSettings;
    const spIn = hmi.spray.inlet;
    const spLo = hmi.spray.lower;
    const spOut = hmi.spray.outlet;
    const spInPct = Math.round((spIn.spray / spIn.cycle) * 100);
    const spLoPct = Math.round((spLo.spray / spLo.cycle) * 100);
    const spOutPct = Math.round((spOut.spray / spOut.cycle) * 100);
    const b1 = res.beltPlan.belts[0];
    const b2 = res.beltPlan.belts[1];
    const b3 = res.beltPlan.belts[2];
    $('recHmiGrid').innerHTML = `
      <div class="hmi-box">
        <div class="hmi-box-title"><span>1. Operation Settings (Nhiệt độ)</span><span>Cấm &lt; -40°C</span></div>
        <div class="hmi-row"><span>Inlet Area Temp</span><strong style="color:var(--cyan);">${hmi.temps.inlet} °C</strong></div>
        <div class="hmi-row"><span>Tunnel Lower Temp</span><strong style="color:var(--accent);">${hmi.temps.lower} °C</strong></div>
        <div class="hmi-row"><span>Outlet Area Temp</span><strong style="color:var(--green);">${hmi.temps.outlet} °C</strong></div>
        <div class="hmi-row"><span>Restart Differential</span><strong>${DB.machine.hmiSnapshot.restartDiffC} °C</strong></div>
      </div>

      <div class="hmi-box">
        <div class="hmi-box-title"><span>2. Fan Speed — Quạt thổi N2 (3 vị trí)</span><span>Chọn cấp L/M/H</span></div>
        <div class="hmi-row"><span>Top Fan (Quạt trên)</span><strong><span class="fan-badge ${hmi.fan.top.level}">${hmi.fan.top.level}</span> ${hmi.fan.top.rpm} RPM</strong></div>
        <div class="hmi-row"><span>Left Fan (Quạt trái)</span><strong><span class="fan-badge ${hmi.fan.left.level}">${hmi.fan.left.level}</span> ${hmi.fan.left.rpm} RPM</strong></div>
        <div class="hmi-row"><span>Right Fan (Quạt phải)</span><strong><span class="fan-badge ${hmi.fan.right.level}">${hmi.fan.right.level}</span> ${hmi.fan.right.rpm} RPM</strong></div>
        <div class="hmi-row"><span>Exhaust (In / Out)</span><strong>${hmi.fan.exhaustInlet} / ${hmi.fan.exhaustOutlet} RPM</strong></div>
      </div>

      <div class="hmi-box">
        <div class="hmi-box-title"><span>3. Adv. Settings (Xả khí LN2)</span><span>Chu kỳ ${spLo.cycle}s</span></div>
        <div class="hmi-row"><span>Inlet Upper</span><strong>${spIn.spray}s / ${spIn.cycle}s <span class="spray-pct-pill">${spInPct}%</span></strong></div>
        <div class="hmi-row"><span>Tunnel Lower</span><strong>${spLo.spray}s / ${spLo.cycle}s <span class="spray-pct-pill">${spLoPct}%</span></strong></div>
        <div class="hmi-row"><span>Outlet Upper</span><strong>${spOut.spray}s / ${spOut.cycle}s <span class="spray-pct-pill">${spOutPct}%</span></strong></div>
        <div class="hmi-row"><span>Over Cooling Limit</span><strong>${hmi.overCoolingLimitC} °C</strong></div>
      </div>

      <div class="hmi-box">
        <div class="hmi-box-title schneider"><span>4. Schneider HMI (Rót &amp; 3 Băng tải)</span><span>Độc lập</span></div>
        <div class="hmi-row"><span>Indexing Speed (Belt 1)</span><strong style="color:var(--cyan);">${b1.v} v<span class="hmi-time-sub">(${b1.timeFormatted})</span></strong></div>
        <div class="hmi-row"><span>Belt L2 / L3 Speed</span><strong style="color:var(--green);">${b2.v} v / ${b3.v} v</strong></div>
        <div class="hmi-row"><span>Giữ ấm liệu (OH1–OH3)</span><strong>Ổn định PV = SV</strong></div>
        <div class="hmi-row"><span>Tắt Auto Run → Homing</span><strong style="color:var(--amber);">Chờ đủ 30 giây</strong></div>
      </div>
    `;

    // Z-tunnel SVG (đặt trên top, đồng bộ 2 sổ tay + thông số quạt + xả LN2 + định hình Demolding)
    renderZTunnelSvg('recTunnelSvg', {
      beltEval: res.beltPlan,
      zoneTemps: hmi.temps,
      fanInfo: hmi.fan,
      sprayInfo: hmi.spray,
      demoldCheck: res.thermalSummary.demoldCheck,
      highlights: null,
    });

    // Cooling curve chart
    recChartInstance = renderCoolingChart(
      'recCoolingChart',
      res.simulation,
      res.product.targetCoreTemp.min,
      res.product.targetCoreTemp.max,
      recChartInstance
    );
  }

  // -------------------- TAB 2: HIỆU CHỈNH TỪ THỰC TẾ --------------------
  function loadRecommendIntoCalibrate() {
    if (!lastRecommendation) return;
    const r = lastRecommendation;
    $('calProduct').value = r.product.id;
    $('calInletTemp').value = r.inputs.inletTempC;
    $('calTargetMin').value = r.product.targetCoreTemp.min;
    $('calTargetMax').value = r.product.targetCoreTemp.max;
    $('calV1').value = r.beltPlan.belts[0].v;
    $('calV2').value = r.beltPlan.belts[1].v;
    $('calV3').value = r.beltPlan.belts[2].v;
    $('calTempInlet').value = r.hmiSettings.temps.inlet;
    $('calTempLower').value = r.hmiSettings.temps.lower;
    $('calTempOutlet').value = r.hmiSettings.temps.outlet;
    $('calFanTop').value = r.hmiSettings.fan.top.level;
    $('calFanLeft').value = r.hmiSettings.fan.left.level;
    $('calFanRight').value = r.hmiSettings.fan.right.level;
    $('calSprayLower').value = r.hmiSettings.spray.lower.spray;
    updateCalibrate();
  }

  function loadHmiSnapshotIntoCalibrate() {
    const snap = DB.machine.hmiSnapshot;
    $('calTempInlet').value = snap.inletTemp;
    $('calTempLower').value = snap.lowerTemp;
    $('calTempOutlet').value = snap.outletTemp;
    $('calFanTop').value = snap.fanLevel;
    $('calFanLeft').value = snap.fanLevel;
    $('calFanRight').value = snap.fanLevel;
    $('calSprayLower').value = snap.spray.lower.spray;
    $('calO2').value = snap.o2Percent;
    $('calLn2Press').value = snap.ln2PressureMpa;
    updateCalibrate();
  }

  function initCalibrateTab() {
    const inputIds = [
      'calProduct',
      'calInletTemp',
      'calActualCore',
      'calTargetMax',
      'calTargetMin',
      'calV1',
      'calV2',
      'calV3',
      'calTempInlet',
      'calTempLower',
      'calTempOutlet',
      'calFanTop',
      'calFanLeft',
      'calFanRight',
      'calSprayLower',
      'calO2',
      'calLn2Press',
      'calAntiPileup',
    ];
    inputIds.forEach((id) => {
      $(id).addEventListener('input', updateCalibrate);
      $(id).addEventListener('change', updateCalibrate);
    });

    $('btnLoadHmiSnapshot').addEventListener('click', loadHmiSnapshotIntoCalibrate);
    $('btnLoadFromRecommend').addEventListener('click', loadRecommendIntoCalibrate);
    updateCalibrate();
  }

  function updateCalibrate() {
    const v1 = Number($('calV1').value) || 300;
    const v2 = Number($('calV2').value) || 500;
    const v3 = Number($('calV3').value) || 500;
    const liveBelts = ENG.evaluateBelts(v1, v2, v3);
    $('calLiveActTime').textContent = `Tổng thời gian đang chạy: ${liveBelts.totalFormatted} (B1: ${liveBelts.belts[0].timeFormatted} • B2: ${liveBelts.belts[1].timeFormatted} • B3: ${liveBelts.belts[2].timeFormatted})`;

    const tMin = Number($('calTargetMin').value);
    const tMax = Number($('calTargetMax').value);
    const safeMin = Math.min(tMin, tMax);
    const safeMax = Math.max(tMin, tMax);

    const res = ENG.computeFieldCalibration({
      productId: $('calProduct').value,
      inletTempC: $('calInletTemp').value,
      actualCoreTempC: $('calActualCore').value,
      targetMinC: safeMin,
      targetMaxC: safeMax,
      targetIdealC: Number(((safeMin + safeMax) / 2).toFixed(1)),
      v1Act: v1,
      v2Act: v2,
      v3Act: v3,
      chamberInletC: $('calTempInlet').value,
      chamberLowerC: $('calTempLower').value,
      chamberOutletC: $('calTempOutlet').value,
      fanTopAct: $('calFanTop').value,
      fanLeftAct: $('calFanLeft').value,
      fanRightAct: $('calFanRight').value,
      sprayInletCycle: 10,
      sprayInletDur: 5,
      sprayLowerCycle: 10,
      sprayLowerDur: $('calSprayLower').value,
      sprayOutletCycle: 10,
      sprayOutletDur: 3,
      o2Percent: $('calO2').value,
      ln2PressureMpa: $('calLn2Press').value,
      antiPileup: $('calAntiPileup').checked,
    });

    const banner = $('calStatusBanner');
    if (res.error) {
      banner.className = 'status-banner danger';
      banner.innerHTML = `<div class="status-banner-title">⚠️ Dữ liệu đo chưa hợp lệ</div><div style="font-size:13px;">${res.error}</div>`;
      return;
    }

    const icon = res.status === 'ok' ? '✅' : res.status === 'too_warm' ? '⚠️' : '❄️';
    banner.className = `status-banner ${res.status}`;
    banner.innerHTML = `
      <div class="status-banner-title">${icon} ${res.statusTitle}</div>
      <div style="font-size:13px;color:var(--text-0);">${res.statusDesc}</div>
    `;

    const hl = res.highlights;
    const fanTopLv = $('calFanTop').value || 'H';
    const fanLeftLv = $('calFanLeft').value || 'H';
    const fanRightLv = $('calFanRight').value || 'H';
    const calSprayLo = Number($('calSprayLower').value) || 3;
    const calO2 = $('calO2').value !== '' ? Number($('calO2').value) : null;

    // 1. Sơ đồ mô phỏng đường đi chữ Z + Highlight Đỏ Nhẹ Neon ngay trên TOP Tab 02
    renderZTunnelSvg('calTunnelSvg', {
      beltEval: res.calibrated.recommendedBelts,
      zoneTemps: {
        inlet: Number($('calTempInlet').value),
        lower: Number($('calTempLower').value),
        outlet: Number($('calTempOutlet').value),
      },
      fanInfo: {
        top: { level: fanTopLv, rpm: DB.machine.fans.top[fanTopLv] },
        left: { level: fanLeftLv, rpm: DB.machine.fans.left[fanLeftLv] },
        right: { level: fanRightLv, rpm: DB.machine.fans.right[fanRightLv] },
        exhaustInlet: DB.machine.fans.exhaust.inletDefaultRpm,
        exhaustOutlet: DB.machine.fans.exhaust.outletDefaultRpm,
      },
      sprayInfo: {
        inlet: { cycle: 10, spray: 5 },
        lower: { cycle: 10, spray: calSprayLo },
        outlet: { cycle: 10, spray: 3 },
      },
      demoldCheck: res.calibrated.demoldCheck,
      highlights: hl,
      o2Percent: calO2,
    });

    // Thanh tóm tắt các điểm cần cân chỉnh / bị vướng (đỏ nhẹ neon)
    const diagTag = $('calDiagramTag');
    if (hl.hasAnyIssue) {
      diagTag.textContent = `${hl.summaryTags.length} điểm cần cân chỉnh / vướng`;
      diagTag.style.color = 'var(--neon-red-bright)';
      diagTag.style.borderColor = 'var(--neon-red)';
      diagTag.style.background = 'var(--neon-red-soft)';
      $('calNeonSummary').innerHTML = hl.summaryTags
        .map((t) => `<span class="neon-badge">● ${t}</span>`)
        .join('');
    } else {
      diagTag.textContent = 'Ổn định — Không vướng';
      diagTag.style.color = 'var(--green)';
      diagTag.style.borderColor = 'rgba(16,185,129,0.4)';
      diagTag.style.background = 'var(--green-soft)';
      $('calNeonSummary').innerHTML =
        '<div class="alert-item ok" style="width:100%;">✅ Toàn bộ 3 băng tải, buồng đông và thông số an toàn đều ổn định — không có điểm vướng.</div>';
    }

    $('calKpiActTime').textContent = res.actual.belts.totalFormatted;
    $('calKpiActCore').textContent = hl.anyZoneBelowMin
      ? `Tâm đo: ${res.actual.tCoreAct}°C • Buồng ${res.actual.tChamberAvg}°C → Cân bằng ${res.actual.tChamberSafeAvg}°C`
      : `Tâm đo được: ${res.actual.tCoreAct}°C (Buồng TB ${res.actual.tChamberAvg}°C)`;
    $('calKpiNewTime').textContent = res.calibrated.recommendedBelts.totalFormatted;
    $('calKpiTargetSub').textContent = `Mục tiêu lý tưởng ${res.calibrated.targetIdeal}°C (tính toán ${res.calibrated.newIdealFormatted})`;

    const deltaEl = $('calKpiDeltaTime');
    deltaEl.textContent = res.calibrated.deltaFormatted;
    deltaEl.className = `kpi-val ${res.status === 'ok' ? 'green' : res.status === 'too_warm' ? 'amber' : 'cyan'}`;
    $('calKpiDeltaBox').classList.toggle('neon-alert-card', hl.timeNeedsAdjust);

    $('calKpiWindowTime').textContent = `${res.calibrated.newMinFormatted} – ${res.calibrated.newMaxFormatted}`;
    $('calKpiWindowSub').textContent = `Ứng với ${safeMax}°C → ${safeMin}°C`;

    // Belt cards with old -> new comparison + highlight đỏ nhẹ neon cho belt cần chỉnh / vướng biên
    const oldVs = [v1, v2, v3];
    $('calBeltCards').innerHTML = res.calibrated.recommendedBelts.belts
      .map((b, idx) => {
        const bhl = hl.belts[idx];
        const diffV = b.v - oldVs[idx];
        const diffTxt = diffV === 0 ? 'Giữ nguyên' : `${diffV > 0 ? '+' : ''}${diffV}v so với hiện tại`;
        const neonClass = bhl.alert ? 'neon-alert-card' : '';
        const badgeHtml = bhl.badge ? `<span class="neon-badge">${bhl.badge}</span>` : `<span class="belt-len">Cũ: ${oldVs[idx]}v</span>`;
        return `
        <div class="belt-card b${idx + 1} ${neonClass}">
          <div class="belt-card-top">
            <span class="belt-name">${b.name}</span>
            ${badgeHtml}
          </div>
          <div class="belt-rpm">${b.v}<small> vòng (v)</small></div>
          <div class="belt-meta">
            <span>⏱ ${b.timeFormatted} • ${b.speedMPerMin.toFixed(2)} m/p</span>
            <span>${diffTxt}</span>
          </div>
        </div>
      `;
      })
      .join('');

    // Alerts (dùng neon-warn đỏ nhẹ neon cho mọi mục cảnh báo / vướng)
    const combinedAlerts = [...res.safetyAlerts, ...res.extraSuggestions];
    if (combinedAlerts.length === 0) {
      combinedAlerts.push({
        level: 'ok',
        text: 'Các thông số vận hành và an toàn đang ở trạng thái ổn định.',
      });
    }
    $('calAlerts').innerHTML = combinedAlerts
      .map((a) => {
        const cls = a.level === 'warn' || a.level === 'danger' ? 'neon-warn' : a.level;
        return `<div class="alert-item ${cls}">${a.text}</div>`;
      })
      .join('');

    // Calibrated Cooling Curve Chart
    calChartInstance = renderCoolingChart(
      'calCoolingChart',
      res.simulation,
      safeMin,
      safeMax,
      calChartInstance
    );
  }

  // -------------------- TAB 3: BẢNG TRA & MÔ PHỎNG 3 BELT --------------------
  function initBeltsTab() {
    const pairs = [
      ['manV1', 'manR1'],
      ['manV2', 'manR2'],
      ['manV3', 'manR3'],
    ];

    pairs.forEach(([numId, rngId]) => {
      $(numId).addEventListener('input', () => {
        $(rngId).value = $(numId).value;
        updateManualBelts();
      });
      $(rngId).addEventListener('input', () => {
        $(numId).value = $(rngId).value;
        updateManualBelts();
      });
    });

    $('btnAutoSyncManual').addEventListener('click', () => {
      const cur = ENG.evaluateBelts($('manV1').value, $('manV2').value, $('manV3').value);
      const balanced = ENG.solveBeltsForTime(cur.totalSec, { antiPileup: true, roundStep: 10 });
      $('manV1').value = $('manR1').value = balanced.belts[0].v;
      $('manV2').value = $('manR2').value = balanced.belts[1].v;
      $('manV3').value = $('manR3').value = balanced.belts[2].v;
      updateManualBelts();
    });

    renderCalibrationTable();
    renderProductThermalNotes();
    updateManualBelts();
  }

  function updateManualBelts() {
    const ev = ENG.evaluateBelts($('manV1').value, $('manV2').value, $('manV3').value);
    const [b1, b2, b3] = ev.belts;

    $('manT1').textContent = b1.timeFormatted;
    $('manS1').textContent = `Vận tốc dài: ${b1.speedMPerMin.toFixed(2)} m/phút`;
    $('manT2').textContent = b2.timeFormatted;
    $('manS2').textContent = `Vận tốc dài: ${b2.speedMPerMin.toFixed(2)} m/phút`;
    $('manT3').textContent = b3.timeFormatted;
    $('manS3').textContent = `Vận tốc dài: ${b3.speedMPerMin.toFixed(2)} m/phút`;

    $('manTotalTime').textContent = ev.totalFormatted;
    $('manAvgSpeed').textContent = `${ev.avgSpeedMPerMin.toFixed(2)} m/p`;

    const r12 = $('manRatio12');
    r12.textContent = `${ev.ratio12.toFixed(2)}×`;
    r12.className = `kpi-val ${ev.ratio12 > 1.35 ? 'red' : ev.ratio12 > 1.15 ? 'amber' : 'green'}`;

    const r23 = $('manRatio23');
    r23.textContent = `${ev.ratio23.toFixed(2)}×`;
    r23.className = `kpi-val ${ev.ratio23 > 1.35 ? 'red' : ev.ratio23 > 1.15 ? 'amber' : 'green'}`;

    $('manPileupAlert').innerHTML = `<div class="alert-item ${ev.pileupLevel}">${ev.pileupMessage}</div>`;
  }

  function renderCalibrationTable() {
    const tbody = document.querySelector('#calibrationTable tbody');
    const b1 = DB.machine.belts.belt1;
    const b2 = DB.machine.belts.belt2;
    const b3 = DB.machine.belts.belt3;

    const allVs = Array.from(
      new Set([
        ...b1.calibration.map((p) => p[0]),
        ...b2.calibration.map((p) => p[0]),
        ...b3.calibration.map((p) => p[0]),
      ])
    ).sort((a, b) => a - b);

    const map1 = new Map(b1.calibration);
    const map2 = new Map(b2.calibration);
    const map3 = new Map(b3.calibration);

    tbody.innerHTML = allVs
      .map((v) => {
        const t1 = map1.get(v);
        const t2 = map2.get(v);
        const t3 = map3.get(v);
        const s1 = t1 ? (b1.lengthM / (t1 / 60)).toFixed(2) : '—';
        const s2 = t2 ? (b2.lengthM / (t2 / 60)).toFixed(2) : '—';
        const s3 = t3 ? (b3.lengthM / (t3 / 60)).toFixed(2) : '—';
        return `
          <tr>
            <td>${v}v</td>
            <td>${t1 ? ENG.formatSeconds(t1) : '—'}</td>
            <td>${s1}</td>
            <td>${t2 ? ENG.formatSeconds(t2) : '—'}</td>
            <td>${s2}</td>
            <td>${t3 ? ENG.formatSeconds(t3) : '—'}</td>
            <td>${s3}</td>
          </tr>
        `;
      })
      .join('');
  }

  function renderProductThermalNotes() {
    const prod = DB.products[0];
    const items = [
      { level: 'info', text: `<strong>Tài liệu tham chiếu:</strong> ${prod.referenceSource}` },
      {
        level: 'info',
        text: `<strong>Thông số nhiệt động học:</strong> Độ ẩm ${(prod.thermal.moistureFraction * 100).toFixed(1)}% • Điểm đóng băng ban đầu ${prod.thermal.initialFreezingPointC}°C • Cp trên đông ${prod.thermal.cpUnfrozen} kJ/kg·K • Cp dưới đông ${prod.thermal.cpFrozen} kJ/kg·K.`,
      },
      ...prod.notes.map((n) => ({ level: 'ok', text: n })),
    ];
    $('productThermalNotes').innerHTML = items
      .map((i) => `<div class="alert-item ${i.level}">${i.text}</div>`)
      .join('');

    const protoEl = $('manualProtocolsList');
    if (protoEl && DB.machine.manualProtocols) {
      protoEl.innerHTML = DB.machine.manualProtocols
        .map((p) => {
          const cls = p.level === 'danger' ? 'neon-warn' : p.level;
          return `<div class="alert-item ${cls}"><strong>${p.title}:</strong> ${p.detail}</div>`;
        })
        .join('');
    }
  }

  function renderEshChart() {
    const canvas = $('eshChart');
    if (!canvas || typeof Chart === 'undefined') return;
    if (eshChartInstance) eshChartInstance.destroy();

    const c = getChartColors();
    const pts = ENG.generateEshCurve(DB.products[0].id);

    eshChartInstance = new Chart(canvas, {
      type: 'line',
      data: {
        labels: pts.map((p) => `${p.tempC}°C`),
        datasets: [
          {
            label: 'Nhiệt dung riêng hiệu dụng Cp_eff (kJ/kg·K)',
            data: pts.map((p) => p.cpEff),
            borderColor: c.amber,
            backgroundColor: 'rgba(245, 158, 11, 0.16)',
            borderWidth: 2.2,
            pointRadius: 0,
            fill: true,
            yAxisID: 'y',
          },
          {
            label: 'Tỉ lệ nước đóng băng (%)',
            data: pts.map((p) => p.icePct),
            borderColor: c.cyan,
            borderWidth: 2,
            borderDash: [4, 4],
            pointRadius: 0,
            fill: false,
            yAxisID: 'y1',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { color: c.text, font: { size: 11 }, boxWidth: 12 } },
        },
        scales: {
          x: { ticks: { color: c.text, maxTicksLimit: 9 }, grid: { color: c.grid } },
          y: {
            position: 'left',
            title: { display: true, text: 'Cp_eff (kJ/kg·K)', color: c.amber, font: { size: 10.5 } },
            ticks: { color: c.text },
            grid: { color: c.grid },
          },
          y1: {
            position: 'right',
            min: 0,
            max: 100,
            title: { display: true, text: 'Đóng băng (%)', color: c.cyan, font: { size: 10.5 } },
            ticks: { color: c.text },
            grid: { drawOnChartArea: false },
          },
        },
      },
    });
  }

  // -------------------- BOOTSTRAP --------------------
  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initDrawer();
    initTabs();
    initRecommendTab();
    initCalibrateTab();
    initBeltsTab();
    if (window.Tridis180App && typeof window.Tridis180App.init === 'function') {
      window.Tridis180App.init();
    }
    const hashTab = (window.location.hash || '').replace('#', '');
    if (
      hashTab === 'calibrate' ||
      hashTab === 'belts' ||
      hashTab === 'recommend' ||
      hashTab === 'tridis-select' ||
      hashTab === 'tridis-sop' ||
      hashTab === 'tridis-matrix'
    ) {
      switchTab(hashTab);
    }
    if (hashTab === 'menu') {
      $('btnOpenDrawer').click();
    }
  });
})();
