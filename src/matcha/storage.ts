import type { MatchaProgress } from "./types";

const STORAGE_KEY = "kumo_matcha_bar_v1";

export const DEFAULT_PROGRESS: MatchaProgress = {
  bestDailySales: 0,
  totalSales: 0,
  totalCups: 0,
  selectedGrade: "daily",
  soundEnabled: true,
  recentShifts: [],
};

export function loadProgress(): MatchaProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<MatchaProgress>;
    return {
      bestDailySales: Number.isFinite(parsed.bestDailySales) ? Number(parsed.bestDailySales) : 0,
      totalSales: Number.isFinite(parsed.totalSales) ? Number(parsed.totalSales) : 0,
      totalCups: Number.isFinite(parsed.totalCups) ? Number(parsed.totalCups) : 0,
      selectedGrade:
        parsed.selectedGrade === "uji" || parsed.selectedGrade === "harvest"
          ? parsed.selectedGrade
          : "daily",
      soundEnabled: parsed.soundEnabled !== false,
      recentShifts: Array.isArray(parsed.recentShifts) ? parsed.recentShifts.slice(0, 10) : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: MatchaProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
