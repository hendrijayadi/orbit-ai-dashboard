"use client";

import {
  File02Icon,
  Image01Icon,
  LinkSquare02Icon,
  MoreHorizontalIcon,
  Notification03Icon,
  PreferenceHorizontalIcon,
} from "@hugeicons/core-free-icons";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { GrowY } from "@/components/ui/motion";
import { EASE_OUT } from "@/components/ui/motion-config";
import { Checkbox, MenuDivider, MenuItem, MenuLabel, Popover, Toggle } from "@/components/ui/overlay";
import { Card, Icon } from "@/components/ui/primitives";
import { dailyLimit, requestsByDay, series, type SeriesKey } from "@/data/dashboard";

const PLOT_H = 186; // tinggi kapsul = batas harian 120K
const GAP = 3; // celah putih antar segmen
const DEFAULT_ACTIVE = 5; // Mon

const px = (k: number) => (k / dailyLimit) * PLOT_H;
type Day = (typeof requestsByDay)[number];

type ChartOptions = {
  visible: Record<SeriesKey, boolean>;
  showLimit: boolean;
  showAvg: boolean;
  showTotals: boolean;
};

const DEFAULT_OPTIONS: ChartOptions = {
  visible: { pro: true, fast: true, vision: true },
  showLimit: true,
  showAvg: true,
  showTotals: true,
};

/** Warna checkbox per model (lime memakai versi lebih gelap agar centang terbaca). */
const checkColor: Record<SeriesKey, string> = {
  pro: "var(--color-brand)",
  fast: "var(--color-lime-check)",
  vision: "var(--color-contrast)",
};

const weeklyTotal = (key: SeriesKey) => requestsByDay.reduce((s, d) => s + d[key], 0);

const chartButton =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-stroke bg-surface text-strong transition-[background-color,transform] duration-150 hover:bg-neutral-weak active:scale-95";

function downloadCsv() {
  const rows = [
    ["day", "date", "orbit_pro", "orbit_fast", "orbit_vision", "total"],
    ...requestsByDay.map((d) => [d.day, d.date, d.pro * 1000, d.fast * 1000, d.vision * 1000, (d.pro + d.fast + d.vision) * 1000]),
  ];
  const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "requests-by-model.csv";
  a.click();
  URL.revokeObjectURL(url);
}

