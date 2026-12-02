"use client";

import { ArrowDown01Icon, Calendar03Icon, Download04Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useMemo, useState } from "react";
import { Checkbox, Popover, Toggle } from "@/components/ui/overlay";
import { Icon } from "@/components/ui/primitives";
import type { SeriesKey } from "@/data/dashboard";
import { apiKeys, usageDays, usageModels, usd } from "@/data/usage";
import { Radio } from "./UsageModals";

const filterPill =
  "flex h-[34px] items-center gap-1.5 rounded-full border border-stroke bg-surface px-3.5 text-xs font-medium leading-4 text-strong transition-colors hover:bg-neutral-weak";

function SearchField({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="flex h-10 items-center gap-2 rounded-lg border border-stroke px-3 focus-within:border-brand">
      <Icon icon={Search01Icon} size={18} className="text-strong" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-sm text-strong outline-none placeholder:text-soft"
      />
    </label>
  );
}

/* ------------------------------------------------------------------ */

export function ModelFilter({ value, onApply }: { value: Set<SeriesKey>; onApply: (v: Set<SeriesKey>) => void }) {
  const label =
    value.size === usageModels.length
      ? "All models"
      : value.size === 0
        ? "None"
        : usageModels.filter((m) => value.has(m.key)).map((m) => m.label.replace("Orbit ", "")).join(", ");
  return (
    <Popover
      width={300}
      trigger={(props, open) => (
        <button type="button" {...props} className={`${filterPill} ${open ? "border-2 border-brand px-[13px]" : ""}`}>
          Model: {label}
          <Icon icon={ArrowDown01Icon} size={14} />
        </button>
      )}
    >
      {(close) => (
        <ModelFilterBody
          value={value}
          onApply={(v) => {
            onApply(v);
            close();
          }}
        />
      )}
    </Popover>
  );
}

const checkColor: Record<SeriesKey, string> = {
  pro: "var(--color-brand)",
  fast: "var(--color-lime-check)",
  vision: "var(--color-contrast)",
};

