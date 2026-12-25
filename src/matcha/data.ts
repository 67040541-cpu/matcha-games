import type {
  BaseOption,
  CustomerPersona,
  MatchaGrade,
  MenuRecipe,
  SweetLevel,
  ToppingOption,
  WhiskTargetId,
  WhiskTargetSpec,
} from "./types";

export const SHIFT_DURATION_SEC = 90;

export const MATCHA_GRADES: MatchaGrade[] = [
  {
    id: "daily",
    name: "มัทฉะเดลี่",
    enName: "Daily Grade",
    description: "กลมกล่อม ชงง่าย เหมาะกับเมนูประจำวัน",
    unlockTotalSales: 0,
    priceMultiplier: 1.0,
    colorTop: "#6d9d54",
    colorDeep: "#446e38",
    foamColor: "#b9d79b",
  },
  {
    id: "uji",
    name: "มัทฉะอุจิ",
    enName: "Uji Ceremonial",
    description: "หอมนุ่ม อูมามิละมุน สีเขียวสด เพิ่มราคา +25%",
    unlockTotalSales: 350,
    priceMultiplier: 1.25,
    colorTop: "#5ea84f",
    colorDeep: "#2f6a34",
    foamColor: "#bce39c",
  },
  {
    id: "harvest",
    name: "เฟิร์สต์ฮาร์เวสต์",
    enName: "First Harvest",
    description: "ยอดใบชาอ่อนฤดูแรก ฟองครีมนุ่มพิเศษ เพิ่มราคา +50%",
    unlockTotalSales: 850,
    priceMultiplier: 1.5,
    colorTop: "#49ad55",
    colorDeep: "#205d31",
    foamColor: "#ccf0ad",
  },
];

export const BASE_OPTIONS: BaseOption[] = [
  {
    id: "water",
    name: "น้ำเปล่า",
    liquidColor: "#cfe8f2",
    liquidTopColor: "#e6f5fa",
    unlockCups: 0,
  },
  {
    id: "milk",
    name: "นมสด",
    liquidColor: "#f6efe2",
    liquidTopColor: "#fffbf3",
    unlockCups: 0,
  },
  {
    id: "oat",
    name: "นมโอ๊ต",
    liquidColor: "#ead7b8",
    liquidTopColor: "#f7ecda",
    unlockCups: 0,
  },
  {
    id: "coconut",
    name: "น้ำมะพร้าว",
    liquidColor: "#eef2df",
    liquidTopColor: "#fafcf2",
    unlockCups: 5,
  },
  {
    id: "soda",
    name: "น้ำโซดา",
    liquidColor: "#dbf1f4",
    liquidTopColor: "#f0fbfc",
    unlockCups: 10,
  },
];

export const TOPPING_OPTIONS: ToppingOption[] = [
  { id: "none", name: "ไม่ใส่", unlockCups: 0 },
  { id: "foam", name: "ฟองนมนุ่ม", unlockCups: 0 },
  { id: "boba", name: "ไข่มุก", unlockCups: 0 },
  { id: "cheese", name: "ครีมชีส", unlockCups: 5 },
  { id: "yuzu", name: "ยูซุเจลลี่", unlockCups: 10 },
];

export const SWEET_LABELS: Record<SweetLevel, string> = {
  none: "ไม่หวาน",
  less: "หวานน้อย",
  normal: "หวานปกติ",
};

export const WHISK_TARGETS: Record<WhiskTargetId, WhiskTargetSpec> = {
  light: {
    id: "light",
    label: "เบา",
    zoneMin: 28,
    zoneMax: 52,
    hint: "ตีเบา ๆ ให้ละลายเข้ากัน",
  },
  smooth: {
    id: "smooth",
    label: "เนียน",
    zoneMin: 50,
    zoneMax: 74,
    hint: "ตีให้เนียนเป็นครีมละเอียด",
  },
  cloud: {
    id: "cloud",
    label: "โฟมหนานุ่ม",
    zoneMin: 72,
    zoneMax: 92,
    hint: "ตีสูงให้ฟองหนานุ่มเหมือนเมฆ",
  },
};

