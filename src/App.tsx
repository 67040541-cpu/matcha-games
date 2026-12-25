import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  Clock,
  Coffee,
  Droplets,
  Home,
  Lock,
  Play,
  RotateCcw,
  Send,
  Snowflake,
  Flame,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  BASE_OPTIONS,
  CUSTOMER_PERSONAS,
  getGradeById,
  MATCHA_GRADES,
  MENU_RECIPES,
  SHIFT_DURATION_SEC,
  SWEET_LABELS,
  TOPPING_OPTIONS,
  WHISK_TARGETS,
} from "./matcha/data";
import type {
  ActiveOrder,
  BaseId,
  CupState,
  GamePhase,
  GradeId,
  IceChoice,
  MatchaProgress,
  ServeResult,
  ShiftSummary,
  SweetLevel,
  ToppingId,
} from "./matcha/types";
import { loadProgress, saveProgress } from "./matcha/storage";
import {
  sfxBell,
  sfxDayEnd,
  sfxDiscard,
  sfxIce,
  sfxPour,
  sfxScoop,
  sfxServeMiss,
  sfxServeOkay,
  sfxServePerfect,
  sfxWhiskPerfect,
  sfxWhiskTick,
} from "./matcha/audio";
import { MatchaCup } from "./components/MatchaCup";
import { CustomerCard } from "./components/CustomerCard";
import { WhiskMeter } from "./components/WhiskMeter";
import { RecipeBookModal } from "./components/RecipeBookModal";

const HERO_COUNTER_IMG = "/src/assets/images/matcha_cafe_counter_1798193604418.jpg";
const HERO_CHAWAN_IMG = "/src/assets/images/matcha_chawan_hero_1798193605854.jpg";

const EMPTY_CUP: CupState = {
  scoops: 0,
  base: null,
  ice: null,
  sweet: null,
  topping: "none",
  whiskValue: 0,
  hasWhisked: false,
};

