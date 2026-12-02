"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { GrowY } from "@/components/ui/motion";
import { EASE_OUT } from "@/components/ui/motion-config";
import { Card } from "@/components/ui/primitives";
import { requestsByDay, type SeriesKey } from "@/data/dashboard";
import { BUDGET_PACE, INPUT_SHARE, spendByModel, usageDays, usageModels, usd } from "@/data/usage";

export type Metric = "spend" | "tokens" | "requests";

const PLOT_H = 158;
const GAP = 3;
const DEFAULT_ACTIVE = 5; // Mon

type Segment = { key: string; label: string; color: string; value: number };

const config: Record<
  Metric,
  { title: string; subtitle: string; max: number; ticks: number[]; tick: (v: number) => string; value: (v: number) => string }
> = {
  spend: {
    title: "Daily spend",
    subtitle: `Stacked by model vs $${BUDGET_PACE}/day budget pace`,
    max: 120,
    ticks: [120, 80, 40, 0],
    tick: (v) => `$${v}`,
    value: (v) => usd(v),
  },
  tokens: {
    title: "Daily tokens",
    subtitle: "Input and output tokens per day",
    max: 40,
    ticks: [40, 30, 20, 10, 0],
    tick: (v) => (v ? `${v}M` : "0"),
    value: (v) => `${v.toFixed(1)}M`,
  },
  requests: {
    title: "Daily requests",
    subtitle: "Requests per day by model",
    max: 120,
    ticks: [120, 80, 40, 0],
    tick: (v) => (v ? `${v}K` : "0"),
    value: (v) => `${v}K`,
  },
};

function segmentsFor(metric: Metric, i: number, visible: Set<SeriesKey>): Segment[] {
  const d = usageDays[i];
  if (metric === "tokens") {
    const input = +(d.tokens * INPUT_SHARE).toFixed(1);
    return [
      { key: "in", label: "Input", color: "var(--color-brand)", value: input },
      { key: "out", label: "Output", color: "var(--color-lime)", value: +(d.tokens - input).toFixed(1) },
    ];
  }
  const parts = metric === "spend" ? spendByModel(d) : requestsByDay[i];
  return usageModels
    .filter((m) => visible.has(m.key))
    .map((m) => ({ key: m.key, label: m.label, color: m.color, value: parts[m.key] }));
}

const tabs: { id: Metric; label: string }[] = [
  { id: "spend", label: "Spend" },
  { id: "tokens", label: "Tokens" },
  { id: "requests", label: "Requests" },
];

