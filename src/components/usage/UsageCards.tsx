"use client";

import {
  Add01Icon,
  Alert02Icon,
  Copy01Icon,
  CubeIcon,
  DashboardSpeed01Icon,
  Key01Icon,
  Notification03Icon,
  Target02Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { useState } from "react";
import { RevealX } from "@/components/ui/motion";
import { Toggle } from "@/components/ui/overlay";
import { Badge, Card, CardHeader, Icon } from "@/components/ui/primitives";
import type { SeriesKey } from "@/data/dashboard";
import { apiKeys, budget, rateLimits, usageModels, usd, type UsageAlert } from "@/data/usage";

const th = "pb-[7px] text-xs font-medium leading-4 text-soft";
const linkButton = "text-xs font-medium leading-4 text-brand hover:underline";

/* ------------------------------------------------------------------ */

export function MonthlyBudgetCard({ amount, onAdjust }: { amount: number; onAdjust: () => void }) {
  const spentPct = Math.round((budget.spent / amount) * 100);
  const projectedPct = Math.round((budget.projected / amount) * 100);
  const over = budget.projected > amount;
  const rows = [
    ["Day of cycle", `${budget.dayOfCycle} of ${budget.daysInCycle}`, false],
    ["Avg. daily spend", usd(budget.avgDaily), false],
    ["Projected by Nov 14", usd(budget.projected, 0), over],
  ] as const;

  return (
    <Card className="flex min-w-0 flex-col px-6 pb-4 pt-[22px]">
      <CardHeader
        icon={Target02Icon}
        tileClassName="rounded-full bg-brand-weak text-brand"
        title="Monthly budget"
        subtitle={`Billing cycle ${budget.cycle}`}
      />
      <p className="mt-6 flex items-baseline gap-3">
        <span className="text-4xl font-medium leading-[48px] tracking-[-0.36px] text-strong">{usd(budget.spent)}</span>
        <span className="text-xs leading-[18px] text-muted">of {usd(amount, 0)}</span>
      </p>

      <div className="relative mt-3">
        <RevealX delay={0.4} className="flex h-4 gap-1">
          <span className="h-full rounded-full bg-brand" style={{ width: `${Math.min(spentPct, 100)}%` }} />
          <span className="hatch h-full flex-1 rounded-full" />
        </RevealX>
        {over && <span className="absolute -top-1.5 right-0 h-7 w-0.5 rounded-[1px] bg-red" aria-hidden />}
      </div>
      <div className="mt-3 flex justify-between text-xs font-medium leading-4">
        <span className="text-strong">Spent {spentPct}%</span>
        <span className={over ? "text-danger" : "text-success"}>Projected {projectedPct}%</span>
      </div>

      <dl className="mt-[19px] flex flex-col gap-2 text-xs">
        {rows.map(([k, v, danger]) => (
          <div key={k} className="flex justify-between">
            <dt className="leading-[18px] text-muted">{k}</dt>
            <dd className={`font-medium leading-4 ${danger ? "text-danger" : "text-strong"}`}>{v}</dd>
          </div>
        ))}
      </dl>

      <button
        type="button"
        onClick={onAdjust}
        className={`mt-auto flex h-[38px] items-center gap-2 rounded-lg px-3 text-left text-xs font-medium leading-4 transition-colors ${
          over ? "bg-danger-weak text-danger hover:bg-[#ffdfe4]" : "bg-success-weak text-success hover:bg-[#d0f5e6]"
        }`}
      >
        <Icon icon={over ? Alert02Icon : Tick02Icon} size={16} className={over ? "text-red" : "text-emerald"} />
        <span className="flex-1">
          {over ? `Forecast passes ${usd(amount, 0)} on ${budget.passesOn}` : `Forecast ${usd(budget.projected, 0)} stays within budget`}
        </span>
        Adjust →
      </button>
    </Card>
  );
}

/* ------------------------------------------------------------------ */

const fmtM = (v: number) => `${v.toFixed(1)}M`;

export function BreakdownCard({ visible }: { visible: Set<SeriesKey> }) {
  const rows = usageModels.filter((m) => visible.has(m.key)).sort((a, b) => b.spend - a.spend);
  const total = {
    requests: rows.reduce((s, r) => s + r.requests, 0),
    input: rows.reduce((s, r) => s + r.inputTokens, 0),
    output: rows.reduce((s, r) => s + r.outputTokens, 0),
    spend: rows.reduce((s, r) => s + r.spend, 0),
  };
  return (
    <Card className="min-w-0 px-6 pb-3 pt-[22px]">
      <CardHeader
        icon={CubeIcon}
        tileClassName="rounded-full bg-brand-weak text-brand"
        title="Breakdown by model"
        subtitle="Last 7 days, sorted by spend"
      />
      <div className="-mx-6 mt-6 overflow-x-auto px-6">
        <table className="w-full min-w-[640px] text-right">
          <thead className="border-b border-stroke-soft">
            <tr>
              <th className={`${th} text-left`}>MODEL</th>
              <th className={th}>REQUESTS</th>
              <th className={th}>INPUT TOKENS</th>
              <th className={th}>OUTPUT TOKENS</th>
              <th className={th}>SPEND</th>
              <th className={`${th} w-[90px]`}>SHARE</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => {
              const share = total.spend ? (m.spend / total.spend) * 100 : 0;
              return (
                <tr key={m.key} className="h-[46px] border-b border-stroke-soft text-sm leading-[22px] text-strong">
                  <td className="text-left font-medium">
                    <span className="flex items-center gap-2.5">
                      <span className="size-2.5 rounded-[3px]" style={{ background: m.color }} />
                      {m.label}
                    </span>
                  </td>
                  <td>{m.requests}K</td>
                  <td>{fmtM(m.inputTokens)}</td>
                  <td>{fmtM(m.outputTokens)}</td>
                  <td className="font-medium">{usd(m.spend)}</td>
                  <td>
                    <span className="flex items-center justify-end gap-[5px] text-xs text-muted">
                      <span className="relative h-1.5 w-6 rounded-[3px] bg-stroke-soft">
                        <span className="absolute inset-y-0 left-0 rounded-[3px]" style={{ width: `${Math.max(share * 0.24, 3)}px`, background: m.color }} />
                      </span>
                      <span className="w-[34px]">{share.toFixed(1)}%</span>
                    </span>
                  </td>
                </tr>
              );
            })}
            <tr className="h-[46px] text-sm font-medium leading-5 text-strong">
              <td className="text-left">Total</td>
              <td>{total.requests}K</td>
              <td>{fmtM(total.input)}</td>
              <td>{fmtM(total.output)}</td>
              <td>{usd(total.spend)}</td>
              <td className="text-xs">100%</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */

export function RateLimitsCard({
  pending,
  onRequest,
}: {
  pending: Partial<Record<SeriesKey, number>>;
  onRequest: () => void;
}) {
  return (
    <Card className="flex min-w-0 flex-col px-6 pb-3.5 pt-[22px]">
      <CardHeader
        icon={DashboardSpeed01Icon}
        tileClassName="rounded-full bg-warning-weak text-orange"
        title="Rate limits"
        subtitle="Peak requests per minute, last 7 days"
      />
      <div className="mt-[29px] flex flex-col gap-[22px]">
        {rateLimits.map((r, i) => {
          const pct = Math.round((r.peak / r.limit) * 100);
          const near = pct >= 85;
          return (
            <div key={r.key}>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium leading-5 text-strong">{r.label}</span>
                {near && <Badge tone="danger" className="px-2 py-0.5">Near limit</Badge>}
                {pending[r.key] && (
                  <Badge tone="brand" className="px-2 py-0.5">
                    Requested {pending[r.key]!.toLocaleString("en-US")}
                  </Badge>
                )}
                <span className="ml-auto text-xs leading-[18px] text-muted">
                  {r.peak.toLocaleString("en-US")} / {r.limit.toLocaleString("en-US")} RPM
                </span>
              </div>
              <div className="relative mt-2 h-2 rounded-[4px]">
                <span className="hatch absolute inset-0 rounded-[4px]" />
                <RevealX delay={0.5 + i * 0.1} className="absolute inset-0">
                  <span
                    className={`block h-2 rounded-[4px] ${near ? "bg-red" : "bg-brand"}`}
                    style={{ width: `${pct}%` }}
                  />
                </RevealX>
                <span
                  className={`absolute top-[11px] -translate-x-full text-xs font-medium leading-4 ${near ? "text-danger" : "text-muted"}`}
                  style={{ left: `${pct}%` }}
                >
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <footer className="mt-auto flex items-center justify-between border-t border-stroke-soft pt-2.5 text-xs">
        <span className="leading-[18px] text-muted">Limits reset every minute</span>
        <button type="button" onClick={onRequest} className={linkButton}>
          Request increase →
        </button>
      </footer>
    </Card>
  );
}

/* ------------------------------------------------------------------ */

export function ByApiKeyCard({ keyId }: { keyId: string }) {
  const [copied, setCopied] = useState<string | null>(null);
  const rows = apiKeys.filter((k) => !k.revoked && (keyId === "all" || k.id === keyId));
  const totalSpend = apiKeys.filter((k) => !k.revoked).reduce((s, k) => s + k.spend, 0);

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* clipboard tidak tersedia: tetap tampilkan umpan balik */
    }
    setCopied(id);
    setTimeout(() => setCopied((c) => (c === id ? null : c)), 1500);
  };

  return (
    <Card className="min-w-0 px-6 pb-2 pt-[22px]">
      <CardHeader icon={Key01Icon} tileClassName="rounded-full bg-lime-weak text-lime-strong" title="By API key" subtitle="Last 7 days" />
      <div className="-mx-6 mt-6 overflow-x-auto px-6">
        <table className="w-full min-w-[640px] text-right">
          <thead className="border-b border-stroke-soft">
            <tr>
              <th className={`${th} text-left`}>KEY</th>
              <th className={th}>REQUESTS</th>
              <th className={th}>SPEND</th>
              <th className={`${th} pl-8 text-left`}>SHARE</th>
              <th className={th}>LAST USED</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((k, i) => {
              const share = (k.spend / totalSpend) * 100;
              return (
                <tr key={k.id} className={`h-11 ${i < rows.length - 1 ? "border-b border-stroke-soft" : ""}`}>
                  <td className="py-[5px] text-left">
                    <p className="text-sm font-medium leading-5 text-strong">{k.name}</p>
                    <button
                      type="button"
                      onClick={() => copy(k.id, k.masked)}
                      className="flex items-center gap-1.5 text-xs leading-[18px] text-soft hover:text-muted"
                      aria-label={`Copy key ${k.name}`}
                    >
                      {k.masked}
                      <Icon icon={copied === k.id ? Tick02Icon : Copy01Icon} size={12} className={copied === k.id ? "text-emerald" : ""} />
                    </button>
                  </td>
                  <td className="text-sm leading-[22px] text-strong">{k.requests}K</td>
                  <td className="text-sm font-medium leading-5 text-strong">{usd(k.spend)}</td>
                  <td className="pl-8 text-left">
                    <span className="flex items-center gap-2 text-xs text-muted">
                      <span className="relative h-1.5 w-[60px] rounded-[3px] bg-stroke-soft">
                        <span className="absolute inset-y-0 left-0 rounded-[3px] bg-contrast" style={{ width: `${share * 0.6}px` }} />
                      </span>
                      {share.toFixed(1)}%
                    </span>
                  </td>
                  <td className="text-xs leading-[18px] text-muted">{k.lastUsed}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */

const toneMap = { warning: "warning", danger: "danger", neutral: "neutral" } as const;

export function UsageAlertsCard({
  alerts,
  onToggle,
  onAdd,
}: {
  alerts: UsageAlert[];
  onToggle: (id: string, v: boolean) => void;
  onAdd: () => void;
}) {
  const triggered = alerts.filter((a) => a.status.startsWith("Triggered")).length;
  return (
    <Card className="min-w-0 px-6 pb-4 pt-[22px]">
      <CardHeader
        icon={Notification03Icon}
        tileClassName="rounded-full bg-danger-weak text-red"
        title="Usage alerts"
        subtitle={`${triggered} triggered this week`}
        right={
          <button
            type="button"
            onClick={onAdd}
            aria-label="Add alert"
            className="mt-0.5 flex size-8 items-center justify-center rounded-full border border-stroke text-strong transition-[background-color,transform] hover:bg-neutral-weak active:scale-95"
          >
            <Icon icon={Add01Icon} size={20} />
          </button>
        }
      />
      <ul className="mt-[22px]">
        {alerts.map((a, i) => (
          <li key={a.id} className={`flex items-center gap-3 py-[3px] ${i < alerts.length - 1 ? "border-b border-stroke-soft pb-[5px]" : ""} ${i > 0 ? "pt-[3px]" : ""}`}>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium leading-5 text-strong">{a.name}</p>
              <Badge tone={toneMap[a.tone]} className="mt-0.5 px-2 py-0.5">
                {a.status}
              </Badge>
            </div>
            <Toggle checked={a.enabled} onChange={(v) => onToggle(a.id, v)} label={a.name} />
          </li>
        ))}
      </ul>
    </Card>
  );
}