export const MENU_RECIPES: MenuRecipe[] = [
  {
    id: "iced-latte-less",
    name: "มัทฉะลาเต้เย็นหวานน้อย",
    basePrice: 80,
    unlockCups: 0,
    scoops: 2,
    base: "milk",
    ice: "iced",
    sweet: "less",
    whisk: "smooth",
    topping: "none",
    patienceSec: 42,
    note: "เมนูยอดฮิตประจำร้าน",
  },
  {
    id: "clear-whisk-hot",
    name: "มัทฉะใสตีฟองเนียน",
    basePrice: 70,
    unlockCups: 0,
    scoops: 2,
    base: "water",
    ice: "hot",
    sweet: "none",
    whisk: "cloud",
    topping: "none",
    patienceSec: 40,
    note: "หอมกลิ่นใบชาเต็ม ๆ",
  },
  {
    id: "oat-matcha-iced",
    name: "มัทฉะโอ๊ตมิลค์เย็น",
    basePrice: 90,
    unlockCups: 0,
    scoops: 2,
    base: "oat",
    ice: "iced",
    sweet: "less",
    whisk: "smooth",
    topping: "foam",
    patienceSec: 44,
    note: "นุ่มละมุนหอมข้าวโอ๊ต",
  },
  {
    id: "boba-matcha-latte",
    name: "มัทฉะลาเต้ไข่มุก",
    basePrice: 95,
    unlockCups: 0,
    scoops: 2,
    base: "milk",
    ice: "iced",
    sweet: "normal",
    whisk: "light",
    topping: "boba",
    patienceSec: 44,
    note: "เคี้ยวหนึบหวานกำลังดี",
  },
  {
    id: "hot-rich-latte",
    name: "มัทฉะลาเต้ร้อนเข้มข้น",
    basePrice: 85,
    unlockCups: 0,
    scoops: 3,
    base: "milk",
    ice: "hot",
    sweet: "none",
    whisk: "cloud",
    topping: "foam",
    patienceSec: 42,
    note: "อุ่นสบายใจยามเช้า",
  },
  {
    id: "coconut-cloud",
    name: "มัทฉะน้ำมะพร้าว",
    basePrice: 105,
    unlockCups: 5,
    scoops: 2,
    base: "coconut",
    ice: "iced",
    sweet: "less",
    whisk: "cloud",
    topping: "none",
    patienceSec: 44,
    note: "สดชื่นหอมหวานธรรมชาติ",
  },
  {
    id: "cheese-matcha",
    name: "มัทฉะครีมชีสเข้ม",
    basePrice: 115,
    unlockCups: 5,
    scoops: 3,
    base: "milk",
    ice: "iced",
    sweet: "normal",
    whisk: "smooth",
    topping: "cheese",
    patienceSec: 46,
    note: "มันนัวตัดกับรสชาเข้ม ๆ",
  },
  {
    id: "yuzu-sparkling",
    name: "ยูซุมัทฉะโซดา",
    basePrice: 120,
    unlockCups: 10,
    scoops: 2,
    base: "soda",
    ice: "iced",
    sweet: "less",
    whisk: "light",
    topping: "yuzu",
    patienceSec: 44,
    note: "ซ่าสดชื่นกลิ่นส้มยูซุ",
  },
];

export const CUSTOMER_PERSONAS: CustomerPersona[] = [
  {
    id: "mimi",
    name: "มิน",
    hairColor: "#4a3225",
    shirtColor: "#6d8f71",
    skinColor: "#f3d5bc",
    accessory: "leaf",
    greeting: "ขอแก้วโปรดเติมพลังหน่อยค่า",
  },
  {
    id: "ken",
    name: "เคน",
    hairColor: "#2d2a2e",
    shirtColor: "#5e6c84",
    skinColor: "#e8c5a8",
    accessory: "glasses",
    greeting: "วันนี้อยากดื่มอะไรหอม ๆ สักแก้ว",
  },
  {
    id: "ploy",
    name: "พลอย",
    hairColor: "#6e432c",
    shirtColor: "#c2866b",
    skinColor: "#f6dcc6",
    accessory: "beret",
    greeting: "แวะมาชิมมัทฉะร้านคุโมะครับ",
  },
  {
    id: "ton",
    name: "ต้น",
    hairColor: "#3a2e28",
    shirtColor: "#8c7457",
    skinColor: "#e5be9e",
    accessory: "none",
    greeting: "ขอนุ่ม ๆ ไม่รีบมากนะ",
  },
];

export function getGradeById(id: string): MatchaGrade {
  return MATCHA_GRADES.find((g) => g.id === id) ?? MATCHA_GRADES[0];
}

export function getBaseById(id: string | null): BaseOption | null {
  if (!id) return null;
  return BASE_OPTIONS.find((b) => b.id === id) ?? null;
}

export function getToppingById(id: string): ToppingOption {
  return TOPPING_OPTIONS.find((t) => t.id === id) ?? TOPPING_OPTIONS[0];
}
