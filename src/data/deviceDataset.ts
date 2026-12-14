export type DeviceCategory = 'phone' | 'camera' | 'drone' | 'unknown';

export interface DeviceDatasetEntry {
  codes: string[];
  makeHints?: string[];
  brand: string;
  displayName: string;
  coBrand?: string;
  category: DeviceCategory;
}

export interface ResolvedDeviceInfo {
  rawMake: string;
  rawModel: string;
  brand: string;
  displayName: string;
  coBrand?: string;
  category: DeviceCategory;
  matchedFromDataset: boolean;
}

export const DEVICE_DATASET: DeviceDatasetEntry[] = [
  // ================= XIAOMI & REDMI =================
  { codes: ['25010PN30C', '25010PN30G', '25010PN30I'], brand: 'Xiaomi', displayName: 'Xiaomi 15 Ultra', coBrand: 'LEICA', category: 'phone' },
  { codes: ['2410DPN6CC'], brand: 'Xiaomi', displayName: 'Xiaomi 15 Pro', coBrand: 'LEICA', category: 'phone' },
  { codes: ['24129PN74C', '24129PN74G'], brand: 'Xiaomi', displayName: 'Xiaomi 15', coBrand: 'LEICA', category: 'phone' },
  { codes: ['24031PN0DC', '24031PN0DG'], brand: 'Xiaomi', displayName: 'Xiaomi 14 Ultra', coBrand: 'LEICA', category: 'phone' },
  { codes: ['23116PN5BC', '23116PN5BG'], brand: 'Xiaomi', displayName: 'Xiaomi 14 Pro', coBrand: 'LEICA', category: 'phone' },
  { codes: ['23127PN0CC', '23127PN0CG'], brand: 'Xiaomi', displayName: 'Xiaomi 14', coBrand: 'LEICA', category: 'phone' },
  { codes: ['2407FPN8EG', '2407FPN8EC'], brand: 'Xiaomi', displayName: 'Xiaomi 14T Pro', coBrand: 'LEICA', category: 'phone' },
  { codes: ['2304FPN6DC', '2304FPN6DG'], brand: 'Xiaomi', displayName: 'Xiaomi 13 Ultra', coBrand: 'LEICA', category: 'phone' },
  { codes: ['2210132C', '2210132G'], brand: 'Xiaomi', displayName: 'Xiaomi 13 Pro', coBrand: 'LEICA', category: 'phone' },
  { codes: ['2211133C', '2211133G'], brand: 'Xiaomi', displayName: 'Xiaomi 13', coBrand: 'LEICA', category: 'phone' },
  { codes: ['2203121C'], brand: 'Xiaomi', displayName: 'Xiaomi 12S Ultra', coBrand: 'LEICA', category: 'phone' },
  { codes: ['2206122SC'], brand: 'Xiaomi', displayName: 'Xiaomi 12S Pro', coBrand: 'LEICA', category: 'phone' },
  { codes: ['2206123SC'], brand: 'Xiaomi', displayName: 'Xiaomi 12S', coBrand: 'LEICA', category: 'phone' },
  { codes: ['2405CPX3DC', '2405CPX3DG'], brand: 'Xiaomi', displayName: 'Xiaomi MIX Fold 4', coBrand: 'LEICA', category: 'phone' },
  { codes: ['24053PY09C', '24053PY09I'], brand: 'Xiaomi', displayName: 'Xiaomi Civi 4 Pro', coBrand: 'LEICA', category: 'phone' },
  { codes: ['24117RK2CC'], brand: 'Redmi', displayName: 'Redmi K80 Pro', category: 'phone' },
  { codes: ['24122RKC7C'], brand: 'Redmi', displayName: 'Redmi K80', category: 'phone' },
  { codes: ['23113RKC6C'], brand: 'Redmi', displayName: 'Redmi K70 Pro', category: 'phone' },
  { codes: ['2311DRK48C'], brand: 'Redmi', displayName: 'Redmi K70E', category: 'phone' },

  // ================= HUAWEI =================
  { codes: ['PLR-AL00', 'PLR-AL50'], brand: 'HUAWEI', displayName: 'HUAWEI Mate 70 Pro+', coBrand: 'XMAGE', category: 'phone' },
  { codes: ['PLA-AL10', 'PLA-AL00'], brand: 'HUAWEI', displayName: 'HUAWEI Mate 70 Pro', coBrand: 'XMAGE', category: 'phone' },
  { codes: ['CFS-AL00', 'CFS-AL10'], brand: 'HUAWEI', displayName: 'HUAWEI Mate 70', coBrand: 'XMAGE', category: 'phone' },
  { codes: ['HBP-AL00', 'HBP-LX9'], brand: 'HUAWEI', displayName: 'HUAWEI Pura 70 Ultra', coBrand: 'XMAGE', category: 'phone' },
  { codes: ['HBN-AL00', 'HBN-AL80', 'HBN-LX9'], brand: 'HUAWEI', displayName: 'HUAWEI Pura 70 Pro', coBrand: 'XMAGE', category: 'phone' },
  { codes: ['ADY-AL00', 'ADY-LX9'], brand: 'HUAWEI', displayName: 'HUAWEI Pura 70', coBrand: 'XMAGE', category: 'phone' },
  { codes: ['ALN-AL10'], brand: 'HUAWEI', displayName: 'HUAWEI Mate 60 Pro+', coBrand: 'XMAGE', category: 'phone' },
  { codes: ['ALN-AL00', 'ALN-AL80'], brand: 'HUAWEI', displayName: 'HUAWEI Mate 60 Pro', coBrand: 'XMAGE', category: 'phone' },
  { codes: ['BRA-AL00'], brand: 'HUAWEI', displayName: 'HUAWEI Mate 60', coBrand: 'XMAGE', category: 'phone' },
  { codes: ['MNA-AL00'], brand: 'HUAWEI', displayName: 'HUAWEI P60 Art', coBrand: 'XMAGE', category: 'phone' },
  { codes: ['LNA-AL00', 'MNA-LX9'], brand: 'HUAWEI', displayName: 'HUAWEI P60 Pro', coBrand: 'XMAGE', category: 'phone' },
  { codes: ['DCO-AL00'], brand: 'HUAWEI', displayName: 'HUAWEI Mate 50 Pro', coBrand: 'XMAGE', category: 'phone' },
  { codes: ['GRL-AL10'], brand: 'HUAWEI', displayName: 'HUAWEI Mate XT', coBrand: 'XMAGE', category: 'phone' },

  // ================= VIVO & IQOO =================
  { codes: ['V2454A'], brand: 'vivo', displayName: 'vivo X200 Ultra', coBrand: 'ZEISS', category: 'phone' },
  { codes: ['V2405A', 'V2413'], brand: 'vivo', displayName: 'vivo X200 Pro', coBrand: 'ZEISS', category: 'phone' },
  { codes: ['V2419A'], brand: 'vivo', displayName: 'vivo X200 Pro mini', coBrand: 'ZEISS', category: 'phone' },
  { codes: ['V2415A'], brand: 'vivo', displayName: 'vivo X200', coBrand: 'ZEISS', category: 'phone' },
  { codes: ['V2366GA', 'V2366HA'], brand: 'vivo', displayName: 'vivo X100 Ultra', coBrand: 'ZEISS', category: 'phone' },
  { codes: ['V2324A', 'V2324HA', 'V2308'], brand: 'vivo', displayName: 'vivo X100 Pro', coBrand: 'ZEISS', category: 'phone' },
  { codes: ['V2309A'], brand: 'vivo', displayName: 'vivo X100', coBrand: 'ZEISS', category: 'phone' },
  { codes: ['V2227A'], brand: 'vivo', displayName: 'vivo X90 Pro+', coBrand: 'ZEISS', category: 'phone' },
  { codes: ['V2242A'], brand: 'vivo', displayName: 'vivo X90 Pro', coBrand: 'ZEISS', category: 'phone' },
  { codes: ['V2408A'], brand: 'iQOO', displayName: 'iQOO 13', category: 'phone' },
  { codes: ['V2307A'], brand: 'iQOO', displayName: 'iQOO 12 Pro', category: 'phone' },
  { codes: ['V2329A'], brand: 'iQOO', displayName: 'iQOO 12', category: 'phone' },

  // ================= OPPO & ONEPLUS =================
  { codes: ['PKU110'], brand: 'OPPO', displayName: 'OPPO Find X8 Ultra', coBrand: 'HASSELBLAD', category: 'phone' },
  { codes: ['PKC110', 'PKC130', 'CPH2659'], brand: 'OPPO', displayName: 'OPPO Find X8 Pro', coBrand: 'HASSELBLAD', category: 'phone' },
  { codes: ['PKB110', 'CPH2651'], brand: 'OPPO', displayName: 'OPPO Find X8', coBrand: 'HASSELBLAD', category: 'phone' },
  { codes: ['PHY110', 'PHY120'], brand: 'OPPO', displayName: 'OPPO Find X7 Ultra', coBrand: 'HASSELBLAD', category: 'phone' },
  { codes: ['PHZ110'], brand: 'OPPO', displayName: 'OPPO Find X7', coBrand: 'HASSELBLAD', category: 'phone' },
  { codes: ['PGEM10'], brand: 'OPPO', displayName: 'OPPO Find X6 Pro', coBrand: 'HASSELBLAD', category: 'phone' },
  { codes: ['PJZ110', 'CPH2653', 'CPH2655'], brand: 'OnePlus', displayName: 'OnePlus 13', coBrand: 'HASSELBLAD', category: 'phone' },
  { codes: ['PJD110', 'CPH2581', 'CPH2573'], brand: 'OnePlus', displayName: 'OnePlus 12', coBrand: 'HASSELBLAD', category: 'phone' },
  { codes: ['PHB110', 'CPH2449'], brand: 'OnePlus', displayName: 'OnePlus 11', coBrand: 'HASSELBLAD', category: 'phone' },

  // ================= APPLE IPHONE =================
  { codes: ['iPhone18,2', 'iPhone 17 Pro Max'], brand: 'Apple', displayName: 'iPhone 17 Pro Max', category: 'phone' },
  { codes: ['iPhone18,1', 'iPhone 17 Pro'], brand: 'Apple', displayName: 'iPhone 17 Pro', category: 'phone' },
  { codes: ['iPhone17,2', 'iPhone 16 Pro Max'], brand: 'Apple', displayName: 'iPhone 16 Pro Max', category: 'phone' },
  { codes: ['iPhone17,1', 'iPhone 16 Pro'], brand: 'Apple', displayName: 'iPhone 16 Pro', category: 'phone' },
  { codes: ['iPhone17,4', 'iPhone 16 Plus'], brand: 'Apple', displayName: 'iPhone 16 Plus', category: 'phone' },
  { codes: ['iPhone17,3', 'iPhone 16'], brand: 'Apple', displayName: 'iPhone 16', category: 'phone' },
  { codes: ['iPhone16,2', 'iPhone 15 Pro Max'], brand: 'Apple', displayName: 'iPhone 15 Pro Max', category: 'phone' },
  { codes: ['iPhone16,1', 'iPhone 15 Pro'], brand: 'Apple', displayName: 'iPhone 15 Pro', category: 'phone' },
  { codes: ['iPhone15,5', 'iPhone 15 Plus'], brand: 'Apple', displayName: 'iPhone 15 Plus', category: 'phone' },
  { codes: ['iPhone15,4', 'iPhone 15'], brand: 'Apple', displayName: 'iPhone 15', category: 'phone' },
  { codes: ['iPhone15,3', 'iPhone 14 Pro Max'], brand: 'Apple', displayName: 'iPhone 14 Pro Max', category: 'phone' },
  { codes: ['iPhone15,2', 'iPhone 14 Pro'], brand: 'Apple', displayName: 'iPhone 14 Pro', category: 'phone' },
  { codes: ['iPhone14,8', 'iPhone 14 Plus'], brand: 'Apple', displayName: 'iPhone 14 Plus', category: 'phone' },
  { codes: ['iPhone14,7', 'iPhone 14'], brand: 'Apple', displayName: 'iPhone 14', category: 'phone' },
  { codes: ['iPhone14,3', 'iPhone 13 Pro Max'], brand: 'Apple', displayName: 'iPhone 13 Pro Max', category: 'phone' },
  { codes: ['iPhone14,2', 'iPhone 13 Pro'], brand: 'Apple', displayName: 'iPhone 13 Pro', category: 'phone' },
  { codes: ['iPhone14,5', 'iPhone 13'], brand: 'Apple', displayName: 'iPhone 13', category: 'phone' },
  { codes: ['iPhone14,4', 'iPhone 13 mini'], brand: 'Apple', displayName: 'iPhone 13 mini', category: 'phone' },
  { codes: ['iPhone13,4', 'iPhone 12 Pro Max'], brand: 'Apple', displayName: 'iPhone 12 Pro Max', category: 'phone' },
  { codes: ['iPhone13,3', 'iPhone 12 Pro'], brand: 'Apple', displayName: 'iPhone 12 Pro', category: 'phone' },
  { codes: ['iPhone13,2', 'iPhone 12'], brand: 'Apple', displayName: 'iPhone 12', category: 'phone' },

  // ================= SAMSUNG GALAXY =================
  { codes: ['SM-S938'], brand: 'Samsung', displayName: 'Galaxy S25 Ultra', category: 'phone' },
  { codes: ['SM-S936'], brand: 'Samsung', displayName: 'Galaxy S25+', category: 'phone' },
  { codes: ['SM-S931'], brand: 'Samsung', displayName: 'Galaxy S25', category: 'phone' },
  { codes: ['SM-S928'], brand: 'Samsung', displayName: 'Galaxy S24 Ultra', category: 'phone' },
  { codes: ['SM-S926'], brand: 'Samsung', displayName: 'Galaxy S24+', category: 'phone' },
  { codes: ['SM-S921'], brand: 'Samsung', displayName: 'Galaxy S24', category: 'phone' },
  { codes: ['SM-S918'], brand: 'Samsung', displayName: 'Galaxy S23 Ultra', category: 'phone' },
  { codes: ['SM-S916'], brand: 'Samsung', displayName: 'Galaxy S23+', category: 'phone' },
  { codes: ['SM-S911'], brand: 'Samsung', displayName: 'Galaxy S23', category: 'phone' },
  { codes: ['SM-F956'], brand: 'Samsung', displayName: 'Galaxy Z Fold6', category: 'phone' },
  { codes: ['SM-F741'], brand: 'Samsung', displayName: 'Galaxy Z Flip6', category: 'phone' },

  // ================= HONOR & GOOGLE PIXEL =================
  { codes: ['PTP-AN20'], brand: 'HONOR', displayName: 'HONOR Magic7 RSR', category: 'phone' },
  { codes: ['PTP-AN10', 'PTP-N49'], brand: 'HONOR', displayName: 'HONOR Magic7 Pro', category: 'phone' },
  { codes: ['BVL-AN20'], brand: 'HONOR', displayName: 'HONOR Magic6 RSR', category: 'phone' },
  { codes: ['BVL-AN16', 'BVL-N49'], brand: 'HONOR', displayName: 'HONOR Magic6 Pro', category: 'phone' },
  { codes: ['PGT-AN10', 'PGT-N19'], brand: 'HONOR', displayName: 'HONOR Magic5 Pro', category: 'phone' },
  { codes: ['Pixel 9 Pro XL'], brand: 'Google', displayName: 'Google Pixel 9 Pro XL', category: 'phone' },
  { codes: ['Pixel 9 Pro'], brand: 'Google', displayName: 'Google Pixel 9 Pro', category: 'phone' },
  { codes: ['Pixel 9'], brand: 'Google', displayName: 'Google Pixel 9', category: 'phone' },
  { codes: ['Pixel 8 Pro'], brand: 'Google', displayName: 'Google Pixel 8 Pro', category: 'phone' },
  { codes: ['Pixel 8'], brand: 'Google', displayName: 'Google Pixel 8', category: 'phone' },
  { codes: ['Pixel 7 Pro'], brand: 'Google', displayName: 'Google Pixel 7 Pro', category: 'phone' },

  // ================= SONY CAMERAS =================
  { codes: ['ILCE-1M2'], brand: 'SONY', displayName: 'SONY α1 II', category: 'camera' },
  { codes: ['ILCE-1'], brand: 'SONY', displayName: 'SONY α1', category: 'camera' },
  { codes: ['ILCE-9M3'], brand: 'SONY', displayName: 'SONY α9 III', category: 'camera' },
  { codes: ['ILCE-7RM5'], brand: 'SONY', displayName: 'SONY α7R V', category: 'camera' },
  { codes: ['ILCE-7RM4', 'ILCE-7RM4A'], brand: 'SONY', displayName: 'SONY α7R IV', category: 'camera' },
  { codes: ['ILCE-7SM3'], brand: 'SONY', displayName: 'SONY α7S III', category: 'camera' },
  { codes: ['ILCE-7M4'], brand: 'SONY', displayName: 'SONY α7 IV', category: 'camera' },
  { codes: ['ILCE-7M3'], brand: 'SONY', displayName: 'SONY α7 III', category: 'camera' },
  { codes: ['ILCE-7CM2'], brand: 'SONY', displayName: 'SONY α7C II', category: 'camera' },
  { codes: ['ILCE-7CR'], brand: 'SONY', displayName: 'SONY α7CR', category: 'camera' },
  { codes: ['ILCE-7C'], brand: 'SONY', displayName: 'SONY α7C', category: 'camera' },
  { codes: ['ILCE-6700'], brand: 'SONY', displayName: 'SONY α6700', category: 'camera' },
  { codes: ['ILCE-6400'], brand: 'SONY', displayName: 'SONY α6400', category: 'camera' },
  { codes: ['ZV-E1'], brand: 'SONY', displayName: 'SONY ZV-E1', category: 'camera' },
  { codes: ['ZV-E10M2'], brand: 'SONY', displayName: 'SONY ZV-E10 II', category: 'camera' },
  { codes: ['ZV-E10'], brand: 'SONY', displayName: 'SONY ZV-E10', category: 'camera' },
  { codes: ['DSC-RX100M7'], brand: 'SONY', displayName: 'SONY RX100 VII', coBrand: 'ZEISS', category: 'camera' },

  // ================= CANON CAMERAS =================
  { codes: ['Canon EOS R1', 'EOS R1'], brand: 'Canon', displayName: 'Canon EOS R1', category: 'camera' },
  { codes: ['Canon EOS R3', 'EOS R3'], brand: 'Canon', displayName: 'Canon EOS R3', category: 'camera' },
  { codes: ['Canon EOS R5m2', 'Canon EOS R5 Mark II', 'EOS R5m2'], brand: 'Canon', displayName: 'Canon EOS R5 Mark II', category: 'camera' },
  { codes: ['Canon EOS R5', 'EOS R5'], brand: 'Canon', displayName: 'Canon EOS R5', category: 'camera' },
  { codes: ['Canon EOS R6m2', 'Canon EOS R6 Mark II', 'EOS R6m2'], brand: 'Canon', displayName: 'Canon EOS R6 Mark II', category: 'camera' },
  { codes: ['Canon EOS R6', 'EOS R6'], brand: 'Canon', displayName: 'Canon EOS R6', category: 'camera' },
  { codes: ['Canon EOS R7', 'EOS R7'], brand: 'Canon', displayName: 'Canon EOS R7', category: 'camera' },
  { codes: ['Canon EOS R8', 'EOS R8'], brand: 'Canon', displayName: 'Canon EOS R8', category: 'camera' },
  { codes: ['Canon EOS R50', 'EOS R50'], brand: 'Canon', displayName: 'Canon EOS R50', category: 'camera' },
  { codes: ['Canon EOS 5D Mark IV'], brand: 'Canon', displayName: 'Canon EOS 5D Mark IV', category: 'camera' },
  { codes: ['PowerShot G7 X Mark III'], brand: 'Canon', displayName: 'Canon G7 X Mark III', category: 'camera' },

  // ================= NIKON CAMERAS =================
  { codes: ['NIKON Z 9', 'Z 9'], brand: 'Nikon', displayName: 'NIKON Z9', category: 'camera' },
  { codes: ['NIKON Z 8', 'Z 8'], brand: 'Nikon', displayName: 'NIKON Z8', category: 'camera' },
  { codes: ['NIKON Z f', 'Z f'], brand: 'Nikon', displayName: 'NIKON Zf', category: 'camera' },
  { codes: ['NIKON Z6_3', 'Z 6_3', 'Z6_3'], brand: 'Nikon', displayName: 'NIKON Z6 III', category: 'camera' },
  { codes: ['NIKON Z 6_2', 'Z 6_2'], brand: 'Nikon', displayName: 'NIKON Z6 II', category: 'camera' },
  { codes: ['NIKON Z 7_2', 'Z 7_2'], brand: 'Nikon', displayName: 'NIKON Z7 II', category: 'camera' },
  { codes: ['NIKON Z 5', 'Z 5'], brand: 'Nikon', displayName: 'NIKON Z5', category: 'camera' },
  { codes: ['NIKON Z fc', 'Z fc'], brand: 'Nikon', displayName: 'NIKON Zfc', category: 'camera' },
  { codes: ['NIKON Z 30', 'Z 30'], brand: 'Nikon', displayName: 'NIKON Z30', category: 'camera' },
  { codes: ['NIKON D850', 'D850'], brand: 'Nikon', displayName: 'NIKON D850', category: 'camera' },

  // ================= FUJIFILM CAMERAS =================
  { codes: ['X100VI'], brand: 'FUJIFILM', displayName: 'FUJIFILM X100VI', category: 'camera' },
  { codes: ['X100V'], brand: 'FUJIFILM', displayName: 'FUJIFILM X100V', category: 'camera' },
  { codes: ['X-T50'], brand: 'FUJIFILM', displayName: 'FUJIFILM X-T50', category: 'camera' },
  { codes: ['X-T5'], brand: 'FUJIFILM', displayName: 'FUJIFILM X-T5', category: 'camera' },
  { codes: ['X-T4'], brand: 'FUJIFILM', displayName: 'FUJIFILM X-T4', category: 'camera' },
  { codes: ['X-H2S'], brand: 'FUJIFILM', displayName: 'FUJIFILM X-H2S', category: 'camera' },
  { codes: ['X-H2'], brand: 'FUJIFILM', displayName: 'FUJIFILM X-H2', category: 'camera' },
  { codes: ['X-S20'], brand: 'FUJIFILM', displayName: 'FUJIFILM X-S20', category: 'camera' },
  { codes: ['X-M5'], brand: 'FUJIFILM', displayName: 'FUJIFILM X-M5', category: 'camera' },
  { codes: ['X-Pro3'], brand: 'FUJIFILM', displayName: 'FUJIFILM X-Pro3', category: 'camera' },
  { codes: ['GFX100 II', 'GFX 100 II'], brand: 'FUJIFILM', displayName: 'FUJIFILM GFX100 II', category: 'camera' },
  { codes: ['GFX100S II'], brand: 'FUJIFILM', displayName: 'FUJIFILM GFX100S II', category: 'camera' },

  // ================= LEICA / HASSELBLAD / RICOH / LUMIX / OM / DJI =================
  { codes: ['LEICA Q3 43'], brand: 'Leica', displayName: 'LEICA Q3 43', coBrand: 'LEICA', category: 'camera' },
  { codes: ['LEICA Q3'], brand: 'Leica', displayName: 'LEICA Q3', coBrand: 'LEICA', category: 'camera' },
  { codes: ['LEICA Q2'], brand: 'Leica', displayName: 'LEICA Q2', coBrand: 'LEICA', category: 'camera' },
  { codes: ['LEICA M11-P'], brand: 'Leica', displayName: 'LEICA M11-P', coBrand: 'LEICA', category: 'camera' },
  { codes: ['LEICA M11'], brand: 'Leica', displayName: 'LEICA M11', coBrand: 'LEICA', category: 'camera' },
  { codes: ['LEICA SL3'], brand: 'Leica', displayName: 'LEICA SL3', coBrand: 'LEICA', category: 'camera' },
  { codes: ['LEICA D-LUX 8'], brand: 'Leica', displayName: 'LEICA D-LUX 8', coBrand: 'LEICA', category: 'camera' },

  { codes: ['X2D 100C'], brand: 'Hasselblad', displayName: 'HASSELBLAD X2D 100C', coBrand: 'HASSELBLAD', category: 'camera' },
  { codes: ['907X & CFV 100C'], brand: 'Hasselblad', displayName: 'HASSELBLAD 907X 100C', coBrand: 'HASSELBLAD', category: 'camera' },
  { codes: ['X1D II 50C'], brand: 'Hasselblad', displayName: 'HASSELBLAD X1D II 50C', coBrand: 'HASSELBLAD', category: 'camera' },

  { codes: ['RICOH GR IIIx', 'GR IIIx'], brand: 'RICOH', displayName: 'RICOH GR IIIx', category: 'camera' },
  { codes: ['RICOH GR III', 'GR III'], brand: 'RICOH', displayName: 'RICOH GR III', category: 'camera' },

  { codes: ['DC-S5M2X'], brand: 'Panasonic', displayName: 'LUMIX S5M2X', category: 'camera' },
  { codes: ['DC-S5M2'], brand: 'Panasonic', displayName: 'LUMIX S5M2', category: 'camera' },
  { codes: ['DC-S9'], brand: 'Panasonic', displayName: 'LUMIX S9', category: 'camera' },
  { codes: ['DC-GH7'], brand: 'Panasonic', displayName: 'LUMIX GH7', category: 'camera' },

  { codes: ['OM-1MarkII'], brand: 'OM SYSTEM', displayName: 'OM SYSTEM OM-1 II', category: 'camera' },
  { codes: ['OM-1'], brand: 'OM SYSTEM', displayName: 'OM SYSTEM OM-1', category: 'camera' },

  { codes: ['FC8482'], brand: 'DJI', displayName: 'DJI Mini 4 Pro', category: 'drone' },
  { codes: ['FC8282'], brand: 'DJI', displayName: 'DJI Air 3', category: 'drone' },
  { codes: ['FC4382'], brand: 'DJI', displayName: 'DJI Mavic 3 Pro', coBrand: 'HASSELBLAD', category: 'drone' },
  { codes: ['FC3582'], brand: 'DJI', displayName: 'DJI Mini 3 Pro', category: 'drone' },
  { codes: ['OT-310', 'Osmo Pocket 3', 'DJI Osmo Pocket 3'], brand: 'DJI', displayName: 'DJI Osmo Pocket 3', category: 'camera' },
];

