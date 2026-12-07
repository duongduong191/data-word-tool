/**
 * ============================================================================
 * DATA BASE CHUẨN — NHÁNH 2.0: MÁY CẮT FAM TRIDIS™ 180 (BỘ DAO THỰC TẾ XƯỞNG)
 * ============================================================================
 * Nguồn dữ liệu gốc đã xác nhận:
 *  1. File thực tế: "tool dao tridis/thông số các tool dao tridis.xlsx"
 *  2. Bộ 6 hình mô phỏng 3D vị trí lắp dao trên máy FAM Tridis 180:
 *     - Vị trí 1 (Màu VÀNG)   = DAO 1: Dao phẳng cắt lát (cứng nguyên khối, N rãnh)
 *     - Vị trí 2 (Màu HỒNG)   = DAO 2: Dao khoanh (dao tròn răng cưa + vòng đệm
 *                               + vòng điều chỉnh đầu/cuối + lược 1 mảnh + chêm góc)
 *     - Vị trí 3 (Màu XANH LÁ)= DAO 3: Dao trái khế (khối dao cắt hạt lựu N cánh,
 *                               thân 1 khối + mặt bích 2 tấm)
 *
 * Quy luật cơ khí chuẩn của 7 bộ dao hạt lựu (5, 6, 8, 10, 12, 15, 20 mm):
 *  - Bề rộng cắt tiêu chuẩn trống Tridis 180 = 180 mm:
 *    (36×5 = 30×6 = 18×10 = 15×12 = 12×15 = 9×20 = 180 mm; riêng 8 mm: 23×8 = 184 mm).
 *  - Bước cắt trục Dao 2 = Độ dày dao tròn + Tổng đệm giữa 2 dao = ĐÚNG bằng Size (mm).
 *  - Nhóm size nhỏ (5, 6, 8 mm): dùng dao tròn mỏng 1,0 mm & rãnh 2,4 mm.
 *  - Nhóm size lớn (10, 12, 15, 20 mm): dùng dao tròn dày 2,2 mm & rãnh 4,0 mm.
 *  - Liên thông đặc biệt 10 mm ↔ 20 mm:
 *    Bộ 20 mm dùng chung Dao 1 (19 rãnh), Lược 10 mm (19 khe) và 18 vòng đệm 7,8 mm
 *    của bộ 10 mm; rút bớt 9 dao tròn xen kẽ và thế đúng bằng 9 chêm nhỏ Ø31 dày 2,2 mm
 *    (tạo khoảng cách 7,8 + 2,2 + 7,8 = 17,8 mm + dao 2,2 mm = 20,0 mm).
 * ============================================================================
 */

