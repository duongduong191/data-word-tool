/**
 * ============================================================================
 * ENGINE TÍNH TOÁN & KIỂM SOÁT LOGIC BỘ DAO 1–2–3 — FAM TRIDIS™ 180
 * ============================================================================
 * Xây dựng 100% trên dữ liệu thực tế của xưởng (7 bộ size: 5, 6, 8, 10, 12, 15, 20 mm):
 *  1. evaluateKitPlan(params):
 *     - Phân giải từ Mặt hàng (hoặc chọn thẳng Size) → Bộ thông số đầy đủ Dao 1, Dao 2, Dao 3.
 *     - Tính toán kiểm chứng cơ khí: Bước cắt (pitch), Bề rộng vùng cắt, Tổng chiều dài
 *       chồng trục Dao 2, Sơ đồ xếp xen kẽ từng vòng (đặc biệt bộ 20 mm ghép chêm 2,2 mm).
 *     - Kiểm tra an toàn kích thước khối hàng nạp vào (giới hạn cứng ≤ 180 mm).
 *  2. compareChangeover(fromSize, toSize):
 *     - Phân tích thông minh khi đổi size: tự động nhận diện chi tiết DÙNG CHUNG
 *       (Dao 1, Lược 10 mm, 18 vòng đệm 7,8 mm giữa bộ 10 mm ↔ 20 mm; Vòng đầu/cuối
 *       D31 L3.5 giữa 5↔6 mm; D32 L3.0 giữa 10↔12↔15↔20 mm) và chỉ rõ món phải thay!
 *  3. auditInstalledKit(targetSize, installed):
 *     - Kiểm tra chéo 6 chốt: Dao 1 (số rãnh), Dao 2 (chồng dao tròn), Lược dẫn hướng,
 *       Tấm chêm góc (mm), Dao 3 (số cánh) & Quy tắc an toàn (đếm vòng + quay tay + đóng nắp).
 *     - Trả về danh sách lỗi và cờ highlight ĐỎ NHẸ NEON cho từng vị trí 1 – 2 – 3 trên mô hình 3D!
 * ============================================================================
 */