function ModelFilterBody({ value, onApply }: { value: Set<SeriesKey>; onApply: (v: Set<SeriesKey>) => void }) {
  const [draft, setDraft] = useState(new Set(value));
  const [q, setQ] = useState("");
  const all = draft.size === usageModels.length;
  const shown = usageModels.filter((m) => m.label.toLowerCase().includes(q.toLowerCase()));
  const toggle = (k: SeriesKey) =>
    setDraft((d) => {
      const n = new Set(d);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  return (
    <>
      <div className="p-[11px] pb-2">
        <SearchField value={q} onChange={setQ} placeholder="Search models" />
      </div>
      <button
        type="button"
        role="menuitemcheckbox"
        aria-checked={all}
        onClick={() => setDraft(all ? new Set() : new Set(usageModels.map((m) => m.key)))}
        className="flex h-10 w-full items-center gap-2.5 px-[19px] text-left hover:bg-neutral-weak"
      >
        <Checkbox checked={all} color="var(--color-contrast)" />
        <span className="flex-1 text-sm font-medium text-strong">All models</span>
        <span className="text-sm font-medium text-strong">{usd(usageModels.reduce((s, m) => s + m.spend, 0))}</span>
      </button>
      <div className="flex flex-col gap-1 border-t border-stroke-soft p-[7px]">
        {shown.map((m) => (
          <button
            key={m.key}
            type="button"
            role="menuitemcheckbox"
            aria-checked={draft.has(m.key)}
            onClick={() => toggle(m.key)}
            className="flex h-9 w-full items-center gap-2.5 rounded-md px-3 text-left hover:bg-neutral-weak"
          >
            <Checkbox checked={draft.has(m.key)} color={checkColor[m.key]} />
            <span className="flex-1 text-sm text-strong">{m.label}</span>
            <span className="text-xs text-muted">{usd(m.spend)}</span>
          </button>
        ))}
        {shown.length === 0 && <p className="px-3 py-3 text-xs text-muted">No models match “{q}”</p>}
      </div>
      <div className="flex items-center justify-between border-t border-stroke-soft px-[19px] py-[9px]">
        <button type="button" onClick={() => setDraft(new Set())} className="text-xs font-medium text-muted hover:text-strong">
          Clear
        </button>
        <button
          type="button"
          disabled={draft.size === 0}
          onClick={() => onApply(draft)}
          className="h-9 rounded-full bg-contrast px-[19px] text-sm font-medium text-white transition-transform active:scale-95 disabled:opacity-40"
        >
          Apply
        </button>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */

export function ApiKeyFilter({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const current = apiKeys.find((k) => k.id === value);
  return (
    <Popover
      width={300}
      trigger={(props, open) => (
        <button type="button" {...props} className={`${filterPill} ${open ? "border-2 border-brand px-[13px]" : ""}`}>
          API key: {current ? current.name : "All keys"}
          <Icon icon={ArrowDown01Icon} size={14} />
        </button>
      )}
    >
      {(close) => (
        <ApiKeyBody
          value={value}
          onChange={(v) => {
            onChange(v);
            close();
          }}
        />
      )}
    </Popover>
  );
}

function ApiKeyBody({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [q, setQ] = useState("");
  const [showRevoked, setShowRevoked] = useState(false);
  const keys = apiKeys.filter((k) => (showRevoked || !k.revoked) && k.name.toLowerCase().includes(q.toLowerCase()));
  const row = (id: string, title: string, sub: string | null, disabled = false) => (
    <button
      key={id}
      type="button"
      role="menuitemradio"
      aria-checked={value === id}
      disabled={disabled}
      onClick={() => onChange(id)}
      className={`flex w-full items-center gap-2 rounded-md px-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        sub ? "h-12" : "h-10"
      } ${value === id ? "bg-neutral-soft" : "hover:bg-neutral-weak"}`}
    >
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-sm leading-5 text-strong ${value === id ? "font-medium" : ""}`}>{title}</span>
        {sub && <span className="block truncate text-xs leading-[18px] text-soft">{sub}</span>}
      </span>
      {value === id && <Icon icon={Tick02Icon} size={18} className="text-brand" />}
    </button>
  );
  return (
    <>
      <div className="p-[11px] pb-1">
        <SearchField value={q} onChange={setQ} placeholder="Search keys" />
      </div>
      <div className="flex flex-col gap-0.5 p-[7px]">
        {!q && row("all", "All keys", null)}
        {keys.map((k) => row(k.id, k.name, k.revoked ? `${k.masked} · revoked` : `${k.masked} · ${k.requests}K requests`, k.revoked))}
      </div>
      <div className="flex items-center justify-between border-t border-stroke-soft px-[19px] py-3">
        <span className="text-xs text-strong">Show revoked keys</span>
        <Toggle checked={showRevoked} onChange={setShowRevoked} label="Show revoked keys" />
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */

type Format = "csv" | "json";
type Group = "day" | "model" | "key";

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function buildRows(group: Group, include: Record<"requests" | "tokens" | "spend", boolean>) {
  const base =
    group === "day"
      ? usageDays.map((d) => ({ name: `${d.date}`, requests: d.requests * 1000, tokens: Math.round(d.tokens * 1e6), spend: d.spend }))
      : group === "model"
        ? usageModels.map((m) => ({
            name: m.label,
            requests: m.requests * 1000,
            tokens: Math.round((m.inputTokens + m.outputTokens) * 1e6),
            spend: m.spend,
          }))
        : apiKeys.filter((k) => !k.revoked).map((k) => ({ name: k.name, requests: k.requests * 1000, tokens: null, spend: k.spend }));
  return base.map((r) => {
    const out: Record<string, string | number | null> = { [group]: r.name };
    if (include.requests) out.requests = r.requests;
    if (include.tokens) out.tokens = r.tokens;
    if (include.spend) out.spend_usd = r.spend;
    return out;
  });
}

export function ExportPopover() {
  return (
    <Popover
      align="end"
      width={320}
      role="dialog"
      trigger={(props) => (
        <button
          type="button"
          {...props}
          className="flex h-11 items-center gap-2 rounded-full border border-stroke bg-surface px-[18px] text-sm font-medium text-strong transition-colors hover:bg-neutral-weak"
        >
          <Icon icon={Download04Icon} size={18} />
          Export CSV
        </button>
      )}
    >
      {(close) => <ExportBody onDone={close} />}
    </Popover>
  );
}

function ExportBody({ onDone }: { onDone: () => void }) {
  const [format, setFormat] = useState<Format>("csv");
  const [group, setGroup] = useState<Group>("day");
  const [include, setInclude] = useState({ requests: true, tokens: true, spend: true });
  const rows = useMemo(() => buildRows(group, include), [group, include]);
  const nothing = !include.requests && !include.tokens && !include.spend;

  const run = () => {
    const file = `orbit-usage-${group}`;
    if (format === "json") download(`${file}.json`, JSON.stringify(rows, null, 2), "application/json");
    else {
      const cols = Object.keys(rows[0]);
      download(`${file}.csv`, [cols.join(","), ...rows.map((r) => cols.map((c) => r[c] ?? "").join(","))].join("\n"), "text/csv");
    }
    onDone();
  };

  const label = "mb-2 text-xs font-medium leading-4 text-soft";
  return (
    <>
      <div className="px-[19px] pb-4 pt-4">
        <h2 className="text-base font-medium leading-5 text-strong">Export usage</h2>
        <p className={`${label} mt-3.5`}>DATE RANGE</p>
        <div className="flex h-10 items-center gap-2 rounded-md bg-neutral-weak px-3 text-xs text-strong">
          <Icon icon={Calendar03Icon} size={18} />
          Oct 28 – Nov 3, 2026
        </div>

        <p className={`${label} mt-[15px]`}>FORMAT</p>
        <div role="radiogroup" className="grid h-9 grid-cols-2 rounded-full bg-neutral-weak p-1">
          {(["csv", "json"] as const).map((f) => (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={format === f}
              onClick={() => setFormat(f)}
              className={`rounded-full text-xs uppercase transition-colors ${
                format === f ? "bg-surface font-medium text-strong" : "text-muted hover:text-strong"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <p className={`${label} mt-[15px]`}>GROUP BY</p>
        <div role="radiogroup" className="flex flex-col gap-[11px]">
          {(
            [
              ["day", "Day"],
              ["model", "Model"],
              ["key", "API key"],
            ] as const
          ).map(([id, l]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={group === id}
              onClick={() => setGroup(id)}
              className={`flex items-center gap-2.5 text-left text-xs text-strong ${group === id ? "font-medium" : ""}`}
            >
              <Radio on={group === id} />
              {l}
            </button>
          ))}
        </div>

        <p className={`${label} mt-[17px]`}>INCLUDE</p>
        <div className="flex gap-6">
          {(["requests", "tokens", "spend"] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="checkbox"
              aria-checked={include[k]}
              onClick={() => setInclude((v) => ({ ...v, [k]: !v[k] }))}
              className="flex items-center gap-2 text-xs capitalize text-strong"
            >
              <Checkbox checked={include[k]} color="var(--color-brand)" />
              {k}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-stroke-soft px-[19px] py-[11px]">
        <button type="button" onClick={onDone} className="text-xs font-medium text-muted hover:text-strong">
          Cancel
        </button>
        <button
          type="button"
          disabled={nothing}
          onClick={run}
          className="h-9 rounded-full bg-contrast px-[23px] text-xs font-medium text-white transition-transform active:scale-95 disabled:opacity-40"
        >
          Download {format.toUpperCase()}
        </button>
      </div>
    </>
  );
}
