import { getBaseById } from "../matcha/data";
import type { CupState, MatchaGrade } from "../matcha/types";

interface MatchaCupProps {
  cup: CupState;
  grade: MatchaGrade;
  isWhisking: boolean;
  whiskZoneHit: boolean;
}

export function MatchaCup({
  cup,
  grade,
  isWhisking,
  whiskZoneHit,
}: MatchaCupProps) {
  const base = getBaseById(cup.base);
  const hasBase = Boolean(base);
  const hasMatcha = cup.scoops > 0;
  const isHot = cup.ice === "hot";
  const isIced = cup.ice === "iced";

  // Visual heights inside the cup clip path (y=88 top rim to y=224 bottom)
  const baseHeight = hasBase ? 76 : 0;
  const matchaHeight = hasMatcha ? 24 + cup.scoops * 14 : 0;
  const foamHeight = cup.hasWhisked ? Math.max(8, Math.round(cup.whiskValue * 0.24)) : 0;

  const liquidBottomY = 224;
  const baseTopY = hasBase ? liquidBottomY - baseHeight : liquidBottomY;
  const matchaTopY = hasMatcha
    ? hasBase
      ? Math.max(100, baseTopY - Math.round(matchaHeight * 0.65))
      : liquidBottomY - matchaHeight
    : baseTopY;
  const foamTopY = Math.max(92, matchaTopY - foamHeight);

  const cupEmpty = !hasBase && !hasMatcha && cup.topping === "none" && !cup.ice;

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      <svg
        viewBox="0 0 240 265"
        className="w-48 h-52 sm:w-56 sm:h-60 drop-shadow-[0_10px_20px_rgba(79,53,36,0.12)]"
        role="img"
        aria-label="แก้วมัทฉะที่กำลังชง"
      >
        <defs>
          <clipPath id="kumo-cup-clip">
            <path d="M56 88 L184 88 L170 218 C168.5 227 162 232 153 232 L87 232 C78 232 71.5 227 70 218 Z" />
          </clipPath>
          <linearGradient id="kumo-matcha-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={grade.colorTop} />
            <stop offset="100%" stopColor={grade.colorDeep} />
          </linearGradient>
          <linearGradient id="kumo-glass-shine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="20%" stopColor="#ffffff" stopOpacity="0.1" />
            <stop offset="85%" stopColor="#4f3524" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#4f3524" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id="kumo-cheese-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff7d6" />
            <stop offset="100%" stopColor="#f2dc9b" />
          </linearGradient>
        </defs>

        {/* Warm wooden saucer / coaster */}
        <ellipse cx="120" cy="236" rx="76" ry="13" fill="#c7ab88" opacity="0.55" />
        <ellipse cx="120" cy="232" rx="70" ry="10" fill="#a87f5a" />
        <ellipse cx="120" cy="230" rx="64" ry="7" fill="#c59d76" />

        {/* Steam wisps when hot */}
        {isHot && (hasBase || hasMatcha) && (
          <g fill="none" stroke="#b9ad99" strokeWidth="3.5" strokeLinecap="round">
            <path
              className="animate-steam-1"
              d="M92 78 C86 64 98 54 92 40"
            />
            <path
              className="animate-steam-2"
              d="M120 74 C114 58 126 48 120 32"
            />
            <path
              className="animate-steam-3"
              d="M148 78 C142 64 154 54 148 40"
            />
          </g>
        )}

        {/* Cup outer body background */}
        <path
          d="M54 86 L186 86 L172 220 C170.5 229 163 234 153 234 L87 234 C77 234 69.5 229 68 220 Z"
          fill={isHot ? "#f3eadb" : "#ffffff"}
          fillOpacity={isHot ? "0.95" : "0.78"}
          stroke="#7a543a"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        {/* Contents clipped inside the glass */}
        <g clipPath="url(#kumo-cup-clip)">
          {/* Base liquid layer */}
          {hasBase && base && (
            <g>
              <rect
                x="50"
                y={baseTopY}
                width="140"
                height={baseHeight + 14}
                fill={base.liquidColor}
                style={{ transition: "y 280ms ease-out, height 280ms ease-out" }}
              />
              <ellipse
                cx="120"
                cy={baseTopY}
                rx="64"
                ry="6"
                fill={base.liquidTopColor}
              />
            </g>
          )}

          {/* Soda fizz bubbles */}
          {cup.base === "soda" && (
            <g fill="#ffffff" opacity="0.75">
              <circle cx="88" cy="200" r="3" className="animate-bubble-1" />
              <circle cx="116" cy="212" r="2.5" className="animate-bubble-2" />
              <circle cx="145" cy="196" r="3.2" className="animate-bubble-3" />
              <circle cx="132" cy="218" r="2" className="animate-bubble-1" />
            </g>
          )}

          {/* Boba pearls at bottom */}
          {cup.topping === "boba" && (
            <g fill="#3a231a">
              <circle cx="82" cy="222" r="7.5" />
              <circle cx="98" cy="225" r="8" />
              <circle cx="116" cy="223" r="7.5" />
              <circle cx="134" cy="225" r="8" />
              <circle cx="151" cy="222" r="7" />
              <circle cx="90" cy="211" r="6.8" fill="#4f3023" />
              <circle cx="109" cy="212" r="7" fill="#4f3023" />
              <circle cx="128" cy="211" r="7" fill="#4f3023" />
              <circle cx="144" cy="212" r="6.5" fill="#4f3023" />
            </g>
          )}

          {/* Yuzu jelly cubes */}
          {cup.topping === "yuzu" && (
            <g fill="#f3c649" stroke="#d89c1e" strokeWidth="1.2">
              <rect x="78" y="210" width="16" height="14" rx="4" transform="rotate(-12 86 217)" />
              <rect x="102" y="214" width="16" height="13" rx="4" transform="rotate(8 110 220)" />
              <rect x="126" y="208" width="17" height="15" rx="4" transform="rotate(-8 134 215)" />
              <rect x="144" y="215" width="13" height="12" rx="3" transform="rotate(14 150 221)" />
            </g>
          )}

          {/* Matcha layer / swirl */}
          {hasMatcha && (
            <g>
              <rect
                x="50"
                y={matchaTopY}
                width="140"
                height={hasBase ? Math.max(26, baseTopY - matchaTopY + 34) : matchaHeight + 12}
                fill="url(#kumo-matcha-grad)"
                opacity={hasBase ? 0.92 : 1}
                style={{ transition: "y 260ms ease-out, height 260ms ease-out" }}
              />
              {/* Organic marbling wave where matcha meets milk */}
              {hasBase && (
                <path
                  d={`M54 ${baseTopY + 14} Q82 ${baseTopY + 28} 112 ${baseTopY + 12} T184 ${baseTopY + 16} L184 ${baseTopY - 4} L54 ${baseTopY - 4} Z`}
                  fill={grade.colorTop}
                  opacity="0.58"
                />
              )}
              {!cup.hasWhisked && (
                /* Unwhisked matcha powder mound hint */
                <ellipse
                  cx="120"
                  cy={matchaTopY + 3}
                  rx={24 + cup.scoops * 8}
                  ry="7"
                  fill={grade.colorDeep}
                  opacity="0.45"
                />
              )}
            </g>
          )}

          {/* Matcha whisked micro-foam */}
          {cup.hasWhisked && hasMatcha && (
            <g>
              <rect
                x="50"
                y={foamTopY}
                width="140"
                height={foamHeight + 6}
                fill={grade.foamColor}
                style={{ transition: "y 160ms linear, height 160ms linear" }}
              />
              <g fill="#f0f8e7" opacity="0.65">
                <circle cx="84" cy={foamTopY + 5} r="2.2" />
                <circle cx="96" cy={foamTopY + 8} r="1.8" />
                <circle cx="114" cy={foamTopY + 4} r="2.6" />
                <circle cx="132" cy={foamTopY + 7} r="2" />
                <circle cx="148" cy={foamTopY + 5} r="2.4" />
              </g>
            </g>
          )}

          {/* Ice cubes */}
          {isIced && (
            <g className="animate-ice-bob">
              <rect
                x="76"
                y={Math.max(102, foamTopY + 2)}
                width="26"
                height="24"
                rx="5"
                fill="#ffffff"
                fillOpacity="0.65"
                stroke="#d6edf5"
                strokeWidth="1.5"
                transform={`rotate(-11 89 ${Math.max(114, foamTopY + 14)})`}
              />
              <rect
                x="114"
                y={Math.max(106, foamTopY + 6)}
                width="27"
                height="24"
                rx="5"
                fill="#ffffff"
                fillOpacity="0.6"
                stroke="#d6edf5"
                strokeWidth="1.5"
                transform={`rotate(12 127 ${Math.max(118, foamTopY + 18)})`}
              />
              <rect
                x="140"
                y={Math.max(100, foamTopY)}
                width="22"
                height="20"
                rx="5"
                fill="#ffffff"
                fillOpacity="0.58"
                stroke="#d6edf5"
                strokeWidth="1.5"
                transform={`rotate(-7 151 ${Math.max(110, foamTopY + 10)})`}
              />
            </g>
          )}

          {/* Milk foam topping */}
          {cup.topping === "foam" && (
            <g fill="#fffdf8">
              <ellipse cx="92" cy={foamTopY} rx="32" ry="12" />
              <ellipse cx="122" cy={foamTopY - 4} rx="36" ry="13" />
              <ellipse cx="152" cy={foamTopY} rx="30" ry="11" />
              <rect x="52" y={foamTopY} width="136" height="12" />
            </g>
          )}

          {/* Cream cheese crown topping */}
          {cup.topping === "cheese" && (
            <g>
              <rect x="52" y={Math.max(92, foamTopY - 4)} width="136" height="22" fill="url(#kumo-cheese-grad)" />
              <path
                d={`M54 ${Math.max(112, foamTopY + 16)} Q74 ${Math.max(122, foamTopY + 26)} 94 ${Math.max(112, foamTopY + 16)} T138 ${Math.max(112, foamTopY + 16)} T184 ${Math.max(110, foamTopY + 14)} L184 ${Math.max(94, foamTopY - 2)} L54 ${Math.max(94, foamTopY - 2)} Z`}
                fill="url(#kumo-cheese-grad)"
              />
            </g>
          )}

          {/* Rising bubbles during active whisking */}
          {isWhisking && (
            <g fill="#e9f8dc">
              <circle cx="96" cy="116" r="4" className="animate-bubble-1" />
              <circle cx="122" cy="110" r="5" className="animate-bubble-2" />
              <circle cx="144" cy="118" r="3.5" className="animate-bubble-3" />
            </g>
          )}

          {/* Glass reflection overlay */}
          <rect x="54" y="86" width="132" height="148" fill="url(#kumo-glass-shine)" />
        </g>

        {/* Crisp rim outline */}
        <ellipse
          cx="120"
          cy="86"
          rx="66"
          ry="10"
          fill="none"
          stroke="#7a543a"
          strokeWidth="3.5"
        />

        {/* Animated Bamboo Chasen Whisk while holding whisk */}
        {isWhisking && (
          <g className="animate-whisk">
            {/* Whisk handle */}
            <rect
              x="111"
              y="22"
              width="18"
              height="40"
              rx="6"
              fill="#d8b57c"
              stroke="#7a543a"
              strokeWidth="2.5"
            />
            <rect x="111" y="54" width="18" height="6" fill="#966a41" />
            {/* Bamboo tines */}
            <path
              d="M111 60 L96 108 M115 60 L106 112 M120 60 L120 114 M125 60 L134 112 M129 60 L144 108"
              stroke="#c49b5a"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Empty cup helper text */}
        {cupEmpty && (
          <text
            x="120"
            y="165"
            textAnchor="middle"
            fill="#9b836c"
            fontSize="13"
            fontWeight="500"
          >
            แก้วเปล่า
          </text>
        )}

        {/* Sweet sparkle dots if sweetness added */}
        {cup.sweet && cup.sweet !== "none" && !cupEmpty && (
          <g fill="#e5b342" opacity="0.9">
            <circle cx="48" cy="144" r={cup.sweet === "normal" ? 4.5 : 3} />
            <circle cx="192" cy="158" r={cup.sweet === "normal" ? 4 : 2.5} />
          </g>
        )}
      </svg>

      {/* Tiny crisp state readout underneath cup */}
      <div className="mt-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs text-[#6d523d] tabular-nums">
        <span className="font-medium text-[#2e5536]">{grade.name}</span>
        <span aria-hidden="true">·</span>
        <span>{cup.scoops > 0 ? `มัทฉะ ${cup.scoops} ช้อน` : "ยังไม่ตักผงชา"}</span>
        {whiskZoneHit && (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#2e5536]">ฟองพอดี!</span>
          </>
        )}
      </div>
    </div>
  );
}