function formatClock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, "0")}`;
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>("TITLE");
  const [progress, setProgress] = useState<MatchaProgress>(() => loadProgress());
  const [bookOpen, setBookOpen] = useState(false);

  // Shift state
  const [timeLeft, setTimeLeft] = useState(SHIFT_DURATION_SEC);
  const [shiftSales, setShiftSales] = useState(0);
  const [cupsServed, setCupsServed] = useState(0);
  const [perfectCups, setPerfectCups] = useState(0);
  const [missedCustomers, setMissedCustomers] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [summary, setSummary] = useState<ShiftSummary | null>(null);

  // Current order & cup
  const [order, setOrder] = useState<ActiveOrder | null>(null);
  const [cup, setCup] = useState<CupState>(EMPTY_CUP);
  const [isWhisking, setIsWhisking] = useState(false);
  const [toast, setToast] = useState<{
    id: number;
    tone: "perfect" | "okay" | "miss" | "info";
    title: string;
    subtitle?: string;
    amount?: number;
  } | null>(null);

  const [shiftStartSnapshot, setShiftStartSnapshot] = useState<{
    totalSales: number;
    totalCups: number;
  }>({ totalSales: 0, totalCups: 0 });

  const orderUidRef = useRef(0);
  const toastUidRef = useRef(0);
  const pauseServeRef = useRef(false);
  const whiskRafRef = useRef<number | null>(null);
  const whiskDirRef = useRef<1 | -1>(1);
  const whiskValRef = useRef(0);
  const whiskLastTickRef = useRef(0);
  const whiskSoundAtRef = useRef(0);
  const lastRecipeIdRef = useRef<string | null>(null);
  const lastCustomerIdRef = useRef<string | null>(null);
  const endShiftRef = useRef<() => void>(() => undefined);

  const activeGrade = useMemo(
    () => getGradeById(progress.selectedGrade),
    [progress.selectedGrade]
  );

  // Persist progress changes to localStorage
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const showToast = useCallback(
    (
      tone: "perfect" | "okay" | "miss" | "info",
      title: string,
      subtitle?: string,
      amount?: number
    ) => {
      toastUidRef.current += 1;
      setToast({ id: toastUidRef.current, tone, title, subtitle, amount });
    },
    []
  );

  const spawnOrder = useCallback(
    (availableCups: number, gradeMultiplier: number) => {
      const unlocked = MENU_RECIPES.filter((r) => availableCups >= r.unlockCups);
      const pool =
        unlocked.length > 1
          ? unlocked.filter((r) => r.id !== lastRecipeIdRef.current)
          : unlocked;
      const recipe = pool[Math.floor(Math.random() * pool.length)];
      lastRecipeIdRef.current = recipe.id;

      const custPool = CUSTOMER_PERSONAS.filter(
        (c) => c.id !== lastCustomerIdRef.current
      );
      const customer = custPool[Math.floor(Math.random() * custPool.length)];
      lastCustomerIdRef.current = customer.id;

      const price = Math.round((recipe.basePrice * gradeMultiplier) / 5) * 5;
      orderUidRef.current += 1;

      setOrder({
        uid: orderUidRef.current,
        recipe,
        customer,
        price,
        patienceMax: recipe.patienceSec,
        patienceLeft: recipe.patienceSec,
        mood: "happy",
      });
      setCup({ ...EMPTY_CUP });
      whiskValRef.current = 0;
      pauseServeRef.current = false;
    },
    []
  );

  const stopWhiskLoop = useCallback(() => {
    if (whiskRafRef.current !== null) {
      cancelAnimationFrame(whiskRafRef.current);
      whiskRafRef.current = null;
    }
    setIsWhisking(false);
  }, []);

  const handleStopWhisk = useCallback(() => {
    if (whiskRafRef.current === null) return;
    stopWhiskLoop();
    const val = whiskValRef.current;
    setCup((prev) => ({
      ...prev,
      whiskValue: val,
      hasWhisked: true,
    }));

    if (order) {
      const target = WHISK_TARGETS[order.recipe.whisk];
      if (val >= target.zoneMin && val <= target.zoneMax && progress.soundEnabled) {
        sfxWhiskPerfect();
      }
    }
  }, [order, progress.soundEnabled, stopWhiskLoop]);

  const handleStartWhisk = useCallback(() => {
    if (phase !== "PLAYING" || pauseServeRef.current || cup.scoops <= 0) return;
    if (whiskRafRef.current !== null) return;

    setIsWhisking(true);
    whiskDirRef.current = whiskValRef.current >= 90 ? -1 : 1;
    whiskLastTickRef.current = performance.now();
    whiskSoundAtRef.current = 0;

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - whiskLastTickRef.current) / 1000);
      whiskLastTickRef.current = now;

      let next = whiskValRef.current + whiskDirRef.current * dt * 78;
      if (next >= 96) {
        next = 96;
        whiskDirRef.current = -1;
      } else if (next <= 8) {
        next = 8;
        whiskDirRef.current = 1;
      }
      whiskValRef.current = next;

      setCup((prev) => ({
        ...prev,
        whiskValue: next,
        hasWhisked: true,
      }));

      if (progress.soundEnabled && now - whiskSoundAtRef.current > 140) {
        whiskSoundAtRef.current = now;
        sfxWhiskTick(next);
      }

      whiskRafRef.current = requestAnimationFrame(step);
    };

    whiskRafRef.current = requestAnimationFrame(step);
  }, [cup.scoops, phase, progress.soundEnabled]);

  useEffect(() => {
    return () => {
      if (whiskRafRef.current !== null) {
        cancelAnimationFrame(whiskRafRef.current);
      }
    };
  }, []);

  const endShift = useCallback(() => {
    stopWhiskLoop();
    pauseServeRef.current = true;

    const finalSales = shiftSales;
    const finalTotalSales = shiftStartSnapshot.totalSales + finalSales;
    const finalTotalCups = shiftStartSnapshot.totalCups + cupsServed;

    const newlyUnlockedGrades = MATCHA_GRADES.filter(
      (g) =>
        shiftStartSnapshot.totalSales < g.unlockTotalSales &&
        finalTotalSales >= g.unlockTotalSales
    ).map((g) => g.name);

    const newlyUnlockedMenus = MENU_RECIPES.filter(
      (r) =>
        shiftStartSnapshot.totalCups < r.unlockCups &&
        finalTotalCups >= r.unlockCups
    ).map((r) => r.name);

    const isNewBestSales = finalSales > progress.bestDailySales && finalSales > 0;

    setProgress((prev) => ({
      ...prev,
      bestDailySales: Math.max(prev.bestDailySales, finalSales),
      totalSales: finalTotalSales,
      totalCups: finalTotalCups,
      recentShifts: [
        {
          id: `${Date.now()}`,
          date: new Date().toLocaleDateString("th-TH", {
            day: "numeric",
            month: "short",
          }),
          sales: finalSales,
          cups: cupsServed,
          perfect: perfectCups,
        },
        ...prev.recentShifts,
      ].slice(0, 10),
    }));

    setSummary({
      sales: finalSales,
      cupsServed,
      perfectCups,
      missedCustomers,
      bestCombo,
      isNewBestSales,
      newlyUnlockedGrades,
      newlyUnlockedMenus,
    });

    if (progress.soundEnabled) sfxDayEnd();
    setPhase("SUMMARY");
  }, [
    bestCombo,
    cupsServed,
    missedCustomers,
    perfectCups,
    progress.bestDailySales,
    progress.soundEnabled,
    shiftSales,
    shiftStartSnapshot.totalCups,
    shiftStartSnapshot.totalSales,
    stopWhiskLoop,
  ]);

  endShiftRef.current = endShift;

  const startShift = useCallback(() => {
    stopWhiskLoop();
    setShiftStartSnapshot({
      totalSales: progress.totalSales,
      totalCups: progress.totalCups,
    });
    setTimeLeft(SHIFT_DURATION_SEC);
    setShiftSales(0);
    setCupsServed(0);
    setPerfectCups(0);
    setMissedCustomers(0);
    setCombo(0);
    setBestCombo(0);
    setSummary(null);
    setToast(null);
    setBookOpen(false);
    setPhase("PLAYING");
    spawnOrder(progress.totalCups, activeGrade.priceMultiplier);
    if (progress.soundEnabled) sfxBell();
  }, [activeGrade.priceMultiplier, progress.soundEnabled, progress.totalCups, progress.totalSales, spawnOrder, stopWhiskLoop]);

  // Main shift & customer patience timer
  useEffect(() => {
    if (phase !== "PLAYING" || bookOpen) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 0.15;
        if (next <= 0) {
          window.clearInterval(timer);
          window.setTimeout(() => endShiftRef.current(), 0);
          return 0;
        }
        return next;
      });

      if (pauseServeRef.current) return;

      setOrder((prev) => {
        if (!prev) return prev;
        const nextPatience = prev.patienceLeft - 0.15;
        if (nextPatience <= 0) {
          pauseServeRef.current = true;
          stopWhiskLoop();
          setCombo(0);
          setMissedCustomers((m) => m + 1);
          showToast("miss", `${prev.customer.name} รอนานเกินไปเลยกลับก่อน`, "ลองชงแก้วต่อไปกันนะ");
          if (progress.soundEnabled) sfxServeMiss();
          window.setTimeout(() => {
            spawnOrder(
              shiftStartSnapshot.totalCups + cupsServed,
              activeGrade.priceMultiplier
            );
            if (progress.soundEnabled) sfxBell();
          }, 850);
          return { ...prev, patienceLeft: 0, mood: "sad" };
        }
        const ratio = nextPatience / prev.patienceMax;
        const mood = ratio > 0.5 ? "happy" : ratio > 0.25 ? "waiting" : "hurry";
        return { ...prev, patienceLeft: nextPatience, mood };
      });
    }, 150);

    return () => window.clearInterval(timer);
  }, [
    activeGrade.priceMultiplier,
    bookOpen,
    cupsServed,
    phase,
    progress.soundEnabled,
    shiftStartSnapshot.totalCups,
    showToast,
    spawnOrder,
    stopWhiskLoop,
  ]);

  const handleDiscardCup = () => {
    if (phase !== "PLAYING" || pauseServeRef.current) return;
    stopWhiskLoop();
    whiskValRef.current = 0;
    setCup({ ...EMPTY_CUP });
    if (progress.soundEnabled) sfxDiscard();
    showToast("info", "เททิ้งแล้ว เริ่มแก้วใหม่ได้เลย");
  };

  const handleScoop = (amount: number) => {
    if (pauseServeRef.current) return;
    setCup((prev) => ({ ...prev, scoops: amount }));
    if (progress.soundEnabled) sfxScoop();
  };

  const handleBase = (base: BaseId) => {
    if (pauseServeRef.current) return;
    setCup((prev) => ({ ...prev, base }));
    if (progress.soundEnabled) sfxPour();
  };

  const handleIce = (ice: IceChoice) => {
    if (pauseServeRef.current) return;
    setCup((prev) => ({ ...prev, ice }));
    if (progress.soundEnabled) {
      if (ice === "iced") sfxIce();
      else sfxPour();
    }
  };

  const handleSweet = (sweet: SweetLevel) => {
    if (pauseServeRef.current) return;
    setCup((prev) => ({ ...prev, sweet }));
    if (progress.soundEnabled) sfxScoop();
  };

  const handleTopping = (topping: ToppingId) => {
    if (pauseServeRef.current) return;
    setCup((prev) => ({ ...prev, topping }));
    if (progress.soundEnabled) sfxScoop();
  };

  const handleServe = () => {
    if (phase !== "PLAYING" || !order || pauseServeRef.current) return;
    stopWhiskLoop();
    pauseServeRef.current = true;

    const r = order.recipe;
    const targetWhisk = WHISK_TARGETS[r.whisk];
    const whiskOk =
      cup.hasWhisked &&
      cup.whiskValue >= targetWhisk.zoneMin &&
      cup.whiskValue <= targetWhisk.zoneMax;

    const checks: Array<{ ok: boolean; issue: string }> = [
      { ok: cup.scoops === r.scoops, issue: `ผงชาต้อง ${r.scoops} ช้อน` },
      { ok: cup.base === r.base, issue: "ฐานเครื่องดื่มไม่ตรง" },
      { ok: cup.ice === r.ice, issue: r.ice === "iced" ? "ลืมใส่น้ำแข็ง" : "ออเดอร์นี้เป็นแบบร้อน" },
      { ok: cup.sweet === r.sweet, issue: `ความหวานต้องเป็น${SWEET_LABELS[r.sweet]}` },
      { ok: cup.topping === r.topping, issue: "ท็อปปิ้งยังไม่ตรง" },
      { ok: whiskOk, issue: `ฟองควรอยู่โซน “${targetWhisk.label}”` },
    ];

    const matchedCount = checks.filter((c) => c.ok).length;
    const issues = checks.filter((c) => !c.ok).map((c) => c.issue);
    const ratio = matchedCount / checks.length;
    const patienceRatio = Math.max(0, order.patienceLeft / order.patienceMax);

    let result: ServeResult;
    if (matchedCount === checks.length) {
      const tip = Math.round(patienceRatio * 20);
      const whiskBonus = 15;
      const nextCombo = combo + 1;
      const comboBonus = nextCombo >= 2 ? (nextCombo - 1) * 10 : 0;
      const earned = order.price + tip + whiskBonus + comboBonus;
      result = {
        perfect: true,
        scoreRatio: 1,
        earned,
        tip: tip + comboBonus,
        whiskBonus,
        headline: nextCombo >= 2 ? `เป๊ะสุด ๆ! คอมโบ x${nextCombo}` : "อร่อยลงตัวเป๊ะ!",
        details: [`ฟองเนียน +฿${whiskBonus}`, tip > 0 ? `ทิปไว +฿${tip}` : ""].filter(Boolean),
      };
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setPerfectCups((p) => p + 1);
      setCupsServed((c) => c + 1);
      setShiftSales((s) => s + earned);
      setOrder((prev) => (prev ? { ...prev, mood: "delighted" } : prev));
      showToast("perfect", result.headline, result.details.join(" · "), earned);
      if (progress.soundEnabled) sfxServePerfect();
    } else if (ratio >= 0.5) {
      const earned = Math.round((order.price * ratio * 0.85) / 5) * 5;
      result = {
        perfect: false,
        scoreRatio: ratio,
        earned,
        tip: 0,
        whiskBonus: 0,
        headline: "เกือบเป๊ะแล้ว!",
        details: issues.slice(0, 2),
      };
      setCombo(0);
      setCupsServed((c) => c + 1);
      setShiftSales((s) => s + earned);
      setOrder((prev) => (prev ? { ...prev, mood: "happy" } : prev));
      showToast("okay", result.headline, result.details.join(" · "), earned);
      if (progress.soundEnabled) sfxServeOkay();
    } else {
      result = {
        perfect: false,
        scoreRatio: ratio,
        earned: 0,
        tip: 0,
        whiskBonus: 0,
        headline: "สูตรไม่ตรงเลยจ้า",
        details: issues.slice(0, 2),
      };
      setCombo(0);
      setMissedCustomers((m) => m + 1);
      setOrder((prev) => (prev ? { ...prev, mood: "sad" } : prev));
      showToast("miss", result.headline, result.details.join(" · "), 0);
      if (progress.soundEnabled) sfxServeMiss();
    }

    const updatedCups = shiftStartSnapshot.totalCups + cupsServed + (result.earned > 0 ? 1 : 0);

    window.setTimeout(() => {
      if (timeLeft > 1) {
        spawnOrder(updatedCups, activeGrade.priceMultiplier);
        if (progress.soundEnabled) sfxBell();
      }
    }, 950);
  };

  const toggleSound = () => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const selectGrade = (grade: GradeId) => {
    setProgress((prev) => ({ ...prev, selectedGrade: grade }));
  };

  const whiskZoneHit = useMemo(() => {
    if (!order || !cup.hasWhisked) return false;
    const t = WHISK_TARGETS[order.recipe.whisk];
    return cup.whiskValue >= t.zoneMin && cup.whiskValue <= t.zoneMax;
  }, [cup.hasWhisked, cup.whiskValue, order]);

  const unlockedCupTotal = shiftStartSnapshot.totalCups + cupsServed;
  const effectiveCupTotal = phase === "PLAYING" ? unlockedCupTotal : progress.totalCups;

  return (
    <div className="min-h-dvh flex flex-col">
      {/* Compact Warm Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#dfd3c0] bg-[#f8f4ea]/92 backdrop-blur-md">
        <div className="mx-auto max-w-6xl h-14 px-3.5 sm:px-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              stopWhiskLoop();
              setPhase("TITLE");
            }}
            className="flex items-center gap-2 font-[var(--font-display)] text-lg sm:text-xl font-bold text-[#2e5536] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Coffee className="w-5 h-5 text-[#447247]" aria-hidden="true" />
            <span>Kumo Matcha</span>
          </button>

          {phase === "PLAYING" && (
            <div className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm font-semibold tabular-nums">
              <span
                className={`inline-flex items-center gap-1 ${
                  timeLeft <= 15 ? "text-[#b84a48]" : "text-[#4f3524]"
                }`}
              >
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="font-mono">{formatClock(timeLeft)}</span>
              </span>
              <span className="font-mono text-[#2e5536]">
                ฿{shiftSales.toLocaleString()}
              </span>
              {combo >= 2 && (
                <span className="hidden sm:inline text-[#c27f24]">
                  x{combo}
                </span>
              )}
            </div>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setBookOpen(true)}
              aria-label="สมุดสูตรและเกรดมัทฉะ"
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#dfd3c0] bg-[#fffdf9] px-2.5 text-xs font-medium text-[#4f3524] hover:bg-[#efe9dc] transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">สมุดสูตร</span>
            </button>
            <button
              type="button"
              onClick={toggleSound}
              aria-label={progress.soundEnabled ? "ปิดเสียง" : "เปิดเสียง"}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-[#dfd3c0] bg-[#fffdf9] text-[#4f3524] hover:bg-[#efe9dc] transition-colors cursor-pointer"
            >
              {progress.soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 flex flex-col">
        {/* ==================== TITLE SCREEN ==================== */}
        {phase === "TITLE" && (
          <div className="flex-1 flex flex-col justify-center gap-6 py-2 sm:py-6 animate-pop-in">
            <div className="relative overflow-hidden rounded-3xl border border-[#dfd3c0] bg-[#fffdf9] shadow-[0_8px_30px_rgba(79,53,36,0.09)]">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                {/* Left Copy & Actions */}
                <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center gap-5 relative">
                  <div className="space-y-2.5">
                    <p className="text-xs sm:text-sm font-semibold text-[#447247]">
                      ร้านชาเขียวมัทฉะสไตล์ญี่ปุ่น · 90 วินาทีต่อรอบ
                    </p>
                    <h1 className="font-[var(--font-display)] text-4xl sm:text-5xl font-bold text-[#2e5536] leading-tight text-balance">
                      Kumo Matcha Bar
                    </h1>
                    <p className="text-sm sm:text-base text-[#6d523d] leading-relaxed max-w-lg">
                      ตักผงชา เลือกนมและท็อปปิ้ง กดค้างตีฟองให้หยุดตรงโซนสีเขียว แล้วเสิร์ฟให้ทันใจลูกค้าเพื่อสะสมยอดขายและปลดล็อกเมนูพิเศษ
                    </p>
                  </div>

                  {/* Stats Strip */}
                  <div className="grid grid-cols-3 gap-3 border-y border-[#efe9dc] py-4 max-w-md tabular-nums">
                    <div>
                      <p className="text-[11px] text-[#7a543a]">ยอดขายสูงสุด</p>
                      <p className="mt-0.5 font-mono text-xl sm:text-2xl font-bold text-[#2e5536]">
                        ฿{progress.bestDailySales.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#7a543a]">สะสมทั้งหมด</p>
                      <p className="mt-0.5 font-mono text-xl sm:text-2xl font-bold text-[#4f3524]">
                        ฿{progress.totalSales.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#7a543a]">เสิร์ฟแล้ว</p>
                      <p className="mt-0.5 font-mono text-xl sm:text-2xl font-bold text-[#4f3524]">
                        {progress.totalCups} <span className="text-xs font-sans font-normal">แก้ว</span>
                      </p>
                    </div>
                  </div>

                  {/* Primary Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <button
                      type="button"
                      onClick={startShift}
                      className="min-h-[54px] inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#3d6b44] px-8 py-3.5 text-base font-bold text-white shadow-[0_6px_18px_rgba(61,107,68,0.28)] hover:bg-[#2e5536] active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                      <span>เปิดร้านเลย!</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBookOpen(true)}
                      className="min-h-[54px] inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#dfd3c0] bg-[#f8f4ea] px-6 py-3.5 text-sm sm:text-base font-semibold text-[#4f3524] hover:bg-[#efe9dc] transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                      <span>สมุดสูตร & เกรด ({activeGrade.name})</span>
                    </button>
                  </div>
                </div>

                {/* Right Editorial Illustration */}
                <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-[380px] bg-[#efe9dc]">
                  <img
                    src={HERO_CHAWAN_IMG}
                    alt="ชามมัทฉะและแปรงตีชาไม้ไผ่"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover block"
                  />
                </div>
              </div>
            </div>

            {/* Subtle Cafe Ambience Strip */}
            <div className="relative h-28 sm:h-36 rounded-3xl overflow-hidden border border-[#dfd3c0] hidden sm:block">
              <img
                src={HERO_COUNTER_IMG}
                alt="บรรยากาศเคาน์เตอร์ร้านมัทฉะคุโมะ"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center block"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#2e2017]/65 via-[#2e2017]/25 to-transparent flex items-center px-8">
                <div className="text-white space-y-1">
                  <p className="font-[var(--font-display)] text-lg font-semibold">
                    เกรดปัจจุบัน: {activeGrade.name}
                  </p>
                  <p className="text-xs text-white/90">
                    ปลดล็อกเมนูและเกรดใบชาใหม่อัตโนมัติทุกครั้งที่ยอดขายถึงเป้า · บันทึกบนเบราว์เซอร์ของคุณ
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== PLAYING SCREEN ==================== */}
        {phase === "PLAYING" && order && (
          <div className="flex-1 flex flex-col gap-4 pb-4 relative">
            {/* Floating feedback toast */}
            {toast && (
              <div
                key={toast.id}
                role="status"
                aria-live="polite"
                className="fixed left-1/2 top-16 -translate-x-1/2 z-40 pointer-events-none px-4 w-full max-w-sm flex justify-center"
              >
                <div
                  className={`animate-float-toast rounded-2xl border px-4 py-2.5 shadow-lg text-center ${
                    toast.tone === "perfect"
                      ? "bg-[#2e5536] border-[#2e5536] text-white"
                      : toast.tone === "okay"
                        ? "bg-[#fff8e6] border-[#c27f24]/50 text-[#7a4f10]"
                        : toast.tone === "miss"
                          ? "bg-[#fdf1f0] border-[#b84a48]/40 text-[#8c2d2b]"
                          : "bg-[#4f3524] border-[#4f3524] text-white"
                  }`}
                >
                  <p className="text-sm font-bold flex items-center justify-center gap-2">
                    <span>{toast.title}</span>
                    {typeof toast.amount === "number" && toast.amount > 0 && (
                      <span className="font-mono">+฿{toast.amount}</span>
                    )}
                  </p>
                  {toast.subtitle && (
                    <p className="text-[11px] opacity-90 mt-0.5">{toast.subtitle}</p>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
              {/* Left Column: Customer Order + Live Animated Cup + Whisk Meter */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                <CustomerCard order={order} cup={cup} />

                <section className="rounded-3xl border border-[#dfd3c0] bg-[#fffdf9] p-4 sm:p-5 shadow-[0_2px_10px_rgba(79,53,36,0.06)] space-y-4">
                  <MatchaCup
                    cup={cup}
                    grade={activeGrade}
                    isWhisking={isWhisking}
                    whiskZoneHit={whiskZoneHit}
                  />

                  <WhiskMeter
                    value={cup.whiskValue}
                    hasWhisked={cup.hasWhisked}
                    isWhisking={isWhisking}
                    target={order.recipe.whisk}
                    disabled={cup.scoops <= 0 || pauseServeRef.current}
                    onStartWhisk={handleStartWhisk}
                    onStopWhisk={handleStopWhisk}
                  />
                </section>
              </div>

              {/* Right Column: Ingredient Stations & Primary Serve/Discard Buttons */}
              <div className="lg:col-span-7 flex flex-col gap-3.5">
                <section className="rounded-3xl border border-[#dfd3c0] bg-[#fffdf9] p-4 sm:p-6 shadow-[0_2px_10px_rgba(79,53,36,0.06)] space-y-5">
                  {/* 1. Matcha Scoops */}
                  <div>
                    <h3 className="text-xs font-bold text-[#7a543a] mb-2">
                      1. ตักผงมัทฉะ ({activeGrade.name})
                    </h3>
                    <div className="grid grid-cols-3 gap-2.5">
                      {[1, 2, 3].map((n) => {
                        const active = cup.scoops === n;
                        return (
                          <button
                            key={n}
                            type="button"
                            onClick={() => handleScoop(n)}
                            className={`min-h-[50px] rounded-2xl border-2 px-3 py-2 text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.97] ${
                              active
                                ? "bg-[#e7f0e3] border-[#3d6b44] text-[#2e5536]"
                                : "bg-[#f8f4ea] border-[#dfd3c0] text-[#4f3524] hover:border-[#6fa35b]"
                            }`}
                          >
                            {active && <Check className="w-4 h-4 shrink-0" />}
                            <span>{n} ช้อน</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Base Liquid */}
                  <div>
                    <h3 className="text-xs font-bold text-[#7a543a] mb-2 inline-flex items-center gap-1.5">
                      <Droplets className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>2. เลือกฐานน้ำ / นม</span>
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {BASE_OPTIONS.map((base) => {
                        const unlocked = effectiveCupTotal >= base.unlockCups;
                        const active = cup.base === base.id;
                        return (
                          <button
                            key={base.id}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => handleBase(base.id)}
                            className={`min-h-[48px] rounded-2xl border-2 px-3 py-2 text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.97] disabled:opacity-55 disabled:cursor-not-allowed ${
                              active
                                ? "bg-[#e7f0e3] border-[#3d6b44] text-[#2e5536]"
                                : "bg-[#f8f4ea] border-[#dfd3c0] text-[#4f3524] hover:border-[#6fa35b]"
                            }`}
                          >
                            {unlocked ? (
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-[#7a543a]/30 shrink-0"
                                style={{ backgroundColor: base.liquidColor }}
                              />
                            ) : (
                              <Lock className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span className="truncate">
                              {unlocked ? base.name : `${base.unlockCups} แก้ว`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3. Ice & Sweetness */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-xs font-bold text-[#7a543a] mb-2">
                        3. เสิร์ฟร้อนหรือเย็น
                      </h3>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleIce("hot")}
                          className={`min-h-[48px] rounded-2xl border-2 px-3 py-2 text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.97] ${
                            cup.ice === "hot"
                              ? "bg-[#fff1e6] border-[#c27f24] text-[#7a4b10]"
                              : "bg-[#f8f4ea] border-[#dfd3c0] text-[#4f3524] hover:border-[#c27f24]/60"
                          }`}
                        >
                          <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>ร้อน</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleIce("iced")}
                          className={`min-h-[48px] rounded-2xl border-2 px-3 py-2 text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.97] ${
                            cup.ice === "iced"
                              ? "bg-[#e9f5fa] border-[#437b96] text-[#225066]"
                              : "bg-[#f8f4ea] border-[#dfd3c0] text-[#4f3524] hover:border-[#437b96]/60"
                          }`}
                        >
                          <Snowflake className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>เย็น</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xs font-bold text-[#7a543a] mb-2">
                        4. ระดับความหวาน
                      </h3>
                      <div className="grid grid-cols-3 gap-2">
                        {(["none", "less", "normal"] as SweetLevel[]).map((lvl) => {
                          const active = cup.sweet === lvl;
                          return (
                            <button
                              key={lvl}
                              type="button"
                              onClick={() => handleSweet(lvl)}
                              className={`min-h-[48px] rounded-2xl border-2 px-1.5 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer active:scale-[0.97] whitespace-nowrap ${
                                active
                                  ? "bg-[#e7f0e3] border-[#3d6b44] text-[#2e5536]"
                                  : "bg-[#f8f4ea] border-[#dfd3c0] text-[#4f3524] hover:border-[#6fa35b]"
                              }`}
                            >
                              {SWEET_LABELS[lvl]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* 5. Toppings */}
                  <div>
                    <h3 className="text-xs font-bold text-[#7a543a] mb-2">
                      5. เลือกท็อปปิ้ง
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {TOPPING_OPTIONS.map((t) => {
                        const unlocked = effectiveCupTotal >= t.unlockCups;
                        const active = cup.topping === t.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => handleTopping(t.id)}
                            className={`min-h-[48px] rounded-2xl border-2 px-3 py-2 text-sm font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.97] disabled:opacity-55 disabled:cursor-not-allowed ${
                              active
                                ? "bg-[#e7f0e3] border-[#3d6b44] text-[#2e5536]"
                                : "bg-[#f8f4ea] border-[#dfd3c0] text-[#4f3524] hover:border-[#6fa35b]"
                            }`}
                          >
                            {!unlocked && <Lock className="w-3.5 h-3.5 shrink-0" />}
                            {active && unlocked && <Check className="w-3.5 h-3.5 shrink-0" />}
                            <span className="truncate">
                              {unlocked ? t.name : `${t.unlockCups} แก้ว`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Action Row: Serve + Discard */}
                  <div className="pt-2 border-t border-[#efe9dc] flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={handleServe}
                      disabled={cup.scoops === 0 || !cup.base}
                      className="flex-1 min-h-[56px] rounded-2xl bg-[#3d6b44] px-6 py-3.5 text-base font-bold text-white shadow-[0_6px_16px_rgba(61,107,68,0.24)] hover:bg-[#2e5536] active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Send className="w-5 h-5" aria-hidden="true" />
                      <span>เสิร์ฟเลย!</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDiscardCup}
                      className="min-h-[56px] rounded-2xl border-2 border-[#dfd3c0] bg-[#fffdf9] px-5 py-3.5 text-sm font-bold text-[#7a543a] hover:bg-[#fdf1f0] hover:border-[#b84a48]/40 hover:text-[#8c2d2b] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>เททิ้ง / เริ่มแก้วใหม่</span>
                    </button>
                  </div>
                </section>

                {/* Quiet shift meta row */}
                <div className="px-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7a543a] tabular-nums">
                  <span>เสิร์ฟแล้ววันนี้: {cupsServed} แก้ว · เป๊ะสุด ๆ {perfectCups} แก้ว</span>
                  <button
                    type="button"
                    onClick={endShift}
                    className="underline hover:text-[#4f3524] cursor-pointer"
                  >
                    ปิดร้านสรุปยอดเลย
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== DAILY SUMMARY SCREEN ==================== */}
        {phase === "SUMMARY" && summary && (
          <section className="flex-1 flex flex-col justify-center py-4 animate-pop-in">
            <div className="mx-auto w-full max-w-xl rounded-3xl border border-[#dfd3c0] bg-[#fffdf9] p-6 sm:p-9 shadow-[0_10px_32px_rgba(79,53,36,0.1)] text-center space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#7a543a]">
                  ปิดร้านประจำวัน · Kumo Matcha Bar
                </p>
                <h1 className="mt-2 font-[var(--font-display)] text-4xl sm:text-5xl font-bold text-[#2e5536] tabular-nums">
                  ฿{summary.sales.toLocaleString()}
                </h1>
                {summary.isNewBestSales && (
                  <p className="mt-2 text-sm font-bold text-[#c27f24]">
                    ทำลายสถิติยอดขายสูงสุดใหม่แล้ว!
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-y border-[#efe9dc] py-5 tabular-nums">
                <div>
                  <p className="text-xs text-[#7a543a]">แก้วที่เสิร์ฟ</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#4f3524]">
                    {summary.cupsServed}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7a543a]">เสิร์ฟเป๊ะ</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#2e5536]">
                    {summary.perfectCups}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7a543a]">คอมโบสูงสุด</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#c27f24]">
                    x{summary.bestCombo}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7a543a]">ยอดสูงสุด</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#4f3524]">
                    ฿{progress.bestDailySales.toLocaleString()}
                  </p>
                </div>
              </div>

              {(summary.newlyUnlockedGrades.length > 0 ||
                summary.newlyUnlockedMenus.length > 0) && (
                <div className="rounded-2xl bg-[#e7f0e3] border border-[#5b8a55]/35 p-4 text-left space-y-1.5">
                  <p className="text-xs font-bold text-[#2e5536]">
                    ปลดล็อกของใหม่ประจำร้าน!
                  </p>
                  {summary.newlyUnlockedGrades.length > 0 && (
                    <p className="text-sm text-[#2e5536]">
                      เกรดมัทฉะใหม่: {summary.newlyUnlockedGrades.join(", ")}
                    </p>
                  )}
                  {summary.newlyUnlockedMenus.length > 0 && (
                    <p className="text-sm text-[#2e5536]">
                      เมนูใหม่: {summary.newlyUnlockedMenus.join(", ")}
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={startShift}
                  className="flex-1 min-h-[54px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#3d6b44] px-6 py-3.5 text-base font-bold text-white shadow-[0_6px_16px_rgba(61,107,68,0.24)] hover:bg-[#2e5536] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <RotateCcw className="w-5 h-5" aria-hidden="true" />
                  <span>เปิดร้านรอบใหม่</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBookOpen(true)}
                  className="min-h-[54px] inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#dfd3c0] bg-[#f8f4ea] px-5 py-3.5 text-sm font-bold text-[#4f3524] hover:bg-[#efe9dc] transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>สมุดสูตร</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setPhase("TITLE")}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7a543a] hover:text-[#4f3524] cursor-pointer"
              >
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                <span>กลับหน้าเปิดร้าน</span>
              </button>
            </div>
          </section>
        )}
      </main>

      <RecipeBookModal
        open={bookOpen}
        onClose={() => setBookOpen(false)}
        progress={progress}
        onSelectGrade={selectGrade}
      />
    </div>
  );
}
