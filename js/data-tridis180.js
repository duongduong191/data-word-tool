/**
 * ============================================================================
 * DATA BASE CHUẨN — NHÁNH 2.0: MÁY CẮT FAM TRIDIS™ 180 (BỘ DAO THỰC TẾ XƯỞNG)
 * ============================================================================
 * Đồng bộ 100% từ 3 nguồn tài liệu thực tế tại thư mục "tool dao tridis/":
 *  1. File Excel thông số xưởng: "thông số các tool dao tridis.xlsx"
 *  2. Tài liệu chính hãng FAM: "FAM_TRIDIS_180_V1.2_Rev A_Cutting_tools_en.pdf"
 *     (Mã phụ tùng chuẩn FAM cho Dao 1, Miếng chêm góc 407.824–407.829, Lược,
 *      Trục Dao 2, Chêm thay dao 406.438 & Khối Dao 3)
 *  3. Bản vẽ kỹ thuật CAD: "Tridis 180-0100-00-2019.dxf" (1577.5 × 1299.4 × 1772.2 mm)
 *     + 6 hình mô phỏng 3D đánh dấu: 1 (Vàng: Dao 1) · 2 (Hồng: Dao khoanh) · 3 (Xanh lá: Dao trái khế)
 * ============================================================================
 */

window.TRIDIS180_DB = {
  meta: {
    source: 'FAM_TRIDIS_180_V1.2_Rev A_Cutting_tools_en.pdf + Tridis 180-0100-00-2019.dxf + thông số các tool dao tridis.xlsx',
    updated: '2026-12-07',
  },

  machine: {
    id: 'fam-tridis-180',
    name: 'FAM TRIDIS™ 180 — Hệ thống Vận hành & Tháo lắp Bộ Dao 1–2–3',
    manufacturer: 'FAM Stumabo (Belgium)',
    modelCode: 'FAM Tridis™ 180 (V1.2 Rev A • Trống 180 mm)',
    dxfRef: 'Tridis 180-0100-00-2019.dxf',
    motorPowerKw: 2.2,
    motorPowerHp: 3,
    driveControl: 'Biến tần điều chỉnh tốc độ (Tủ điều khiển bên hông phải)',
    maxProductDiameterMm: 180,
    safePreCutTargetMm: 170,
    productCondition: 'Hàng đông lạnh / bán thành phẩm cắt hạt lựu 5 – 20 mm',
    dimensionsMm: { length: 1577.5, width: 1299.4, height: 1772.2 },
    weightKg: 545,
    capacityKgH: { min: 1500, max: 6000 },
    defaultHolderSpec: 'Giá đỡ lược tấm cắt 5–20 mm (FAM 523.136 + Tấm đệm 406.480 dày 2,25 mm)',
    angleClearanceStandard: 'Khe mở góc tiêu chuẩn: 0,6 – 0,8 mm (dải 0 – 1,5 mm; chêm dày hơn → góc mở nhỏ lại)',
    safetyPoints: [
      {
        code: 'LOTO-01',
        level: 'danger',
        name: 'Ngắt cầu dao tổng & Khóa LOTO trước khi mở cụm dao 1–2–3',
        detail:
          'Xoay công tắc nguồn chính trên tủ điện bên phải về OFF, khóa LOTO, nhấn kiểm tra E-Stop và chờ toàn bộ trục dừng quán tính hoàn toàn trước khi tháo máng xả & nắp che.',
      },
      {
        code: 'PPE-05',
        level: 'danger',
        name: 'Bắt buộc đeo Găng tay chống cắt Cấp 5 (Cut-Level 5)',
        detail:
          'Dao 1 nguyên khối (407.850–408.456), các đĩa dao tròn răng cưa Dao 2 và khối dao trái khế Dao 3 (13–52 cánh) cực sắc. Luôn cầm vào thân/đầu trục hoặc mặt bích.',
      },
      {
        code: 'SHIM-01',
        level: 'warn',
        name: 'Miếng chêm góc đi kèm Dao 1 & Lược (FAM 407.824 – 407.829)',
        detail:
          'Theo Tài liệu FAM Mục 1.6: Chêm góc quá nhỏ → kẹt nghẽn sản phẩm; chêm góc quá lớn → cắt ra hình thoi (diamond cut) thay vì hình vuông. Bắt buộc lắp đúng miếng chêm theo size (5–6mm: 1,0 | 8–10mm: 1,25 | 12mm: 1,50 | 15mm: 1,75 | 20mm: 2,25 mm).',
      },
      {
        code: 'LOCK-02',
        level: 'warn',
        name: 'Công tắc liên động an toàn & Khớp trượt bảo vệ quá tải',
        detail:
          'Không đấu tắt công tắc an toàn. Không nạp khối hàng vượt Ø 180 mm (khuyến nghị ≤ 170 mm) để tránh trượt khớp bảo vệ trục cánh gạt và bảo vệ đĩa khớp nối nhựa (FAM 400.690).',
      },
    ],
  },

  /**
   * HÌNH MINH HỌA CHI TIẾT BỘ DAO 1 - 2 - 3 TRÍCH TỪ TÀI LIỆU CHÍNH HÃNG FAM
   */
  toolDiagrams: {
    dao1Slicing: {
      src: 'img/tridis/tool_dao1_slicing.png',
      caption: 'Dao 1 nguyên khối (Pos. 6) & Counter knife (Pos. 1) — FAM §1.5',
    },
    dao1Shims: {
      src: 'img/tridis/tool_dao1_shims.png',
      caption: 'Miếng chêm góc theo size (Pos. 3: 407.824–407.829), Lược (Pos. 2) & Tấm đệm 2,25mm (Pos. 1: 406.480) trên Giá đỡ 5–20mm (Pos. 6: 523.136)',
    },
    dao2Circular: {
      src: 'img/tridis/tool_dao2_circular.png',
      caption: 'Cụm trục Dao 2 (Dao khoanh): Dao tròn (7), Vòng đệm (8), Vòng điều chỉnh đầu/cuối (9), Bạc đạn (2) & Đĩa khớp nối 400.690 (4) — FAM §1.7.2',
    },
    dao3Crosscut: {
      src: 'img/tridis/tool_dao3_crosscut.png',
      caption: 'Khối Dao 3 (Dao trái khế): Thân 1 khối (1), Mặt bích 2 tấm (2), Vít M8x35 (3) & Lưỡi dao cong (4) — FAM §1.8.1',
    },
    principle: {
      src: 'img/tridis/tool_principle.png',
      caption: 'Nguyên lý cắt 3 bước FAM Tridis 180: Lát (Slices) → Dải (Strips) → Hạt lựu (Dices)',
    },
  },

  /**
   * ĐỊNH DANH 3 VỊ TRÍ DAO THEO ĐÚNG MÀU MÔ PHỎNG 3D
   */
  positions: [
    {
      n: 1,
      key: 'dao1',
      codeLabel: 'DAO 1',
      title: 'Dao 1 — Dao phẳng cắt lát & Miếng chêm góc',
      alias: 'Vị trí số 1 (Màu Vàng)',
      colorHex: '#facc15',
      colorName: 'MÀU VÀNG',
    },
    {
      n: 2,
      key: 'dao2',
      codeLabel: 'DAO 2 (DAO KHOANH)',
      title: 'Dao 2 — Dao khoanh (Trục dao tròn & Lược)',
      alias: 'Vị trí số 2 (Màu Hồng)',
      colorHex: '#f43f5e',
      colorName: 'MÀU HỒNG',
    },
    {
      n: 3,
      key: 'dao3',
      codeLabel: 'DAO 3 (DAO TRÁI KHẾ)',
      title: 'Dao 3 — Dao trái khế (Khối cắt hạt lựu)',
      alias: 'Vị trí số 3 (Màu Xanh lá)',
      colorHex: '#22c55e',
      colorName: 'MÀU XANH LÁ',
    },
  ],

  /**
   * 6 HÌNH MÔ PHỎNG 3D CỦA MÁY & VỊ TRÍ DAO 1-2-3 + SƠ ĐỒ NGUYÊN LÝ FAM
   */
  views3D: [
    {
      id: 'closeup-123',
      src: 'img/tridis/tridis_knives_closeup.jpg',
      title: 'Cận cảnh 3 vị trí lắp dao: 1 (Màu Vàng: Dao 1 + Miếng chêm) · 2 (Màu Hồng: Dao khoanh) · 3 (Màu Xanh lá: Dao trái khế)',
      shortLabel: '1. Cận cảnh 1-2-3',
      hasColorPins: true,
      viewBox: [1024, 660],
      pins: {
        1: { targetX: 445, targetY: 267, cardX: 22, cardY: 58 },
        2: { targetX: 474, targetY: 291, cardX: 22, cardY: 242 },
        3: { targetX: 483, targetY: 399, cardX: 22, cardY: 410 },
      },
    },
    {
      id: 'front-123',
      src: 'img/tridis/tridis_knives_front.jpg',
      title: 'Góc chính diện cụm Dao 1 (Vàng) – Dao 2 (Hồng) – Dao 3 (Xanh lá) & Tủ điều khiển',
      shortLabel: '2. Chính diện 1-2-3',
      hasColorPins: true,
      viewBox: [1024, 602],
      pins: {
        1: { targetX: 436, targetY: 349, cardX: 22, cardY: 196 },
        2: { targetX: 494, targetY: 367, cardX: 22, cardY: 318 },
        3: { targetX: 496, targetY: 443, cardX: 22, cardY: 440 },
      },
    },
    {
      id: 'overview',
      src: 'img/tridis/tridis_overview.jpg',
      title: 'Tổng thể máy FAM Tridis 180 trên khung chân bánh xe (1577,5 × 1299,4 × 1772,2 mm)',
      shortLabel: '3. Tổng thể máy',
      hasColorPins: false,
    },
    {
      id: 'hopper-drum',
      src: 'img/tridis/tridis_3d_hopper.jpg',
      title: 'Phễu nạp nguyên liệu, trống cắt ly tâm 180 mm & máng xả thành phẩm',
      shortLabel: '4. Phễu & Máng xả',
      hasColorPins: false,
    },
    {
      id: 'rear-motor',
      src: 'img/tridis/tridis_rear_motor.jpg',
      title: 'Mặt sau: Tủ điện biến tần, nút điều khiển/E-Stop & Động cơ 2,2 kW',
      shortLabel: '5. Tủ điện & Motor',
      hasColorPins: false,
    },
    {
      id: 'side-view',
      src: 'img/tridis/tridis_side.jpg',
      title: 'Góc nhìn ngang: Độ nghiêng phễu nạp, buồng trống 180 mm & cụm motor sau',
      shortLabel: '6. Mặt bên máy',
      hasColorPins: false,
    },
    {
      id: 'fam-principle',
      src: 'img/tridis/tool_principle.png',
      title: 'Sơ đồ nguyên lý cắt 3 bước chính hãng FAM Tridis 180 (Slices → Strips → Dices)',
      shortLabel: '7. Nguyên lý FAM',
      hasColorPins: false,
    },
  ],

  /**
   * PHÂN LOẠI MẶT HÀNG GỌN SẠCH THEO SIZE (THEO YÊU CẦU CHỦ HỆ THỐNG)
   */
  products: [
    { id: 'dice-5', code: '5×5×5', name: 'Hạt lựu 5 × 5 × 5 mm', category: 'Hệ rãnh 2,4 mm • Dao tròn 1,0 mm', sizeMm: 5, maxBlockMm: 170, note: 'Dao 1 (37 rãnh) • Chêm 1,0 mm • Dao 3 (52 cánh)' },
    { id: 'dice-6', code: '6×6×6', name: 'Hạt lựu 6 × 6 × 6 mm', category: 'Hệ rãnh 2,4 mm • Dao tròn 1,0 mm', sizeMm: 6, maxBlockMm: 170, note: 'Dao 1 (31 rãnh) • Chêm 1,0 mm • Dao 3 (44 cánh)' },
    { id: 'dice-8', code: '8×8×8', name: 'Hạt lựu 8 × 8 × 8 mm', category: 'Hệ rãnh 2,4 mm • Dao tròn 1,0 mm', sizeMm: 8, maxBlockMm: 170, note: 'Dao 1 (24 rãnh) • Chêm 1,25 mm • Lược 23 khe • Dao 3 (33 cánh)' },
    { id: 'dice-10', code: '10×10×10', name: 'Hạt lựu 10 × 10 × 10 mm', category: 'Hệ rãnh 4,0 mm • Dao tròn 2,2 mm', sizeMm: 10, maxBlockMm: 170, note: 'Dùng chung Dao 1 (19 rãnh) & Lược 10 mm với 20 mm • Chêm 1,25 mm' },
    { id: 'dice-12', code: '12×12×12', name: 'Hạt lựu 12 × 12 × 12 mm', category: 'Hệ rãnh 4,0 mm • Dao tròn 2,2 mm', sizeMm: 12, maxBlockMm: 170, note: 'Dao 1 (16 rãnh) • Chêm 1,50 mm • Dao 3 (22 cánh)' },
    { id: 'dice-15', code: '15×15×15', name: 'Hạt lựu 15 × 15 × 15 mm', category: 'Hệ rãnh 4,0 mm • Dao tròn 2,2 mm', sizeMm: 15, maxBlockMm: 170, note: 'Dao 1 (13 rãnh) • Chêm 1,75 mm • Dao 3 (17 cánh)' },
    { id: 'dice-20', code: '20×20×20', name: 'Hạt lựu 20 × 20 × 20 mm', category: 'Hệ ghép 10 mm + 9 chêm 2,2 mm', sizeMm: 20, maxBlockMm: 170, note: 'Chung Dao 1 & Lược 10 mm • Chêm góc 2,25 mm • Dao 3 (13 cánh)' },
  ],

  /**
   * 7 BỘ DAO CHUẨN — ĐỒNG BỘ 100% EXCEL XƯỞNG + MÃ PHỤ TÙNG CHÍNH HÃNG FAM V1.2
   */
  kits: [
    {
      sizeMm: 5,
      label: '5 × 5 × 5 mm',
      groupTag: 'Hệ rãnh 2,4 mm • Dao tròn 1,0 mm',
      dao1: {
        famPartNo: '407.850',
        typeDesc: 'Dao phẳng cắt lát nguyên khối hàng đông lạnh',
        grooves: 37,
        grooveWidthMm: 2.4,
        shimThicknessMm: 1.0,
        shimPartNo: '407.824',
        shimDesc: 'Miếng chêm góc 1,0 mm (FAM 407.824) + Tấm đệm 2,25 mm (406.480)',
        sharedNote: '',
      },
      dao2: {
        famAssemblyNo: '523.180',
        famKnifePartNo: '404.679',
        holderDesc: 'Giá đỡ lược 5–20 mm (FAM 523.136)',
        knives: 37,
        knifeThicknessMm: 1.0,
        knifeType: 'Dao tròn răng cưa dày 1,0 mm (FAM 404.679)',
        comb: {
          famPartNo: '406.483',
          pieceSizeMm: 5,
          slots: 37,
          slotWidthMm: 2.4,
          desc: 'Lược 1 mảnh 5 mm — 37 khe × 2,4 mm (FAM 406.483)',
          sharedNote: '',
        },
        wedgeMm: 1.0,
        wedgePartNo: '407.824',
        wedgeDesc: 'Miếng chêm góc 1,0 mm (FAM 407.824)',
        spacers: [
          { label: 'Vòng đệm giữa các dao tròn (FAM 404.696)', count: 36, thicknessMm: 4.0, famPartNo: '404.696' },
        ],
        endRings: {
          famPartNo: '406.106',
          spec: '2 vòng D31 d25 L3.5 (FAM 406.106)',
          detail: '2 vòng × 3,5 mm (đầu và cuối)',
          count: 2,
          od: 31,
          id: 25,
          totalMm: 7.0,
        },
        gapFormulaLabel: '1 vòng đệm 4,0 mm + 1 dao 1,0 mm = bước 5,0 mm',
      },
      dao3: {
        famAssemblyNo: '522.920',
        famKnifePartNo: '407.882',
        famFlangePartNo: '407.884',
        blades: 52,
        desc: 'Khối dao hạt lựu 52 cánh (FAM 522.920 • Thân 1 khối • Mặt bích 407.884 ×2)',
      },
    },
    {
      sizeMm: 6,
      label: '6 × 6 × 6 mm',
      groupTag: 'Hệ rãnh 2,4 mm • Dao tròn 1,0 mm',
      dao1: {
        famPartNo: '407.854',
        typeDesc: 'Dao phẳng cắt lát nguyên khối hàng đông lạnh',
        grooves: 31,
        grooveWidthMm: 2.4,
        shimThicknessMm: 1.0,
        shimPartNo: '407.824',
        shimDesc: 'Miếng chêm góc 1,0 mm (FAM 407.824) + Tấm đệm 2,25 mm (406.480)',
        sharedNote: '',
      },
      dao2: {
        famAssemblyNo: '523.115',
        famKnifePartNo: '404.679',
        holderDesc: 'Giá đỡ lược 5–20 mm (FAM 523.136)',
        knives: 31,
        knifeThicknessMm: 1.0,
        knifeType: 'Dao tròn răng cưa dày 1,0 mm (FAM 404.679)',
        comb: {
          famPartNo: '407.905',
          pieceSizeMm: 6,
          slots: 31,
          slotWidthMm: 2.4,
          desc: 'Lược 1 mảnh 6 mm — 31 khe × 2,4 mm (FAM 407.905)',
          sharedNote: '',
        },
        wedgeMm: 1.0,
        wedgePartNo: '407.824',
        wedgeDesc: 'Miếng chêm góc 1,0 mm (FAM 407.824)',
        spacers: [
          { label: 'Vòng đệm giữa các dao tròn (FAM 406.082)', count: 30, thicknessMm: 5.0, famPartNo: '406.082' },
        ],
        endRings: {
          famPartNo: '406.106',
          spec: '2 vòng D31 d25 L3.5 (FAM 406.106)',
          detail: '2 vòng × 3,5 mm (đầu và cuối)',
          count: 2,
          od: 31,
          id: 25,
          totalMm: 7.0,
        },
        gapFormulaLabel: '1 vòng đệm 5,0 mm + 1 dao 1,0 mm = bước 6,0 mm',
      },
      dao3: {
        famAssemblyNo: '522.921',
        famKnifePartNo: '407.882',
        famFlangePartNo: '333.750',
        blades: 44,
        desc: 'Khối dao hạt lựu 44 cánh (FAM 522.921 • Thân 1 khối • Mặt bích 333.750 ×2)',
      },
    },
    {
      sizeMm: 8,
      label: '8 × 8 × 8 mm',
      groupTag: 'Hệ rãnh 2,4 mm • Dao tròn 1,0 mm (Chêm đầu/cuối đặc thù)',
      dao1: {
        famPartNo: '407.861',
        typeDesc: 'Dao phẳng cắt lát nguyên khối hàng đông lạnh',
        grooves: 24,
        grooveWidthMm: 2.4,
        shimThicknessMm: 1.25,
        shimPartNo: '407.825',
        shimDesc: 'Miếng chêm góc 1,25 mm (FAM 407.825) + Tấm đệm 2,25 mm (406.480)',
        sharedNote: '',
      },
      dao2: {
        famAssemblyNo: '523.184',
        famKnifePartNo: '404.679',
        holderDesc: 'Giá đỡ lược 5–20 mm (FAM 523.136)',
        knives: 24,
        knifeThicknessMm: 1.0,
        knifeType: 'Dao tròn răng cưa dày 1,0 mm (FAM 404.679)',
        comb: {
          famPartNo: '407.909',
          pieceSizeMm: 8,
          slots: 23,
          slotWidthMm: 2.4,
          desc: 'Lược 1 mảnh 8 mm — 23 khe × 2,4 mm (FAM 407.909)',
          sharedNote: 'Xác nhận theo Catalogue FAM Table 3: Lược 8 mm đúng 23 khe × 2,4 mm',
        },
        wedgeMm: 1.25,
        wedgePartNo: '407.825',
        wedgeDesc: 'Miếng chêm góc 1,25 mm (FAM 407.825)',
        spacers: [
          { label: 'Vòng đệm giữa các dao tròn (FAM 406.193)', count: 23, thicknessMm: 7.0, famPartNo: '406.193' },
        ],
        endRings: {
          famPartNo: '404.669',
          spec: '2 vòng D32 d25 L3 + bộ chêm (2×3,5 + 1×1,0 mm)',
          detail: '2 vòng D32 d25 L3 kèm 2 chêm 3,5 mm + 1 chêm 1,0 mm',
          count: 2,
          od: 32,
          id: 25,
          extraShims: '2 chêm 3,5 mm + 1 chêm 1,0 mm',
          totalMm: 8.0,
        },
        gapFormulaLabel: '1 vòng đệm 7,0 mm + 1 dao 1,0 mm = bước 8,0 mm',
      },
      dao3: {
        famAssemblyNo: '522.946',
        famKnifePartNo: '407.819',
        famFlangePartNo: '400.764',
        blades: 33,
        desc: 'Khối dao hạt lựu 33 cánh (FAM 522.946 • Thân 1 khối • Mặt bích 400.764 ×2)',
      },
      specialRule:
        'Bộ 8 mm sử dụng Dao 1 (407.861 — 24 rãnh), Lược 8 mm (407.909 — 23 khe), Miếng chêm góc 1,25 mm (407.825) và vòng đầu/cuối D32 d25 L3 kèm (2 chêm 3,5 mm + 1 chêm 1,0 mm).',
    },
    {
      sizeMm: 10,
      label: '10 × 10 × 10 mm',
      groupTag: 'Hệ rãnh 4,0 mm • Dao tròn 2,2 mm (Chung D1 & Lược với 20mm)',
      dao1: {
        famPartNo: '408.454',
        typeDesc: 'Dao phẳng cắt lát nguyên khối hàng đông lạnh',
        grooves: 19,
        grooveWidthMm: 4.0,
        shimThicknessMm: 1.25,
        shimPartNo: '407.825',
        shimDesc: 'Miếng chêm góc 1,25 mm (FAM 407.825) + Tấm đệm 2,25 mm (406.480)',
        sharedWithSize: 20,
        sharedNote: 'Dùng chung Dao 1 (408.454 — 19 rãnh) với bộ 20 mm',
      },
      dao2: {
        famAssemblyNo: '523.346',
        famKnifePartNo: '406.437',
        holderDesc: 'Giá đỡ lược 5–20 mm (FAM 523.136)',
        knives: 19,
        knifeThicknessMm: 2.2,
        knifeType: 'Dao tròn răng cưa 150 răng dày 2,2 mm (FAM 406.437)',
        comb: {
          famPartNo: '407.912',
          pieceSizeMm: 10,
          slots: 19,
          slotWidthMm: 4.0,
          desc: 'Lược 1 mảnh 10 mm — 19 khe × 4,0 mm (FAM 407.912)',
          sharedWithSize: 20,
          sharedNote: 'Dùng chung lược 10 mm (407.912) với bộ 20 mm',
        },
        wedgeMm: 1.25,
        wedgePartNo: '407.825',
        wedgeDesc: 'Miếng chêm góc 1,25 mm (FAM 407.825)',
        spacers: [
          { label: 'Vòng đệm giữa các dao tròn (FAM 406.444)', count: 18, thicknessMm: 7.8, famPartNo: '406.444' },
        ],
        endRings: {
          famPartNo: '404.669',
          spec: '2 vòng D32 d25 L3 (FAM 404.669)',
          detail: '2 vòng × 3,0 mm (đầu và cuối)',
          count: 2,
          od: 32,
          id: 25,
          totalMm: 6.0,
        },
        gapFormulaLabel: '1 vòng đệm 7,8 mm + 1 dao 2,2 mm = bước 10,0 mm',
      },
      dao3: {
        famAssemblyNo: '522.925',
        famKnifePartNo: '407.819',
        famFlangePartNo: '400.764',
        blades: 26,
        desc: 'Khối dao hạt lựu 26 cánh (FAM 522.925 • Thân 1 khối • Mặt bích 400.764 ×2)',
      },
    },
    {
      sizeMm: 12,
      label: '12 × 12 × 12 mm',
      groupTag: 'Hệ rãnh 4,0 mm • Dao tròn 2,2 mm',
      dao1: {
        famPartNo: '408.455',
        typeDesc: 'Dao phẳng cắt lát nguyên khối hàng đông lạnh',
        grooves: 16,
        grooveWidthMm: 4.0,
        shimThicknessMm: 1.5,
        shimPartNo: '407.826',
        shimDesc: 'Miếng chêm góc 1,50 mm (FAM 407.826) + Tấm đệm 2,25 mm (406.480)',
        sharedNote: '',
      },
      dao2: {
        famAssemblyNo: '523.347',
        famKnifePartNo: '406.437',
        holderDesc: 'Giá đỡ lược 5–20 mm (FAM 523.136)',
        knives: 16,
        knifeThicknessMm: 2.2,
        knifeType: 'Dao tròn răng cưa 150 răng dày 2,2 mm (FAM 406.437)',
        comb: {
          famPartNo: '407.913',
          pieceSizeMm: 12,
          slots: 16,
          slotWidthMm: 4.0,
          desc: 'Lược 1 mảnh 12 mm — 16 khe × 4,0 mm (FAM 407.913)',
          sharedNote: '',
        },
        wedgeMm: 1.5,
        wedgePartNo: '407.826',
        wedgeDesc: 'Miếng chêm góc 1,50 mm (FAM 407.826)',
        spacers: [
          { label: 'Vòng đệm giữa các dao tròn (FAM 407.957)', count: 15, thicknessMm: 9.8, famPartNo: '407.957' },
        ],
        endRings: {
          famPartNo: '404.669',
          spec: '2 vòng D32 d25 L3 (FAM 404.669)',
          detail: '2 vòng × 3,0 mm (đầu và cuối)',
          count: 2,
          od: 32,
          id: 25,
          totalMm: 6.0,
        },
        gapFormulaLabel: '1 vòng đệm 9,8 mm + 1 dao 2,2 mm = bước 12,0 mm',
      },
      dao3: {
        famAssemblyNo: '522.928',
        famKnifePartNo: '407.819',
        famFlangePartNo: '400.764',
        blades: 22,
        desc: 'Khối dao hạt lựu 22 cánh (FAM 522.928 • Thân 1 khối • Mặt bích 400.764 ×2)',
      },
    },
    {
      sizeMm: 15,
      label: '15 × 15 × 15 mm',
      groupTag: 'Hệ rãnh 4,0 mm • Dao tròn 2,2 mm',
      dao1: {
        famPartNo: '408.456',
        typeDesc: 'Dao phẳng cắt lát nguyên khối hàng đông lạnh',
        grooves: 13,
        grooveWidthMm: 4.0,
        shimThicknessMm: 1.75,
        shimPartNo: '407.827',
        shimDesc: 'Miếng chêm góc 1,75 mm (FAM 407.827) + Tấm đệm 2,25 mm (406.480)',
        sharedNote: '',
      },
      dao2: {
        famAssemblyNo: '523.349',
        famKnifePartNo: '406.437',
        holderDesc: 'Giá đỡ lược 5–20 mm (FAM 523.136)',
        knives: 13,
        knifeThicknessMm: 2.2,
        knifeType: 'Dao tròn răng cưa 150 răng dày 2,2 mm (FAM 406.437)',
        comb: {
          famPartNo: '407.916',
          pieceSizeMm: 15,
          slots: 13,
          slotWidthMm: 4.0,
          desc: 'Lược 1 mảnh 15 mm — 13 khe × 4,0 mm (FAM 407.916)',
          sharedNote: '',
        },
        wedgeMm: 1.75,
        wedgePartNo: '407.827',
        wedgeDesc: 'Miếng chêm góc 1,75 mm (FAM 407.827)',
        spacers: [
          { label: 'Vòng đệm giữa các dao tròn (FAM 407.952)', count: 12, thicknessMm: 12.8, famPartNo: '407.952' },
        ],
        endRings: {
          famPartNo: '404.669',
          spec: '2 vòng D32 d25 L3 (FAM 404.669)',
          detail: '2 vòng × 3,0 mm (đầu và cuối)',
          count: 2,
          od: 32,
          id: 25,
          totalMm: 6.0,
        },
        gapFormulaLabel: '1 vòng đệm 12,8 mm + 1 dao 2,2 mm = bước 15,0 mm',
      },
      dao3: {
        famAssemblyNo: '522.931',
        famKnifePartNo: '407.819',
        famFlangePartNo: '400.770',
        blades: 17,
        desc: 'Khối dao hạt lựu 17 cánh (FAM 522.931 • Thân 1 khối • Mặt bích 400.770 ×2)',
      },
    },
    {
      sizeMm: 20,
      label: '20 × 20 × 20 mm',
      groupTag: 'Hệ ghép 10 mm + 9 chêm thay dao Ø31 (FAM 406.438)',
      dao1: {
        famPartNo: '408.454',
        typeDesc: 'Dao phẳng cắt lát nguyên khối (Dùng chung bộ 10 mm — cách 1 rãnh)',
        grooves: 19,
        grooveWidthMm: 4.0,
        shimThicknessMm: 2.25,
        shimPartNo: '407.829',
        shimDesc: 'Miếng chêm góc 2,25 mm (FAM 407.829) — BẮT BUỘC đổi từ 1,25 mm!',
        sharedWithSize: 10,
        sharedNote: 'Dùng chung Dao 1 (408.454 — 19 rãnh) với bộ 10 mm',
      },
      dao2: {
        famAssemblyNo: '523.351',
        famKnifePartNo: '406.437',
        holderDesc: 'Giá đỡ lược 5–20 mm (FAM 523.136)',
        knives: 10,
        knifeThicknessMm: 2.2,
        knifeType: '10 Dao tròn 2,2 mm (406.437) + 9 Chêm thay dao Ø31 (406.438)',
        comb: {
          famPartNo: '407.912',
          pieceSizeMm: 10,
          slots: 19,
          slotWidthMm: 4.0,
          desc: 'Dùng chung Lược 10 mm — 19 khe × 4,0 mm (FAM 407.912)',
          sharedWithSize: 10,
          sharedNote: 'Dùng chung lược 10 mm (407.912) với bộ 10 mm',
        },
        wedgeMm: 2.25,
        wedgePartNo: '407.829',
        wedgeDesc: 'Miếng chêm góc 2,25 mm (FAM 407.829)',
        spacers: [
          { label: 'Vòng đệm 7,8 mm dùng chung 10mm (FAM 406.444)', count: 18, thicknessMm: 7.8, famPartNo: '406.444' },
          { label: 'Chêm thay dao Ø31 dày 2,2 mm (FAM 406.438)', count: 9, thicknessMm: 2.2, famPartNo: '406.438' },
        ],
        endRings: {
          famPartNo: '404.669',
          spec: '2 vòng D32 d25 L3 (FAM 404.669)',
          detail: '2 vòng × 3,0 mm (đầu và cuối)',
          count: 2,
          od: 32,
          id: 25,
          totalMm: 6.0,
        },
        compoundGapPattern: [7.8, 2.2, 7.8],
        gapFormulaLabel: '[Đệm 7,8 + Chêm 406.438 (2,2) + Đệm 7,8] = 17,8 mm + Dao 2,2 mm = bước 20,0 mm',
      },
      dao3: {
        famAssemblyNo: '522.937',
        famKnifePartNo: '407.820',
        famFlangePartNo: '400.756',
        blades: 13,
        desc: 'Khối dao hạt lựu 13 cánh (FAM 522.937 • Thân 1 khối • Mặt bích 400.756 ×2)',
      },
      specialRule:
        'Theo Catalogue FAM §1.7.5 (Table 8 — Assembly 523.351): Giữ nguyên Dao 1 (408.454) & Lược 10 mm (407.912); rút 9 dao tròn thế bằng 9 chêm thay dao Ø31 dày 2,2 mm (FAM 406.438) và BẮT BUỘC đổi Miếng chêm góc lên 2,25 mm (FAM 407.829).',
    },
  ],

  sopSteps: {
    disassembly: [
      {
        step: 1,
        posRef: 0,
        critical: true,
        title: 'Dừng máy, Ngắt nguồn chính & Khóa LOTO tại tủ điện bên phải',
        detail:
          'Nhấn nút dừng trên mặt tủ điều khiển → Xoay công tắc tổng sang OFF → Khóa LOTO và treo thẻ "ĐANG THÁO LẮP DAO". Đợi trục dừng hẳn 100% quán tính.',
        ppe: 'Khóa LOTO + Thẻ cảnh báo',
      },
      {
        step: 2,
        posRef: 0,
        critical: true,
        title: 'Đeo găng chống cắt Cấp 5 & Mở máng xả trước máy',
        detail:
          'Mang găng chống cắt ở cả 2 tay. Tháo chốt lật/mở máng xả phía trước để lộ toàn bộ 3 cụm dao: 1 (Vàng), 2 (Hồng), 3 (Xanh lá).',
        ppe: 'Găng chống cắt Cấp 5 + Kính bảo hộ',
      },
      {
        step: 3,
        posRef: 3,
        critical: true,
        title: 'Tháo vị trí số 3 (MÀU XANH LÁ) — Dao 3 (Dao trái khế)',
        detail:
          'Tháo cụm khối dao cắt hạt lựu nằm dưới cùng trước để mở khoảng trống an toàn. Nới khóa mặt bích 2 tấm, cầm vào đầu trục/mặt bích nhấc nguyên khối Dao 3 (13 → 52 cánh) đặt lên khay đúng size.',
        ppe: 'Cầm mặt bích — Tuyệt đối không nắm vào cánh lưỡi',
      },
      {
        step: 4,
        posRef: 2,
        critical: true,
        title: 'Tháo vị trí số 2 (MÀU HỒNG) — Lược dẫn hướng, Miếng chêm góc & Chồng Dao khoanh',
        detail:
          'Tháo thanh lược dẫn hướng 1 mảnh + Miếng chêm góc (FAM 407.824–407.829) trên Giá đỡ 5–20 mm (523.136). Sau đó rút cụm trục Dao 2: giữ nguyên thứ tự vòng điều chỉnh đầu/cuối, dao tròn và vòng đệm gom vào hộp đúng size.',
        ppe: 'Gom đủ vòng đệm & chêm góc vào hộp riêng của size',
      },
      {
        step: 5,
        posRef: 1,
        critical: true,
        title: 'Tháo vị trí số 1 (MÀU VÀNG) — Dao 1 (Dao phẳng cắt lát nguyên khối)',
        detail:
          'Nới bu-lông kẹp giữ thanh Dao 1 màu vàng ngay cửa ra trống cắt và rút trượt ra. Lưu ý: Đổi qua lại giữa 10 mm ↔ 20 mm có thể giữ nguyên Dao 1 (408.454 — 19 rãnh × 4,0 mm).',
        ppe: 'Găng chống cắt Cấp 5',
      },
      {
        step: 6,
        posRef: 0,
        critical: false,
        title: 'Vệ sinh, kiểm tra sứt mẻ & Bảo quản theo bộ chuẩn',
        detail:
          'Rửa sạch vụn hàng đông lạnh bám trong rãnh Dao 1, khe lược và các vòng đệm; thổi khô kiệt, kiểm tra mép răng cưa & cánh dao trái khế trước khi cất.',
        ppe: 'Cấm dùng bàn chải sắt chà mép lưỡi',
      },
    ],
    assembly: [
      {
        step: 1,
        posRef: 0,
        critical: true,
        title: 'Đối chiếu bảng thông số Size mục tiêu & Kiểm đếm đủ linh kiện trên bàn',
        detail:
          'Xác nhận tủ điện vẫn đang KHÓA LOTO. Kiểm đếm đủ 100% số lượng của đúng 1 size: Dao 1 đúng số rãnh + Miếng chêm góc đúng mm + đủ dao tròn + đủ vòng đệm + 2 vòng đầu/cuối + lược 1 mảnh + khối Dao 3 đúng số cánh.',
        ppe: 'Thước kẹp kiểm tra độ dày miếng chêm & vòng đệm',
      },
      {
        step: 2,
        posRef: 1,
        critical: true,
        title: 'Lắp vị trí số 1 (MÀU VÀNG) — Dao 1 & Miếng chêm góc phù hợp Size',
        detail:
          'Đưa thanh Dao 1 đúng mã & số rãnh (407.850–408.456) vào vị trí số 1 màu vàng, siết đều lực. Lắp đúng Miếng chêm góc chỉnh lược (Pos. 3 trên hình FAM: 5–6mm = 1,0 | 8–10mm = 1,25 | 12mm = 1,50 | 15mm = 1,75 | 20mm = 2,25 mm) cùng tấm đệm 2,25 mm (406.480) trên Giá đỡ 523.136.',
        ppe: 'Kiểm tra khe mở góc tiêu chuẩn 0,6 – 0,8 mm',
      },
      {
        step: 3,
        posRef: 2,
        critical: true,
        title: 'Xếp chồng trục Dao 2 (MÀU HỒNG — Dao khoanh) theo đúng sơ đồ từng vòng',
        detail:
          'Lắp lần lượt: [Vòng điều chỉnh đầu] → xen kẽ [Dao tròn + Vòng đệm] → [Vòng điều chỉnh cuối]. BỘ 20 MM (FAM 523.351): giữa mỗi cặp dao xếp đúng bộ 3 [Đệm 7,8 + Chêm thay dao Ø31 (406.438 dày 2,2 mm) + Đệm 7,8] lặp lại 9 lần.',
        ppe: 'Đo tổng chiều dài chồng trục đạt chuẩn ~188 mm',
      },
      {
        step: 4,
        posRef: 2,
        critical: true,
        title: 'Lắp cụm Dao 2 lên máy & Lược dẫn hướng 1 mảnh khớp khe',
        detail:
          'Đưa trục Dao 2 vào vị trí số 2 màu hồng (khớp đĩa nối nhựa 400.690). Lắp thanh Lược dẫn hướng 1 mảnh đúng size sao cho răng lược lọt chính giữa khe dao tròn và rãnh Dao 1, tuyệt đối không chạm cạ lưỡi.',
        ppe: 'Sai lược hoặc sai miếng chêm góc = Gãy lược & mẻ dao!',
      },
      {
        step: 5,
        posRef: 3,
        critical: true,
        title: 'Lắp vị trí số 3 (MÀU XANH LÁ) — Dao 3 (Khối dao trái khế)',
        detail:
          'Đưa khối dao cắt hạt lựu 1 thân đúng số cánh (52 / 44 / 33 / 26 / 22 / 17 / 13 cánh) kèm mặt bích 2 tấm vào vị trí số 3 màu xanh lá và khóa chặt.',
        ppe: 'Kiểm tra mặt bích 2 tấm ép sát, không rơ dọc trục',
      },
      {
        step: 6,
        posRef: 0,
        critical: true,
        title: 'BẮT BUỘC — Quay tay kiểm tra êm toàn bộ trục khi LOTO còn khóa',
        detail:
          'Xoay tay kiểm tra trống cánh gạt, trục Dao 2 (Hồng) và trục Dao 3 (Xanh lá) trọn ít nhất 2 vòng: đĩa dao tròn đi ngọt qua khe lược & rãnh Dao 1, KHÔNG có tiếng sượt kim loại.',
        ppe: 'Cấm cấp điện nếu chưa quay tay kiểm tra!',
      },
      {
        step: 7,
        posRef: 0,
        critical: false,
        title: 'Đóng khóa máng xả/nắp che, Mở LOTO & Chạy thử kiểm mẫu đầu ca',
        detail:
          'Đóng chặt máng xả & nắp che (xác nhận công tắc an toàn đã đóng), tháo LOTO, chạy không tải 30 giây nghe tiếng êm đều → Cắt thử kiểm tra kích thước viên hạt lựu vuông cạnh (không bị diamond cut).',
        ppe: 'Thước kẹp kiểm tra viên cắt đầu ca',
      },
    ],
  },

  troubleshooting: [
    {
      symptom: 'Viên cắt ra bị xéo hình thoi (Diamond Cut) thay vì hình vuông chuẩn',
      causes:
        'Theo Catalogue FAM §1.6: Khe mở góc giữa Dao 1 và Lược quá lớn do lắp Miếng chêm góc (Pos. 3) quá mỏng so với size đang cắt.',
      action:
        'Khóa LOTO → Kiểm tra và thay đúng Miếng chêm góc theo bảng FAM Table 1 (5–6mm: 1,0 | 8–10mm: 1,25 | 12mm: 1,50 | 15mm: 1,75 | 20mm: 2,25 mm).',
      severity: 'warn',
    },
    {
      symptom: 'Sản phẩm bị ùn tắc kẹt cứng giữa Dao 1 và Lược dẫn hướng',
      causes:
        'Theo Catalogue FAM §1.6: Góc mở quá nhỏ (lắp nhầm miếng chêm góc quá dày) khiến lát cắt không đủ không gian thoát xuống Dao 2.',
      action:
        'Dừng máy khóa LOTO → Kiểm tra mã miếng chêm góc (407.824–407.829) và độ phẳng khe mở chuẩn 0,6–0,8 mm.',
      severity: 'danger',
    },
    {
      symptom: 'Quay tay thấy cạ kim loại giữa Dao 2 (Hồng) với Lược hoặc rãnh Dao 1 (Vàng)',
      causes:
        '1) Thiếu/thừa vòng đệm hoặc nhầm vòng đầu/cuối (406.106 ↔ 404.669); 2) Quên chèn 9 chêm thay dao 406.438 (2,2 mm) ở bộ 20 mm; 3) Lắp sai lược.',
      action:
        'Giữ nguyên LOTO! Đếm lại toàn bộ vòng đệm theo sơ đồ mặt cắt Tab 01 và đối chiếu mã lược 1 mảnh.',
      severity: 'danger',
    },
    {
      symptom: 'Đổi từ 10 mm sang 20 mm bị kẹt hoặc sai kích thước chiều dài',
      causes:
        'Dùng chung Dao 1 (408.454) & Lược 10 mm (407.912) nhưng QUÊN đổi Miếng chêm góc (1,25 → 2,25 mm) hoặc QUÊN đổi Dao 3 (26 → 13 cánh).',
      action:
        'Thay Miếng chêm góc lên 2,25 mm (407.829), lắp đủ 9 chêm 406.438 xen kẽ và lắp khối Dao 3 13 cánh (522.937).',
      severity: 'danger',
    },
    {
      symptom: 'Máy trượt khớp / dừng tải khi nạp khối hàng lớn',
      causes:
        'Khối nguyên liệu vượt giới hạn buồng Ø 180 mm làm trượt khớp bảo vệ cánh gạt hoặc gãy đĩa khớp nối nhựa 400.690.',
      action:
        'Ngắt điện LOTO lấy khối kẹt ra; kiểm soát khối nạp ≤ 170 mm và kiểm tra đĩa khớp nối nhựa 400.690.',
      severity: 'danger',
    },
    {
      symptom: 'Bấm nút xanh trên tủ điện nhưng máy không chạy',
      causes:
        '1) Máng xả / nắp che chưa đóng kín công tắc an toàn; 2) Nút dừng khẩn E-Stop chưa nhả; 3) Biến tần báo quá tải.',
      action:
        'Đóng chặt toàn bộ chốt khóa nắp che, xoay nhả E-Stop và kiểm tra tủ điều khiển.',
      severity: 'info',
    },
  ],
};
