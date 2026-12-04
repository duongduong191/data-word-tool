/**
 * ============================================================================
 * DATA BASE CHUẨN — HỆ THỐNG VẬN HÀNH MÁY CẤP ĐÔNG NITƠ SPEEDCRYO JSSD-11
 * ============================================================================
 * Ghi chú cho Admin:
 * - Toàn bộ thông số máy, bảng đo băng tải và danh mục sản phẩm được đặt tập
 *   trung tại file này.
 * - Khi cần bổ sung sản phẩm mới (Sầu riêng, Tôm, Cá, Dứa, Thanh long...),
 *   bạn chỉ cần thêm 1 object vào mảng `PRODUCTS` bên dưới theo đúng mẫu.
 * ============================================================================
 */

window.SPEEDCRYO_DB = {
  machine: {
    id: 'speedcryo-jssd11-3tier',
    name: 'SPEEDCRYO JSSD-11 (Băng tải 3 tầng chữ Z)',
    supplierModel: 'JSSD-11 / JSSD-1112',
    hmiVersion: 'Siemens Smart Line V26.1',
    refrigerant: 'Nitơ lỏng (LN2, -196°C)',
    operatingTempRange: { min: -120, max: 0 },
    recommendedSafeChamberRange: { min: -75, max: -25 }, // Tránh âm quá sâu gây tốn LN2 & nứt sản phẩm
    capacityRangeKgH: { min: 200, max: 1000 },

    // Kích thước thực đo từ bản vẽ SketchUp 3D của nhà máy (mm -> m)
    belts: {
      belt1: {
        id: 'belt1',
        name: 'Belt 1 (Tầng trên)',
        direction: 'Trái → Phải (Nạp liệu)',
        zoneName: 'Inlet Upper Area',
        lengthM: 11.912, // 11912 mm trên bản vẽ SketchUp
        minV: 100,
        maxV: 2000,
        // Bảng thực đo của xưởng: [số vòng v, thời gian chạy hết belt (giây)]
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
        name: 'Belt 2 (Tầng giữa)',
        direction: 'Phải → Trái (Hồi lưu chữ Z)',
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
        name: 'Belt 3 (Tầng dưới)',
        direction: 'Trái → Phải (Ra cửa xả)',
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
      // Hệ số truyền nhiệt đối lưu tham chiếu h (W/m²·K) theo cấp tốc độ quạt
      convectionH: {
        L: 58,
        M: 84,
        H: 106,
      },
    },

    // Cấu hình mặc định đọc từ ảnh màn hình HMI thực tế tại xưởng
    hmiSnapshot: {
      inletTemp: -30,
      lowerTemp: -59,
      outletTemp: -48,
      fanLevel: 'H',
      exhaustInletRpm: 1500,
      exhaustOutletRpm: 1200,
      spray: {
        inlet: { cycle: 10, spray: 5 },
        lower: { cycle: 10, spray: 3 },
        outlet: { cycle: 10, spray: 3 },
      },
      restartDiffC: 3,
      overCoolingLimitC: 30,
      o2Percent: 18.5,
      ln2PressureMpa: 1.27,
    },

    // Ngưỡng giám sát an toàn
    safety: {
      o2WarnLow: 19.5,
      o2DangerLow: 18.0,
      ln2PressLowMpa: 0.3,
      ln2PressNormalMaxMpa: 1.6,
      beltPileupRatioWarn: 1.15, // Nếu vận tốc dài Belt 1 / Belt 2 > 1.15 -> cảnh báo dồn hàng
    },
  },

  // 3 Chế độ chạy buồng đông (ưu tiên không âm quá sâu để tiết kiệm LN2 & giữ chất lượng tế bào)
  operatingModes: {
    eco: {
      id: 'eco',
      name: 'Tiết kiệm LN2 (Nhiệt độ êm)',
      desc: 'Buồng đông âm nhẹ (-32 / -50 / -40°C), giảm tiêu hao nitơ lỏng, phù hợp hàng mỏng hoặc không gấp sản lượng.',
      temps: { inlet: -32, lower: -50, outlet: -40 },
      fan: { top: 'M', left: 'M', right: 'M', exhaustInlet: 1200, exhaustOutlet: 1000 },
      spray: {
        inlet: { cycle: 10, spray: 3 },
        lower: { cycle: 10, spray: 3 },
        outlet: { cycle: 10, spray: 2 },
      },
    },
    balanced: {
      id: 'balanced',
      name: 'Cân bằng chuẩn (Khuyên dùng)',
      desc: 'Nhiệt độ vừa phải không quá sâu (-36 / -58 / -46°C), qua nhanh vùng kết tinh 0 → -5°C, giữ màu đẹp và tiết kiệm LN2.',
      temps: { inlet: -36, lower: -58, outlet: -46 },
      fan: { top: 'M', left: 'H', right: 'H', exhaustInlet: 1400, exhaustOutlet: 1200 },
      spray: {
        inlet: { cycle: 10, spray: 4 },
        lower: { cycle: 10, spray: 3 },
        outlet: { cycle: 10, spray: 3 },
      },
    },
    boost: {
      id: 'boost',
      name: 'Tăng tốc năng suất',
      desc: 'Tăng cường đối lưu & hạ sâu vừa phải (-42 / -68 / -52°C) cho hàng miếng dày hoặc cần đẩy nhanh băng tải.',
      temps: { inlet: -42, lower: -68, outlet: -52 },
      fan: { top: 'H', left: 'H', right: 'H', exhaustInlet: 1500, exhaustOutlet: 1200 },
      spray: {
        inlet: { cycle: 10, spray: 5 },
        lower: { cycle: 10, spray: 4 },
        outlet: { cycle: 10, spray: 3 },
      },
    },
  },

  /**
   * DANH MỤC SẢN PHẨM CHUẨN (BASE DATA)
   * Admin có thể thêm các sản phẩm mới vào mảng này trong tương lai.
   */
  products: [
    {
      id: 'mango-camranh',
      name: 'Xoài tươi (Xoài Cam Ranh)',
      category: 'Trái cây tươi IQF',
      status: 'active',
      referenceSource:
        'Nguyễn Việt Dũng (2014) — "Effective Specific Heat for Camranh Mango / Nhiệt dung riêng hiệu dụng của xoài Cam Ranh", Tạp chí KH&CN các trường ĐH Kỹ thuật, số 102.',
      targetCoreTemp: {
        min: -13.0,
        ideal: -11.5,
        max: -10.0,
      },
      defaultInletTemp: 20.0,
      // Thông số nhiệt động lực học chuẩn của Xoài Cam Ranh
      thermal: {
        moistureFraction: 0.834, // Độ ẩm 83.4%
        boundWaterFraction: 0.08, // Phần nước liên kết khó đóng băng ~8%
        initialFreezingPointC: -1.4, // Điểm đóng băng ban đầu (°C) do hàm lượng đường hòa tan
        cpUnfrozen: 3.74, // Nhiệt dung riêng trên điểm đông (kJ/kg·K)
        cpFrozen: 1.92, // Nhiệt dung riêng dưới điểm đông (kJ/kg·K)
        latentHeatWater: 333.5, // Ẩn nhiệt đóng băng nước nguyên chất (kJ/kg)
        densityKgM3: 1040, // Khối lượng riêng thịt xoài (kg/m³)
        kFrozen: 1.35, // Hệ số dẫn nhiệt vùng đông (W/m·K)
      },
      notes: [
        'Vùng kết tinh băng tối đa của xoài nằm từ -1.4°C đến -5.0°C (gần 66% nước chuyển pha, nhiệt dung riêng hiệu dụng tăng vọt).',
        'Không nên cài buồng đông âm quá sâu (< -80°C) cho xoài tươi vì dễ gây sốc nhiệt nứt bề mặt miếng xoài và lãng phí LN2.',
        'Đạt tâm -10°C đến -13°C sau máy SpeedCryo giúp giữ nguyên cấu trúc tế bào, ít chảy nước khi rã đông và tối ưu chi phí vận hành.',
      ],
      // Các quy cách cắt thực tế của xoài (hệ số hình học P, R theo mô hình Plank / Cleland-Earle)
      cuts: [
        {
          id: 'mango-dice-15',
          name: 'Xoài hạt lựu 15×15 mm',
          thicknessMm: 15,
          geometryP: 1 / 6,
          geometryR: 1 / 24,
          shapeLabel: 'Khối lập phương (6 mặt trao đổi nhiệt)',
          recommendedMode: 'eco',
        },
        {
          id: 'mango-slice-18',
          name: 'Xoài cắt lát / miếng 18 mm (Chuẩn)',
          thicknessMm: 18,
          geometryP: 0.35,
          geometryR: 0.09,
          shapeLabel: 'Miếng dẹt / lát (trao đổi nhiệt chính 2 mặt + cạnh)',
          recommendedMode: 'balanced',
        },
        {
          id: 'mango-cheek-26',
          name: 'Má xoài dày 25–28 mm',
          thicknessMm: 26,
          geometryP: 0.38,
          geometryR: 0.095,
          shapeLabel: 'Má dày (cần thời gian ngâm lâu hơn để thấu tâm)',
          recommendedMode: 'boost',
        },
      ],
    },
  ],
};
