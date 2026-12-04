/**
 * ============================================================================
 * ENGINE TÍNH TOÁN BĂNG TẢI 3 TẦNG CHỮ Z & NHIỆT ĐỘNG LỰC HỌC SPEEDCRYO
 * ============================================================================
 */

window.SpeedCryoEngine = (function () {
  'use strict';

  function getDB() {
    return window.SPEEDCRYO_DB;
  }

  // -------------------- ĐỊNH DẠNG THỜI GIAN --------------------
  function formatSeconds(totalSec) {
    if (!isFinite(totalSec) || totalSec < 0) return '—';
    const rounded = Math.round(totalSec);
    const m = Math.floor(rounded / 60);
    const s = rounded % 60;
    if (m === 0) return `${s}s`;
    return `${m}p${String(s).padStart(2, '0')}s`;
  }

  function formatDeltaSeconds(deltaSec) {
    if (!isFinite(deltaSec)) return '—';
    const sign = deltaSec > 0.5 ? '+' : deltaSec < -0.5 ? '-' : '';
    return `${sign}${formatSeconds(Math.abs(deltaSec))}`;
  }

  function roundToStep(val, step) {
    return Math.round(val / step) * step;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  // -------------------- NỘI SUY BĂNG TẢI THỰC ĐO --------------------
  /**
   * Nội suy thời gian chạy hết 1 belt (giây) từ số vòng cài đặt v.
   * Nội suy tuyến tính theo vận tốc (rate = 1/t) giữa 2 mốc đo liền kề:
   * - Chính xác tuyệt đối 0.0s tại mọi mốc đo thực tế.
   * - Chính xác về mặt vật lý vì vận tốc băng tải tỉ lệ thuận với v.
   */
  function beltTimeFromV(beltKey, vInput) {
    const belt = getDB().machine.belts[beltKey];
    const pts = belt.calibration;
    const v = Math.max(20, Number(vInput) || belt.minV);

    // Kiểm tra nằm trong khoảng đo
    if (v <= pts[0][0]) {
      // Ngoại suy tỉ lệ nghịch từ mốc thấp nhất (100v)
      return pts[0][1] * (pts[0][0] / v);
    }
    const last = pts[pts.length - 1];
    if (v >= last[0]) {
      // Ngoại suy tỉ lệ nghịch từ mốc cao nhất
      return last[1] * (last[0] / v);
    }

    for (let i = 0; i < pts.length - 1; i++) {
      const [v1, t1] = pts[i];
      const [v2, t2] = pts[i + 1];
      if (v >= v1 && v <= v2) {
        const r1 = 1 / t1;
        const r2 = 1 / t2;
        const frac = (v - v1) / (v2 - v1);
        const r = r1 + frac * (r2 - r1);
        return 1 / r;
      }
    }
    return last[1];
  }

  /**
   * Giải ngược: tìm số vòng v cần cài trên màn hình để đạt thời gian chạy tSec (giây).
   */
  function beltVFromTime(beltKey, tSecInput) {
    const belt = getDB().machine.belts[beltKey];
    const pts = belt.calibration;
    const tSec = Math.max(5, Number(tSecInput) || 60);
    const targetRate = 1 / tSec;

    // t lớn hơn mốc chậm nhất (100v) -> v < 100
    if (tSec >= pts[0][1]) {
      return pts[0][0] * (pts[0][1] / tSec);
    }
    const last = pts[pts.length - 1];
    if (tSec <= last[1]) {
      return last[0] * (last[1] / tSec);
    }

    for (let i = 0; i < pts.length - 1; i++) {
      const [v1, t1] = pts[i];
      const [v2, t2] = pts[i + 1];
      if (tSec <= t1 && tSec >= t2) {
        const r1 = 1 / t1;
        const r2 = 1 / t2;
        const frac = (targetRate - r1) / (r2 - r1);
        return v1 + frac * (v2 - v1);
      }
    }
    return belt.minV;
  }

  /**
   * Đánh giá bộ tốc độ 3 băng tải (v1, v2, v3) bất kỳ:
   * - Thời gian từng tầng & tổng thời gian chữ Z
   * - Vận tốc dài (m/phút) từng tầng
   * - Cảnh báo dồn hàng tại điểm chuyển tiếp Belt 1 -> Belt 2 và Belt 2 -> Belt 3
   */
  function evaluateBelts(v1, v2, v3) {
    const belts = getDB().machine.belts;
    const safety = getDB().machine.safety;

    const specs = [
      { key: 'belt1', v: Number(v1) },
      { key: 'belt2', v: Number(v2) },
      { key: 'belt3', v: Number(v3) },
    ];

    const details = specs.map((item) => {
      const cfg = belts[item.key];
      const timeSec = beltTimeFromV(item.key, item.v);
      const speedMPerMin = cfg.lengthM / (timeSec / 60);
      const outOfRange = item.v < cfg.minV || item.v > cfg.maxV;
      return {
        key: item.key,
        name: cfg.name,
        direction: cfg.direction,
        zoneName: cfg.zoneName,
        lengthM: cfg.lengthM,
        v: Math.round(item.v),
        minV: cfg.minV,
        maxV: cfg.maxV,
        timeSec,
        timeFormatted: formatSeconds(timeSec),
        speedMPerMin,
        outOfRange,
      };
    });

    const totalSec = details.reduce((acc, d) => acc + d.timeSec, 0);
    const totalLengthM = details.reduce((acc, d) => acc + d.lengthM, 0);

    const ratio12 = details[0].speedMPerMin / details[1].speedMPerMin;
    const ratio23 = details[1].speedMPerMin / details[2].speedMPerMin;

    let pileupLevel = 'ok';
    let pileupMessage = 'Vận tốc dài 3 tầng cân bằng tốt — hàng rơi chữ Z tơi đều, không dồn đống.';

    if (ratio12 > 1.35 || ratio23 > 1.35) {
      pileupLevel = 'danger';
      const where = ratio12 >= ratio23 ? 'Belt 1 → Belt 2' : 'Belt 2 → Belt 3';
      const maxR = Math.max(ratio12, ratio23).toFixed(2);
      pileupMessage = `Nguy cơ DỒN HÀNG CAO tại điểm chuyển ${where} (tầng trên chạy nhanh gấp ${maxR}× tầng dưới). Nên giảm số vòng tầng trên hoặc tăng tầng dưới.`;
    } else if (ratio12 > safety.beltPileupRatioWarn || ratio23 > safety.beltPileupRatioWarn) {
      pileupLevel = 'warn';
      const where = ratio12 >= ratio23 ? 'Belt 1 → Belt 2' : 'Belt 2 → Belt 3';
      const maxR = Math.max(ratio12, ratio23).toFixed(2);
      pileupMessage = `Lưu ý nhẹ tại ${where} (tỉ lệ tốc độ dài ${maxR}×). Nếu nạp hàng dày có thể hơi chồng lớp.`;
    }

    return {
      belts: details,
      totalSec,
      totalFormatted: formatSeconds(totalSec),
      totalLengthM,
      avgSpeedMPerMin: totalLengthM / (totalSec / 60),
      ratio12,
      ratio23,
      pileupLevel,
      pileupMessage,
    };
  }

  /**
   * Tự động tính bộ số vòng (v1, v2, v3) từ tổng thời gian ngâm yêu cầu (giây).
   * - antiPileup = true: giữ vận tốc dài Belt 1 <= Belt 2 <= Belt 3 (tỉ lệ 0.96 : 1.00 : 1.04)
   *   để hàng rơi từ tầng 1 -> 2 -> 3 tơi đều chuẩn IQF.
   * - Làm tròn số vòng theo bội 10v cho vận hành nhập nhanh trên màn hình.
   */
  function solveBeltsForTime(targetTotalSec, options) {
    const opts = Object.assign({ antiPileup: true, roundStep: 10 }, options || {});
    const belts = getDB().machine.belts;

    // Giới hạn thực tế của bảng đo 3 belt
    const maxTotalSec =
      beltTimeFromV('belt1', belts.belt1.minV) +
      beltTimeFromV('belt2', belts.belt2.minV) +
      beltTimeFromV('belt3', belts.belt3.minV);
    const minTotalSec =
      beltTimeFromV('belt1', belts.belt1.maxV) +
      beltTimeFromV('belt2', belts.belt2.maxV) +
      beltTimeFromV('belt3', belts.belt3.maxV);

    let limitStatus = 'ok';
    let clampedTarget = targetTotalSec;
    if (targetTotalSec > maxTotalSec) {
      limitStatus = 'exceeds_max_time';
      clampedTarget = maxTotalSec;
    } else if (targetTotalSec < minTotalSec) {
      limitStatus = 'below_min_time';
      clampedTarget = minTotalSec;
    }

    let v1, v2, v3;

    if (opts.antiPileup) {
      // Tỉ lệ vận tốc dài: Belt 1 = 0.96*u, Belt 2 = 1.00*u, Belt 3 = 1.04*u
      // => Tổng thời gian = (L1/0.96 + L2/1.00 + L3/1.04) / u_sec
      const w1 = belts.belt1.lengthM / 0.96;
      const w2 = belts.belt2.lengthM / 1.0;
      const w3 = belts.belt3.lengthM / 1.04;
      const wSum = w1 + w2 + w3;

      let t1 = clampedTarget * (w1 / wSum);
      let t2 = clampedTarget * (w2 / wSum);
      let t3 = clampedTarget * (w3 / wSum);

      v1 = clamp(beltVFromTime('belt1', t1), belts.belt1.minV, belts.belt1.maxV);
      v2 = clamp(beltVFromTime('belt2', t2), belts.belt2.minV, belts.belt2.maxV);
      v3 = clamp(beltVFromTime('belt3', t3), belts.belt3.minV, belts.belt3.maxV);

      // Nếu 1 belt chạm biên (vd Belt 1 chạm 100v), phân bổ lại thời gian còn thiếu sang Belt 2 & 3
      const actualT1 = beltTimeFromV('belt1', v1);
      const rem23 = clampedTarget - actualT1;
      if (Math.abs(actualT1 - t1) > 2 && rem23 > 20) {
        const t2Adj = rem23 * (w2 / (w2 + w3));
        const t3Adj = rem23 * (w3 / (w2 + w3));
        v2 = clamp(beltVFromTime('belt2', t2Adj), belts.belt2.minV, belts.belt2.maxV);
        v3 = clamp(beltVFromTime('belt3', t3Adj), belts.belt3.minV, belts.belt3.maxV);
      }
    } else {
      // Tìm 1 số vòng v chung cho cả 3 belt bằng binary search
      let lo = 100;
      let hi = 1500;
      for (let iter = 0; iter < 30; iter++) {
        const mid = (lo + hi) / 2;
        const tot =
          beltTimeFromV('belt1', mid) +
          beltTimeFromV('belt2', mid) +
          beltTimeFromV('belt3', mid);
        if (tot > clampedTarget) lo = mid;
        else hi = mid;
      }
      const vCommon = (lo + hi) / 2;
      v1 = v2 = v3 = vCommon;
    }

    if (opts.roundStep > 1) {
      v1 = clamp(roundToStep(v1, opts.roundStep), belts.belt1.minV, belts.belt1.maxV);
      v2 = clamp(roundToStep(v2, opts.roundStep), belts.belt2.minV, belts.belt2.maxV);
      v3 = clamp(roundToStep(v3, opts.roundStep), belts.belt3.minV, belts.belt3.maxV);
    }

    const evaluation = evaluateBelts(v1, v2, v3);
    return Object.assign(evaluation, {
      requestedSec: targetTotalSec,
      requestedFormatted: formatSeconds(targetTotalSec),
      maxMachineSec: maxTotalSec,
      minMachineSec: minTotalSec,
      limitStatus,
      antiPileup: opts.antiPileup,
    });
  }

  // -------------------- MÔ HÌNH NHIỆT ĐỘNG LỰC HỌC (ESH XOÀI CAM RANH) --------------------
  /**
   * Tỉ lệ nước đóng băng f_ice(T) theo cân bằng pha (Nguyễn Việt Dũng 2014).
   */
  function getIceFraction(T, thermal) {
    const Tf = thermal.initialFreezingPointC;
    if (T >= Tf) return 0;
    const freezable = 1 - thermal.boundWaterFraction;
    return clamp(freezable * (1 - Tf / T), 0, freezable);
  }

  /**
   * Nhiệt dung riêng hiệu dụng Cp_eff(T) (kJ/kg·K) tại nhiệt độ T (°C).
   * Bao gồm cả nhiệt hiện + ẩn nhiệt chuyển pha liên tục dưới điểm đông Tf.
   */
  function getEffectiveCp(T, thermal) {
    const Tf = thermal.initialFreezingPointC;
    if (T >= Tf) return thermal.cpUnfrozen;
    const f = getIceFraction(T, thermal);
    const cpSens = thermal.cpUnfrozen * (1 - f) + thermal.cpFrozen * f;
    const freezable = 1 - thermal.boundWaterFraction;
    const cpLatent =
      (thermal.moistureFraction * thermal.latentHeatWater * freezable * -Tf) /
      (T * T);
    return cpSens + cpLatent;
  }

  /**
   * Tích phân biến thiên Enthalpy ΔH (kJ/kg) cần rút ra khi làm lạnh sản phẩm từ tHigh xuống tLow.
   */
  function getDeltaH(tHigh, tLow, thermal) {
    if (tLow >= tHigh) return 0;
    const span = tHigh - tLow;
    const steps = Math.max(240, Math.ceil(span / 0.05));
    const dt = span / steps;
    let sum = 0;
    for (let i = 0; i < steps; i++) {
      const T = tLow + (i + 0.5) * dt;
      sum += getEffectiveCp(T, thermal) * dt;
    }
    return sum;
  }

  /**
   * Tính hệ số truyền nhiệt đối lưu hiệu dụng h (W/m²·K) từ cấu hình Quạt + Xả khí LN2.
   */
  function computeEffectiveH(fanLevels, sprayCfg) {
    const hMap = getDB().machine.fans.convectionH;
    const hTop = hMap[fanLevels.top || 'M'] || hMap.M;
    const hLeft = hMap[fanLevels.left || 'M'] || hMap.M;
    const hRight = hMap[fanLevels.right || 'M'] || hMap.M;
    const hFan = 0.34 * hTop + 0.33 * hLeft + 0.33 * hRight;

    // Tính trung bình tỉ lệ phun LN2 (duty = spray / cycle) của 3 vùng
    const dutyIn =
      sprayCfg.inlet.cycle > 0 ? sprayCfg.inlet.spray / sprayCfg.inlet.cycle : 0.35;
    const dutyLo =
      sprayCfg.lower.cycle > 0 ? sprayCfg.lower.spray / sprayCfg.lower.cycle : 0.35;
    const dutyOut =
      sprayCfg.outlet.cycle > 0 ? sprayCfg.outlet.spray / sprayCfg.outlet.cycle : 0.3;
    const avgDuty = clamp((dutyIn + dutyLo + dutyOut) / 3, 0.05, 1.0);

    // Phun sương LN2 trực tiếp làm tăng hệ số trao đổi nhiệt bề mặt
    const sprayFactor = 1 + 0.28 * (avgDuty - 0.33);
    return {
      hEff: hFan * sprayFactor,
      hFan,
      avgDuty,
      dutyIn,
      dutyLo,
      dutyOut,
    };
  }

  /**
   * Tính hiệu nhiệt độ trung bình logarit (LMTD) dẫn động quá trình cấp đông
   * giữa vùng chuyển pha/tâm sản phẩm và nhiệt độ buồng đông hiệu dụng.
   */
  function computeEffectiveDeltaT(tIn, tCore, tChamber, Tf) {
    // Phần lớn thời gian cấp đông diễn ra từ Tf xuống tCore
    const tStart = Math.min(tIn, Tf);
    const dT1 = Math.max(2, tStart - tChamber);
    const dT2 = Math.max(1.5, tCore - tChamber);
    if (Math.abs(dT1 - dT2) < 0.2) return (dT1 + dT2) / 2;
    return (dT1 - dT2) / Math.log(dT1 / dT2);
  }

  /**
   * Mô phỏng đường cong hạ nhiệt tâm sản phẩm dọc theo 3 tầng băng tải chữ Z.
   * Trả về mảng điểm { timeSec, timeMin, tempC, zoneTempC, belt } để vẽ Chart.js.
   */
  function simulateCoolingCurve(params) {
    const { tIn, tTarget, thermal, beltEval, zoneTemps } = params;
    const totalSec = beltEval.totalSec;
    const t1End = beltEval.belts[0].timeSec;
    const t2End = t1End + beltEval.belts[1].timeSec;

    const totalDeltaH = getDeltaH(tIn, tTarget, thermal);
    const numPts = 60;
    const dt = totalSec / numPts;

    // Tính tổng trọng số nhiệt động (dT_driving * dt) dọc 3 vùng để phân bổ rút nhiệt chính xác
    function getZoneTempAt(sec) {
      if (sec <= t1End) return zoneTemps.inlet;
      if (sec <= t2End) return zoneTemps.lower;
      return zoneTemps.outlet;
    }

    function getBeltLabelAt(sec) {
      if (sec <= t1End) return 'Belt 1';
      if (sec <= t2End) return 'Belt 2';
      return 'Belt 3';
    }

    // Dùng lặp tiến nhiệt độ từng bước nhỏ sao cho tổng enthalpy rút ra khớp chính xác điểm đích
    // Bước 1: tính tốc độ rút enthalpy tỉ lệ với (T_prod - T_zone)
    let kScale = 1.0;
    function runTrajectory(scale) {
      let T = tIn;
      const pts = [
        {
          timeSec: 0,
          timeMin: 0,
          tempC: Number(T.toFixed(2)),
          zoneTempC: zoneTemps.inlet,
          belt: 'Belt 1',
        },
      ];
      for (let i = 1; i <= numPts; i++) {
        const sec = i * dt;
        const zT = getZoneTempAt(sec - dt * 0.5);
        const driving = Math.max(0.5, T - zT);
        const dHStep = scale * driving * dt;
        // Giảm nhiệt độ sao cho Cp_eff(T) * dT = dHStep (sub-stepping 5 lần để ổn định qua đỉnh ESH)
        const sub = 6;
        for (let s = 0; s < sub; s++) {
          const cp = getEffectiveCp(T, thermal);
          const dT = dHStep / sub / cp;
          T = Math.max(zT + 0.5, T - dT);
        }
        pts.push({
          timeSec: Number(sec.toFixed(1)),
          timeMin: Number((sec / 60).toFixed(2)),
          tempC: Number(T.toFixed(2)),
          zoneTempC: zT,
          belt: getBeltLabelAt(sec),
        });
      }
      return pts;
    }

    // Binary search tìm kScale sao cho nhiệt độ cuối đường cong khớp chính xác tTarget
    let lo = 1e-4;
    let hi = 2.0;
    for (let iter = 0; iter < 32; iter++) {
      const mid = (lo + hi) / 2;
      const traj = runTrajectory(mid);
      const endT = traj[traj.length - 1].tempC;
      if (endT > tTarget) lo = mid;
      else hi = mid;
    }
    kScale = (lo + hi) / 2;
    return {
      points: runTrajectory(kScale),
      t1EndSec: t1End,
      t2EndSec: t2End,
      totalSec,
      totalDeltaH,
    };
  }

  /**
   * Tạo dữ liệu đường cong Nhiệt dung riêng hiệu dụng Cp_eff(T) của Xoài Cam Ranh.
   */
  function generateEshCurve(productId) {
    const product = getDB().products.find((p) => p.id === productId) || getDB().products[0];
    const thermal = product.thermal;
    const pts = [];
    for (let T = 20; T >= -20; T -= 0.5) {
      const cp = getEffectiveCp(T, thermal);
      pts.push({
        tempC: Number(T.toFixed(1)),
        cpEff: Number(Math.min(cp, 140).toFixed(2)), // giới hạn hiển thị đỉnh gọn đẹp
        icePct: Number((getIceFraction(T, thermal) * 100).toFixed(1)),
      });
    }
    return pts;
  }

  // -------------------- BƯỚC 1: ĐỀ XUẤT CÀI ĐẶT (RECOMMEND) --------------------
  function computeRecommendation(input) {
    const db = getDB();
    const product =
      db.products.find((p) => p.id === input.productId) || db.products[0];
    const cut =
      product.cuts.find((c) => c.id === input.cutId) || product.cuts[0];
    const mode =
      db.operatingModes[input.modeId] || db.operatingModes.balanced;

    const thicknessMm = clamp(
      Number(input.thicknessMm) || cut.thicknessMm,
      5,
      60
    );
    const inletTempC = clamp(
      Number(input.inletTempC) ?? product.defaultInletTemp,
      0,
      40
    );
    const targetCoreTempC = clamp(
      Number(input.targetCoreTempC) ?? product.targetCoreTemp.ideal,
      -30,
      -2
    );
    const antiPileup = input.antiPileup !== false;

    const thermal = product.thermal;
    const D = thicknessMm / 1000; // mét

    // Nhiệt độ buồng đông trung bình có trọng số theo tỉ lệ chiều dài 3 tầng (38% / 28.5% / 33.5%)
    const zTemps = mode.temps;
    const tChamberAvg =
      0.381 * zTemps.inlet + 0.284 * zTemps.lower + 0.335 * zTemps.outlet;

    // Hệ số truyền nhiệt đối lưu h từ quạt & xả LN2 của chế độ
    const hInfo = computeEffectiveH(mode.fan, mode.spray);

    // Biến thiên Enthalpy theo đường cong ESH Xoài Cam Ranh
    const deltaHKj = getDeltaH(inletTempC, targetCoreTempC, thermal);
    const deltaHJ = deltaHKj * 1000;

    // Hiệu nhiệt độ dẫn động hiệu dụng
    const dTEff = computeEffectiveDeltaT(
      inletTempC,
      targetCoreTempC,
      tChamberAvg,
      thermal.initialFreezingPointC
    );

    // Công thức Plank / Cleland-Earle cải tiến
    const resistConv = (cut.geometryP * D) / hInfo.hEff;
    const resistCond = (cut.geometryR * D * D) / thermal.kFrozen;
    const requiredSec =
      ((thermal.densityKgM3 * deltaHJ) / dTEff) * (resistConv + resistCond);

    // Giải tốc độ 3 băng tải chữ Z
    const beltPlan = solveBeltsForTime(requiredSec, {
      antiPileup,
      roundStep: 10,
    });

    // Mô phỏng đường cong hạ nhiệt dọc theo 3 belt
    const sim = simulateCoolingCurve({
      tIn: inletTempC,
      tTarget: targetCoreTempC,
      thermal,
      beltEval: beltPlan,
      zoneTemps: zTemps,
    });

    // Cảnh báo & lời khuyên thông minh
    const advisories = [];
    if (beltPlan.limitStatus === 'exceeds_max_time') {
      advisories.push({
        level: 'warn',
        text: `Thời gian cấp đông lý thuyết (${formatSeconds(requiredSec)}) vượt mức chạy chậm tối đa của 3 belt (${formatSeconds(beltPlan.maxMachineSec)} tại 100v). Khuyến nghị chuyển sang chế độ "Tăng tốc năng suất" hoặc giảm độ dày miếng cắt.`,
      });
    } else if (beltPlan.limitStatus === 'below_min_time') {
      advisories.push({
        level: 'info',
        text: `Sản phẩm mỏng, hạ nhiệt rất nhanh (${formatSeconds(requiredSec)}). Có thể chuyển sang chế độ "Tiết kiệm LN2" để tiết kiệm nitơ lỏng.`,
      });
    } else {
      advisories.push({
        level: 'ok',
        text: `Thông số nằm gọn trong dải tối ưu của máy JSSD-11 — nhiệt độ buồng êm (không âm quá sâu), tiết kiệm LN2 và giữ cấu trúc thịt ${product.name.toLowerCase()}.`,
      });
    }

    if (targetCoreTempC > product.targetCoreTemp.max) {
      advisories.push({
        level: 'warn',
        text: `Nhiệt độ tâm mục tiêu (${targetCoreTempC}°C) đang cao hơn yêu cầu chuẩn (${product.targetCoreTemp.min}°C đến ${product.targetCoreTemp.max}°C).`,
      });
    } else if (targetCoreTempC < product.targetCoreTemp.min) {
      advisories.push({
        level: 'info',
        text: `Nhiệt độ tâm mục tiêu (${targetCoreTempC}°C) sâu hơn mức yêu cầu (${product.targetCoreTemp.min}°C đến ${product.targetCoreTemp.max}°C) — sẽ tốn thêm thời gian và LN2.`,
      });
    }

    // Ước tính thời gian đi qua vùng kết tinh băng tối đa (0°C -> -5°C)
    let tEnterCrystal = null;
    let tExitCrystal = null;
    for (const pt of sim.points) {
      if (tEnterCrystal === null && pt.tempC <= 0) tEnterCrystal = pt.timeSec;
      if (tExitCrystal === null && pt.tempC <= -5) tExitCrystal = pt.timeSec;
    }
    const crystalZoneSec =
      tEnterCrystal !== null && tExitCrystal !== null
        ? Math.max(0, tExitCrystal - tEnterCrystal)
        : null;

    return {
      product,
      cut,
      mode,
      inputs: {
        thicknessMm,
        inletTempC,
        targetCoreTempC,
        antiPileup,
      },
      thermalSummary: {
        deltaHKj: Number(deltaHKj.toFixed(1)),
        iceFractionPct: Number(
          (getIceFraction(targetCoreTempC, thermal) * 100).toFixed(1)
        ),
        tChamberAvg: Number(tChamberAvg.toFixed(1)),
        hEff: Number(hInfo.hEff.toFixed(1)),
        avgSprayDutyPct: Math.round(hInfo.avgDuty * 100),
        crystalZoneSec,
      },
      hmiSettings: {
        temps: zTemps,
        fan: {
          top: {
            level: mode.fan.top,
            rpm: db.machine.fans.top[mode.fan.top],
          },
          left: {
            level: mode.fan.left,
            rpm: db.machine.fans.left[mode.fan.left],
          },
          right: {
            level: mode.fan.right,
            rpm: db.machine.fans.right[mode.fan.right],
          },
          exhaustInlet: mode.fan.exhaustInlet,
          exhaustOutlet: mode.fan.exhaustOutlet,
        },
        spray: mode.spray,
      },
      beltPlan,
      simulation: sim,
      advisories,
    };
  }

  // -------------------- BƯỚC 2: HIỆU CHỈNH TỪ THỰC TẾ VẬN HÀNH --------------------
  /**
   * Nhận thông số vận hành thực tế đạt được trên máy + nhiệt độ tâm sản phẩm đo thực tế đầu ra
   * -> Suy ngược năng lực truyền nhiệt thực tế của mẻ hàng đó
   * -> Tính ra thời gian ngâm hợp lý & bộ số vòng Belt 1/2/3 mới để đạt chuẩn (-10°C đến -13°C).
   */
  function computeFieldCalibration(input) {
    const db = getDB();
    const product =
      db.products.find((p) => p.id === input.productId) || db.products[0];
    const thermal = product.thermal;

    const tInAct = Number(input.inletTempC);
    const tCoreAct = Number(input.actualCoreTempC);

    const tInletCh = Number(input.chamberInletC);
    const tLowerCh = Number(input.chamberLowerC);
    const tOutletCh = Number(input.chamberOutletC);

    const v1Act = Number(input.v1Act);
    const v2Act = Number(input.v2Act);
    const v3Act = Number(input.v3Act);

    const fanAct = input.fanLevelAct || 'H';
    const sprayInAct = {
      cycle: Math.max(1, Number(input.sprayInletCycle) || 10),
      spray: Math.max(0, Number(input.sprayInletDur) || 4),
    };
    const sprayLoAct = {
      cycle: Math.max(1, Number(input.sprayLowerCycle) || 10),
      spray: Math.max(0, Number(input.sprayLowerDur) || 3),
    };
    const sprayOutAct = {
      cycle: Math.max(1, Number(input.sprayOutletCycle) || 10),
      spray: Math.max(0, Number(input.sprayOutletDur) || 3),
    };

    const targetMin =
      input.targetMinC !== undefined
        ? Number(input.targetMinC)
        : product.targetCoreTemp.min; // -13
    const targetMax =
      input.targetMaxC !== undefined
        ? Number(input.targetMaxC)
        : product.targetCoreTemp.max; // -10
    const targetIdeal =
      input.targetIdealC !== undefined
        ? Number(input.targetIdealC)
        : (targetMin + targetMax) / 2; // -11.5

    const antiPileup = input.antiPileup !== false;

    // 1. Đánh giá bộ băng tải thực tế đang chạy
    const actualBelts = evaluateBelts(v1Act, v2Act, v3Act);
    const tActSec = actualBelts.totalSec;

    // Nhiệt độ buồng đông thực tế có trọng số theo thời gian lưu thực tế trên từng belt
    const w1 = actualBelts.belts[0].timeSec / tActSec;
    const w2 = actualBelts.belts[1].timeSec / tActSec;
    const w3 = actualBelts.belts[2].timeSec / tActSec;
    const tChamberAct = w1 * tInletCh + w2 * tLowerCh + w3 * tOutletCh;

    // Kiểm tra dữ liệu hợp lệ cơ bản
    if (!(tCoreAct < tInAct - 0.5)) {
      return {
        error:
          'Nhiệt độ tâm sản phẩm đo được ở đầu ra phải thấp hơn nhiệt độ đầu vào ít nhất 0.5°C để tính hiệu chỉnh.',
        actualBelts,
      };
    }
    if (tCoreAct <= tChamberAct + 0.5) {
      return {
        error:
          'Nhiệt độ tâm sản phẩm không thể thấp hơn nhiệt độ buồng đông trung bình. Vui lòng kiểm tra lại số đo.',
        actualBelts,
      };
    }

    // 2. Tính Enthalpy thực tế đã rút & Enthalpy yêu cầu
    const dHAct = getDeltaH(tInAct, tCoreAct, thermal);
    const dHReqIdeal = getDeltaH(tInAct, targetIdeal, thermal);
    const dHReqMinTime = getDeltaH(tInAct, targetMax, thermal); // -10°C (nhanh nhất trong dải đạt)
    const dHReqMaxTime = getDeltaH(tInAct, targetMin, thermal); // -13°C (lâu nhất trong dải đạt)

    // 3. Tính hiệu nhiệt độ dẫn động LMTD thực tế & mục tiêu
    const dTAct = computeEffectiveDeltaT(
      tInAct,
      tCoreAct,
      tChamberAct,
      thermal.initialFreezingPointC
    );
    const dTReqIdeal = computeEffectiveDeltaT(
      tInAct,
      targetIdeal,
      tChamberAct,
      thermal.initialFreezingPointC
    );
    const dTReqMinTime = computeEffectiveDeltaT(
      tInAct,
      targetMax,
      tChamberAct,
      thermal.initialFreezingPointC
    );
    const dTReqMaxTime = computeEffectiveDeltaT(
      tInAct,
      targetMin,
      tChamberAct,
      thermal.initialFreezingPointC
    );

    // 4. Suy ngược thời gian ngâm hợp lý (hấp thụ hoàn toàn sai số độ dày, tải băng, áp suất thực tế!)
    const factorIdeal = (dHReqIdeal / dHAct) * (dTAct / dTReqIdeal);
    const factorMinTime = (dHReqMinTime / dHAct) * (dTAct / dTReqMinTime);
    const factorMaxTime = (dHReqMaxTime / dHAct) * (dTAct / dTReqMaxTime);

    const newIdealSec = tActSec * factorIdeal;
    const newMinSec = tActSec * factorMinTime; // để chạm -10°C
    const newMaxSec = tActSec * factorMaxTime; // để chạm -13°C
    const deltaSec = newIdealSec - tActSec;

    // 5. Đánh giá trạng thái mẻ đo thực tế
    let status = 'ok';
    let statusTitle = 'ĐẠT CHUẨN NHIỆT ĐỘ SẢN PHẨM';
    let statusDesc = `Nhiệt độ tâm đầu ra (${tCoreAct}°C) nằm gọn trong dải yêu cầu (${targetMin}°C đến ${targetMax}°C).`;

    if (tCoreAct > targetMax) {
      status = 'too_warm';
      statusTitle = 'CHƯA ĐỦ LẠNH — CẦN TĂNG THỜI GIAN NGÂM';
      statusDesc = `Tâm sản phẩm đang ở ${tCoreAct}°C, còn ấm hơn ngưỡng yêu cầu (${targetMax}°C) là ${(tCoreAct - targetMax).toFixed(1)}°C. Cần giảm tốc độ băng tải để tăng thêm ${formatSeconds(deltaSec)}.`;
    } else if (tCoreAct < targetMin) {
      status = 'too_cold';
      statusTitle = 'QUÁ LẠNH — CÓ THỂ TĂNG TỐC TIẾT KIỆM LN2';
      statusDesc = `Tâm sản phẩm đạt ${tCoreAct}°C (sâu hơn ngưỡng ${targetMin}°C là ${(targetMin - tCoreAct).toFixed(1)}°C). Có thể tăng tốc băng tải bớt ${formatSeconds(Math.abs(deltaSec))} để tăng năng suất & giảm tiêu hao nitơ.`;
    }

    // 6. Giải bộ số vòng mới cho 3 băng tải
    const recommendedBelts = solveBeltsForTime(newIdealSec, {
      antiPileup,
      roundStep: 10,
    });

    // 7. Đề xuất chỉnh phụ (Quạt / Xả LN2 / Nhiệt độ buồng) khi cần thiết
    const extraSuggestions = [];
    const hActInfo = computeEffectiveH(
      { top: fanAct, left: fanAct, right: fanAct },
      { inlet: sprayInAct, lower: sprayLoAct, outlet: sprayOutAct }
    );

    if (recommendedBelts.limitStatus === 'exceeds_max_time') {
      // Băng tải đã chậm hết cỡ (100v) mà vẫn chưa đủ lạnh -> đề xuất hạ nhẹ nhiệt độ buồng hoặc tăng quạt/xả
      const shortfallRatio = newIdealSec / recommendedBelts.maxMachineSec;
      const neededChamberTemp = Math.max(
        -80,
        Math.round(
          targetIdeal - (targetIdeal - tChamberAct) * shortfallRatio
        )
      );
      extraSuggestions.push({
        level: 'danger',
        text: `Thời gian cần thiết (${formatSeconds(newIdealSec)}) vượt ngưỡng chạy chậm nhất của 3 belt (${formatSeconds(recommendedBelts.maxMachineSec)} tại 100v). Khuyến nghị: giữ 3 belt ở 100v và hạ nhẹ buồng giữa (Tunnel Lower) xuống khoảng ${neededChamberTemp - 6}°C (trung bình ~${neededChamberTemp}°C)${fanAct !== 'H' ? ' + bật Quạt lên mức High (1500 RPM)' : ''} + tăng Spray Duration thêm 1s/chu kỳ.`,
      });
    } else if (status === 'too_warm') {
      if (fanAct !== 'H') {
        extraSuggestions.push({
          level: 'info',
          text: `Ngoài giảm tốc độ băng tải, bạn có thể tăng Quạt tuần hoàn từ mức ${fanAct} lên High (1500 RPM) để rút ngắn thêm ~15–20% thời gian ngâm mà không cần hạ sâu nhiệt độ buồng.`,
        });
      }
      if (sprayLoAct.spray / sprayLoAct.cycle < 0.35) {
        extraSuggestions.push({
          level: 'info',
          text: `Chu kỳ xả LN2 vùng giữa đang khá nhẹ (${sprayLoAct.spray}s/${sprayLoAct.cycle}s). Nếu nhiệt buồng bị tụt khi nạp hàng dày, có thể tăng Spray vùng giữa lên ${sprayLoAct.spray + 1}s/${sprayLoAct.cycle}s.`,
        });
      }
    } else if (status === 'too_cold') {
      extraSuggestions.push({
        level: 'ok',
        text: `Nếu không muốn tăng tốc băng tải (giữ nguyên nhịp nạp liệu), bạn có thể giảm nhẹ Spray Duration bớt 1s hoặc nâng nhiệt độ buồng giữa ấm thêm 5–8°C để tiết kiệm LN2 trực tiếp.`,
      });
    }

    if (actualBelts.pileupLevel !== 'ok') {
      extraSuggestions.push({
        level: actualBelts.pileupLevel,
        text: `Băng tải hiện tại đang có lệch tốc độ: ${actualBelts.pileupMessage} Bộ số vòng đề xuất bên dưới đã tự cân bằng lại vận tốc 3 tầng.`,
      });
    }

    // 8. Kiểm tra an toàn O2 & áp suất LN2 (nếu vận hành có nhập)
    const safetyAlerts = [];
    const o2Val =
      input.o2Percent !== '' && input.o2Percent !== undefined
        ? Number(input.o2Percent)
        : null;
    const pressVal =
      input.ln2PressureMpa !== '' && input.ln2PressureMpa !== undefined
        ? Number(input.ln2PressureMpa)
        : null;

    if (o2Val !== null && isFinite(o2Val)) {
      if (o2Val < db.machine.safety.o2DangerLow) {
        safetyAlerts.push({
          level: 'danger',
          text: `NGUY HIỂM NỒNG ĐỘ OXY THẤP (${o2Val}% < 18.0%): Kiểm tra ngay quạt hút thải (Exhaust Fan), thông gió khu vực máy và rò rỉ đường ống LN2!`,
        });
      } else if (o2Val < db.machine.safety.o2WarnLow) {
        safetyAlerts.push({
          level: 'warn',
          text: `Cảnh báo Oxy khu vực máy đang thấp (${o2Val}% < 19.5%): Nên tăng tốc quạt hút thải (Inlet/Outlet Exhaust Fan) hoặc kiểm tra hệ thống thông gió xưởng.`,
        });
      } else {
        safetyAlerts.push({
          level: 'ok',
          text: `Nồng độ Oxy an toàn (${o2Val}% ≥ 19.5%).`,
        });
      }
    }

    if (pressVal !== null && isFinite(pressVal)) {
      if (pressVal < db.machine.safety.ln2PressLowMpa) {
        safetyAlerts.push({
          level: 'warn',
          text: `Áp suất LN2 thấp (${pressVal} MPa < 0.3 MPa): Lưu lượng phun yếu, buồng đông khó giữ nhiệt khi nạp hàng liên tục.`,
        });
      } else if (pressVal > db.machine.safety.ln2PressNormalMaxMpa) {
        safetyAlerts.push({
          level: 'warn',
          text: `Áp suất đường ống LN2 cao (${pressVal} MPa > 1.6 MPa): Kiểm tra van điều áp bồn chứa LN2.`,
        });
      } else {
        safetyAlerts.push({
          level: 'ok',
          text: `Áp suất LN2 ổn định (${pressVal} MPa).`,
        });
      }
    }

    // Mô phỏng đường cong hạ nhiệt với thời gian mới
    const simulation = simulateCoolingCurve({
      tIn: tInAct,
      tTarget: targetIdeal,
      thermal,
      beltEval: recommendedBelts,
      zoneTemps: { inlet: tInletCh, lower: tLowerCh, outlet: tOutletCh },
    });

    // 9. Tổng hợp bản đồ các điểm CẦN CÂN CHỈNH / ĐANG VƯỚNG để highlight đỏ nhẹ neon
    const oldVs = [v1Act, v2Act, v3Act];
    const summaryTags = [];
    const beltHighlights = recommendedBelts.belts.map((b, idx) => {
      const oldV = Math.round(oldVs[idx]);
      const deltaV = b.v - oldV;
      const changed = Math.abs(deltaV) >= 10;
      const hitMinLimit =
        recommendedBelts.limitStatus === 'exceeds_max_time' ||
        (b.v <= b.minV && idx === 0 && recommendedBelts.ratio12 > db.machine.safety.beltPileupRatioWarn);
      const hitMaxLimit = recommendedBelts.limitStatus === 'below_min_time';
      const constrained = hitMinLimit || hitMaxLimit;

      let badge = '';
      if (constrained && changed) {
        badge = `VƯỚNG BIÊN & CHỈNH ${deltaV > 0 ? '+' : ''}${deltaV}v`;
      } else if (constrained) {
        badge = b.v <= b.minV ? 'VƯỚNG BIÊN CHẬM 100v' : `VƯỚNG BIÊN NHANH ${b.maxV}v`;
      } else if (changed) {
        badge = `CẦN CHỈNH ${deltaV > 0 ? '+' : ''}${deltaV}v`;
      }

      if (changed) {
        summaryTags.push(`Belt ${idx + 1}: ${oldV}v → ${b.v}v (${deltaV > 0 ? '+' : ''}${deltaV}v)`);
      } else if (constrained) {
        summaryTags.push(`Belt ${idx + 1}: Vướng biên ${b.v}v`);
      }

      return {
        key: b.key,
        oldV,
        newV: b.v,
        deltaV,
        changed,
        constrained,
        alert: changed || constrained,
        badge,
      };
    });

    const pileup12 =
      recommendedBelts.ratio12 > db.machine.safety.beltPileupRatioWarn ||
      actualBelts.ratio12 > db.machine.safety.beltPileupRatioWarn;
    const pileup23 =
      recommendedBelts.ratio23 > db.machine.safety.beltPileupRatioWarn ||
      actualBelts.ratio23 > db.machine.safety.beltPileupRatioWarn;

    if (recommendedBelts.ratio12 > db.machine.safety.beltPileupRatioWarn) {
      summaryTags.push(
        `Vướng chuyển tầng B1→B2 (${recommendedBelts.ratio12.toFixed(2)}×)`
      );
    }
    if (recommendedBelts.ratio23 > db.machine.safety.beltPileupRatioWarn) {
      summaryTags.push(
        `Vướng chuyển tầng B2→B3 (${recommendedBelts.ratio23.toFixed(2)}×)`
      );
    }

    let suggestedLowerTemp = null;
    const chamberNeedsAdjust = recommendedBelts.limitStatus === 'exceeds_max_time';
    if (chamberNeedsAdjust) {
      const shortfallRatio = newIdealSec / recommendedBelts.maxMachineSec;
      const neededChamberTemp = Math.max(
        -80,
        Math.round(targetIdeal - (targetIdeal - tChamberAct) * shortfallRatio)
      );
      suggestedLowerTemp = Math.max(-85, neededChamberTemp - 6);
      summaryTags.push(`Vướng thời gian: Hạ Lower → ${suggestedLowerTemp}°C`);
    }

    const fanNeedsBoost =
      (status === 'too_warm' && fanAct !== 'H') ||
      (chamberNeedsAdjust && fanAct !== 'H');
    if (fanNeedsBoost) {
      summaryTags.push(`Quạt tuần hoàn: ${fanAct} → High (1500 RPM)`);
    }

    const sprayNeedsBoost =
      (chamberNeedsAdjust && sprayLoAct.spray < sprayLoAct.cycle - 2) ||
      (status === 'too_warm' && sprayLoAct.spray / sprayLoAct.cycle < 0.35);
    const suggestedSpray = sprayNeedsBoost
      ? Math.min(sprayLoAct.cycle - 1, sprayLoAct.spray + 1)
      : null;
    if (sprayNeedsBoost) {
      summaryTags.push(`Xả LN2 giữa: ${sprayLoAct.spray}s → ${suggestedSpray}s/${sprayLoAct.cycle}s`);
    }

    const o2Alert =
      o2Val !== null && isFinite(o2Val) && o2Val < db.machine.safety.o2WarnLow;
    if (o2Alert) {
      summaryTags.push(`O2 thấp (${o2Val}%) → Tăng Exhaust Fan`);
    }

    const ln2PressAlert =
      pressVal !== null &&
      isFinite(pressVal) &&
      (pressVal < db.machine.safety.ln2PressLowMpa ||
        pressVal > db.machine.safety.ln2PressNormalMaxMpa);
    if (ln2PressAlert) {
      summaryTags.push(`Áp suất LN2 lệch chuẩn (${pressVal} MPa)`);
    }

    const highlights = {
      hasAnyIssue: summaryTags.length > 0,
      timeNeedsAdjust: status !== 'ok',
      belts: beltHighlights,
      pileup12,
      pileup23,
      chamberLower: {
        alert: chamberNeedsAdjust,
        suggestedTempC: suggestedLowerTemp,
      },
      fans: {
        alert: fanNeedsBoost,
        currentLevel: fanAct,
        suggestedLevel: fanNeedsBoost ? 'H' : null,
      },
      sprayLower: {
        alert: sprayNeedsBoost,
        currentSpray: sprayLoAct.spray,
        cycle: sprayLoAct.cycle,
        suggestedSpray,
      },
      exhaustO2: {
        alert: o2Alert,
        o2Val,
      },
      ln2Press: {
        alert: ln2PressAlert,
        pressVal,
      },
      summaryTags,
    };

    return {
      error: null,
      product,
      status,
      statusTitle,
      statusDesc,
      actual: {
        belts: actualBelts,
        tChamberAvg: Number(tChamberAct.toFixed(1)),
        tCoreAct,
        dHAct: Number(dHAct.toFixed(1)),
        avgSprayDutyPct: Math.round(hActInfo.avgDuty * 100),
      },
      calibrated: {
        targetMin,
        targetIdeal,
        targetMax,
        newIdealSec,
        newIdealFormatted: formatSeconds(newIdealSec),
        newMinSec,
        newMinFormatted: formatSeconds(newMinSec),
        newMaxSec,
        newMaxFormatted: formatSeconds(newMaxSec),
        deltaSec,
        deltaFormatted: formatDeltaSeconds(deltaSec),
        dHReqIdeal: Number(dHReqIdeal.toFixed(1)),
        recommendedBelts,
      },
      highlights,
      extraSuggestions,
      safetyAlerts,
      simulation,
    };
  }

  return {
    formatSeconds,
    formatDeltaSeconds,
    beltTimeFromV,
    beltVFromTime,
    evaluateBelts,
    solveBeltsForTime,
    getIceFraction,
    getEffectiveCp,
    getDeltaH,
    generateEshCurve,
    computeRecommendation,
    computeFieldCalibration,
  };
})();
