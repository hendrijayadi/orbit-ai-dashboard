"use client";

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp02Icon,
  ChartIncreaseIcon,
  HeadphonesIcon,
  Key01Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { Popover } from "@/components/ui/overlay";
import { Card, Icon } from "@/components/ui/primitives";
import { sources, statusLabel, type LogRow, type SourceId } from "@/data/logs";

/* ------------------------------------------------------------------ */
/* Kolom                                                               */
/* ------------------------------------------------------------------ */

export type ColumnId =
  | "time"
  | "status"
  | "source"
  | "model"
  | "endpoint"
  | "tokens"
  | "latency"
  | "cost"
  | "requestId"
  | "userId"
  | "region";

export const columnLabels: Record<ColumnId, string> = {
  time: "Time",
  status: "Status",
  source: "Source",
  model: "Model",
  endpoint: "Endpoint",
  tokens: "Tokens in → out",
  latency: "Latency",
  cost: "Cost",
  requestId: "Request ID",
  userId: "User ID",
  region: "Region",
};

export const defaultColumns: { id: ColumnId; on: boolean }[] = [
  { id: "time", on: true },
  { id: "status", on: true },
  { id: "source", on: true },
  { id: "model", on: true },
  { id: "endpoint", on: true },
  { id: "tokens", on: true },
  { id: "latency", on: true },
  { id: "cost", on: true },
  { id: "requestId", on: false },
  { id: "userId", on: false },
  { id: "region", on: false },
];

const rightAligned = new Set<ColumnId>(["tokens", "latency", "cost"]);

const sourceStyle: Record<SourceId, { icon: IconSvgElement; tile: string }> = {
  "support-agent": { icon: HeadphonesIcon, tile: "bg-brand-weak text-brand" },
  "sales-agent": { icon: ChartIncreaseIcon, tile: "bg-lime-weak text-lime-strong" },
  "research-agent": { icon: Search01Icon, tile: "bg-neutral-weak text-strong" },
  "prod-backend": { icon: Key01Icon, tile: "bg-neutral-weak text-strong" },
  "support-widget": { icon: Key01Icon, tile: "bg-neutral-weak text-strong" },
  staging: { icon: Key01Icon, tile: "bg-neutral-weak text-strong" },
};

const modelStyle = {
  pro: { label: "Orbit Pro", color: "var(--color-brand)" },
  fast: { label: "Orbit Fast", color: "var(--color-lime)" },
  vision: { label: "Orbit Vision", color: "var(--color-contrast)" },
};