/** Isi popover filter. Perubahan baru berlaku setelah "Apply". */
function ChartFilter({
  value,
  onApply,
}: {
  value: ChartOptions;
  onApply: (v: ChartOptions) => void;
}) {
  const [draft, setDraft] = useState(value);
  const toggles: [keyof Omit<ChartOptions, "visible">, string][] = [
    ["showLimit", `Daily limit (${dailyLimit}K)`],
    ["showAvg", "Average line"],
    ["showTotals", "Daily totals"],
  ];
  return (
    <>
      <div className="p-[7px] pb-[11px]">
        <MenuLabel>MODELS</MenuLabel>
        <div className="flex flex-col gap-1">
          {series.map((s) => {
            const on = draft.visible[s.key];
            return (
              <button
                key={s.key}
                type="button"
                role="menuitemcheckbox"
                aria-checked={on}
                onClick={() => setDraft((d) => ({ ...d, visible: { ...d.visible, [s.key]: !on } }))}
                className="flex h-9 w-full items-center gap-2.5 rounded-md px-2 text-left hover:bg-neutral-weak"
              >
                <Checkbox checked={on} color={checkColor[s.key]} />
                <span className="flex-1 text-xs leading-[18px] text-strong">{s.label}</span>
                <span className="text-xs font-medium leading-4 text-muted">{weeklyTotal(s.key)}K</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="border-t border-stroke-soft px-[15px] pb-2.5 pt-[14px]">
        <p className="text-xs font-medium leading-4 text-soft">SHOW ON CHART</p>
        <div className="mt-2 flex flex-col gap-3.5">
          {toggles.map(([key, label]) => (
            <div key={key} className="flex items-center justify-between">
              <span className="text-xs leading-[18px] text-strong">{label}</span>
              <Toggle checked={draft[key]} onChange={(v) => setDraft((d) => ({ ...d, [key]: v }))} label={label} />
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-stroke-soft px-[15px] py-[7px]">
        <button
          type="button"
          onClick={() => setDraft(DEFAULT_OPTIONS)}
          className="text-xs font-medium leading-4 text-muted hover:text-strong"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={() => onApply(draft)}
          className="h-8 rounded-full bg-contrast px-[15px] text-xs font-medium text-white transition-transform active:scale-95"
        >
          Apply
        </button>
      </div>
    </>
  );
}

const yTicks = [120, 40, 0];

export function RequestsByModel() {
  const [active, setActive] = useState(DEFAULT_ACTIVE);
  const [options, setOptions] = useState<ChartOptions>(DEFAULT_OPTIONS);
  const shownSeries = series.filter((s) => options.visible[s.key]);
  const totalOf = (d: Day) => shownSeries.reduce((sum, s) => sum + d[s.key], 0);
  const avg = Math.round(requestsByDay.reduce((s, d) => s + totalOf(d), 0) / requestsByDay.length);
  const focusSeries = shownSeries[0];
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
            {options.showLimit && (
              <li className="flex items-center gap-1.5">
                <span className="hatch size-2.5 rounded-[3px]" />
                Unused limit
              </li>
            )}
            {shownSeries.map((s) => (
              <li key={s.key} className="flex items-center gap-2">
                <span className="size-2.5 rounded-[3px]" style={{ background: s.color }} />
                {s.label}
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <Popover
              align="end"
              width={300}
              offset={12}
              role="dialog"
              trigger={(props, open) => (
                <button type="button" aria-label="Filter chart" {...props} className={`${chartButton} ${open ? "bg-neutral-weak" : ""}`}>
                  <Icon icon={PreferenceHorizontalIcon} size={20} />
                </button>
              )}
            >
              {(close) => (
                <ChartFilter
                  value={options}
                  onApply={(v) => {
                    setOptions(v);
                    close();
                  }}
                />
              )}
            </Popover>
            <Popover
              align="end"
              width={240}
              offset={12}
              className="p-[7px]"
              trigger={(props, open) => (
                <button type="button" aria-label="More options" {...props} className={`${chartButton} ${open ? "bg-neutral-weak" : ""}`}>
                  <Icon icon={MoreHorizontalIcon} size={20} />
                </button>
              )}
            >
              {(close) => (
                <>
                  <MenuItem
                    icon={File02Icon}
                    onClick={() => {
                      downloadCsv();
                      close();
                    }}
                  >
                    Export as CSV
                  </MenuItem>
                  <MenuItem icon={Image01Icon} onClick={close}>
                    Export as PNG
                  </MenuItem>
                  <MenuItem icon={Notification03Icon} onClick={close}>
                    Set usage alert
                  </MenuItem>
                  <MenuDivider />
                  <MenuItem icon={LinkSquare02Icon} onClick={close}>
                    Open in Usage
                  </MenuItem>
                  <p className="px-2 pb-1.5 pt-0.5 text-xs leading-[18px] text-soft">Opens the Usage page</p>
                </>
              )}
            </Popover>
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
                      className={`relative block h-full w-10 overflow-hidden rounded-xl ${options.showLimit ? "hatch" : ""}`}
                    >
                      <GrowY
                        delay={0.35 + i * 0.07}
                        className="absolute inset-x-0 bottom-0 flex flex-col-reverse bg-surface transition-[height] duration-300 ease-out"
                        style={{ height: total ? px(total) + GAP : 0, gap: GAP, paddingBottom: total ? GAP : 0 }}
                      >
                        {shownSeries.map((s, si) => (
                          <span
                            key={s.key}
                            className={`block transition-[height] duration-300 ease-out ${
                              si === shownSeries.length - 1 ? "rounded-t-full" : ""
                            }`}
                            style={{ height: Math.max(px(d[s.key]) - GAP, 2), background: s.color }}
                          />
                        ))}
                      </GrowY>
                    </span>
                  </button>
                );
              })}
            </div>

            {options.showAvg && shownSeries.length > 0 && (
              <>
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

              </>
            )}

            {focusSeries && (
              <>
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
                {activeDay.day}, {activeDay.date} · {focusSeries.label}
              </p>
              <p className="flex items-baseline gap-1.5">
                <span className="text-xl font-medium leading-6 text-strong">
                  {(activeDay[focusSeries.key] * 1000).toLocaleString("en-US")}
                </span>
                <span className="text-xs leading-[18px] text-muted">requests</span>
              </p>
            </motion.div>
              </>
            )}
          </div>

          {/* X labels */}
          <div className="mt-[9px] grid grid-cols-7 text-center text-xs leading-[18px]">
            {requestsByDay.map((d, i) => (
              <div key={d.day} className={i === active ? "font-medium text-strong" : ""}>
                <p className={i === active ? "" : "text-soft"}>{d.day}</p>
                {options.showTotals && <p className={i === active ? "" : "text-muted"}>{totalOf(d)}K</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