window.Tridis180Engine = (function () {
  'use strict';

  const STORAGE_KEY_PRODUCTS = 'tridis180_custom_products_v1';

  function getDB() {
    return window.TRIDIS180_DB;
  }

  function r2(v) {
    return Math.round(v * 100) / 100;
  }

  function fmt(v) {
    if (!Number.isFinite(Number(v))) return '—';
    return String(r2(Number(v))).replace('.', ',');
  }

  function getAvailableSizes() {
    return getDB().kits.map((k) => k.sizeMm);
  }

  /**
   * Lấy danh sách mặt hàng (kết hợp DB gốc + mặt hàng do người dùng cập nhật thêm trên máy)
   */
  function getAllProducts() {
    const base = getDB().products || [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PRODUCTS);
      if (!raw) return base.slice();
      const custom = JSON.parse(raw);
      if (!Array.isArray(custom)) return base.slice();
      return base.concat(
        custom.filter(
          (item) => item && item.id && item.name && Number.isFinite(Number(item.sizeMm))
        )
      );
    } catch (_) {
      return base.slice();
    }
  }

  function addCustomProduct(prod) {
    if (!prod || !prod.name) return null;
    const kit = getKit(prod.sizeMm);
    const entry = {
      id: 'custom-' + Date.now(),
      code: (prod.code || `SP-${kit.sizeMm}MM`).trim(),
      name: String(prod.name).trim(),
      category: (prod.category || 'Mặt hàng xưởng cập nhật').trim(),
      sizeMm: kit.sizeMm,
      maxBlockMm: Number.isFinite(Number(prod.maxBlockMm)) ? Number(prod.maxBlockMm) : 170,
      note: (prod.note || `Sử dụng bộ dao chuẩn ${kit.label}`).trim(),
      isCustom: true,
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PRODUCTS);
      const list = raw ? JSON.parse(raw) : [];
      const arr = Array.isArray(list) ? list : [];
      arr.push(entry);
      localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(arr));
    } catch (_) {
      // Bỏ qua nếu trình duyệt chặn localStorage
    }
    return entry;
  }

  function removeCustomProduct(productId) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PRODUCTS);
      if (!raw) return;
      const list = JSON.parse(raw);
      if (!Array.isArray(list)) return;
      const next = list.filter((x) => x.id !== productId);
      localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(next));
    } catch (_) {
      // ignore
    }
  }

  /**
   * Lấy bộ dao theo size; nếu truyền size ngoài danh mục hoặc NaN thì quy về bộ gần nhất (an toàn biên 100%)
   */
  function getKit(sizeMm) {
    const kits = getDB().kits;
    const n = Number(sizeMm);
    if (!Number.isFinite(n)) return kits[3]; // Mặc định 10 mm
    return kits.reduce(
      (best, k) => (Math.abs(k.sizeMm - n) < Math.abs(best.sizeMm - n) ? k : best),
      kits[0]
    );
  }

  /** Khóa định danh vật lý thực sự để biết 2 size có dùng chung linh kiện hay không */
  function getDao1Identity(kit) {
    return `${kit.dao1.grooves}x${kit.dao1.grooveWidthMm}`;
  }

  function getCombIdentity(kit) {
    const c = kit.dao2.comb;
    return `${c.pieceSizeMm}mm-${c.slots}x${c.slotWidthMm}`;
  }

  function getEndRingIdentity(kit) {
    return kit.dao2.endRings.spec;
  }

  function sumSpacerLengthMm(kit) {
    return r2(
      kit.dao2.spacers.reduce((sum, s) => sum + s.count * s.thicknessMm, 0)
    );
  }

  function calcTotalStackMm(kit) {
    const d2 = kit.dao2;
    return r2(d2.knives * d2.knifeThicknessMm + sumSpacerLengthMm(kit) + d2.endRings.totalMm);
  }

  function calcPitchMm(kit) {
    const d2 = kit.dao2;
    if (d2.knives < 2) return d2.knifeThicknessMm;
    return r2(sumSpacerLengthMm(kit) / (d2.knives - 1) + d2.knifeThicknessMm);
  }

  function calcCuttingSpanMm(kit) {
    return r2((kit.dao2.knives - 1) * calcPitchMm(kit));
  }

  /**
   * Sinh chuỗi xếp chồng chi tiết trên trục Dao 2 (từ đầu trục tới cuối trục)
   */
  function buildDao2StackSequence(kit) {
    const d2 = kit.dao2;
    const seq = [];
    const perEndMm = r2(d2.endRings.totalMm / d2.endRings.count);
    seq.push({ type: 'endRing', label: d2.endRings.spec, mm: perEndMm });

    for (let i = 0; i < d2.knives; i++) {
      seq.push({ type: 'knife', index: i + 1, label: `Dao tròn #${i + 1}`, mm: d2.knifeThicknessMm });
      if (i < d2.knives - 1) {
        if (Array.isArray(d2.compoundGapPattern) && d2.compoundGapPattern.length === 3) {
          seq.push({ type: 'spacer', label: 'Đệm 7,8', mm: d2.compoundGapPattern[0] });
          seq.push({ type: 'shim', label: 'Chêm nhỏ Ø31 (2,2)', mm: d2.compoundGapPattern[1] });
          seq.push({ type: 'spacer', label: 'Đệm 7,8', mm: d2.compoundGapPattern[2] });
        } else {
          const sp = d2.spacers[0];
          seq.push({ type: 'spacer', label: `Đệm ${fmt(sp.thicknessMm)}`, mm: sp.thicknessMm });
        }
      }
    }

    seq.push({ type: 'endRing', label: d2.endRings.spec, mm: perEndMm });
    return seq;
  }

  /**
   * Sinh danh mục kiểm đếm linh kiện (BOM) đầy đủ cho 3 vị trí 1 - 2 - 3
   */
  function buildBomList(kit) {
    const d1 = kit.dao1;
    const d2 = kit.dao2;
    const d3 = kit.dao3;
    const rows = [
      {
        pos: 1,
        posBadge: '1 • VÀNG',
        partName: 'Dao 1 — Dao phẳng cắt lát nguyên khối',
        qty: '01 thanh',
        spec: `${d1.grooves} rãnh × ${fmt(d1.grooveWidthMm)} mm`,
        note: d1.sharedNote || 'Hàng đông lạnh',
      },
      {
        pos: 2,
        posBadge: '2 • HỒNG',
        partName: 'Dao tròn răng cưa (Dao khoanh)',
        qty: `${d2.knives} con`,
        spec: `Dày ${fmt(d2.knifeThicknessMm)} mm (răng cưa)`,
        note: kit.sizeMm === 20 ? 'Đặt cách 1 rãnh trên Dao 1 (19 rãnh)' : 'Xếp xen kẽ vòng đệm',
      },
    ];

    d2.spacers.forEach((sp) => {
      rows.push({
        pos: 2,
        posBadge: '2 • HỒNG',
        partName: sp.label,
        qty: `${sp.count} vòng`,
        spec: `Dày ${fmt(sp.thicknessMm)} mm`,
        note: sp.thicknessMm === 2.2 ? 'Đường kính Ø31 — kẹp giữa 2 vòng đệm 7,8 mm' : '',
      });
    });

    rows.push(
      {
        pos: 2,
        posBadge: '2 • HỒNG',
        partName: 'Vòng điều chỉnh (chêm đầu & cuối trục)',
        qty: `${d2.endRings.count} cụm`,
        spec: d2.endRings.spec,
        note: d2.endRings.detail,
      },
      {
        pos: 2,
        posBadge: '2 • HỒNG',
        partName: 'Lược dẫn hướng cắt dọc (1 mảnh)',
        qty: '01 mảnh',
        spec: `Lược ${d2.comb.pieceSizeMm} mm (${d2.comb.slots} khe × ${fmt(d2.comb.slotWidthMm)} mm)`,
        note: d2.comb.sharedNote || 'Gắn trên bộ giá đỡ 5–20 mm',
      },
      {
        pos: 2,
        posBadge: '2 • HỒNG',
        partName: 'Tấm chêm điều chỉnh góc cho tấm cắt',
        qty: '01 tấm',
        spec: `Dày ${fmt(d2.wedgeMm)} mm`,
        note: 'Bắt buộc đúng số mm theo size!',
      },
      {
        pos: 2,
        posBadge: '2 • HỒNG',
        partName: 'Bộ giá đỡ gắn lược tấm cắt 5 – 20 mm',
        qty: '01 bộ',
        spec: 'Mặc định theo máy',
        note: 'Giữ nguyên trên máy cho mọi size 5–20 mm',
      },
      {
        pos: 3,
        posBadge: '3 • XANH LÁ',
        partName: 'Dao 3 — Khối dao trái khế cắt hạt lựu',
        qty: '01 khối',
        spec: `${d3.blades} cánh/lưỡi (Thân 1 khối)`,
        note: 'Kèm mặt bích 2 tấm',
      }
    );

    return rows;
  }

  /**
   * HÀM CHÍNH 1: TÍNH TOÁN PHƯƠNG ÁN BỘ DAO THEO MẶT HÀNG / KÍCH CỠ NẠP VÀO
   */
  function evaluateKitPlan(params) {
    const DB = getDB();
    const p = params || {};
    const allProducts = getAllProducts();
    const selectedProduct =
      p.productId && p.productId !== 'direct-size'
        ? allProducts.find((x) => x.id === p.productId) || null
        : null;

    const requestedSize = selectedProduct
      ? selectedProduct.sizeMm
      : Number.isFinite(Number(p.sizeMm))
      ? Number(p.sizeMm)
      : 10;

    const kit = getKit(requestedSize);
    const rawBlockMm = Number.isFinite(Number(p.rawBlockMm)) ? Number(p.rawBlockMm) : 120;

    const pitchMm = calcPitchMm(kit);
    const spanMm = calcCuttingSpanMm(kit);
    const totalStackMm = calcTotalStackMm(kit);
    const totalSpacerPieces = kit.dao2.spacers.reduce((s, x) => s + x.count, 0);
    const totalDao2Pieces =
      kit.dao2.knives + totalSpacerPieces + kit.dao2.endRings.count + 2; // + lược + chêm góc

    const alerts = [];
    const highlights = {
      rawInput: false,
      pos1: false,
      pos2: false,
      pos3: false,
    };

    // Kiểm tra kích thước khối nguyên liệu đầu vào so với buồng 180 mm
    if (rawBlockMm > DB.machine.maxProductDiameterMm) {
      highlights.rawInput = true;
      alerts.push({
        level: 'neon-warn',
        title: `CẤM NẠP KHỐI QUÁ CỠ (${rawBlockMm} mm > giới hạn buồng 180 mm)!`,
        detail: `Khối nguyên liệu vượt 180 mm sẽ kẹt trong trống ly tâm và làm trượt khớp bảo vệ trục cánh gạt. Bắt buộc cắt/tách khối sơ bộ xuống ≤ ${DB.machine.safePreCutTargetMm} mm trước khi đưa vào phễu.`,
      });
    } else if (rawBlockMm > DB.machine.safePreCutTargetMm) {
      alerts.push({
        level: 'warn',
        title: `Kích thước khối hàng (${rawBlockMm} mm) đang sát giới hạn tối đa 180 mm`,
        detail: `Khuyến nghị kiểm soát kích thước khối ≤ ${DB.machine.safePreCutTargetMm} mm để dòng nguyên liệu vào trống cắt trơn tru nhất.`,
      });
    } else if (rawBlockMm < kit.sizeMm * 1.5) {
      alerts.push({
        level: 'warn',
        title: `Khối nguyên liệu (${rawBlockMm} mm) quá nhỏ so với size hạt lựu ${kit.label}`,
        detail: `Nguyên liệu nhỏ gần bằng bước dao sẽ sinh tỷ lệ viên khuyết cạnh cao.`,
      });
    }

    // Nếu người dùng truyền vào 1 số size lẻ không có bộ dao (VD: 7mm hoặc 14mm)
    if (Math.abs(requestedSize - kit.sizeMm) > 0.01) {
      alerts.push({
        level: 'neon-warn',
        title: `Kho xưởng không có bộ dao ${requestedSize} mm — Đã quy về bộ chuẩn gần nhất: ${kit.label}`,
        detail: `7 bộ dao hiện có của máy gồm: 5, 6, 8, 10, 12, 15 và 20 mm.`,
      });
    }

    if (kit.specialRule) {
      alerts.push({
        level: 'info',
        title: `Lưu ý kỹ thuật riêng của bộ ${kit.label}`,
        detail: kit.specialRule,
      });
    }

    if (!highlights.rawInput && Math.abs(requestedSize - kit.sizeMm) <= 0.01) {
      alerts.unshift({
        level: 'ok',
        title: `Đã nạp cấu hình chuẩn Bộ Dao ${kit.label} (Khớp 100% thông số xưởng)`,
        detail: `Bước cắt trục Dao 2 = ${fmt(pitchMm)} mm • Tổng chiều dài chồng trục = ${fmt(totalStackMm)} mm • Bề rộng vùng cắt = ${fmt(spanMm)} mm.`,
      });
    }

    return {
      kit,
      sizeMm: kit.sizeMm,
      product: selectedProduct,
      rawBlockMm,
      metrics: {
        pitchMm,
        spanMm,
        totalStackMm,
        totalSpacerPieces,
        totalDao2Pieces,
      },
      bom: buildBomList(kit),
      stackSequence: buildDao2StackSequence(kit),
      highlights,
      alerts,
    };
  }

  /**
   * HÀM CHÍNH 2: SO SÁNH LOGIC CHUYỂN ĐỔI GIỮA 2 BỘ SIZE (CHANGEOVER DIFF)
   * Chỉ rõ món nào GIỮ NGUYÊN DÙNG CHUNG, món nào PHẢI THÁO ĐỔI!
   */
  function compareChangeover(fromSizeMm, toSizeMm) {
    const a = getKit(fromSizeMm);
    const b = getKit(toSizeMm);
    const changes = [];
    const kept = [];

    if (a.sizeMm === b.sizeMm) {
      return {
        fromKit: a,
        toKit: b,
        sameSize: true,
        changes: [],
        kept: ['Giữ nguyên toàn bộ Dao 1 (Vàng), Dao 2 (Hồng) và Dao 3 (Xanh lá)'],
        estMinutes: 0,
      };
    }

    // 1. Dao 1
    if (getDao1Identity(a) === getDao1Identity(b)) {
      kept.push(`GIỮ NGUYÊN Vị trí 1 (Vàng): Dao 1 (${b.dao1.grooves} rãnh × ${fmt(b.dao1.grooveWidthMm)} mm dùng chung 10↔20 mm)`);
    } else {
      changes.push({
        pos: 1,
        part: 'Vị trí 1 (Vàng) — Dao 1 phẳng cắt lát',
        from: `${a.dao1.grooves} rãnh × ${fmt(a.dao1.grooveWidthMm)} mm`,
        to: `${b.dao1.grooves} rãnh × ${fmt(b.dao1.grooveWidthMm)} mm`,
        minutes: 4,
      });
    }

    // 2. Chồng dao tròn & đệm Dao 2
    if ((a.sizeMm === 10 && b.sizeMm === 20) || (a.sizeMm === 20 && b.sizeMm === 10)) {
      kept.push('TẬN DỤNG LẠI 18 vòng đệm 7,8 mm & 10 dao tròn dày 2,2 mm ngay trên trục Dao 2');
      changes.push({
        pos: 2,
        part: 'Vị trí 2 (Hồng) — Chồng dao tròn & chêm nhỏ Ø31',
        from: a.sizeMm === 10 ? '19 dao × 2,2 mm + 18 đệm 7,8 mm' : '10 dao + 18 đệm 7,8 + 9 chêm 2,2 mm',
        to: b.sizeMm === 20 ? 'Rút 9 dao chẵn → thế bằng 9 chêm nhỏ Ø31 × 2,2 mm' : 'Bỏ 9 chêm nhỏ Ø31 → lắp trả đủ 19 dao × 2,2 mm',
        minutes: 6,
      });
    } else {
      changes.push({
        pos: 2,
        part: 'Vị trí 2 (Hồng) — Chồng dao tròn & vòng đệm',
        from: `${a.dao2.knives} dao (${fmt(a.dao2.knifeThicknessMm)}mm) + đệm ${fmt(a.dao2.spacers[0].thicknessMm)}mm`,
        to: `${b.dao2.knives} dao (${fmt(b.dao2.knifeThicknessMm)}mm) + ${b.dao2.spacers.map((s) => `${s.count}×${fmt(s.thicknessMm)}mm`).join(' + ')}`,
        minutes: 7,
      });
    }

    // 3. Vòng điều chỉnh đầu/cuối
    if (getEndRingIdentity(a) === getEndRingIdentity(b)) {
      kept.push(`Dùng chung cặp Vòng điều chỉnh đầu/cuối (${b.dao2.endRings.spec})`);
    } else {
      changes.push({
        pos: 2,
        part: 'Vị trí 2 (Hồng) — Vòng điều chỉnh đầu/cuối',
        from: a.dao2.endRings.spec,
        to: b.dao2.endRings.spec,
        minutes: 2,
      });
    }

    // 4. Lược dẫn hướng
    if (getCombIdentity(a) === getCombIdentity(b)) {
      kept.push(`GIỮ NGUYÊN Lược dẫn hướng 1 mảnh ${b.dao2.comb.pieceSizeMm} mm (${b.dao2.comb.slots} khe dùng chung 10↔20 mm)`);
    } else {
      changes.push({
        pos: 2,
        part: 'Vị trí 2 (Hồng) — Lược dẫn hướng 1 mảnh',
        from: `Lược ${a.dao2.comb.pieceSizeMm} mm (${a.dao2.comb.slots} khe)`,
        to: `Lược ${b.dao2.comb.pieceSizeMm} mm (${b.dao2.comb.slots} khe)`,
        minutes: 3,
      });
    }

    // 5. Tấm chêm góc
    if (Math.abs(a.dao2.wedgeMm - b.dao2.wedgeMm) < 0.001) {
      kept.push(`Giữ nguyên Tấm chêm góc chỉnh lược (${fmt(b.dao2.wedgeMm)} mm)`);
    } else {
      changes.push({
        pos: 2,
        part: 'Vị trí 2 (Hồng) — Tấm chêm điều chỉnh góc lược',
        from: `${fmt(a.dao2.wedgeMm)} mm`,
        to: `${fmt(b.dao2.wedgeMm)} mm`,
        minutes: 2,
      });
    }

    // 6. Dao 3
    changes.push({
      pos: 3,
      part: 'Vị trí 3 (Xanh lá) — Khối Dao 3 (Dao trái khế)',
      from: `${a.dao3.blades} cánh (bộ ${a.sizeMm} mm)`,
      to: `${b.dao3.blades} cánh (bộ ${b.sizeMm} mm)`,
      minutes: 4,
    });

    const estMinutes = 3 + changes.reduce((s, c) => s + c.minutes, 0);
    return {
      fromKit: a,
      toKit: b,
      sameSize: false,
      changes,
      kept,
      estMinutes,
    };
  }

  /**
   * HÀM CHÍNH 3: ĐỐI CHIẾU BỘ DAO ĐANG LẮP TRÊN MÁY VỚI SIZE MỤC TIÊU (PRE-RUN AUDIT)
   */
  function auditInstalledKit(targetSizeMm, installed) {
    const t = getKit(targetSizeMm);
    const inst = installed || {};

    const instDao1Kit = getKit(inst.dao1SizeMm !== undefined ? inst.dao1SizeMm : t.sizeMm);
    const instDao2Kit = getKit(inst.dao2SizeMm !== undefined ? inst.dao2SizeMm : t.sizeMm);
    const instCombKit = getKit(inst.combSizeMm !== undefined ? inst.combSizeMm : t.sizeMm);
    const instDao3Kit = getKit(inst.dao3SizeMm !== undefined ? inst.dao3SizeMm : t.sizeMm);
    const instWedgeMm =
      inst.wedgeMm !== undefined ? Number(inst.wedgeMm) : t.dao2.wedgeMm;

    const checks = {
      dao1: { ok: true, msg: `Khớp (${t.dao1.grooves} rãnh × ${fmt(t.dao1.grooveWidthMm)} mm)` },
      dao2: { ok: true, msg: `Khớp chồng dao ${t.label}` },
      comb: { ok: true, msg: `Khớp lược ${t.dao2.comb.pieceSizeMm} mm (${t.dao2.comb.slots} khe)` },
      wedge: { ok: true, msg: `Khớp chêm góc ${fmt(t.dao2.wedgeMm)} mm` },
      dao3: { ok: true, msg: `Khớp khối ${t.dao3.blades} cánh` },
      safety: { ok: true, msg: 'Đã kiểm đếm vòng đệm, quay tay & đóng nắp' },
    };

    const issues = [];

    // 1. Kiểm tra Vị trí 1 (Vàng) — Dao 1
    if (getDao1Identity(instDao1Kit) !== getDao1Identity(t)) {
      checks.dao1 = {
        ok: false,
        msg: `SAI! Đang lắp ${instDao1Kit.dao1.grooves} rãnh ≠ Cần ${t.dao1.grooves} rãnh`,
      };
      issues.push({
        pos: 1,
        level: 'neon-warn',
        title: `VỊ TRÍ 1 (VÀNG) SAI DAO 1: Đang lắp loại ${instDao1Kit.dao1.grooves} rãnh (bộ ${instDao1Kit.sizeMm} mm), yêu cầu ${t.dao1.grooves} rãnh × ${fmt(t.dao1.grooveWidthMm)} mm!`,
        detail: `Lệch số rãnh trên Dao 1 sẽ làm đầu răng lược & đĩa dao tròn đâm trực diện vào phần thịt thép của Dao 1!`,
      });
    } else if (instDao1Kit.sizeMm !== t.sizeMm) {
      checks.dao1.msg = `Hợp lệ (Dùng chung Dao 1 19 rãnh giữa 10 mm ↔ 20 mm)`;
    }

    // 2. Kiểm tra Vị trí 2 (Hồng) — Chồng dao tròn Dao 2
    if (instDao2Kit.sizeMm !== t.sizeMm) {
      checks.dao2 = {
        ok: false,
        msg: `SAI! Đang lắp chồng dao ${instDao2Kit.sizeMm} mm ≠ Cần ${t.sizeMm} mm`,
      };
      issues.push({
        pos: 2,
        level: 'neon-warn',
        title: `VỊ TRÍ 2 (HỒNG) SAI CHỒNG DAO KHOANH: Đang lắp bộ ${instDao2Kit.label}, yêu cầu bộ ${t.label}!`,
        detail: `Cần xếp đúng ${t.dao2.knives} dao tròn dày ${fmt(t.dao2.knifeThicknessMm)} mm kèm ${t.dao2.spacers.map((s) => `${s.count}×${fmt(s.thicknessMm)} mm`).join(' + ')} và ${t.dao2.endRings.spec}.`,
      });
    }

    // 3. Kiểm tra Lược dẫn hướng (PHẢI KHỚP VỚI CẢ CHỒNG DAO ĐANG LẮP VÀ MỤC TIÊU!)
    const combMatchesInstalledDao2 = getCombIdentity(instCombKit) === getCombIdentity(instDao2Kit);
    const combMatchesTarget = getCombIdentity(instCombKit) === getCombIdentity(t);
    if (!combMatchesInstalledDao2 || !combMatchesTarget) {
      checks.comb = {
        ok: false,
        msg: `CẤM CHẠY! Lược ${instCombKit.dao2.comb.pieceSizeMm}mm (${instCombKit.dao2.comb.slots} khe) lệch bước!`,
      };
      issues.push({
        pos: 2,
        level: 'neon-warn',
        title: `NGUY HIỂM CẤP 1 — LỆCH LƯỢC DẪN HƯỚNG Ở VỊ TRÍ 2 (HỒNG)!`,
        detail: `Máy đang gắn Lược của bộ ${instCombKit.sizeMm} mm (${instCombKit.dao2.comb.slots} khe) trong khi cần Lược ${t.dao2.comb.pieceSizeMm} mm (${t.dao2.comb.slots} khe × ${fmt(t.dao2.comb.slotWidthMm)} mm). Chạy máy sẽ làm gãy lược & mẻ toàn bộ dàn dao tròn tức thì!`,
      });
    }

    // 4. Kiểm tra Tấm chêm điều chỉnh góc lược
    if (!Number.isFinite(instWedgeMm) || Math.abs(instWedgeMm - t.dao2.wedgeMm) > 0.005) {
      checks.wedge = {
        ok: false,
        msg: `SAI CHÊM GÓC! Đang ${fmt(instWedgeMm)} mm ≠ Cần ${fmt(t.dao2.wedgeMm)} mm`,
      };
      issues.push({
        pos: 2,
        level: 'neon-warn',
        title: `VỊ TRÍ 2 (HỒNG) SAI TẤM CHÊM GÓC CHỈNH LƯỢC: Đang lắp ${fmt(instWedgeMm)} mm (yêu cầu đúng ${fmt(t.dao2.wedgeMm)} mm)!`,
        detail:
          t.sizeMm === 20 || t.sizeMm === 10
            ? `Đặc biệt chú ý: Bộ 10 mm và 20 mm tuy dùng chung Lược 10 mm nhưng BẮT BUỘC khác tấm chêm góc (10 mm = 1,25 mm; 20 mm = 2,25 mm)!`
            : `Bộ ${t.label} bắt buộc lắp tấm chêm điều chỉnh góc dày ${fmt(t.dao2.wedgeMm)} mm.`,
      });
    }

    // 5. Kiểm tra Vị trí 3 (Xanh lá) — Khối Dao 3 (Dao trái khế)
    if (instDao3Kit.dao3.blades !== t.dao3.blades) {
      checks.dao3 = {
        ok: false,
        msg: `SAI! Đang lắp ${instDao3Kit.dao3.blades} cánh ≠ Cần ${t.dao3.blades} cánh`,
      };
      issues.push({
        pos: 3,
        level: 'neon-warn',
        title: `VỊ TRÍ 3 (XANH LÁ) SAI DAO TRÁI KHẾ: Đang lắp khối ${instDao3Kit.dao3.blades} cánh (bộ ${instDao3Kit.sizeMm} mm), yêu cầu khối ${t.dao3.blades} cánh!`,
        detail: `Lắp nhầm số cánh Dao 3 sẽ làm chiều dài viên cắt ra là ${instDao3Kit.sizeMm} mm thay vì ${t.sizeMm} mm.`,
      });
    }

    // 6. Kiểm tra 3 điều kiện an toàn vận hành bắt buộc
    const countedOk = inst.partsCounted !== false;
    const handTurnOk = inst.handTurnChecked !== false;
    const guardsOk = inst.guardsClosed !== false;
    if (!countedOk || !handTurnOk || !guardsOk) {
      const missing = [];
      if (!countedOk) missing.push('Chưa kiểm đếm đủ số vòng đệm/chêm trục Dao 2');
      if (!handTurnOk) missing.push('Chưa quay tay 2 vòng kiểm tra không cạ');
      if (!guardsOk) missing.push('Chưa đóng kín máng xả & công tắc an toàn');
      checks.safety = { ok: false, msg: missing[0] };
      issues.push({
        pos: 0,
        level: 'neon-warn',
        title: `CHƯA HOÀN TẤT CHỐT AN TOÀN TRƯỚC KHI CẤP ĐIỆN: ${missing.join(' • ')}`,
        detail: `Bắt buộc hoàn thành đủ 3 bước kiểm tra an toàn cơ khí này trước khi mở khóa LOTO khởi động máy.`,
      });
    }

    const posHighlights = {
      1: !checks.dao1.ok,
      2: !checks.dao2.ok || !checks.comb.ok || !checks.wedge.ok,
      3: !checks.dao3.ok,
      safety: !checks.safety.ok,
    };

    return {
      targetKit: t,
      canRun: issues.length === 0,
      status: issues.length === 0 ? 'ok' : 'danger',
      issueCount: issues.length,
      checks,
      issues,
      posHighlights,
    };
  }

  return {
    fmt,
    getAvailableSizes,
    getAllProducts,
    addCustomProduct,
    removeCustomProduct,
    getKit,
    getDao1Identity,
    getCombIdentity,
    calcPitchMm,
    calcCuttingSpanMm,
    calcTotalStackMm,
    buildDao2StackSequence,
    buildBomList,
    evaluateKitPlan,
    compareChangeover,
    auditInstalledKit,
  };
})();