export function StatusBadge({ status }: { status: number }) {
  const tone =
    status < 300 ? "bg-success-weak text-success" : status < 500 ? "bg-warning-weak text-warning" : "bg-danger-weak text-danger";
  return (
    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium leading-4 ${tone}`}>
      {statusLabel[status] ?? status}
    </span>
  );
}

export const fmtLatency = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(ms >= 10000 ? 1 : 2)} s` : `${ms} ms`);
export const fmtNum = (n: number) => n.toLocaleString("en-US");

export function SourceCell({ source }: { source: SourceId }) {
  const s = sourceStyle[source];
  return (
    <span className="flex items-center gap-2.5">
      <span className={`flex size-[22px] shrink-0 items-center justify-center rounded-full ${s.tile}`}>
        <Icon icon={s.icon} size={12} />
      </span>
      <span className="truncate font-medium text-strong">{sources[source].label}</span>
    </span>
  );
}

export function ModelCell({ model }: { model: LogRow["model"] }) {
  return (
    <span className="flex items-center gap-2">
      <span className="size-2 shrink-0 rounded-[2px]" style={{ background: modelStyle[model].color }} />
      <span className="text-strong">{modelStyle[model].label}</span>
    </span>
  );
}

function cell(id: ColumnId, r: LogRow): ReactNode {
  switch (id) {
    case "time":
      return <span className="tabular-nums text-muted">{r.time}</span>;
    case "status":
      return <StatusBadge status={r.status} />;
    case "source":
      return <SourceCell source={r.source} />;
    case "model":
      return <ModelCell model={r.model} />;
    case "endpoint":
      return <span className="text-muted">{r.endpoint}</span>;
    case "tokens":
      return (
        <span className={`tabular-nums ${r.tokensIn + r.tokensOut === 0 ? "text-soft" : "text-strong"}`}>
          {fmtNum(r.tokensIn)} → {fmtNum(r.tokensOut)}
        </span>
      );
    case "latency":
      return (
        <span className={`tabular-nums ${r.latencyMs >= 2000 ? "font-medium text-danger" : "text-strong"}`}>
          {fmtLatency(r.latencyMs)}
        </span>
      );
    case "cost":
      return <span className="tabular-nums text-strong">${r.cost.toFixed(4)}</span>;
    case "requestId":
      return <span className="font-mono text-[11px] text-muted">{r.id}</span>;
    case "userId":
      return <span className="text-muted">{r.userId}</span>;
    case "region":
      return <span className="text-muted">{r.region}</span>;
  }
}

/* ------------------------------------------------------------------ */
/* Tabel                                                               */
/* ------------------------------------------------------------------ */

export function LogsTable({
  rows,
  columns,
  page,
  pageSize,
  totalLabel,
  pageCount,
  onPage,
  onPageSize,
  onOpen,
  emptyQuery,
  onClearSearch,
  pausedCount,
  onResume,
}: {
  rows: LogRow[];
  columns: ColumnId[];
  page: number;
  pageSize: number;
  totalLabel: string;
  pageCount: number;
  onPage: (p: number) => void;
  onPageSize: (n: number) => void;
  onOpen: (row: LogRow) => void;
  emptyQuery: string | null;
  onClearSearch: () => void;
  pausedCount: number | null;
  onResume: () => void;
}) {
  const navBtn =
    "flex size-9 items-center justify-center rounded-full border border-stroke bg-surface text-strong transition-colors hover:bg-neutral-weak disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <Card className="relative min-w-0 overflow-hidden">
      <AnimatePresence>
        {pausedCount !== null && pausedCount > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute left-1/2 top-[60px] z-10 flex -translate-x-1/2 items-center gap-3 rounded-full bg-contrast py-1 pl-3.5 pr-1 text-xs font-medium text-white shadow-e4"
            role="status"
          >
            <Icon icon={ArrowUp02Icon} size={14} />
            <span className="tabular-nums">{fmtNum(pausedCount)} new requests since paused</span>
            <button
              type="button"
              onClick={onResume}
              className="rounded-full bg-lime px-3 py-1 text-xs font-medium text-strong transition-transform active:scale-95"
            >
              Resume
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-xs leading-[18px]">
          <thead className="border-b border-stroke-soft">
            <tr>
              {columns.map((c) => (
                <th
                  key={c}
                  scope="col"
                  className={`h-[52px] whitespace-nowrap px-3 pt-1 font-medium uppercase text-soft first:pl-6 ${rightAligned.has(c) ? "text-right" : "text-left"}`}
                >
                  {columnLabels[c]}
                </th>
              ))}
              <th className="w-12 pr-6" aria-label="Open" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.id}
                tabIndex={0}
                onClick={() => onOpen(r)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onOpen(r);
                  }
                }}
                className="h-12 cursor-pointer border-b border-stroke-soft outline-none transition-colors hover:bg-neutral-weak focus-visible:bg-brand-subtle"
              >
                {columns.map((c) => (
                  <td key={c} className={`whitespace-nowrap px-3 first:pl-6 ${rightAligned.has(c) ? "text-right" : ""}`}>
                    {cell(c, r)}
                  </td>
                ))}
                <td className="pr-6 text-right text-muted">
                  <Icon icon={ArrowRight01Icon} size={16} className="inline" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {emptyQuery !== null && rows.length === 0 && (
          <div className="flex min-h-[480px] flex-col items-center justify-center px-6 py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-neutral-weak text-strong">
              <Icon icon={Search01Icon} size={22} />
            </span>
            <p className="mt-4 text-base font-medium leading-6 text-strong">
              {emptyQuery ? <>No requests match “{emptyQuery}”</> : "No requests match these filters"}
            </p>
            <p className="mt-1 text-xs leading-[18px] text-muted">
              Try a request ID, prompt text or error message, or widen the time range.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={onClearSearch}
                className="h-10 rounded-full border border-stroke px-5 text-xs font-medium text-strong hover:bg-neutral-weak"
              >
                {emptyQuery ? "Clear search" : "Clear filters"}
              </button>
              <button type="button" onClick={onClearSearch} className="h-10 rounded-full bg-contrast px-5 text-xs font-medium text-white">
                Search last 7 days
              </button>
            </div>
          </div>
        )}
      </div>

      {rows.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-[13px]">
          <span className="text-xs leading-[18px] text-muted">{totalLabel}</span>
          <div className="flex items-center gap-3">
            <Popover
              align="end"
              side="top"
              width={150}
              className="p-[5px]"
              trigger={(props) => (
                <button type="button" {...props} className="flex h-9 items-center gap-1.5 rounded-full border border-stroke px-3 text-xs text-strong hover:bg-neutral-weak">
                  {pageSize} per page
                  <Icon icon={ArrowRight01Icon} size={14} className="rotate-90" />
                </button>
              )}
            >
              {(close) =>
                [10, 25, 50].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="menuitemradio"
                    aria-checked={n === pageSize}
                    onClick={() => {
                      onPageSize(n);
                      close();
                    }}
                    className={`block h-9 w-full rounded-md px-3 text-left text-xs ${n === pageSize ? "bg-neutral-soft font-medium" : "hover:bg-neutral-weak"}`}
                  >
                    {n} per page
                  </button>
                ))
              }
            </Popover>
            <div className="flex gap-1">
              <button type="button" aria-label="Previous page" disabled={page === 0} onClick={() => onPage(page - 1)} className={navBtn}>
                <Icon icon={ArrowLeft01Icon} size={18} />
              </button>
              <button type="button" aria-label="Next page" disabled={page >= pageCount - 1} onClick={() => onPage(page + 1)} className={navBtn}>
                <Icon icon={ArrowRight01Icon} size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
