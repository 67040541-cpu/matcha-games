import { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";
import { WHISK_TARGETS } from "../matcha/data";
import type { WhiskTargetId } from "../matcha/types";

interface WhiskMeterProps {
  value: number;
  hasWhisked: boolean;
  isWhisking: boolean;
  target: WhiskTargetId;
  disabled: boolean;
  onStartWhisk: () => void;
  onStopWhisk: () => void;
}

export function WhiskMeter({
  value,
  hasWhisked,
  isWhisking,
  target,
  disabled,
  onStartWhisk,
  onStopWhisk,
}: WhiskMeterProps) {
  const spec = WHISK_TARGETS[target];
  const inZone = hasWhisked && value >= spec.zoneMin && value <= spec.zoneMax;
  const activeRef = useRef(false);

  // Stop cleanly if user lifts finger/mouse anywhere outside button
  useEffect(() => {
    const handleUp = () => {
      if (activeRef.current) {
        activeRef.current = false;
        onStopWhisk();
      }
    };
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    return () => {
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [onStopWhisk]);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[#4f3524]">
          ตีฟองมัทฉะ · เป้าหมาย:{" "}
          <span className="text-[#2e5536]">{spec.label}</span>
        </span>
        <span
          className={`font-mono font-semibold tabular-nums ${
            inZone
              ? "text-[#2e5536]"
              : hasWhisked
                ? "text-[#c27f24]"
                : "text-[#7a543a]"
          }`}
        >
          {inZone ? "พอดีเป๊ะ!" : `${Math.round(value)}%`}
        </span>
      </div>

      {/* Whisk timing bar with green target zone */}
      <div className="relative h-7 rounded-full bg-[#efe9dc] border border-[#dfd3c0] overflow-hidden select-none">
        {/* Highlighted green target zone */}
        <div
          className="absolute top-0 bottom-0 bg-[#6fa35b]/35 border-x-2 border-[#2e5536]/60 flex items-center justify-center"
          style={{
            left: `${spec.zoneMin}%`,
            width: `${spec.zoneMax - spec.zoneMin}%`,
          }}
        >
          <span className="text-[10px] font-bold text-[#1f4025] tracking-tight truncate px-1">
            {spec.label}
          </span>
        </div>

        {/* Moving liquid level fill */}
        <div
          className={`absolute top-0 bottom-0 left-0 transition-[background-color] duration-150 ${
            inZone ? "bg-[#447247]/45" : "bg-[#7a543a]/20"
          }`}
          style={{ width: `${value}%` }}
        />

        {/* Crisp sliding needle indicator */}
        <div
          className={`absolute top-1 bottom-1 w-2 -ml-1 rounded-full shadow-sm ${
            inZone ? "bg-[#2e5536]" : isWhisking ? "bg-[#c27f24]" : "bg-[#4f3524]"
          }`}
          style={{ left: `${Math.max(1, Math.min(99, value))}%` }}
        />
      </div>

      {/* Huge friendly hold-to-whisk button */}
      <button
        type="button"
        disabled={disabled}
        onPointerDown={(e) => {
          if (disabled) return;
          e.preventDefault();
          activeRef.current = true;
          onStartWhisk();
        }}
        onKeyDown={(e) => {
          if (disabled) return;
          if ((e.key === " " || e.key === "Enter") && !activeRef.current) {
            e.preventDefault();
            activeRef.current = true;
            onStartWhisk();
          }
        }}
        onKeyUp={(e) => {
          if ((e.key === " " || e.key === "Enter") && activeRef.current) {
            e.preventDefault();
            activeRef.current = false;
            onStopWhisk();
          }
        }}
        className={`w-full min-h-[52px] rounded-2xl border-2 px-4 py-3 text-sm sm:text-base font-bold flex items-center justify-center gap-2 transition-all select-none touch-none cursor-pointer disabled:opacity-45 disabled:pointer-events-none ${
          isWhisking
            ? "bg-[#2e5536] border-[#2e5536] text-white scale-[0.99]"
            : inZone
              ? "bg-[#e7f0e3] border-[#447247] text-[#2e5536]"
              : "bg-[#f4efe4] border-[#c8b89f] text-[#4f3524] hover:bg-[#e7f0e3] hover:border-[#5b8a55]"
        }`}
      >
        <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>
          {isWhisking
            ? "ปล่อยมือเมื่อเข้าโซนสีเขียว!"
            : inZone
              ? "ตีฟองเนียนแล้ว! (กดค้างหากต้องการตีใหม่)"
              : disabled
                ? "ตักผงมัทฉะก่อนนะ"
                : "กดค้างเพื่อตีฟองมัทฉะ"}
        </span>
      </button>
    </div>
  );
}
