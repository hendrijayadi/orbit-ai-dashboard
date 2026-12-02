"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import { CountUp } from "@/components/ui/motion";
import { EASE_OUT } from "@/components/ui/motion-config";
import { Card } from "@/components/ui/primitives";
import { series, tokenUsage } from "@/data/dashboard";

const R_OUT = 140;
const R_IN = 94;
const GAP_DEG = 1.6;

function polar(r: number, deg: number) {
  // 180° = kiri, 0° = kanan (setengah lingkaran atas)
  const rad = (deg * Math.PI) / 180;
  return [R_OUT + r * Math.cos(rad), R_OUT - r * Math.sin(rad)];
}

function arcPath(startDeg: number, endDeg: number) {
  const [x1, y1] = polar(R_OUT, startDeg);
  const [x2, y2] = polar(R_OUT, endDeg);
  const [x3, y3] = polar(R_IN, endDeg);
  const [x4, y4] = polar(R_IN, startDeg);
  const large = startDeg - endDeg > 180 ? 1 : 0;
  return `M${x1} ${y1} A${R_OUT} ${R_OUT} 0 ${large} 1 ${x2} ${y2} L${x3} ${y3} A${R_IN} ${R_IN} 0 ${large} 0 ${x4} ${y4} Z`;
}

const R_MID = (R_OUT + R_IN) / 2;
const SWEEP_PATH = `M${R_OUT - R_MID} ${R_OUT} A${R_MID} ${R_MID} 0 0 1 ${R_OUT + R_MID} ${R_OUT}`;

export function TokenUsage() {
  const maskId = `gauge-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const reduce = useReducedMotion();
  const colorOf = (k: string) => series.find((s) => s.key === k)!.color;
  const last = tokenUsage.shares.length - 1;
  const arcs = tokenUsage.shares.map((s, i) => {
    // sudut awal = 180° dikurangi total porsi sebelum segmen ini
    const before = tokenUsage.shares.slice(0, i).reduce((sum, x) => sum + x.pct, 0);
    const from = 180 - (before / 100) * 180;
    const to = from - (s.pct / 100) * 180;
    const start = from - (i === 0 ? 0 : GAP_DEG / 2);
    const end = to + (i === last ? 0 : GAP_DEG / 2);
    return { ...s, d: arcPath(start, end) };
  });

  return (
    <Card className="flex min-w-0 flex-col px-6 pb-[13px] pt-[21px]">
      <h2 className="text-lg font-medium leading-6 text-strong">Token usage by model</h2>
      <p className="text-xs leading-[18px] text-muted">Last 7 days</p>

      <div className="relative mx-auto mt-[27px] w-full max-w-[280px]">
        <svg viewBox={`0 0 ${R_OUT * 2} ${R_OUT}`} className="block w-full" role="img" aria-label="Token share per model">
          {/* Mask yang "menyapu" dari kiri ke kanan */}
          <mask id={maskId} maskUnits="userSpaceOnUse">
            <motion.path
              d={SWEEP_PATH}
              fill="none"
              stroke="white"
              strokeWidth={R_OUT - R_IN + 8}
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, delay: 0.45, ease: EASE_OUT }}
            />
          </mask>
          <g mask={`url(#${maskId})`}>
            {arcs.map((a) => (
              <path key={a.key} d={a.d} fill={colorOf(a.key)} />
            ))}
          </g>
        </svg>
        <div className="absolute inset-x-0 bottom-[-2px] text-center">
          <p className="text-[32px] font-medium leading-10 tracking-[-0.32px] text-strong">
            <CountUp value={tokenUsage.total} delay={0.45} />
          </p>
          <p className="text-xs leading-[18px] text-muted">tokens processed</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 border-t border-stroke-soft pt-[17px]">
        {tokenUsage.shares.map((s) => (
          <div key={s.key}>
            <span className="block h-1.5 w-6 rounded-[3px]" style={{ background: colorOf(s.key) }} />
            <p className="mt-2 text-xl font-medium leading-6 text-strong"><CountUp value={`${s.pct}%`} delay={0.6} /></p>
            <p className="text-xs leading-[18px] text-muted">{s.label}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