window.TRIDIS180_DB = {
  meta: {
    source: 'tool dao tridis/thông số các tool dao tridis.xlsx + 6 ảnh mô phỏng 3D',
    updated: '2026-12-05',
  },

  machine: {
    id: 'fam-tridis-180',
    name: 'FAM TRIDIS™ 180 — Hệ thống Vận hành & Tháo lắp Bộ Dao 1–2–3',
    manufacturer: 'FAM Stumabo',
    modelCode: 'FAM Tridis™ 180 (Bề rộng buồng cắt 180 mm)',
    motorPowerKw: 2.2,
    motorPowerHp: 3,
    driveControl: 'Biến tần điều chỉnh tốc độ (Tủ điều khiển bên hông phải)',
    maxProductDiameterMm: 180,
    safePreCutTargetMm: 170,
    productCondition: 'Hàng đông lạnh / bán thành phẩm định hình cắt hạt lựu',
    dimensionsMm: { length: 1578, width: 1299, height: 1772 },
    weightKg: 545,
    capacityKgH: { min: 1500, max: 6000 },
    defaultHolderSpec: 'Bộ giá đỡ gắn lược tấm cắt 5 – 20 mm (Mặc định theo máy)',
    safetyPoints: [
      {
        code: 'LOTO-01',
        level: 'danger',
        name: 'Ngắt cầu dao tổng & Khóa LOTO trước khi mở cụm dao 1–2–3',
        detail:
          'Xoay công tắc nguồn chính trên tủ điện bên phải về OFF, khóa LOTO, nhấn kiểm tra E-Stop và chờ toàn bộ trục dừng quán tính hoàn toàn trước khi tháo cửa xả & nắp bảo vệ.',
      },
      {
        code: 'PPE-05',
        level: 'danger',
        name: 'Bắt buộc đeo Găng tay chống cắt Cấp 5 (Cut-Level 5)',
        detail:
          'Dao 1 nguyên khối, các đĩa dao tròn răng cưa (Dao 2) và khối dao trái khế 13–52 cánh (Dao 3) cực sắc. Luôn cầm vào thân/đầu trục hoặc mặt bích, tuyệt đối không đặt trực tiếp xuống nền.',
      },
      {
        code: 'SHIM-02',
        level: 'warn',
        name: 'Quy tắc vàng khi ghép chồng Dao 2 (Dao khoanh) & Lược dẫn hướng',
        detail:
          'Đếm chính xác số lượng dao tròn, vòng đệm giữa các dao, vòng điều chỉnh đầu/cuối và lắp ĐÚNG tấm chêm góc chỉnh lược (1,0 → 2,25 mm) theo từng size. Sai chêm hoặc sai lược sẽ làm cạ rãnh và mẻ dao ngay khi chạy.',
      },
      {
        code: 'LOCK-02',
        level: 'warn',
        name: 'Công tắc từ an toàn & Khớp trượt bảo vệ quá tải',
        detail:
          'Không đấu tắt công tắc an toàn trên nắp che. Không nạp khối hàng vượt quá 180 mm hoặc lẫn dị vật cứng để tránh trượt khớp bảo vệ trục cánh gạt.',
      },
    ],
  },

  /**
   * ĐỊNH DANH 3 VỊ TRÍ DAO THEO ĐÚNG MÀU MÔ PHỎNG 3D
   */
  positions: [
    {
      n: 1,
      key: 'dao1',
      codeLabel: 'DAO 1',
      title: 'Dao 1 — Dao phẳng cắt lát',
      alias: 'Vị trí số 1 (Màu Vàng)',
      colorHex: '#facc15',
      colorName: 'MÀU VÀNG',
      description: 'Dao cứng nguyên khối cắt lát hàng đông lạnh, xẻ rãnh mặt trước để đầu răng lược đi qua.',
    },
    {
      n: 2,
      key: 'dao2',
      codeLabel: 'DAO 2 (DAO KHOANH)',
      title: 'Dao 2 — Dao khoanh (Trục dao tròn & Lược)',
      alias: 'Vị trí số 2 (Màu Hồng)',
      colorHex: '#f43f5e',
      colorName: 'MÀU HỒNG',
      description: 'Cụm dao tròn răng cưa xếp xen kẽ vòng đệm + 2 vòng điều chỉnh đầu/cuối + lược 1 mảnh + tấm chêm góc.',
    },
    {
      n: 3,
      key: 'dao3',
      codeLabel: 'DAO 3 (DAO TRÁI KHẾ)',
      title: 'Dao 3 — Dao trái khế (Khối cắt hạt lựu)',
      alias: 'Vị trí số 3 (Màu Xanh lá)',
      colorHex: '#22c55e',
      colorName: 'MÀU XANH LÁ',
      description: 'Khối dao cắt ngang tạo viên hạt lựu (thân 1 khối, 13 → 52 cánh/lưỡi, kẹp mặt bích 2 tấm).',
    },
  ],

  /**
   * 6 HÌNH MÔ PHỎNG 3D CỦA MÁY & VỊ TRÍ DAO 1-2-3
   * pins: tọa độ điểm mũi tên chỉ vào đúng chi tiết (px trên khung chuẩn viewBox 980x626)
   */
  views3D: [
    {
      id: 'closeup-123',
      src: 'img/tridis/tridis_knives_closeup.jpg',
      title: 'Cận cảnh 3 vị trí lắp dao: 1 (Màu Vàng: Dao 1) · 2 (Màu Hồng: Dao khoanh) · 3 (Màu Xanh lá: Dao trái khế)',
      shortLabel: '1. Cận cảnh Dao 1-2-3',
      hasColorPins: true,
      viewBox: [1024, 660],
      pins: {
        1: { targetX: 445, targetY: 267, cardX: 22, cardY: 70 },
        2: { targetX: 474, targetY: 291, cardX: 22, cardY: 248 },
        3: { targetX: 483, targetY: 399, cardX: 22, cardY: 405 },
      },
    },
    {
      id: 'front-123',
      src: 'img/tridis/tridis_knives_front.jpg',
      title: 'Góc chính diện cụm Dao 1 (Vàng) – Dao 2 (Hồng) – Dao 3 (Xanh lá) & Tủ điều khiển',
      shortLabel: '2. Chính diện Dao 1-2-3',
      hasColorPins: true,
      viewBox: [1024, 602],
      pins: {
        1: { targetX: 436, targetY: 349, cardX: 22, cardY: 210 },
        2: { targetX: 494, targetY: 367, cardX: 22, cardY: 325 },
        3: { targetX: 496, targetY: 443, cardX: 22, cardY: 440 },
      },
    },
    {
      id: 'overview',
      src: 'img/tridis/tridis_overview.jpg',
      title: 'Tổng thể máy FAM Tridis 180 trên khung chân bánh xe (đã đóng máng xả)',
      shortLabel: '3. Tổng thể máy',
      hasColorPins: false,
    },
    {
      id: 'hopper-drum',
      src: 'img/tridis/tridis_3d_hopper.jpg',
      title: 'Phễu nạp nguyên liệu, trống cắt ly tâm & máng xả thành phẩm',
      shortLabel: '4. Phễu & Máng xả',
      hasColorPins: false,
    },
    {
      id: 'rear-motor',
      src: 'img/tridis/tridis_rear_motor.jpg',
      title: 'Mặt sau: Tủ điện biến tần, nút điều khiển/E-Stop & Động cơ truyền động',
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
  ],

  /**
   * DANH MỤC MẶT HÀNG ↔ SIZE BỘ DAO
   * Ghi chú: Chủ hệ thống sẽ cập nhật danh sách mặt hàng chi tiết sau.
   * Có thể thêm/sửa trực tiếp trong mảng này hoặc thêm nhanh trên giao diện Tab 03!
   */
  products: [
    {
      id: 'frozen-dice-5',
      code: 'SP-05MM',
      name: 'Mặt hàng cắt hạt lựu 5 × 5 × 5 mm (Cập nhật tên hàng sau)',
      category: 'Hàng đông lạnh — Nhóm hạt lựu siêu nhỏ (Dao tròn 1,0 mm)',
      sizeMm: 5,
      maxBlockMm: 170,
      note: 'Sử dụng nhóm dao tròn mỏng 1,0 mm (37 dao) + Dao 3 khối 52 cánh.',
    },
    {
      id: 'frozen-dice-6',
      code: 'SP-06MM',
      name: 'Mặt hàng cắt hạt lựu 6 × 6 × 6 mm (Cập nhật tên hàng sau)',
      category: 'Hàng đông lạnh — Nhóm hạt lựu nhỏ (Dao tròn 1,0 mm)',
      sizeMm: 6,
      maxBlockMm: 170,
      note: 'Sử dụng nhóm dao tròn mỏng 1,0 mm (31 dao) + Dao 3 khối 44 cánh.',
    },
    {
      id: 'frozen-dice-8',
      code: 'SP-08MM',
      name: 'Mặt hàng cắt hạt lựu 8 × 8 × 8 mm (Cập nhật tên hàng sau)',
      category: 'Hàng đông lạnh — Nhóm hạt lựu vừa (Dao tròn 1,0 mm)',
      sizeMm: 8,
      maxBlockMm: 170,
      note: 'Sử dụng 24 dao tròn 1,0 mm + Lược 23 khe + Bộ chêm đầu/cuối đặc thù (2 chêm 3,5 + 1 chêm 1 mm).',
    },
    {
      id: 'frozen-dice-10',
      code: 'SP-10MM',
      name: 'Mặt hàng cắt hạt lựu 10 × 10 × 10 mm (Cập nhật tên hàng sau)',
      category: 'Hàng đông lạnh — Nhóm hạt lựu chuẩn (Dao tròn 2,2 mm)',
      sizeMm: 10,
      maxBlockMm: 170,
      note: 'Dùng chung Dao 1 (19 rãnh) & Lược 10 mm (19 khe) với bộ 20 mm.',
    },
    {
      id: 'frozen-dice-12',
      code: 'SP-12MM',
      name: 'Mặt hàng cắt hạt lựu 12 × 12 × 12 mm (Cập nhật tên hàng sau)',
      category: 'Hàng đông lạnh — Nhóm hạt lựu trung (Dao tròn 2,2 mm)',
      sizeMm: 12,
      maxBlockMm: 170,
      note: 'Sử dụng 16 dao tròn dày 2,2 mm + chêm góc 1,5 mm + Dao 3 khối 22 cánh.',
    },
    {
      id: 'frozen-dice-15',
      code: 'SP-15MM',
      name: 'Mặt hàng cắt hạt lựu 15 × 15 × 15 mm (Đồng bộ cỡ 15mm SpeedCryo)',
      category: 'Hàng đông lạnh — Nhóm hạt lựu lớn (Dao tròn 2,2 mm)',
      sizeMm: 15,
      maxBlockMm: 170,
      note: 'Sử dụng 13 dao tròn dày 2,2 mm + chêm góc 1,75 mm + Dao 3 khối 17 cánh.',
    },
    {
      id: 'frozen-dice-20',
      code: 'SP-20MM',
      name: 'Mặt hàng cắt khối lớn 20 × 20 × 20 mm (Cập nhật tên hàng sau)',
      category: 'Hàng đông lạnh — Nhóm khối Chunk lớn (Hệ ghép 10mm + chêm 2,2mm)',
      sizeMm: 20,
      maxBlockMm: 170,
      note: 'Dùng chung Dao 1 & Lược bộ 10 mm; ghép 10 dao tròn + 18 đệm 7,8 mm + 9 chêm nhỏ Ø31 dày 2,2 mm.',
    },
  ],

  /**
   * 7 BỘ DAO CHUẨN THEO FILE EXCEL THỰC TẾ CỦA XƯỞNG
   */
  kits: [
    {
      sizeMm: 5,
      label: '5 × 5 × 5 mm',
      groupTag: 'Hệ rãnh 2,4 mm • Dao tròn 1,0 mm',
      dao1: {
        kitRef: 'D1-05',
        typeDesc: 'Dao phẳng cắt lát (Dao cứng nguyên khối cắt lát hàng đông lạnh)',
        grooves: 37,
        grooveWidthMm: 2.4,
        sharedNote: '',
      },
      dao2: {
        kitRef: 'D2-05',
        holderDesc: 'Bộ giá đỡ gắn lược tấm cắt 5 – 20 mm (Mặc định theo máy)',
        knives: 37,
        knifeThicknessMm: 1.0,
        knifeType: 'Dao tròn răng cưa dày 1,0 mm',
        comb: {
          combRef: 'COMB-05',
          pieceSizeMm: 5,
          slots: 37,
          slotWidthMm: 2.4,
          desc: 'Lược dẫn hướng cắt dọc 1 mảnh 5 mm (37 khe × 2,4 mm)',
          sharedNote: '',
        },
        wedgeMm: 1.0,
        wedgeDesc: 'Chêm góc chỉnh lược 1,0 mm',
        spacers: [
          { label: 'Vòng đệm giữa các dao tròn', count: 36, thicknessMm: 4.0 },
        ],
        endRings: {
          spec: '2 vòng D31 d25 L3.5',
          detail: '2 vòng × 3,5 mm (đầu và cuối)',
          count: 2,
          od: 31,
          id: 25,
          totalMm: 7.0,
        },
        gapFormulaLabel: '1 vòng đệm 4,0 mm + 1 dao 1,0 mm = bước 5,0 mm',
      },
      dao3: {
        kitRef: 'D3-52W',
        blades: 52,
        desc: 'Khối dao cắt hạt lựu 52 cánh (Thân 1 khối • Dao 52 lưỡi • Mặt bích 2 tấm)',
      },
    },
    {
      sizeMm: 6,
      label: '6 × 6 × 6 mm',
      groupTag: 'Hệ rãnh 2,4 mm • Dao tròn 1,0 mm',
      dao1: {
        kitRef: 'D1-06',
        typeDesc: 'Dao phẳng cắt lát (Dao cứng nguyên khối cắt lát hàng đông lạnh)',
        grooves: 31,
        grooveWidthMm: 2.4,
        sharedNote: '',
      },
      dao2: {
        kitRef: 'D2-06',
        holderDesc: 'Bộ giá đỡ gắn lược tấm cắt 5 – 20 mm (Mặc định theo máy)',
        knives: 31,
        knifeThicknessMm: 1.0,
        knifeType: 'Dao tròn răng cưa dày 1,0 mm',
        comb: {
          combRef: 'COMB-06',
          pieceSizeMm: 6,
          slots: 31,
          slotWidthMm: 2.4,
          desc: 'Lược dẫn hướng cắt dọc 1 mảnh 6 mm (31 khe × 2,4 mm)',
          sharedNote: '',
        },
        wedgeMm: 1.0,
        wedgeDesc: 'Chêm góc chỉnh lược 1,0 mm',
        spacers: [
          { label: 'Vòng đệm giữa các dao tròn', count: 30, thicknessMm: 5.0 },
        ],
        endRings: {
          spec: '2 vòng D31 d25 L3.5',
          detail: '2 vòng × 3,5 mm (đầu và cuối)',
          count: 2,
          od: 31,
          id: 25,
          totalMm: 7.0,
        },
        gapFormulaLabel: '1 vòng đệm 5,0 mm + 1 dao 1,0 mm = bước 6,0 mm',
      },
      dao3: {
        kitRef: 'D3-44W',
        blades: 44,
        desc: 'Khối dao cắt hạt lựu 44 cánh (Thân 1 khối • Dao 44 lưỡi • Mặt bích 2 tấm)',
      },
    },
    {
      sizeMm: 8,
      label: '8 × 8 × 8 mm',
      groupTag: 'Hệ rãnh 2,4 mm • Dao tròn 1,0 mm (Chêm đầu/cuối đặc thù)',
      dao1: {
        kitRef: 'D1-08',
        typeDesc: 'Dao phẳng cắt lát (Dao cứng nguyên khối cắt lát hàng đông lạnh)',
        grooves: 24,
        grooveWidthMm: 2.4,
        sharedNote: '',
      },
      dao2: {
        kitRef: 'D2-08',
        holderDesc: 'Bộ giá đỡ gắn lược tấm cắt 5 – 20 mm (Mặc định theo máy)',
        knives: 24,
        knifeThicknessMm: 1.0,
        knifeType: 'Dao tròn răng cưa dày 1,0 mm',
        comb: {
          combRef: 'COMB-08',
          pieceSizeMm: 8,
          slots: 23,
          slotWidthMm: 2.4,
          desc: 'Lược dẫn hướng cắt dọc 1 mảnh 8 mm (23 khe × 2,4 mm)',
          sharedNote: 'Lưu ý: 24 dao tròn tạo 23 khoảng cắt — lược có đúng 23 khe',
        },
        wedgeMm: 1.25,
        wedgeDesc: 'Chêm góc chỉnh lược 1,25 mm',
        spacers: [
          { label: 'Vòng đệm giữa các dao tròn', count: 23, thicknessMm: 7.0 },
        ],
        endRings: {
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
        kitRef: 'D3-33W',
        blades: 33,
        desc: 'Khối dao cắt hạt lựu 33 cánh (Thân 1 khối • Dao 33 lưỡi • Mặt bích 2 tấm)',
      },
      specialRule:
        'Bộ 8 mm sử dụng tổ hợp vòng điều chỉnh đầu/cuối riêng: 2 vòng D32 d25 L3 đi kèm (2 chêm 3,5 mm + 1 chêm 1,0 mm), và lược 8 mm có 23 khe.',
    },
    {
      sizeMm: 10,
      label: '10 × 10 × 10 mm',
      groupTag: 'Hệ rãnh 4,0 mm • Dao tròn 2,2 mm (Dùng chung D1 & Lược với 20mm)',
      dao1: {
        kitRef: 'D1-10/20',
        typeDesc: 'Dao phẳng cắt lát (Dao cứng nguyên khối cắt lát hàng đông lạnh)',
        grooves: 19,
        grooveWidthMm: 4.0,
        sharedWithSize: 20,
        sharedNote: 'Sử dụng chung Dao 1 (19 rãnh × 4,0 mm) với bộ 20 mm',
      },
      dao2: {
        kitRef: 'D2-10',
        holderDesc: 'Bộ giá đỡ gắn lược tấm cắt 5 – 20 mm (Mặc định theo máy)',
        knives: 19,
        knifeThicknessMm: 2.2,
        knifeType: 'Dao tròn răng cưa dày 2,2 mm',
        comb: {
          combRef: 'COMB-10/20',
          pieceSizeMm: 10,
          slots: 19,
          slotWidthMm: 4.0,
          desc: 'Lược dẫn hướng cắt dọc 1 mảnh 10 mm (19 khe × 4,0 mm)',
          sharedWithSize: 20,
          sharedNote: 'Sử dụng chung lược 10 mm (19 khe) với bộ 20 mm',
        },
        wedgeMm: 1.25,
        wedgeDesc: 'Chêm góc chỉnh lược 1,25 mm',
        spacers: [
          { label: 'Vòng đệm giữa các dao tròn', count: 18, thicknessMm: 7.8 },
        ],
        endRings: {
          spec: '2 vòng D32 d25 L3 (3,0 mm)',
          detail: '2 vòng × 3,0 mm (đầu và cuối)',
          count: 2,
          od: 32,
          id: 25,
          totalMm: 6.0,
        },
        gapFormulaLabel: '1 vòng đệm 7,8 mm + 1 dao 2,2 mm = bước 10,0 mm',
      },
      dao3: {
        kitRef: 'D3-26W',
        blades: 26,
        desc: 'Khối dao cắt hạt lựu 26 cánh (Thân 1 khối • Dao 26 lưỡi • Mặt bích 2 tấm)',
      },
    },
    {
      sizeMm: 12,
      label: '12 × 12 × 12 mm',
      groupTag: 'Hệ rãnh 4,0 mm • Dao tròn 2,2 mm',
      dao1: {
        kitRef: 'D1-12',
        typeDesc: 'Dao phẳng cắt lát (Dao cứng nguyên khối cắt lát hàng đông lạnh)',
        grooves: 16,
        grooveWidthMm: 4.0,
        sharedNote: '',
      },
      dao2: {
        kitRef: 'D2-12',
        holderDesc: 'Bộ giá đỡ gắn lược tấm cắt 5 – 20 mm (Mặc định theo máy)',
        knives: 16,
        knifeThicknessMm: 2.2,
        knifeType: 'Dao tròn răng cưa dày 2,2 mm',
        comb: {
          combRef: 'COMB-12',
          pieceSizeMm: 12,
          slots: 16,
          slotWidthMm: 4.0,
          desc: 'Lược dẫn hướng cắt dọc 1 mảnh 12 mm (16 khe × 4,0 mm)',
          sharedNote: '',
        },
        wedgeMm: 1.5,
        wedgeDesc: 'Chêm góc chỉnh lược 1,5 mm',
        spacers: [
          { label: 'Vòng đệm giữa các dao tròn', count: 15, thicknessMm: 9.8 },
        ],
        endRings: {
          spec: '2 vòng D32 d25 L3 (3,0 mm)',
          detail: '2 vòng × 3,0 mm (đầu và cuối)',
          count: 2,
          od: 32,
          id: 25,
          totalMm: 6.0,
        },
        gapFormulaLabel: '1 vòng đệm 9,8 mm + 1 dao 2,2 mm = bước 12,0 mm',
      },
      dao3: {
        kitRef: 'D3-22W',
        blades: 22,
        desc: 'Khối dao cắt hạt lựu 22 cánh (Thân 1 khối • Dao 22 lưỡi • Mặt bích 2 tấm)',
      },
    },
    {
      sizeMm: 15,
      label: '15 × 15 × 15 mm',
      groupTag: 'Hệ rãnh 4,0 mm • Dao tròn 2,2 mm',
      dao1: {
        kitRef: 'D1-15',
        typeDesc: 'Dao phẳng cắt lát (Dao cứng nguyên khối cắt lát hàng đông lạnh)',
        grooves: 13,
        grooveWidthMm: 4.0,
        sharedNote: '',
      },
      dao2: {
        kitRef: 'D2-15',
        holderDesc: 'Bộ giá đỡ gắn lược tấm cắt 5 – 20 mm (Mặc định theo máy)',
        knives: 13,
        knifeThicknessMm: 2.2,
        knifeType: 'Dao tròn răng cưa dày 2,2 mm',
        comb: {
          combRef: 'COMB-15',
          pieceSizeMm: 15,
          slots: 13,
          slotWidthMm: 4.0,
          desc: 'Lược dẫn hướng cắt dọc 1 mảnh 15 mm (13 khe × 4,0 mm)',
          sharedNote: '',
        },
        wedgeMm: 1.75,
        wedgeDesc: 'Chêm góc chỉnh lược 1,75 mm',
        spacers: [
          { label: 'Vòng đệm giữa các dao tròn', count: 12, thicknessMm: 12.8 },
        ],
        endRings: {
          spec: '2 vòng D32 d25 L3 (3,0 mm)',
          detail: '2 vòng × 3,0 mm (đầu và cuối)',
          count: 2,
          od: 32,
          id: 25,
          totalMm: 6.0,
        },
        gapFormulaLabel: '1 vòng đệm 12,8 mm + 1 dao 2,2 mm = bước 15,0 mm',
      },
      dao3: {
        kitRef: 'D3-17W',
        blades: 17,
        desc: 'Khối dao cắt hạt lựu 17 cánh (Thân 1 khối • Dao 17 lưỡi • Mặt bích 2 tấm)',
      },
    },
    {
      sizeMm: 20,
      label: '20 × 20 × 20 mm',
      groupTag: 'Hệ ghép liên thông bộ 10 mm + 9 chêm nhỏ Ø31 × 2,2 mm',
      dao1: {
        kitRef: 'D1-10/20',
        typeDesc: 'Dao phẳng cắt lát (Dùng chung Dao 1 của bộ 10 mm — dao tròn đi cách 1 rãnh)',
        grooves: 19,
        grooveWidthMm: 4.0,
        sharedWithSize: 10,
        sharedNote: 'DÙNG CHUNG Dao 1 (19 rãnh × 4,0 mm) với bộ 10 mm',
      },
      dao2: {
        kitRef: 'D2-20',
        holderDesc: 'Bộ giá đỡ gắn lược tấm cắt 5 – 20 mm (Mặc định theo máy)',
        knives: 10,
        knifeThicknessMm: 2.2,
        knifeType: 'Dao tròn răng cưa dày 2,2 mm (10 dao, thế 9 vị trí dao chẵn bằng chêm nhỏ Ø31)',
        comb: {
          combRef: 'COMB-10/20',
          pieceSizeMm: 10,
          slots: 19,
          slotWidthMm: 4.0,
          desc: 'Dùng lược 1 mảnh 10 mm (19 khe × 4,0 mm — dùng chung bộ 10 mm)',
          sharedWithSize: 10,
          sharedNote: 'DÙNG CHUNG lược 10 mm (19 khe) với bộ 10 mm',
        },
        wedgeMm: 2.25,
        wedgeDesc: 'Chêm góc chỉnh lược 2,25 mm (BẮT BUỘC đổi từ 1,25 lên 2,25 mm!)',
        spacers: [
          { label: 'Vòng đệm 7,8 mm (dùng chung của bộ 10 mm)', count: 18, thicknessMm: 7.8 },
          { label: 'Chêm nhỏ Ø31 dày 2,2 mm (thế chỗ 9 dao rút ra)', count: 9, thicknessMm: 2.2 },
        ],
        endRings: {
          spec: '2 vòng D32 d25 L3 (3,0 mm)',
          detail: '2 vòng × 3,0 mm (đầu và cuối)',
          count: 2,
          od: 32,
          id: 25,
          totalMm: 6.0,
        },
        compoundGapPattern: [7.8, 2.2, 7.8],
        gapFormulaLabel: '[Đệm 7,8 + Chêm nhỏ 2,2 + Đệm 7,8] = 17,8 mm + Dao 2,2 mm = bước 20,0 mm',
      },
      dao3: {
        kitRef: 'D3-13W',
        blades: 13,
        desc: 'Khối dao cắt hạt lựu 13 cánh (Thân 1 khối • Dao 13 lưỡi • Mặt bích 2 tấm)',
      },
      specialRule:
        'Quy tắc xếp trục bộ 20 mm: Giữ nguyên Dao 1 & Lược 19 khe của bộ 10 mm; giữa mỗi cặp dao tròn kẹp tổ hợp [Đệm 7,8 mm + Chêm nhỏ Ø31 (2,2 mm) + Đệm 7,8 mm] lặp lại 9 khoảng, và đổi tấm chêm góc lược lên 2,25 mm.',
    },
  ],

  /**
   * QUY TRÌNH SOP THÁO & LẮP DAO THEO ĐÚNG VỊ TRÍ 1 (VÀNG) - 2 (HỒNG) - 3 (XANH LÁ)
   */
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
          'Mang găng chống cắt ở cả 2 tay. Tháo chốt lật/mở máng xả phía trước (như hình mô phỏng 3D) để lộ toàn bộ 3 cụm dao: 1 (Vàng), 2 (Hồng), 3 (Xanh lá).',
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
        title: 'Tháo vị trí số 2 (MÀU HỒNG) — Lược dẫn hướng, Chêm góc & Chồng Dao khoanh',
        detail:
          'Tháo thanh lược dẫn hướng 1 mảnh + tấm chêm góc chỉnh lược trên bộ giá đỡ 5–20 mm. Sau đó rút cụm trục Dao 2: giữ nguyên thứ tự các vòng điều chỉnh đầu/cuối, dao tròn răng cưa và vòng đệm để gom vào đúng hộp size (tránh thất lạc chêm lẻ!).',
        ppe: 'Gom đủ vòng đệm & chêm góc vào hộp riêng của size',
      },
      {
        step: 5,
        posRef: 1,
        critical: true,
        title: 'Tháo vị trí số 1 (MÀU VÀNG) — Dao 1 (Dao phẳng cắt lát nguyên khối)',
        detail:
          'Nếu chuyển sang size khác rãnh (hoặc vệ sinh cuối ca): nới bu-lông kẹp giữ thanh Dao 1 màu vàng ngay cửa ra trống cắt và rút trượt ra. Lưu ý: Đổi qua lại giữa 10 mm ↔ 20 mm có thể giữ nguyên Dao 1 (19 rãnh × 4,0 mm).',
        ppe: 'Găng chống cắt Cấp 5',
      },
      {
        step: 6,
        posRef: 0,
        critical: false,
        title: 'Vệ sinh, kiểm tra sứt mẻ & Bảo quản theo bộ chuẩn',
        detail:
          'Rửa sạch vụn hàng đông lạnh bám trong rãnh Dao 1, khe lược và các vòng đệm; thổi khô kiệt, kiểm tra mép răng cưa & cánh dao trái khế trước khi cất vào khay định danh size.',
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
          'Xác nhận tủ điện vẫn đang KHÓA LOTO. Mở Tab 01 kiểm đếm đủ 100% số lượng của đúng 1 size: Dao 1 đúng số rãnh + đủ số dao tròn + đủ vòng đệm + 2 vòng điều chỉnh đầu/cuối + lược 1 mảnh + ĐÚNG tấm chêm góc + khối Dao 3 đúng số cánh.',
        ppe: 'Thước kẹp kiểm tra độ dày chêm góc & vòng đệm',
      },
      {
        step: 2,
        posRef: 1,
        critical: true,
        title: 'Lắp vị trí số 1 (MÀU VÀNG) — Dao 1 (Dao phẳng cắt lát nguyên khối)',
        detail:
          'Đưa thanh Dao 1 đúng số rãnh của size (37 / 31 / 24 rãnh 2,4 mm hoặc 19 / 16 / 13 rãnh 4,0 mm) vào vị trí số 1 màu vàng, siết đều lực kẹp để mặt cắt lát phẳng chuẩn.',
        ppe: 'Đảm bảo rãnh sạch không cấn mạt băng/thực phẩm',
      },
      {
        step: 3,
        posRef: 2,
        critical: true,
        title: 'Xếp chồng trục Dao 2 (MÀU HỒNG — Dao khoanh) theo đúng sơ đồ từng vòng',
        detail:
          'Lắp lần lượt: [Vòng điều chỉnh đầu] → xen kẽ [Dao tròn răng cưa + Vòng đệm] đủ số lượng → [Vòng điều chỉnh cuối]. ĐẶC BIỆT BỘ 20 MM: giữa mỗi cặp dao xếp đúng bộ 3 [Đệm 7,8 + Chêm nhỏ Ø31 (2,2 mm) + Đệm 7,8] lặp lại 9 lần (tổng 10 dao + 18 đệm 7,8 + 9 chêm 2,2).',
        ppe: 'Đo tổng chiều dài chồng dao đạt chuẩn ~188 mm trước khi đưa lên máy',
      },
      {
        step: 4,
        posRef: 2,
        critical: true,
        title: 'Lắp cụm Dao 2 lên máy + Lược dẫn hướng 1 mảnh + Tấm chêm góc chuẩn mm',
        detail:
          'Đưa trục Dao 2 vào vị trí số 2 màu hồng. Lắp Tấm chêm điều chỉnh góc ĐÚNG SỐ MM (1,0 / 1,25 / 1,5 / 1,75 / 2,25 mm) và Lược dẫn hướng 1 mảnh đúng khe vào bộ giá đỡ 5–20 mm sao cho răng lược lọt chính giữa khe dao tròn và rãnh Dao 1, tuyệt đối không cạ lưỡi.',
        ppe: 'Sai tấm chêm góc hoặc sai lược = Gãy lược & mẻ dao!',
      },
      {
        step: 5,
        posRef: 3,
        critical: true,
        title: 'Lắp vị trí số 3 (MÀU XANH LÁ) — Dao 3 (Khối dao trái khế)',
        detail:
          'Đưa khối dao cắt hạt lựu 1 thân đúng số cánh của size (52 / 44 / 33 / 26 / 22 / 17 / 13 cánh) kèm mặt bích 2 tấm vào vị trí số 3 màu xanh lá và khóa chặt hai đầu trục.',
        ppe: 'Kiểm tra mặt bích 2 tấm ép sát, không rơ dọc trục',
      },
      {
        step: 6,
        posRef: 0,
        critical: true,
        title: 'BẮT BUỘC — Quay tay kiểm tra êm toàn bộ trục khi LOTO còn khóa',
        detail:
          'Dùng tay xoay kiểm tra trống cánh gạt, trục Dao 2 (Hồng) và trục Dao 3 (Xanh lá) trọn ít nhất 2 vòng: các đĩa dao tròn đi ngọt qua khe lược & rãnh Dao 1, KHÔNG có tiếng sượt hay điểm cấn kim loại.',
        ppe: 'Cấm cấp điện nếu chưa quay tay kiểm tra!',
      },
      {
        step: 7,
        posRef: 0,
        critical: false,
        title: 'Đóng khóa máng xả/nắp che, Mở LOTO & Chạy thử kiểm mẫu đầu ca',
        detail:
          'Đóng chặt máng xả và nắp bảo vệ (xác nhận công tắc an toàn đã đóng), tháo khóa LOTO, bật máy chạy không tải 30 giây nghe tiếng êm đều → Cắt thử mẫu và đo kiểm kích thước viên hạt lựu thực tế.',
        ppe: 'Thước kẹp kiểm tra viên cắt đầu ca',
      },
    ],
  },

  /**
   * CẨM NANG XỬ LÝ SỰ CỐ LẮP DAO & VẬN HÀNH THỰC TẾ
   */
  troubleshooting: [
    {
      symptom: 'Quay tay thấy cạ kim loại giữa Dao 2 (Hồng) với Lược hoặc rãnh Dao 1 (Vàng)',
      causes:
        '1) Lắp thiếu/thừa vòng đệm hoặc nhầm vòng điều chỉnh đầu/cuối (D31 L3.5 ↔ D32 L3.0); 2) Quên chèn 9 chêm nhỏ 2,2 mm khi lắp bộ 20 mm; 3) Lắp nhầm tấm chêm góc chỉnh lược.',
      action:
        'Giữ nguyên khóa LOTO! Tháo trục Dao 2 kiểm đếm lại từng vòng đệm theo sơ đồ mặt cắt ở Tab 01 và đo lại tấm chêm góc bằng thước kẹp.',
      severity: 'danger',
    },
    {
      symptom: 'Đổi từ 10 mm sang 20 mm (hoặc ngược lại) bị kẹt lược hoặc ăn vào lưỡi',
      causes:
        'Dùng chung Dao 1 & Lược 10 mm nhưng QUÊN đổi tấm chêm góc chỉnh lược (10 mm dùng 1,25 mm ↔ 20 mm bắt buộc dùng 2,25 mm) hoặc xếp sai vị trí chêm nhỏ 2,2 mm.',
      action:
        'Kiểm tra thay đúng tấm chêm góc 2,25 mm cho bộ 20 mm (1,25 mm cho bộ 10 mm) và xếp đúng chu kỳ [Đệm 7,8 + Chêm 2,2 + Đệm 7,8] giữa mỗi 2 dao.',
      severity: 'danger',
    },
    {
      symptom: 'Viên hạt lựu ra bị chữ nhật lệch chiều (VD: 10 × 10 × 15 mm thay vì vuông 10 × 10 × 10 mm)',
      causes:
        'Lắp lẫn khối Dao 3 (Dao trái khế — màu xanh lá) của size khác (ví dụ lắp nhầm khối 17 cánh của bộ 15 mm thay vì 26 cánh của bộ 10 mm).',
      action:
        'Khóa LOTO → Đếm lại số cánh trên khối Dao 3 và đối chiếu với bảng chuẩn (5mm=52, 6mm=44, 8mm=33, 10mm=26, 12mm=22, 15mm=17, 20mm=13 cánh).',
      severity: 'warn',
    },
    {
      symptom: 'Hàng đông lạnh cắt ra nhiều vụn nát hoặc dập cạnh',
      causes:
        '1) Nhiệt độ khối hàng đông lạnh quá cứng sâu hoặc quá mềm rã đông; 2) Mép răng cưa Dao 2 hoặc lưỡi nguyên khối Dao 1 đã cùn/mẻ.',
      action:
        'Kiểm tra lại nhiệt độ bán thành phẩm nạp vào và kiểm tra độ sắc đồng đều của bộ Dao 1 – Dao 2 – Dao 3.',
      severity: 'warn',
    },
    {
      symptom: 'Máy trượt khớp / dừng tải khi nạp khối nguyên liệu lớn',
      causes:
        'Khối hàng đông lạnh đóng tảng lớn vượt kích thước buồng nạp Ø 180 mm làm trượt khớp bảo vệ cánh gạt.',
      action:
        'Ngắt điện LOTO lấy khối kẹt ra; kiểm soát kích thước khối hàng đầu vào ≤ 170 mm trước khi cấp vào phễu.',
      severity: 'danger',
    },
    {
      symptom: 'Bấm nút xanh trên tủ điện nhưng máy không chạy',
      causes:
        '1) Máng xả / nắp bảo vệ cụm dao chưa đóng kín hết công tắc an toàn; 2) Nút dừng khẩn cấp màu đỏ (E-Stop) đang nhấn khóa; 3) Biến tần báo quá dòng.',
      action:
        'Đóng chặt toàn bộ nắp che & chốt khóa nhanh, xoay nhả E-Stop và kiểm tra màn hình tủ điều khiển.',
      severity: 'info',
    },
  ],
};
