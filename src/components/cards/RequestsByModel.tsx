"use client";

import { MoreHorizontalIcon, PreferenceHorizontalIcon } from "@hugeicons/core-free-icons";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { GrowY } from "@/components/ui/motion";
import { EASE_OUT } from "@/components/ui/motion-config";
import { Card, IconButton } from "@/components/ui/primitives";
import { dailyLimit, requestsByDay, series } from "@/data/dashboard";

const PLOT_H = 186; // tinggi kapsul = batas harian 120K
const GAP = 3; // celah putih antar segmen
const DEFAULT_ACTIVE = 5; // Mon

const px = (k: number) => (k / dailyLimit) * PLOT_H;
const totalOf = (d: (typeof requestsByDay)[number]) => d.pro + d.fast + d.vision;
const avg = Math.round(requestsByDay.reduce((s, d) => s + totalOf(d), 0) / requestsByDay.length);

const yTicks = [120, 40, 0];

export function RequestsByModel() {
  const [active, setActive] = useState(DEFAULT_ACTIVE);
  const reduce = useReducedMotion();
  // muncul setelah bar selesai tumbuh
  // `animate` selalu ada, supaya elemen tetap tampil walau reduce-motion aktif
  const overlayIn = {
    initial: reduce ? false : { opacity: 0 },
    animate: { opacity: 1 },
    transition: reduce ? { duration: 0 } : { duration: 0.4, delay: 1.1 },
  } as const;
  const activeDay = requestsByDay[active];
  const center = ((active + 0.5) / requestsByDay.length) * 100;
  const tooltipLeftSide = active >= 3;

  return (
    <Card className="flex min-w-0 flex-col px-6 pb-3 pt-[18px]">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="pt-[3px]">
          <h2 className="text-lg font-medium leading-6 text-strong">Requests by model</h2>
          <p className="text-xs leading-[18px] text-muted">Daily requests vs 120K daily limit</p>
        </div>
        <div className="flex items-center gap-4">
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs leading-[18px] text-muted">
            <li className="flex items-center gap-1.5">
              <span className="hatch size-2.5 rounded-[3px]" />
              Unused limit
            </li>
            {series.map((s) => (
              <li key={s.key} className="flex items-center gap-2">
                <span className="size-2.5 rounded-[3px]" style={{ background: s.color }} />
                {s.label}
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <IconButton icon={PreferenceHorizontalIcon} label="Filter" size={36} />
            <IconButton icon={MoreHorizontalIcon} label="More options" size={36} />
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="-mx-6 overflow-x-auto px-6">
        <div className="relative mt-[35px] min-w-[560px] pl-10">
          {/* Plot */}
          <div className="relative" style={{ height: PLOT_H }}>
            {/* Gridlines + y labels */}
            {yTicks.map((t) => (
              <div
                key={t}
                className="absolute inset-x-0 flex items-center"
                style={{ top: PLOT_H - px(t) }}
              >
                <span className="absolute -left-10 w-8 -translate-y-1/2 text-right text-xs leading-[18px] text-soft">
                  {t === 0 ? "0" : `${t}K`}
                </span>
                <span
                  className={`w-full -translate-y-1/2 ${
                    t === 0 ? "border-t border-stroke" : "border-t border-dashed border-stroke-soft"
                  }`}
                />
              </div>
            ))}

            {/* Capsules */}
            <div className="absolute inset-0 grid grid-cols-7">
              {requestsByDay.map((d, i) => {
                const total = totalOf(d);
                return (
                  <button
                    key={d.day}
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onMouseLeave={() => setActive(DEFAULT_ACTIVE)}
                    aria-label={`${d.day}: ${total}K requests`}
                    className="relative flex justify-center outline-none"
                  >
                    <span
                      className="hatch relative block h-full w-10 overflow-hidden rounded-xl"
                    >
                      <GrowY
                        delay={0.35 + i * 0.07}
                        className="absolute inset-x-0 bottom-0 flex flex-col-reverse bg-surface"
                        style={{ height: px(total) + GAP, gap: GAP, paddingBottom: GAP }}
                      >
                        <span className="block bg-brand" style={{ height: px(d.pro) - GAP }} />
                        <span className="block bg-lime" style={{ height: px(d.fast) - GAP }} />
                        <span
                          className="block rounded-t-full bg-contrast"
                          style={{ height: Math.max(px(d.vision) - GAP, 2) }}
                        />
                      </GrowY>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Average line */}
            <motion.div
              className="pointer-events-none absolute inset-x-0 border-t-[1.5px] border-dashed border-contrast"
              style={{ top: PLOT_H - px(avg), originX: 0 }}
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.9, ease: EASE_OUT }}
            />
            <motion.span
              {...overlayIn}
              className="pointer-events-none absolute -left-[60px] -translate-y-1/2 rounded-full border border-contrast bg-surface px-2 py-[3px] text-xs font-medium leading-4 text-strong"
              style={{ top: PLOT_H - px(avg) }}
            >
              Avg {avg}K
            </motion.span>

            {/* "97K of 120K" pill above active capsule */}
            <motion.span
              {...overlayIn}
              className="pointer-events-none absolute -translate-x-1/2 whitespace-nowrap rounded-full bg-contrast px-2.5 py-[5px] text-xs font-medium leading-4 text-white transition-[left] duration-300 ease-out"
              style={{ left: `${center}%`, top: -29 }}
            >
              {totalOf(activeDay)}K of {dailyLimit}K
            </motion.span>

            {/* Detail tooltip */}
            <motion.div
              {...overlayIn}
              className="pointer-events-none absolute top-6 w-[156px] rounded-xl border border-stroke-soft bg-surface px-3 py-[7px] shadow-e3 transition-[left] duration-300 ease-out"
              style={{
                left: tooltipLeftSide ? `calc(${center}% - 266px)` : `calc(${center}% + 36px)`,
              }}
            >
              <p className="text-xs leading-[18px] text-muted">
                {activeDay.day}, {activeDay.date} · Orbit Pro
              </p>
              <p className="flex items-baseline gap-1.5">
                <span className="text-xl font-medium leading-6 text-strong">
                  {(activeDay.pro * 1000).toLocaleString("en-US")}
                </span>
                <span className="text-xs leading-[18px] text-muted">requests</span>
              </p>
            </motion.div>
          </div>

          {/* X labels */}
          <div className="mt-[9px] grid grid-cols-7 text-center text-xs leading-[18px]">
            {requestsByDay.map((d, i) => (
              <div key={d.day} className={i === active ? "font-medium text-strong" : ""}>
                <p className={i === active ? "" : "text-soft"}>{d.day}</p>
                <p className={i === active ? "" : "text-muted"}>{totalOf(d)}K</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
