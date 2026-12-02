"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DateRangeButton } from "@/components/layout/DateRangeButton";
import { FadeIn } from "@/components/ui/motion";
import { Toggle } from "@/components/ui/overlay";
import { allStatusCodes, fmtTime, logRows, makeRandomRow, sources, TOTAL_ERRORS, TOTAL_REQUESTS, type LogRow } from "@/data/logs";
import { LogDrawer } from "./LogDrawer";
import { LogsSummary } from "./LogsSummary";
import { defaultColumns, LogsTable } from "./LogsTable";
import { ColumnsPopover, ErrorsOnlyToggle, ExportLogsPopover, SearchBox, SelectFilter, StatusFilter } from "./LogsToolbar";

const logRanges = [
  { id: "1h", label: "Last hour" },
  { id: "24h", label: "Last 24 hours" },
  { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" },
];

const modelOptions = [
  { value: "all", label: "All" },
  { value: "pro", label: "Orbit Pro" },
  { value: "fast", label: "Orbit Fast" },
  { value: "vision", label: "Orbit Vision" },
];
const sourceOptions = [{ value: "all", label: "All" }, ...Object.entries(sources).map(([value, s]) => ({ value, label: s.label }))];
const latencyOptions = [
  { value: "any", label: "Any" },
  { value: "fast", label: "< 500 ms" },
  { value: "mid", label: "500 ms – 2 s" },
  { value: "slow", label: "> 2 s" },
];

const LIVE_INTERVAL = 4000;

export function LogsView() {
  const [rows, setRows] = useState<LogRow[]>(logRows);
  const [query, setQuery] = useState("");
  const [statuses, setStatuses] = useState<Set<number>>(() => new Set(allStatusCodes));
  const [model, setModel] = useState("all");
  const [source, setSource] = useState("all");
  const [latency, setLatency] = useState("any");
  const [errorsOnly, setErrorsOnly] = useState(false);
  const [columns, setColumns] = useState(defaultColumns);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [live, setLive] = useState(true);
  const [pending, setPending] = useState<LogRow[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const counter = useRef(0);
  const seed = useRef(1);

  // Live tail: request baru masuk berkala. Saat di-pause, ditampung dulu.
  useEffect(() => {
    const id = setInterval(() => {
      seed.current = (seed.current * 9301 + 49297) % 233280;
      const rnd = () => {
        seed.current = (seed.current * 9301 + 49297) % 233280;
        return seed.current / 233280;
      };
      const burst = live ? 1 : 3 + Math.floor(rnd() * 8);
      const fresh: LogRow[] = [];
      for (let i = 0; i < burst; i++) {
        const last = (live ? rows[0] : pending[0] ?? rows[0]).time;
        const [h, m, s] = last.split(":");
        const ms = (+h * 3600 + +m * 60 + parseFloat(s)) * 1000 + 800 + rnd() * 2500;
        fresh.unshift({ ...makeRandomRow(rnd, ms, 5000 + counter.current++), time: fmtTime(ms) });
      }
      if (live) setRows((r) => [...fresh, ...r].slice(0, 400));
      else setPending((p) => [...fresh, ...p]);
    }, LIVE_INTERVAL);
    return () => clearInterval(id);
  }, [live, rows, pending]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (errorsOnly && r.status < 400) return false;
      if (!statuses.has(r.status)) return false;
      if (model !== "all" && r.model !== model) return false;
      if (source !== "all" && r.source !== source) return false;
      if (latency === "fast" && r.latencyMs >= 500) return false;
      if (latency === "mid" && (r.latencyMs < 500 || r.latencyMs > 2000)) return false;
      if (latency === "slow" && r.latencyMs <= 2000) return false;
      if (q && ![r.id, r.endpoint, sources[r.source].label, r.model, String(r.status), r.userId].some((v) => v.toLowerCase().includes(q)))
        return false;
      return true;
    });
  }, [rows, query, statuses, model, source, latency, errorsOnly]);

  const filtersActive =
    !!query || errorsOnly || statuses.size !== allStatusCodes.length || model !== "all" || source !== "all" || latency !== "any";
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(safePage * pageSize, safePage * pageSize + pageSize);
  const from = safePage * pageSize + 1;
  const to = safePage * pageSize + visible.length;
  const totalLabel = errorsOnly && !query && model === "all" && source === "all" && latency === "any"
    ? `Showing ${from}–${to} of ${TOTAL_ERRORS} errors`
    : filtersActive
      ? `Showing ${from}–${to} of ${filtered.length} matching`
      : `Showing ${from}–${to} of ${TOTAL_REQUESTS.toLocaleString("en-US")}`;

  const openIndex = openId ? filtered.findIndex((r) => r.id === openId) : -1;
  const openRow = openIndex >= 0 ? filtered[openIndex] : null;
  const resetPage = <T,>(fn: (v: T) => void) => (v: T) => {
    fn(v);
    setPage(0);
  };
  const clearAll = () => {
    setQuery("");
    setStatuses(new Set(allStatusCodes));
    setModel("all");
    setSource("all");
    setLatency("any");
    setErrorsOnly(false);
    setPage(0);
  };
  const resume = () => {
    setRows((r) => [...pending, ...r].slice(0, 400));
    setPending([]);
    setLive(true);
    setPage(0);
  };

  return (
    <>
      <FadeIn index={0}>
        <header className="relative z-20 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-[28px] font-medium leading-9 tracking-[-0.32px] sm:text-[32px] sm:leading-10">Logs</h1>
            <p className="mt-0.5 text-sm leading-[22px] text-muted">Every API request in Orbit AI · Production</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div
              className={`flex h-11 items-center gap-3 rounded-full border bg-surface px-[15px] transition-colors ${
                live ? "border-stroke" : "border-2 border-brand px-[14px]"
              }`}
            >
              <span className="flex items-center gap-2 text-sm font-medium text-strong">
                {live && (
                  <span className="relative flex size-2">
                    <span className="absolute inset-0 animate-ping rounded-full bg-emerald opacity-60 motion-reduce:hidden" />
                    <span className="relative size-2 rounded-full bg-emerald" />
                  </span>
                )}
                {live ? "Live" : "Paused"}
              </span>
              <Toggle tone="success" checked={live} onChange={(v) => (v ? resume() : setLive(false))} label="Live tail" />
            </div>
            <ExportLogsPopover allRows={rows} filteredRows={filtered} />
            <DateRangeButton options={logRanges} defaultId="24h" />
          </div>
        </header>
      </FadeIn>

      <div className="mt-6 flex flex-col gap-4">
        <FadeIn index={1}>
          <LogsSummary />
        </FadeIn>

        <FadeIn index={2} className="relative z-10">
          <div className="flex flex-wrap items-center gap-3">
            <SearchBox value={query} onChange={resetPage(setQuery)} />
            <StatusFilter value={statuses} onApply={resetPage(setStatuses)} />
            <SelectFilter label="Model" value={model} options={modelOptions} onChange={resetPage(setModel)} />
            <SelectFilter label="Source" value={source} options={sourceOptions} onChange={resetPage(setSource)} />
            <SelectFilter label="Latency" value={latency} options={latencyOptions} onChange={resetPage(setLatency)} />
            <div className="ml-auto flex items-center gap-2">
              <ErrorsOnlyToggle value={errorsOnly} onChange={resetPage(setErrorsOnly)} />
              <ColumnsPopover value={columns} onChange={setColumns} />
            </div>
          </div>
        </FadeIn>

        <FadeIn index={3}>
          <LogsTable
            rows={visible}
            columns={columns.filter((c) => c.on).map((c) => c.id)}
            page={safePage}
            pageSize={pageSize}
            pageCount={pageCount}
            totalLabel={totalLabel}
            onPage={setPage}
            onPageSize={(n) => {
              setPageSize(n);
              setPage(0);
            }}
            onOpen={(r) => setOpenId(r.id)}
            emptyQuery={filtered.length === 0 ? query : null}
            onClearSearch={clearAll}
            pausedCount={live ? null : pending.length}
            onResume={resume}
          />
        </FadeIn>
      </div>

      <LogDrawer
        row={openRow}
        onClose={() => setOpenId(null)}
        onPrev={openIndex > 0 ? () => setOpenId(filtered[openIndex - 1].id) : undefined}
        onNext={openIndex >= 0 && openIndex < filtered.length - 1 ? () => setOpenId(filtered[openIndex + 1].id) : undefined}
      />
    </>
  );
}
