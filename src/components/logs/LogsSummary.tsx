"use client";

import { useState } from "react";
import { CountUp, GrowY } from "@/components/ui/motion";
import { Card } from "@/components/ui/primitives";
import { HOURLY_LIMIT, hourly, TOTAL_ERRORS, TOTAL_REQUESTS } from "@/data/logs";

const PLOT_H = 80;
const CURRENT = hourly.length - 1; // 14:00
const px = (v: number) => (v / HOURLY_LIMIT) * PLOT_H;
const avg = Math.round(hourly.reduce((s, h) => s + h.total, 0) / hourly.length);
const k = (v: number) => `${(v / 1000).toFixed(1)}K`;
// pill memakai pembulatan ke bawah (4,562 → "4.5K"), seperti di desain
const kFloor = (v: number) => `${(Math.floor(v / 100) / 10).toFixed(1)}K`;
const spikeIndex = hourly.findIndex((h) => h.spike);
const xLabels = new Set([0, 6, 12, 18, CURRENT]);

const series = [
  { key: "pro", label: "Orbit Pro", color: "var(--color-brand)" },
  { key: "fast", label: "Orbit Fast", color: "var(--color-lime)" },
  { key: "vision", label: "Orbit Vision", color: "var(--color-contrast)" },
] as const;

