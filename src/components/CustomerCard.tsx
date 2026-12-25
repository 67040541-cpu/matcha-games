import { Check, Clock } from "lucide-react";
import {
  BASE_OPTIONS,
  SWEET_LABELS,
  TOPPING_OPTIONS,
  WHISK_TARGETS,
} from "../matcha/data";
import type { ActiveOrder, CupState } from "../matcha/types";

interface CustomerCardProps {
  order: ActiveOrder;
  cup: CupState;
}

export function CustomerCard({ order, cup }: CustomerCardProps) {
  const { recipe, customer, price, patienceLeft, patienceMax, mood } = order;
  const ratio = Math.max(0, Math.min(1, patienceLeft / patienceMax));

  const baseLabel = BASE_OPTIONS.find((b) => b.id === recipe.base)?.name ?? recipe.base;
  const toppingLabel =
    TOPPING_OPTIONS.find((t) => t.id === recipe.topping)?.name ?? recipe.topping;
  const whiskSpec = WHISK_TARGETS[recipe.whisk];

  const whiskMatched =
    cup.hasWhisked &&
    cup.whiskValue >= whiskSpec.zoneMin &&
    cup.whiskValue <= whiskSpec.zoneMax;

  const checks = [
    {
      label: `ผงชา ${recipe.scoops} ช้อน`,
      done: cup.scoops === recipe.scoops,
    },
    {
      label: baseLabel,
      done: cup.base === recipe.base,
    },
    {
      label: recipe.ice === "iced" ? "เย็น (น้ำแข็ง)" : "ร้อน",
      done: cup.ice === recipe.ice,
    },
    {
      label: SWEET_LABELS[recipe.sweet],
      done: cup.sweet === recipe.sweet,
    },
    {
      label: `ตีฟอง: ${whiskSpec.label}`,
      done: whiskMatched,
    },
    ...(recipe.topping !== "none"
      ? [
          {
            label: toppingLabel,
            done: cup.topping === recipe.topping,
          },
        ]
      : []),
  ];

  const barColor =
    ratio > 0.5
      ? "bg-[#447247]"
      : ratio > 0.25
        ? "bg-[#c27f24]"
        : "bg-[#b84a48]";

  const moodLabel =
    mood === "delighted"
      ? "อร่อยมาก!"
      : mood === "sad"
        ? "ยังไม่ค่อยตรง"
        : ratio > 0.5
          ? "อารมณ์ดี"
          : ratio > 0.25
            ? "รออยู่นะ"
            : "รีบหน่อยนะ!";

  return (
    <section
      aria-label="ออเดอร์ลูกค้า"
      className="rounded-3xl border border-[#dfd3c0] bg-[#fffdf9] p-4 sm:p-5 shadow-[0_2px_10px_rgba(79,53,36,0.06)]"
    >
      <div className="flex items-start gap-3.5 sm:gap-4">
        {/* Cute Minimalist Customer Portrait SVG */}
        <div className="shrink-0 flex flex-col items-center gap-1">
          <div className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-2xl bg-[#efe9dc] border border-[#dfd3c0] overflow-hidden flex items-end justify-center">
            <svg viewBox="0 0 80 80" className="w-full h-full" aria-hidden="true">
              {/* Shirt */}
              <path
                d="M14 82 C16 60 28 54 40 54 C52 54 64 60 66 82 Z"
                fill={customer.shirtColor}
              />
              {/* Head */}
              <circle cx="40" cy="36" r="19" fill={customer.skinColor} />
              {/* Hair back */}
              <path
                d="M21 35 C20 18 30 13 40 13 C50 13 60 18 59 35 C56 26 49 23 40 23 C31 23 24 26 21 35 Z"
                fill={customer.hairColor}
              />
              {/* Accessories */}
              {customer.accessory === "beret" && (
                <ellipse cx="40" cy="18" rx="20" ry="7" fill="#5e4030" transform="rotate(-6 40 18)" />
              )}
              {customer.accessory === "leaf" && (
                <path d="M52 16 C60 8 64 14 57 20 C53 23 49 20 52 16 Z" fill="#5b8a55" />
              )}
              {/* Eyes */}
              {mood === "delighted" ? (
                <g fill="none" stroke="#3b281e" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M30 36 Q33 32 36 36" />
                  <path d="M44 36 Q47 32 50 36" />
                </g>
              ) : (
                <g fill="#3b281e">
                  <circle cx="33" cy="36" r="2.6" />
                  <circle cx="47" cy="36" r="2.6" />
                </g>
              )}
              {customer.accessory === "glasses" && (
                <g fill="none" stroke="#5e4030" strokeWidth="1.6">
                  <circle cx="33" cy="36" r="6" />
                  <circle cx="47" cy="36" r="6" />
                  <line x1="39" y1="36" x2="41" y2="36" />
                </g>
              )}
              {/* Blush */}
              <circle cx="28" cy="42" r="3" fill="#e59a8e" opacity="0.45" />
              <circle cx="52" cy="42" r="3" fill="#e59a8e" opacity="0.45" />
              {/* Mouth by mood */}
              {mood === "delighted" ? (
                <path d="M34 44 Q40 51 46 44" fill="none" stroke="#3b281e" strokeWidth="2.4" strokeLinecap="round" />
              ) : mood === "sad" || mood === "hurry" ? (
                <path d="M35 47 Q40 42 45 47" fill="none" stroke="#3b281e" strokeWidth="2.2" strokeLinecap="round" />
              ) : (
                <path d="M35 44 Q40 48 45 44" fill="none" stroke="#3b281e" strokeWidth="2.2" strokeLinecap="round" />
              )}
            </svg>
          </div>
          <span className="text-[11px] font-medium text-[#6d523d]">
            {customer.name} · {moodLabel}
          </span>
        </div>

        {/* Speech Bubble Order Card */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-[var(--font-display)] text-lg sm:text-xl font-bold text-[#2e5536] leading-snug">
              {recipe.name}
            </h2>
            <span className="font-mono text-base sm:text-lg font-bold text-[#7a543a] tabular-nums shrink-0">
              ฿{price}
            </span>
          </div>

          <p className="mt-0.5 text-xs text-[#6d523d]">
            “{customer.greeting}”
          </p>

          {/* Interactive checklist that ticks green as barista adds matching ingredients */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {checks.map((item) => (
              <span
                key={item.label}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                  item.done
                    ? "bg-[#e7f0e3] text-[#2e5536] border border-[#5b8a55]/40"
                    : "bg-[#f8f4ea] text-[#5d4230] border border-[#dfd3c0]"
                }`}
              >
                {item.done && (
                  <Check className="w-3.5 h-3.5 text-[#2e5536] shrink-0" aria-hidden="true" />
                )}
                <span>{item.label}</span>
              </span>
            ))}
          </div>

          {/* Flexible Patience Bar */}
          <div className="mt-3.5 flex items-center gap-2.5">
            <Clock
              className={`w-3.5 h-3.5 shrink-0 ${
                ratio > 0.25 ? "text-[#7a543a]" : "text-[#b84a48]"
              }`}
              aria-hidden="true"
            />
            <div
              className="flex-1 h-2.5 rounded-full bg-[#efe9dc] overflow-hidden"
              role="progressbar"
              aria-label="ความอดทนของลูกค้า"
              aria-valuenow={Math.round(patienceLeft)}
              aria-valuemin={0}
              aria-valuemax={patienceMax}
            >
              <div
                className={`h-full rounded-full transition-all duration-150 ${barColor}`}
                style={{ width: `${ratio * 100}%` }}
              />
            </div>
            <span className="font-mono text-xs font-medium text-[#6d523d] tabular-nums w-8 text-right shrink-0">
              {Math.ceil(patienceLeft)}s
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
