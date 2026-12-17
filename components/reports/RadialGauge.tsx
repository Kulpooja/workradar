import { useId } from "react";
import { AIBox } from "@/components/AIBox";
import { Card } from "@/components/Card";

type GaugeProps = {
  label: string;
  sub: string;
  caption: string;
  display: string;
  fill: number; // 0–1, how far the arc is filled
  targetFill: number; // 0–1, where the target tick sits
  scaleStart: string;
  scaleEnd: string;
  note: string;
  ariaLabel: string;
};

// Open arc, like a speedometer: from 160° round the top to 380° (= 20°), a 220° sweep that opens at the bottom.
const CX = 120, CY = 120, R = 90, W = 16;
const START = 160, SWEEP = 220;
const pt = (deg: number, r = R) => {
  const a = (deg * Math.PI) / 180;
  return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
};
const arc = (from: number, to: number) => {
  const a = pt(from), b = pt(to);
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
};

/** Radial gauge card: track, flame gradient fill, target tick, end dot, value inside, scale labels, and an AI status note below. */
export function RadialGauge({ label, sub, caption, display, fill, targetFill, scaleStart, scaleEnd, note, ariaLabel }: GaugeProps) {
  const gid = useId();
  const f = Math.min(Math.max(fill, 0), 1);
  const endDeg = START + SWEEP * f;
  const from = pt(START), to = pt(endDeg);
  const tickDeg = START + SWEEP * Math.min(Math.max(targetFill, 0), 1);
  const t1 = pt(tickDeg, R - W / 2 - 3), t2 = pt(tickDeg, R + W / 2 + 3);
  const left = pt(START), right = pt(START + SWEEP);

  return (
    <Card className="p-5">
      <p className="text-[14px] font-semibold">{label}</p>
      <p className="text-[12px] text-text-2">{sub}</p>

      <svg viewBox="0 0 240 182" role="img" aria-label={ariaLabel} className="mx-auto mt-2 block w-full max-w-[300px]">
        <defs>
          <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={from.x} y1={from.y} x2={to.x} y2={to.y}>
            <stop offset="0" stopColor="#FFC4A8" />
            <stop offset="1" stopColor="#D23E00" />
          </linearGradient>
        </defs>
        <path d={arc(START, START + SWEEP)} fill="none" stroke="#E8DFD2" strokeWidth={W} strokeLinecap="round" />
        {f > 0 && <path d={arc(START, endDeg)} fill="none" stroke={`url(#${gid})`} strokeWidth={W} strokeLinecap="round" />}
        <line x1={t1.x} y1={t1.y} x2={t2.x} y2={t2.y} stroke="#1C1612" strokeWidth={3} strokeLinecap="round" />
        <circle cx={to.x} cy={to.y} r={7} fill="#D23E00" stroke="#FFFFFF" strokeWidth={2.5} />
        <text x={CX} y={CY + 6} textAnchor="middle" fontSize={40} fontWeight={600} fill="#1C1612">{display}</text>
        <text x={CX} y={CY + 28} textAnchor="middle" fontSize={13} fill="#6E645B">{caption}</text>
        <text x={left.x} y={left.y + 22} textAnchor="middle" fontSize={12} fill="#6E645B">{scaleStart}</text>
        <text x={right.x} y={right.y + 22} textAnchor="middle" fontSize={12} fill="#6E645B">{scaleEnd}</text>
      </svg>

      <AIBox className="mt-3 p-3" label="AI STATUS">
        <p className="text-[13px] leading-5">{note}</p>
      </AIBox>
    </Card>
  );
}
