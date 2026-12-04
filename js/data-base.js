/**
 * ============================================================================
 * DATA BASE CHUẨN — HỆ THỐNG VẬN HÀNH SPEEDCRYO (WORD TOOL HELP US)
 * ============================================================================
 * Đồng bộ theo 2 tài liệu chính hãng Guangzhou Speed Refrigeration (SpeedCryo):
 *  1. LN2 Tunnel Freezing System — Operation Manual V3.0 (Siemens S7-200 SMART)
 *  2. Depositing System — Operation Manual V4.0 (Schneider Magelis HMIET6501)
 *
 * Lưu ý an toàn tối thượng từ nhà sản xuất:
 *  - KHÔNG vùng nhiệt độ nào (Inlet Upper / Tunnel Lower / Outlet Upper) được
 *    cài thấp hơn -40°C (tránh nhiệt cục bộ < -60°C gây kẹt/hỏng lò xo khuôn).
 *  - Hai màn hình (Schneider Rót/Băng tải & Siemens Hầm LN2) chạy ĐỘC LẬP,
 *    KHÔNG liên động với nhau.
 * ============================================================================
 */

window.SPEEDCRYO_DB = {
  machine: {
    id: 'speedcryo-jssd11-3tier',
    name: 'SPEEDCRYO — Dây chuyền Rót, Cấp đông Nitơ 3 tầng & Tháo khuôn',
    supplierModel: 'Integrated Depositing – LN2 Freeze-Setting – Demolding Line',
    hmiTunnelVersion: 'Siemens SIMATIC S7-200 SMART + SMART LINE HMI (V26.1)',
    hmiDepositingVersion: 'Schneider Magelis HMIET6501 (REV1)',
    refrigerant: 'Nitơ lỏng (LN2, -196°C, giãn nở ~700 lần khi hóa hơi)',
    operatingTempRange: { min: -40, max: 0 }, // Giới hạn dưới cứng theo Sổ tay V3.0: -40°C
    recommendedSafeChamberRange: { min: -40, max: -28 },
    capacityRangeKgH: { min: 200, max: 1000 },

    // Kích thước thực đo từ bản vẽ SketchUp 3D của nhà máy (mm -> m)
    belts: {
      belt1: {
        id: 'belt1',
        name: 'Belt 1 — Indexing (Tầng khuôn)',
        shortName: 'Belt 1 (Indexing)',
        hmiControl: 'Schneider HMI → Indexing Speed',
        direction: 'Trái → Phải (Rót liệu → Định hình → Tháo khuôn)',
        zoneName: 'Inlet Upper Area',
        lengthM: 11.912, // 11912 mm trên bản vẽ SketchUp
        minV: 100,
        maxV: 2000,
        calibration: [
          [100, 7 * 60 + 1],   // 7p01 = 421s
          [200, 3 * 60 + 33],  // 3p33 = 213s
          [300, 2 * 60 + 24],  // 2p24 = 144s
          [400, 1 * 60 + 45],  // 1p45 = 105s
          [500, 1 * 60 + 26],  // 1p26 = 86s
          [600, 1 * 60 + 12],  // 1p12 = 72s
          [700, 1 * 60 + 2],   // 1p02 = 62s
          [800, 53],
          [900, 48],
          [1000, 43],
          [1300, 33],
          [1500, 29],
          [2000, 21],
        ],
      },
      belt2: {
        id: 'belt2',
        name: 'Belt 2 — Belt L2 (Sau tháo khuôn)',
        shortName: 'Belt 2 (L2)',
        hmiControl: 'Schneider HMI → Belt L2 Speed',
        direction: 'Phải → Trái (Nhận hàng từ Demolding 1 & 2)',
        zoneName: 'Tunnel Lower Area',
        lengthM: 8.886, // 8886 mm trên bản vẽ SketchUp
        minV: 100,
        maxV: 1500,
        calibration: [
          [100, 10 * 60 + 26], // 10p26s = 626s
          [200, 5 * 60 + 33],  // 5p33s = 333s
          [300, 3 * 60 + 50],  // 3p50s = 230s
          [400, 2 * 60 + 53],  // 2p53s = 173s
          [500, 2 * 60 + 17],  // 2p17s = 137s
          [600, 1 * 60 + 57],  // 1p57s = 117s
          [700, 1 * 60 + 40],  // 1p40s = 100s
          [800, 1 * 60 + 25],  // 1p25s = 85s
          [900, 1 * 60 + 17],  // 1p17s = 77s
          [1000, 1 * 60 + 8],  // 1p08s = 68s
          [1300, 54],
          [1500, 47],
        ],
      },
      belt3: {
        id: 'belt3',
        name: 'Belt 3 — Belt L3 (Cấp đông sâu)',
        shortName: 'Belt 3 (L3)',
        hmiControl: 'Schneider HMI → Belt L3 Speed',
        direction: 'Trái → Phải (Cấp đông hoàn tất → Cửa xả)',
        zoneName: 'Outlet Upper Area',
        lengthM: 10.450, // 10450 mm trên bản vẽ SketchUp
        minV: 100,
        maxV: 1500,
        calibration: [
          [100, 12 * 60 + 32], // 12p32s = 752s
          [200, 6 * 60 + 42],  // 6p42s = 402s
          [300, 4 * 60 + 31],  // 4p31s = 271s
          [400, 3 * 60 + 24],  // 3p24s = 204s
          [500, 2 * 60 + 44],  // 2p44s = 164s
          [600, 2 * 60 + 16],  // 2p16s = 136s
          [700, 1 * 60 + 58],  // 1p58s = 118s
          [800, 1 * 60 + 43],  // 1p43s = 103s
          [900, 1 * 60 + 32],  // 1p32s = 92s
          [1000, 1 * 60 + 21], // 1p21s = 81s
          [1300, 63],
          [1500, 55],
        ],
      },
    },

    // Cấu hình quạt thực tế đọc từ màn hình Siemens Smart Line (CIRCULATION & INDUCED FANS)
    // Sổ tay V3.0 Mục 4.5: Vận hành hằng ngày CHỈ chọn cấp L/M/H, không tự sửa RPM!
    fans: {
      top: { label: 'Top Fan', L: 300, M: 1100, H: 1500 },
      left: { label: 'Left Fan', L: 800, M: 1200, H: 1500 },
      right: { label: 'Right Fan', L: 800, M: 1200, H: 1500 },
      exhaust: {
        inletDefaultRpm: 1500,
        outletDefaultRpm: 1200,
        minRpm: 800,
        maxRpm: 1800,
      },
      convectionH: {
        L: 58,
        M: 84,
        H: 106,
      },
    },

    // Mẫu ảnh màn hình HMI thực tế tại xưởng (dùng để kiểm tra & phát hiện điểm vượt chuẩn -40°C)
    hmiSnapshot: {
      inletTemp: -30,
      lowerTemp: -59, // Vượt ngưỡng -40°C của nhà sản xuất -> hệ thống sẽ cảnh báo đỏ neon & tự cân bằng lại!
      outletTemp: -48, // Vượt ngưỡng -40°C của nhà sản xuất -> cảnh báo đỏ neon!
      fanLevel: 'H',
      exhaustInletRpm: 1500,
      exhaustOutletRpm: 1200,
      spray: {
        inlet: { cycle: 10, spray: 5 },
        lower: { cycle: 10, spray: 3 },
        outlet: { cycle: 10, spray: 3 },
      },
      restartDiffC: 3,
      overCoolingLimitC: 15, // Phối hợp quy tắc -40°C để tránh nhiệt cục bộ tụt dưới -60°C
      o2Percent: 18.5,
      ln2PressureMpa: 1.27,
    },

    // Ngưỡng giám sát an toàn chính thức theo Sổ tay LN2 V3.0 & Sổ tay Rót V4.0
    safety: {
      minSetpointC: -40.0,           // DANGER: Không vùng nào được cài thấp hơn -40°C
      localSpringDangerC: -60.0,     // Nhiệt cục bộ < -60°C gây kẹt/hỏng lò xo khuôn
      recommendedOverCoolingLimitC: 15,
      o2NormalAir: 20.9,
      o2WarnLow: 19.5,               // Cảnh báo sớm kiểm tra thông gió / quạt hút thải
      o2DangerLow: 17.0,             // Ngưỡng an toàn tối thiểu cho con người theo Sổ tay V3.0 (17%)
      ln2PressLowMpa: 0.3,
      ln2PressNormalMaxMpa: 1.6,
      beltPileupRatioWarn: 1.15,     // Tỉ lệ vận tốc dài B1/B2 hoặc B2/B3 > 1.15 -> cảnh báo chất đống
      demoldMinIcePct: 20,           // Cuối Belt 1 đạt ≥20% đông tổng (vỏ ngoài đóng cứng đủ lực) để tháo khuôn không dính/biến dạng
      demoldMaxTempC: -1.6,          // Nhiệt độ tâm cuối Belt 1 cần ≤ -1.6°C trước Demolding 1 & 2
      servoHomingWaitSec: 30,        // Quy tắc bắt buộc đợi đủ 30 giây sau khi tắt Auto Run
    },

    // Quy tắc vận hành & bảo vệ thiết bị trích từ 2 Sổ tay chính hãng
    manualProtocols: [
      {
        level: 'danger',
        title: 'NGUY HIỂM — Cấm cài nhiệt độ hầm dưới -40°C (Bảo vệ lò xo khuôn)',
        detail:
          'Cả 3 vùng nhiệt độ (Inlet Upper, Tunnel Lower, Outlet Upper) tuyệt đối KHÔNG cài thấp hơn -40°C. Nếu cài sâu hơn, nhiệt cục bộ tụt dưới -60°C làm lò xo khuôn bật không đều/không kịp, rất dễ hỏng khuôn. Phối hợp cài Over Cooling Limit hợp lý (~12–15°C).',
      },
      {
        level: 'danger',
        title: 'NGUY HIỂM — Cấm liên động thủ công & Quy tắc 30 giây về điểm gốc (Schneider HMI)',
        detail:
          '1) Sau khi tắt Auto Run, BẮT BUỘC đợi đủ 30 giây cho servo về điểm gốc mới được bật lại hoặc hiệu chuẩn khuôn (tránh va khuôn). 2) Ở chế độ Manual Mode, tuyệt đối KHÔNG bấm Demolding 1/2 khi Indexing đang chạy — phải tắt Indexing → xác nhận băng tải dừng hẳn → mới tháo khuôn.',
      },
      {
        level: 'warn',
        title: 'AN TOÀN OXY & 2 HỆ THỐNG ĐỘC LẬP',
        detail:
          'Không khí chuẩn ~20.9%, ngưỡng an toàn tối thiểu cho con người là 17%. Quạt hút thải (Exhaust) tạo áp suất âm nhẹ ngăn N2 thoát ra xưởng (nhưng mở quá mạnh sẽ hút mất lạnh làm tốn LN2). Lưu ý 2 màn hình Schneider (Rót/Belt) và Siemens (Hầm LN2) KHÔNG liên động với nhau.',
      },
      {
        level: 'info',
        title: 'QUY TRÌNH KHỞI ĐỘNG / DỪNG MÁY & VỆ SINH ĐẦU RÓT ĐỒNG CUỐI CA',
        detail:
          'Khởi động: Bật Exhaust + Fan trước → cài nhiệt ≥ -40°C → bật Cooling làm lạnh ổn định mới rót liệu (kiểm tra OH1 Base / OH2-OH3 Hopper ổn định). Dừng máy: Tắt Auto Run (đợi 30s) → chờ hết hàng → tắt Cooling → giữ Quạt & Hút chạy đến khi hầm ấm gần nhiệt phòng mới tắt. Cuối mỗi ca BẮT BUỘC rửa sạch & thổi khô kiệt đầu/vòi rót bằng đồng (tránh axit nước ép xoài ăn mòn xanh lục; cấm Clo/axit mạnh/bàn chải kim loại).',
      },
    ],
  },

  // 3 Chế độ chạy buồng đông CÂN BẰNG CHUẨN AN TOÀN (100% ≥ -40°C theo Sổ tay V3.0!)
  operatingModes: {
    eco: {
      id: 'eco',
      name: 'Tiết kiệm LN2 (Nhiệt êm)',
      desc: 'Buồng đông nhẹ (-30 / -34 / -32°C), tiết kiệm nitơ lỏng tối đa, an toàn cao cho lò xo khuôn.',
      temps: { inlet: -30, lower: -34, outlet: -32 },
      fan: { top: 'M', left: 'M', right: 'M', exhaustInlet: 1200, exhaustOutlet: 1000 },
      spray: {
        inlet: { cycle: 10, spray: 3 },
        lower: { cycle: 10, spray: 3 },
        outlet: { cycle: 10, spray: 2 },
      },
      overCoolingLimitC: 15,
    },
    balanced: {
      id: 'balanced',
      name: 'Cân bằng chuẩn (Khuyên dùng)',
      desc: 'Cân bằng tối ưu định hình Belt 1 & cấp đông sâu Belt 2–3 (-34 / -38 / -36°C), tuân thủ tuyệt đối giới hạn ≥ -40°C.',
      temps: { inlet: -34, lower: -38, outlet: -36 },
      fan: { top: 'M', left: 'H', right: 'H', exhaustInlet: 1400, exhaustOutlet: 1200 },
      spray: {
        inlet: { cycle: 10, spray: 4 },
        lower: { cycle: 10, spray: 3 },
        outlet: { cycle: 10, spray: 3 },
      },
      overCoolingLimitC: 15,
    },
    boost: {
      id: 'boost',
      name: 'Tối đa an toàn (-40°C)',
      desc: 'Chạy sát giới hạn an toàn tối đa của nhà sản xuất (-38 / -40 / -40°C) + Quạt High 1500 RPM cho khuôn dày hoặc cần đẩy năng suất.',
      temps: { inlet: -38, lower: -40, outlet: -40 },
      fan: { top: 'H', left: 'H', right: 'H', exhaustInlet: 1500, exhaustOutlet: 1200 },
      spray: {
        inlet: { cycle: 10, spray: 5 },
        lower: { cycle: 10, spray: 4 },
        outlet: { cycle: 10, spray: 3 },
      },
      overCoolingLimitC: 12,
    },
  },

  /**
   * DANH MỤC SẢN PHẨM CHUẨN (BASE DATA)
   */
  products: [
    {
      id: 'mango-camranh',
      name: 'Xoài tươi',
      category: 'Nước ép / Thịt xoài đúc khuôn IQF',
      status: 'active',
      referenceSource:
        'Thông số nhiệt dung riêng hiệu dụng xoài (Nguyễn Việt Dũng, 2014) kết hợp quy trình Rót định hình – Cấp đông LN2 – Tháo khuôn SpeedCryo V3/V4.',
      targetCoreTemp: {
        min: -13.0,
        ideal: -11.5,
        max: -10.0,
      },
      defaultInletTemp: 20.0,
      thermal: {
        moistureFraction: 0.834,
        boundWaterFraction: 0.08,
        initialFreezingPointC: -1.4,
        cpUnfrozen: 3.74,
        cpFrozen: 1.92,
        latentHeatWater: 333.5,
        densityKgM3: 1040,
        kFrozen: 1.35,
      },
      notes: [
        'Vùng kết tinh băng tối đa của xoài nằm từ -1.4°C đến -5.0°C (gần 66% nước chuyển pha, nhiệt dung riêng hiệu dụng tăng vọt).',
        'Trên Belt 1 (tầng khuôn), sản phẩm phải kịp cấp đông định hình trước khi tới Trạm Tháo khuôn (Demolding 1 & 2) để tránh dính khuôn hoặc biến dạng.',
        'Tuyệt đối không cài bất kỳ vùng buồng đông nào thấp hơn -40°C (tránh nhiệt cục bộ < -60°C làm kẹt lò xo khuôn). Cân bằng thời gian trên Belt 2 & Belt 3 để đạt tâm -10°C đến -13°C.',
      ],
      cuts: [
        {
          id: 'mango-dice-15',
          name: 'Viên khuôn / Hạt lựu 15 mm',
          thicknessMm: 15,
          geometryP: 1 / 6,
          geometryR: 1 / 24,
          shapeLabel: 'Viên nhỏ / khuôn 15mm (định hình nhanh)',
          recommendedMode: 'eco',
        },
        {
          id: 'mango-slice-18',
          name: 'Viên khuôn / Miếng chuẩn 18 mm',
          thicknessMm: 18,
          geometryP: 0.35,
          geometryR: 0.09,
          shapeLabel: 'Quy cách chuẩn 18mm (cân bằng định hình & cấp đông sâu)',
          recommendedMode: 'balanced',
        },
        {
          id: 'mango-cheek-26',
          name: 'Khuôn / Miếng dày 24 mm',
          thicknessMm: 24,
          geometryP: 0.36,
          geometryR: 0.09,
          shapeLabel: 'Khuôn dày 24mm (cần chế độ Tối đa an toàn -40°C & tốc độ chậm)',
          recommendedMode: 'boost',
        },
      ],
    },
  ],
};
