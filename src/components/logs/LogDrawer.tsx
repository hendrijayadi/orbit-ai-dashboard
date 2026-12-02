"use client";

import {
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  Cancel01Icon,
  Copy01Icon,
  SourceCodeSquareIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { useState } from "react";
import { Drawer } from "@/components/ui/overlay";
import { Icon } from "@/components/ui/primitives";
import { errorTitles, type LogRow } from "@/data/logs";
import { fmtLatency, fmtNum, ModelCell, SourceCell, StatusBadge } from "./LogsTable";

const tabs = ["Overview", "Request", "Response", "Trace"] as const;
type Tab = (typeof tabs)[number];

/** Pecahan latency (gateway → queue → model → tool) untuk satu request. */
function breakdown(r: LogRow) {
  const gateway = 4;
  const queue = r.status === 429 ? Math.max(r.latencyMs - gateway, 1) : 18;
  if (r.status === 429) return [{ label: "Gateway", ms: gateway, color: "var(--color-contrast)" }, { label: "Rate limiter", ms: queue, color: "var(--color-orange)" }];
  const tool = r.endpoint.startsWith("tools.") ? Math.max(r.latencyMs - 1160 - gateway - queue, 0) : 0;
  const model = Math.max(r.latencyMs - gateway - queue - tool, 1);
  return [
    { label: "Gateway", ms: gateway, color: "var(--color-contrast)" },
    { label: "Queue", ms: queue, color: "var(--color-soft)" },
    { label: "Model", ms: model, color: "var(--color-brand)" },
    ...(tool ? [{ label: `Tool · ${r.endpoint.replace("tools.", "")}`, ms: tool, color: "var(--color-red)" }] : []),
  ];
}

function responseJson(r: LogRow) {
  const err = errorTitles[r.status];
  if (err)
    return {
      error: {
        type: err.type,
        ...(r.endpoint.startsWith("tools.") ? { tool: r.endpoint.replace("tools.", "") } : {}),
        message: err.detail(r),
      },
    };
  return {
    id: r.id,
    model: r.model === "pro" ? "orbit-pro" : r.model === "fast" ? "orbit-fast" : "orbit-vision",
    usage: { input_tokens: r.tokensIn, output_tokens: r.tokensOut },
    stop_reason: "end_turn",
  };
}

function requestJson(r: LogRow) {
  return {
    model: r.model === "pro" ? "orbit-pro" : r.model === "fast" ? "orbit-fast" : "orbit-vision",
    endpoint: r.endpoint,
    max_tokens: 1024,
    messages: [{ role: "user", content: "[prompt hidden in demo]" }],
    metadata: { user_id: r.userId, region: r.region },
  };
}

export function LogDrawer({
  row,
  onClose,
  onPrev,
  onNext,
}: {
  row: LogRow | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  return (
    <Drawer open={row !== null} onClose={onClose} label="Request detail">
      {row && <DrawerBody key={row.id} row={row} onClose={onClose} onPrev={onPrev} onNext={onNext} />}
    </Drawer>
  );
}

function DrawerBody({
  row: r,
  onClose,
  onPrev,
  onNext,
}: {
  row: LogRow;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const [tab, setTab] = useState<Tab>("Overview");
  const [copied, setCopied] = useState<"id" | "curl" | null>(null);
  const err = errorTitles[r.status];
  const parts = breakdown(r);
  const total = parts.reduce((s, p) => s + p.ms, 0);

  const copy = async (what: "id" | "curl", text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* abaikan bila clipboard tidak tersedia */
    }
    setCopied(what);
    setTimeout(() => setCopied(null), 1500);
  };

  const curl = `curl https://api.orbit.ai/v1/${r.endpoint.replace(".", "/")} \\\n  -H "Authorization: Bearer $ORBIT_API_KEY" \\\n  -d '${JSON.stringify(requestJson(r))}'`;
  const iconBtn = "flex size-9 items-center justify-center rounded-full border border-stroke text-strong transition-colors hover:bg-neutral-weak disabled:opacity-40";
  const field = (label: string, value: React.ReactNode, danger = false) => (
    <div>
      <dt className="text-xs font-medium leading-4 text-soft">{label.toUpperCase()}</dt>
      <dd className={`mt-[5px] text-sm leading-5 ${danger ? "text-danger" : "text-strong"}`}>{value}</dd>
    </div>
  );

  return (
    <>
      <header className="px-6 pt-6">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <StatusBadge status={r.status} />
              <h2 className="truncate text-lg font-medium leading-6 text-strong">{err ? err.title : "Completed"}</h2>
            </div>
            <button
              type="button"
              onClick={() => copy("id", r.id)}
              className="mt-2 flex items-center gap-1.5 font-mono text-xs text-muted hover:text-strong"
              aria-label="Copy request ID"
            >
              {r.id}
              <Icon icon={copied === "id" ? Tick02Icon : Copy01Icon} size={13} className={copied === "id" ? "text-emerald" : ""} />
            </button>
          </div>
          <button type="button" aria-label="Previous request" onClick={onPrev} disabled={!onPrev} className={iconBtn}>
            <Icon icon={ArrowUp01Icon} size={18} />
          </button>
          <button type="button" aria-label="Next request" onClick={onNext} disabled={!onNext} className={iconBtn}>
            <Icon icon={ArrowDown01Icon} size={18} />
          </button>
          <button
            type="button"
            data-autofocus
            aria-label="Close"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-full bg-neutral-weak text-strong hover:bg-neutral-soft"
          >
            <Icon icon={Cancel01Icon} size={20} />
          </button>
        </div>
        <div role="tablist" className="-mx-6 mt-[18px] flex gap-6 border-b border-stroke-soft px-6">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`-mb-px border-b-2 pb-2.5 text-sm transition-colors ${
                tab === t ? "border-contrast font-medium text-strong" : "border-transparent text-muted hover:text-strong"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
        {tab === "Overview" && (
          <>
            {err && (
              <div className="mb-6 flex gap-2.5 rounded-xl bg-danger-weak px-4 py-3.5">
                <Icon icon={AlertCircleIcon} size={18} className="mt-px text-red" />
                <div>
                  <p className="text-sm font-medium leading-5 text-danger">{err.title === "Gateway timeout" ? "Tool call timed out" : err.title}</p>
                  <p className="mt-0.5 text-xs leading-[18px] text-danger">{err.detail(r)}</p>
                </div>
              </div>
            )}
            <dl className="grid grid-cols-2 gap-x-6 gap-y-[18px]">
              {field("Time", `Nov 3, ${r.time}`)}
              {field("Source", <SourceCell source={r.source} />)}
              {field("Model", <ModelCell model={r.model} />)}
              {field("Endpoint", r.endpoint)}
              {field("Tokens in → out", `${fmtNum(r.tokensIn)} → ${fmtNum(r.tokensOut)}`)}
              {field("Cost", `$${r.cost.toFixed(4)}`)}
              {field("Region", r.region)}
              {field("Retries", r.status >= 500 ? "2 of 2 used" : "0 of 2 used", r.status >= 500)}
            </dl>

            <div className="mt-6 border-t border-stroke-soft pt-6">
              <div className="flex justify-between">
                <p className="text-sm font-medium text-strong">Latency breakdown</p>
                <p className={`text-sm font-medium ${r.latencyMs >= 2000 ? "text-danger" : "text-strong"}`}>{fmtLatency(r.latencyMs)}</p>
              </div>
              <div className="mt-3 flex h-3 overflow-hidden rounded-full">
                {parts.map((p) => (
                  <span key={p.label} style={{ width: `${Math.max((p.ms / total) * 100, 1)}%`, background: p.color }} />
                ))}
              </div>
              <ul className="mt-3.5 flex flex-col gap-2.5">
                {parts.map((p) => (
                  <li key={p.label} className="flex items-center gap-2.5 text-xs">
                    <span className="size-2 rounded-[2px]" style={{ background: p.color }} />
                    <span className="flex-1 text-strong">{p.label}</span>
                    <span className={p.ms >= 2000 ? "font-medium text-danger" : "text-strong"}>{fmtLatency(p.ms)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-stroke-soft pt-6">
              <p className="text-sm font-medium text-strong">Response</p>
              <pre className="mt-3 whitespace-pre-wrap break-words rounded-xl bg-neutral-weak p-4 font-mono text-xs leading-5 text-muted">
                {JSON.stringify(responseJson(r), null, 2)}
              </pre>
            </div>
          </>
        )}
        {tab === "Request" && (
          <pre className="whitespace-pre-wrap break-words rounded-xl bg-neutral-weak p-4 font-mono text-xs leading-5 text-muted">{JSON.stringify(requestJson(r), null, 2)}</pre>
        )}
        {tab === "Response" && (
          <pre className="whitespace-pre-wrap break-words rounded-xl bg-neutral-weak p-4 font-mono text-xs leading-5 text-muted">{JSON.stringify(responseJson(r), null, 2)}</pre>
        )}
        {tab === "Trace" && (
          <ol className="flex flex-col gap-3">
            {parts.reduce<{ label: string; ms: number; color: string; start: number }[]>((acc, p) => {
              const start = acc.length ? acc[acc.length - 1].start + acc[acc.length - 1].ms : 0;
              return [...acc, { ...p, start }];
            }, []).map((p) => (
              <li key={p.label}>
                <div className="flex justify-between text-xs">
                  <span className="text-strong">{p.label}</span>
                  <span className="text-muted">+{fmtLatency(p.start)} · {fmtLatency(p.ms)}</span>
                </div>
                <div className="relative mt-1.5 h-2 rounded-full bg-neutral-weak">
                  <span
                    className="absolute inset-y-0 rounded-full"
                    style={{ left: `${(p.start / total) * 100}%`, width: `${Math.max((p.ms / total) * 100, 1)}%`, background: p.color }}
                  />
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      <footer className="grid grid-cols-2 gap-3 border-t border-stroke-soft px-6 py-5">
        <button
          type="button"
          onClick={() => copy("curl", curl)}
          className="flex h-12 items-center justify-center gap-2 rounded-full border border-stroke text-sm font-medium text-strong transition-colors hover:bg-neutral-weak"
        >
          <Icon icon={copied === "curl" ? Tick02Icon : Copy01Icon} size={18} />
          {copied === "curl" ? "Copied" : "Copy as cURL"}
        </button>
        <button type="button" className="flex h-12 items-center justify-center gap-2 rounded-full bg-contrast text-sm font-medium text-white transition-opacity hover:opacity-90">
          <Icon icon={SourceCodeSquareIcon} size={18} />
          Replay in Playground
        </button>
      </footer>
    </>
  );
}