export function DailyUsageChart({ visibleModels }: { visibleModels: Set<SeriesKey> }) {
  const [metric, setMetric] = useState<Metric>("spend");
  const [hovered, setHovered] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const cfg = config[metric];
  const px = (v: number) => (v / cfg.max) * PLOT_H;

  const days = usageDays.map((d, i) => {
    const segs = segmentsFor(metric, i, visibleModels);
    return { ...d, segs, total: +segs.reduce((s, x) => s + x.value, 0).toFixed(2) };
  });
  const active = hovered ?? DEFAULT_ACTIVE;
  const activeDay = days[active];
  const center = ((active + 0.5) / days.length) * 100;
  const legend =
    metric === "tokens"
      ? [
          { label: "Input", color: "var(--color-brand)" },
          { label: "Output", color: "var(--color-lime)" },
        ]
      : usageModels.filter((m) => visibleModels.has(m.key));

  return (
    <Card className="flex min-w-0 flex-col px-6 pb-3 pt-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="pt-px">
          <h2 className="text-lg font-medium leading-6 text-strong">{cfg.title}</h2>
          <p className="text-xs leading-[18px] text-muted">{cfg.subtitle}</p>
        </div>
        <div role="tablist" aria-label="Metric" className="flex h-9 rounded-full bg-neutral-weak p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={metric === t.id}
              onClick={() => {
                setMetric(t.id);
                setHovered(null);
              }}
              className={`w-[78px] rounded-full text-xs leading-4 transition-colors ${
                metric === t.id ? "bg-surface font-medium text-strong shadow-[0_1px_1px_-0.5px_rgb(0_0_0/0.05)]" : "text-muted hover:text-strong"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-2.5 flex flex-wrap justify-end gap-x-4 gap-y-1 text-xs leading-[18px] text-muted">
        {legend.map((l) => (
          <li key={l.label} className="flex items-center gap-2">
            <span className="size-2.5 rounded-[3px]" style={{ background: l.color }} />
            {l.label}
          </li>
        ))}
        {metric === "spend" && (
          <li className="flex items-center gap-1.5">
            <span className="w-3.5 border-t-[1.5px] border-dashed border-contrast" />
            Budget pace
          </li>
        )}
      </ul>

      <div className="-mx-6 overflow-x-auto px-6 lg:overflow-visible">
        <div className="relative mt-5 min-w-[560px] pl-10">
          <div key={metric} className="relative" style={{ height: PLOT_H }}>
            {cfg.ticks.map((t) => (
              <div key={t} className="absolute inset-x-0" style={{ top: PLOT_H - px(t) }}>
                <span className="absolute -left-10 w-8 -translate-y-1/2 text-right text-xs leading-[18px] text-soft">
                  {cfg.tick(t)}
                </span>
                <span
                  className={`block w-full ${t === 0 ? "border-t border-stroke" : "border-t border-dashed border-stroke-soft"}`}
                />
              </div>
            ))}

            <div className="absolute inset-0 grid grid-cols-7" onMouseLeave={() => setHovered(null)}>
              {days.map((d, i) => {
                const isActive = i === active;
                return (
                  <button
                    key={d.day}
                    type="button"
                    onMouseEnter={() => setHovered(i)}
                    onFocus={() => setHovered(i)}
                    onBlur={() => setHovered(null)}
                    aria-label={`${d.day}: ${cfg.value(d.total)}`}
                    className="relative flex items-end justify-center outline-none"
                  >
                    <GrowY
                      delay={0.15 + i * 0.06}
                      className={`flex w-10 flex-col-reverse overflow-hidden rounded-xl bg-surface transition-[height,outline-color] duration-300 ${
                        isActive ? "outline-[2.5px] outline-offset-2 outline-brand" : "outline-0 outline-transparent"
                      }`}
                      style={{ height: d.total ? px(d.total) : 0, gap: GAP, outlineStyle: "solid" }}
                    >
                      {d.segs.map((s) => (
                        <span key={s.key} className="block shrink-0" style={{ height: Math.max(px(s.value) - GAP, 2), background: s.color }} />
                      ))}
                    </GrowY>
                  </button>
                );
              })}
            </div>

            {metric === "spend" && (
              <>
                <motion.div
                  className="pointer-events-none absolute inset-x-0 border-t-[1.5px] border-dashed border-contrast"
                  style={{ top: PLOT_H - px(BUDGET_PACE), originX: 0 }}
                  initial={reduce ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.7, delay: 0.5, ease: EASE_OUT }}
                />
                <span
                  className="pointer-events-none absolute -left-[60px] -translate-y-1/2 rounded-full border border-contrast bg-surface px-2 py-[3px] text-xs font-medium leading-4 text-strong"
                  style={{ top: PLOT_H - px(BUDGET_PACE) }}
                >
                  Pace ${BUDGET_PACE}
                </span>
              </>
            )}

            {/* Pill ringkas untuk hari default; kartu detail saat hover */}
            {hovered === null ? (
              <span
                className="pointer-events-none absolute -translate-x-1/2 whitespace-nowrap rounded-full bg-contrast px-2.5 py-1 text-xs font-medium leading-4 text-white"
                style={{ left: `${center}%`, top: PLOT_H - px(activeDay.total) - 34 }}
              >
                {metric === "tokens"
                  ? `${cfg.value(activeDay.total)} · ${activeDay.segs[0].value}M in, ${activeDay.segs[1].value}M out`
                  : `${activeDay.day} · ${cfg.value(activeDay.total)}`}
              </span>
            ) : (
              <div
                className="pointer-events-none absolute z-10 w-[236px] rounded-xl border border-stroke-soft bg-surface px-3 py-2.5 shadow-e3"
                style={{
                  top: -8,
                  ...(active >= 4 ? { right: `calc(${100 - center}% + 30px)` } : { left: `calc(${center}% + 30px)` }),
                }}
              >
                <p className="text-xs leading-[18px] text-muted">
                  {activeDay.day}, {activeDay.date}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xl font-medium leading-7 text-strong">{cfg.value(activeDay.total)}</span>
                  {metric === "spend" && (
                    <span
                      className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium leading-4 ${
                        activeDay.total > BUDGET_PACE ? "bg-danger-weak text-red" : "bg-success-weak text-success"
                      }`}
                    >
                      {activeDay.total > BUDGET_PACE ? "+" : "−"}
                      {usd(Math.abs(activeDay.total - BUDGET_PACE))} {activeDay.total > BUDGET_PACE ? "over" : "under"} pace
                    </span>
                  )}
                </div>
                <div className="mt-1.5 flex flex-col gap-0.5">
                  {activeDay.segs.map((s) => (
                    <div key={s.key} className="flex items-center gap-1.5 text-xs leading-[18px]">
                      <span className="size-2 rounded-[2px]" style={{ background: s.color }} />
                      <span className="flex-1 text-strong">{s.label}</span>
                      <span className="font-medium text-strong">{cfg.value(s.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-[11px] grid grid-cols-7 text-center text-xs leading-[17px]">
            {days.map((d, i) => {
              const isActive = i === active;
              const over = metric === "spend" && d.total > BUDGET_PACE;
              return (
                <div key={d.day} className={isActive ? "font-medium" : ""}>
                  <p className={isActive ? "text-strong" : "text-soft"}>{d.day}</p>
                  <p className={over ? "text-danger" : isActive ? "text-strong" : "text-muted"}>{cfg.value(d.total)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Card>
  );
}
