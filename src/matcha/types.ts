export type GamePhase = "TITLE" | "PLAYING" | "SUMMARY";

export type BaseId = "water" | "milk" | "oat" | "coconut" | "soda";
export type IceChoice = "hot" | "iced";
export type SweetLevel = "none" | "less" | "normal";
export type ToppingId = "none" | "foam" | "boba" | "cheese" | "yuzu";
export type WhiskTargetId = "light" | "smooth" | "cloud";
export type GradeId = "daily" | "uji" | "harvest";

export interface MatchaGrade {
  id: GradeId;
  name: string;
  enName: string;
  description: string;
  unlockTotalSales: number;
  priceMultiplier: number;
  colorTop: string;
  colorDeep: string;
  foamColor: string;
}

export interface BaseOption {
  id: BaseId;
  name: string;
  liquidColor: string;
  liquidTopColor: string;
  unlockCups: number;
}

export interface ToppingOption {
  id: ToppingId;
  name: string;
  unlockCups: number;
}

export interface WhiskTargetSpec {
  id: WhiskTargetId;
  label: string;
  zoneMin: number; // 0..100
  zoneMax: number; // 0..100
  hint: string;
}

export interface MenuRecipe {
  id: string;
  name: string;
  basePrice: number;
  unlockCups: number;
  scoops: number; // 1 | 2 | 3
  base: BaseId;
  ice: IceChoice;
  sweet: SweetLevel;
  whisk: WhiskTargetId;
  topping: ToppingId;
  patienceSec: number;
  note: string;
}

export interface CustomerPersona {
  id: string;
  name: string;
  hairColor: string;
  shirtColor: string;
  skinColor: string;
  accessory: "glasses" | "beret" | "leaf" | "none";
  greeting: string;
}

export type CustomerMood = "happy" | "waiting" | "hurry" | "delighted" | "sad";

export interface CupState {
  scoops: number; // 0..3
  base: BaseId | null;
  ice: IceChoice | null;
  sweet: SweetLevel | null;
  topping: ToppingId;
  whiskValue: number; // 0..100
  hasWhisked: boolean;
}

export interface ActiveOrder {
  uid: number;
  recipe: MenuRecipe;
  customer: CustomerPersona;
  price: number;
  patienceMax: number;
  patienceLeft: number;
  mood: CustomerMood;
}

export interface ServeResult {
  perfect: boolean;
  scoreRatio: number; // 0..1
  earned: number;
  tip: number;
  whiskBonus: number;
  headline: string;
  details: string[];
}

export interface ShiftSummary {
  sales: number;
  cupsServed: number;
  perfectCups: number;
  missedCustomers: number;
  bestCombo: number;
  isNewBestSales: boolean;
  newlyUnlockedGrades: string[];
  newlyUnlockedMenus: string[];
}

export interface MatchaProgress {
  bestDailySales: number;
  totalSales: number;
  totalCups: number;
  selectedGrade: GradeId;
  soundEnabled: boolean;
  recentShifts: Array<{
    id: string;
    date: string;
    sales: number;
    cups: number;
    perfect: number;
  }>;
}