function normalizeCode(str: string): string {
  return str.trim().replace(/\s+/g, ' ').toUpperCase();
}

export function resolveDeviceFromExif(make?: string, model?: string): ResolvedDeviceInfo {
  const rawMake = (make || '').trim();
  const rawModel = (model || '').trim();
  const normModel = normalizeCode(rawModel);
  const normMake = normalizeCode(rawMake);

  if (normModel) {
    // 1. Exact code match
    for (const entry of DEVICE_DATASET) {
      if (entry.codes.some((c) => normalizeCode(c) === normModel)) {
        return {
          rawMake,
          rawModel,
          brand: entry.brand,
          displayName: entry.displayName,
          coBrand: entry.coBrand,
          category: entry.category,
          matchedFromDataset: true,
        };
      }
    }

    // 2. Prefix match (e.g. SM-S9280 / SM-S928B -> SM-S928)
    for (const entry of DEVICE_DATASET) {
      if (
        entry.codes.some((c) => {
          const nc = normalizeCode(c);
          return nc.length >= 5 && normModel.startsWith(nc);
        })
      ) {
        return {
          rawMake,
          rawModel,
          brand: entry.brand,
          displayName: entry.displayName,
          coBrand: entry.coBrand,
          category: entry.category,
          matchedFromDataset: true,
        };
      }
    }
  }

  // Fallback formatting when model isn't in dataset
  let fallbackDisplay = rawModel || rawMake || 'LUMINA CAM';
  if (rawMake && rawModel) {
    if (normModel.startsWith(normMake)) {
      fallbackDisplay = rawModel;
    } else if (normMake === 'APPLE' && normModel.startsWith('IPHONE')) {
      fallbackDisplay = rawModel;
    } else {
      fallbackDisplay = `${rawMake} ${rawModel}`;
    }
  }

  return {
    rawMake,
    rawModel,
    brand: rawMake || 'Unknown',
    displayName: fallbackDisplay,
    category: 'unknown',
    matchedFromDataset: false,
  };
}

export function searchDeviceDataset(query: string): DeviceDatasetEntry[] {
  const q = normalizeCode(query);
  if (!q) return DEVICE_DATASET.slice(0, 12);
  return DEVICE_DATASET.filter(
    (entry) =>
      normalizeCode(entry.displayName).includes(q) ||
      normalizeCode(entry.brand).includes(q) ||
      (entry.coBrand && normalizeCode(entry.coBrand).includes(q)) ||
      entry.codes.some((c) => normalizeCode(c).includes(q))
  ).slice(0, 20);
}