export function LogsSummary() {
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? CURRENT;
  const h = hourly[active];
  const center = ((active + 0.5) / hourly.length) * 100;

  return (
    <Card className="flex min-w-0 flex-col gap-6 px-6 py-[22px] lg:flex-row lg:gap-8">
      {/* Angka ringkas */}
      <div className="shrink-0 lg:w-[220px] lg:border-r lg:border-stroke-soft">
        <p className="text-sm font-medium leading-5 text-strong">Last 24 hours</p>
        <dl className="mt-[13px] grid grid-cols-3 gap-4 lg:grid-cols-1 lg:gap-[11px]">
          {(
            [
              [TOTAL_REQUESTS.toLocaleString("en-US"), "requests", "text-strong"],
              [String(TOTAL_ERRORS), `errors · ${((TOTAL_ERRORS / TOTAL_REQUESTS) * 100).toFixed(1)}%`, "text-danger"],
              ["1.42 s", "p95 latency", "text-strong"],
            ] as const
          ).map(([v, l, c], i) => (
            <div key={l} className="flex flex-col gap-0.5 lg:flex-row lg:items-baseline lg:gap-0">
              <dt className={`text-2xl font-medium leading-[29px] tracking-[-0.24px] lg:w-[92px] ${c}`}>
                <CountUp value={v} delay={0.2 + i * 0.06} />
              </dt>
              <dd className="text-xs leading-[18px] text-muted">{l}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Histogram */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div>
            <p className="text-sm font-medium leading-5 text-strong">Requests per hour</p>
            <p className="text-xs leading-[18px] text-muted">Stacked by model vs 5K hourly share of the daily limit</p>
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs leading-[18px] text-muted">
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
            <li className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-red" />
              Error spike
            </li>
          </ul>
        </div>

        <div className="-mx-6 -mt-2 overflow-x-auto px-6 pt-8 lg:overflow-visible">
          <div className="relative mt-0 min-w-[600px] pl-7">
            <div className="relative" style={{ height: PLOT_H }} onMouseLeave={() => setHovered(null)}>
              <span className="absolute -left-7 -top-[9px] text-xs leading-[18px] text-soft">5K</span>
              <span className="absolute -left-5 bottom-[-9px] text-xs leading-[18px] text-soft">0</span>
              <span className="absolute inset-x-0 bottom-0 border-t border-stroke" />

              <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${hourly.length}, minmax(0, 1fr))` }}>
                {hourly.map((b, i) => {
                  const isActive = i === active;
                  return (
                    <button
                      key={b.label}
                      type="button"
                      onMouseEnter={() => setHovered(i)}
                      onFocus={() => setHovered(i)}
                      onBlur={() => setHovered(null)}
                      aria-label={`${b.label}: ${b.total.toLocaleString("en-US")} requests`}
                      className="relative flex justify-center outline-none"
                    >
                      <span
                        className={`hatch relative block h-full w-[22px] overflow-hidden rounded-lg transition-[outline-color] ${
                          isActive ? "outline-2 outline-offset-2 outline-brand" : "outline-0 outline-transparent"
                        }`}
                        style={{ outlineStyle: "solid" }}
                      >
                        <GrowY
                          delay={0.2 + i * 0.025}
                          className="absolute inset-x-0 bottom-0 flex flex-col-reverse gap-[2px] bg-surface pb-[2px]"
                          style={{ height: px(b.total) + 2 }}
                        >
                          {series.map((s, si) => (
                            <span
                              key={s.key}
                              className={`block shrink-0 ${si === series.length - 1 ? "rounded-t-[6px]" : ""}`}
                              style={{ height: Math.max(px(b[s.key]) - 2, 2), background: s.color }}
                            />
                          ))}
                        </GrowY>
                      </span>
                      {b.spike && (
                        <span className="absolute -top-2.5 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-red" aria-hidden />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Garis rata-rata */}
              <div
                className="pointer-events-none absolute inset-x-0 border-t-[1.5px] border-dashed border-contrast"
                style={{ top: PLOT_H - px(avg) }}
              />
              <span
                className="pointer-events-none absolute -left-[38px] -translate-y-1/2 rounded-full border border-contrast bg-surface px-2 py-[3px] text-xs font-medium leading-4 text-strong"
                style={{ top: PLOT_H - px(avg) }}
              >
                Avg {k(avg)}
              </span>

              {hovered === null ? (
                <>
                  <span
                    className="pointer-events-none absolute -top-[30px] -translate-x-[80%] whitespace-nowrap rounded-full bg-danger-weak px-2 py-[3px] text-xs font-medium leading-4 text-danger"
                    style={{ left: `${((spikeIndex + 0.5) / hourly.length) * 100}%` }}
                  >
                    429 spike · {hourly[spikeIndex].label}
                  </span>
                  <span
                    className="pointer-events-none absolute -top-[30px] -translate-x-[60%] whitespace-nowrap rounded-full bg-contrast px-2.5 py-1 text-xs font-medium leading-4 text-white"
                    style={{ left: `${center}%` }}
                  >
                    {kFloor(h.total)} of 5K
                  </span>
                </>
              ) : (
                <div
                  className="pointer-events-none absolute -top-2 z-10 w-[240px] rounded-xl border border-stroke-soft bg-surface p-3 shadow-e3"
                  style={active >= 12 ? { right: `calc(${100 - center}% + 20px)` } : { left: `calc(${center}% + 20px)` }}
                >
                  <p className="text-xs leading-[18px] text-muted">
                    Nov {h.hour > 14 ? 2 : 3}, {h.label} – {String((h.hour + 1) % 24).padStart(2, "0")}:00
                  </p>
                  <p className="flex items-baseline gap-1.5">
                    <span className="text-xl font-medium leading-7 text-strong">{h.total.toLocaleString("en-US")}</span>
                    <span className="text-xs text-muted">requests</span>
                  </p>
                  <div className="mt-1 flex flex-col gap-0.5 border-t border-stroke-soft pt-1.5">
                    {series.map((s) => (
                      <div key={s.key} className="flex items-center gap-1.5 text-xs leading-[18px] text-strong">
                        <span className="size-2 rounded-[2px]" style={{ background: s.color }} />
                        <span className="flex-1">{s.label}</span>
                        <span className="font-medium">{h[s.key].toLocaleString("en-US")}</span>
                      </div>
                    ))}
                  </div>
                  <p
                    className={`mt-2 rounded-md px-2 py-1 text-xs font-medium leading-4 ${
                      h.spike ? "bg-danger-weak text-danger" : "bg-neutral-weak text-muted"
                    }`}
                  >
                    {h.errors} errors · {((h.errors / h.total) * 100).toFixed(1)}%{h.spike ? " · mostly 429" : ""}
                  </p>
                </div>
              )}
            </div>

            <div className="relative mt-2.5 h-[18px] text-xs leading-[18px]">
              {hourly.map((b, i) =>
                xLabels.has(i) ? (
                  <span
                    key={b.label}
                    className={`absolute -translate-x-1/2 ${i === active ? "font-medium text-strong" : "text-soft"}`}
                    style={{ left: `${((i + 0.5) / hourly.length) * 100}%` }}
                  >
                    {b.label}
                  </span>
                ) : null,
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
