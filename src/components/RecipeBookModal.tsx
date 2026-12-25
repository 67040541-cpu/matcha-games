import { Check, Lock, X } from "lucide-react";
import {
  BASE_OPTIONS,
  MATCHA_GRADES,
  MENU_RECIPES,
  SWEET_LABELS,
  TOPPING_OPTIONS,
  WHISK_TARGETS,
} from "../matcha/data";
import type { GradeId, MatchaProgress } from "../matcha/types";

interface RecipeBookModalProps {
  open: boolean;
  onClose: () => void;
  progress: MatchaProgress;
  onSelectGrade: (grade: GradeId) => void;
}

export function RecipeBookModal({
  open,
  onClose,
  progress,
  onSelectGrade,
}: RecipeBookModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2e2017]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-book-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[86dvh] flex flex-col rounded-3xl border border-[#dfd3c0] bg-[#fffdf9] shadow-2xl overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#dfd3c0] p-5 sm:p-6">
          <div>
            <h2
              id="recipe-book-title"
              className="font-[var(--font-display)] text-2xl font-bold text-[#2e5536]"
            >
              สมุดสูตร & เกรดมัทฉะ
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#6d523d] tabular-nums">
              ยอดขายสะสม ฿{progress.totalSales.toLocaleString()} · เสิร์ฟแล้ว{" "}
              {progress.totalCups} แก้ว
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดสมุดสูตร"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6d523d] hover:bg-[#efe9dc] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Matcha Grades */}
          <div>
            <h3 className="text-sm font-bold text-[#4f3524] mb-3">
              เลือกเกรดผงมัทฉะประจำร้าน
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {MATCHA_GRADES.map((grade) => {
                const unlocked = progress.totalSales >= grade.unlockTotalSales;
                const selected = progress.selectedGrade === grade.id;
                return (
                  <button
                    key={grade.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onSelectGrade(grade.id)}
                    className={`rounded-2xl border-2 p-4 text-left transition-all flex flex-col gap-2 cursor-pointer disabled:cursor-not-allowed ${
                      selected
                        ? "border-[#447247] bg-[#e7f0e3]/75"
                        : unlocked
                          ? "border-[#dfd3c0] bg-white hover:border-[#6fa35b]"
                          : "border-[#e5dccf] bg-[#f4efe4]/60 opacity-75"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="w-5 h-5 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: grade.colorTop }}
                      />
                      {selected ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2e5536]">
                          <Check className="w-3.5 h-3.5" /> ใช้งานอยู่
                        </span>
                      ) : !unlocked ? (
                        <Lock className="w-4 h-4 text-[#8c7058]" />
                      ) : null}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#4f3524]">{grade.name}</p>
                      <p className="text-[11px] text-[#7a543a] mt-0.5 leading-snug">
                        {grade.description}
                      </p>
                    </div>
                    {!unlocked && (
                      <p className="mt-auto text-[11px] font-medium text-[#7a543a] tabular-nums">
                        ปลดล็อกเมื่อครบ ฿{grade.unlockTotalSales}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Menu Recipes */}
          <div className="border-t border-[#efe9dc] pt-5">
            <h3 className="text-sm font-bold text-[#4f3524] mb-3">
              รายการเมนูเครื่องดื่ม ({MENU_RECIPES.filter((r) => progress.totalCups >= r.unlockCups).length}/{MENU_RECIPES.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MENU_RECIPES.map((recipe) => {
                const unlocked = progress.totalCups >= recipe.unlockCups;
                const base = BASE_OPTIONS.find((b) => b.id === recipe.base)?.name;
                const topping = TOPPING_OPTIONS.find((t) => t.id === recipe.topping)?.name;
                return (
                  <div
                    key={recipe.id}
                    className={`rounded-2xl border p-3.5 ${
                      unlocked
                        ? "border-[#dfd3c0] bg-white"
                        : "border-[#e5dccf] bg-[#f4efe4]/60 opacity-70"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#2e5536]">
                          {recipe.name}
                        </p>
                        <p className="text-xs text-[#6d523d] mt-0.5">
                          {unlocked
                            ? `${recipe.scoops} ช้อน · ${base} · ${recipe.ice === "iced" ? "เย็น" : "ร้อน"} · ${SWEET_LABELS[recipe.sweet]} · ฟอง${WHISK_TARGETS[recipe.whisk].label}${recipe.topping !== "none" ? ` · ${topping}` : ""}`
                            : `ปลดล็อกเมื่อเสิร์ฟครบ ${recipe.unlockCups} แก้ว`}
                        </p>
                      </div>
                      {unlocked ? (
                        <span className="font-mono text-xs font-bold text-[#7a543a] shrink-0 tabular-nums">
                          ฿{recipe.basePrice}
                        </span>
                      ) : (
                        <Lock className="w-4 h-4 text-[#8c7058] shrink-0" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
