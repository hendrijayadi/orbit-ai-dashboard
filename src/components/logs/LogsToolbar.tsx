"use client";

import {
  ArrowDown01Icon,
  Cancel01Icon,
  DragDropVerticalIcon,
  Download04Icon,
  LayoutTwoColumnIcon,
  LockKeyIcon,
  Search01Icon,
  SquareLock01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { useState } from "react";
import { Checkbox, Popover, Toggle } from "@/components/ui/overlay";
import { Icon } from "@/components/ui/primitives";
import { Radio } from "@/components/usage/UsageModals";
import { allStatusCodes, statusTree, TOTAL_REQUESTS, type LogRow } from "@/data/logs";
import { columnLabels, defaultColumns, type ColumnId } from "./LogsTable";

const pill =
  "flex h-11 items-center gap-1.5 whitespace-nowrap rounded-full border bg-surface px-[15px] text-xs leading-4 text-strong transition-colors hover:bg-neutral-weak";
const pillState = (active: boolean, open: boolean) =>
  open ? "border-2 border-brand px-[14px]" : active ? "border-brand" : "border-stroke";

/* ------------------------------------------------------------------ */
/* Pencarian                                                           */
/* ------------------------------------------------------------------ */

export function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex h-11 min-w-[240px] flex-1 items-center gap-2.5 rounded-full border border-stroke bg-surface px-4 transition-colors focus-within:border-brand xl:max-w-[360px]">
      <Icon icon={Search01Icon} size={18} className="text-strong" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search request ID, prompt or error"
        aria-label="Search logs"
        className="min-w-0 flex-1 bg-transparent text-xs text-strong outline-none placeholder:text-soft"
      />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label="Clear search" className="text-muted hover:text-strong">
          <Icon icon={Cancel01Icon} size={16} />
        </button>
      )}
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Filter status (bertingkat)                                          */
/* ------------------------------------------------------------------ */

export function StatusFilter({ value, onApply }: { value: Set<number>; onApply: (v: Set<number>) => void }) {
  const all = value.size === allStatusCodes.length;
  const label = all
    ? "All"
    : statusTree
        .filter((g) => g.codes.every((c) => value.has(c)))
        .map((g): string => g.id)
        .concat(
          statusTree.flatMap((g) => (g.codes.every((c) => value.has(c)) ? [] : g.codes.filter((c) => value.has(c)).map(String))),
        )
        .join(", ") || "None";
  return (
    <Popover
      width={300}
      trigger={(props, open) => (
        <button type="button" {...props} className={`${pill} ${pillState(!all, open)}`}>
          Status: {label}
          <Icon icon={ArrowDown01Icon} size={14} />
        </button>
      )}
    >
      {(close) => (
        <StatusBody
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

function StatusBody({ value, onApply }: { value: Set<number>; onApply: (v: Set<number>) => void }) {
  const [draft, setDraft] = useState(new Set(value));
  const setCodes = (codes: readonly number[], on: boolean) =>
    setDraft((d) => {
      const n = new Set(d);
      codes.forEach((c) => (on ? n.add(c) : n.delete(c)));
      return n;
    });
  const all = draft.size === allStatusCodes.length;
  const row = "flex h-9 w-full items-center gap-2.5 rounded-md px-3 text-left hover:bg-neutral-weak";

  return (
    <>
      <button type="button" role="menuitemcheckbox" aria-checked={all} onClick={() => setCodes(allStatusCodes, !all)} className={`${row} mx-[7px] mt-[7px] w-[calc(100%-14px)]`}>
        <Checkbox checked={all} color="var(--color-contrast)" />
        <span className="flex-1 text-sm font-medium text-strong">All statuses</span>
        <span className="text-xs text-muted">{TOTAL_REQUESTS.toLocaleString("en-US")}</span>
      </button>
      <div className="mt-[7px] border-t border-stroke-soft p-[7px]">
        {statusTree.map((g) => {
          const on = g.codes.every((c) => draft.has(c));
          return (
            <div key={g.id}>
              <button type="button" role="menuitemcheckbox" aria-checked={on} onClick={() => setCodes(g.codes, !on)} className={row}>
                <Checkbox checked={on} color="var(--color-brand)" />
                <span className={`size-1.5 rounded-full ${g.dot}`} />
                <span className="flex-1 text-sm font-medium text-strong">{g.label}</span>
                <span className="text-xs text-muted">{g.count.toLocaleString("en-US")}</span>
              </button>
              {"children" in g &&
                g.children.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={draft.has(c.code)}
                    onClick={() => setCodes([c.code], !draft.has(c.code))}
                    className={`${row} pl-8`}
                  >
                    <Checkbox checked={draft.has(c.code)} color="var(--color-brand)" />
                    <span className="flex-1 text-xs text-muted">{c.label}</span>
                    <span className="text-xs text-muted">{c.count}</span>
                  </button>
                ))}
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between border-t border-stroke-soft px-[15px] py-[9px]">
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
/* Filter pilihan tunggal (Model / Source / Latency)                    */
/* ------------------------------------------------------------------ */

export function SelectFilter({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  const current = options.find((o) => o.value === value)!;
  return (
    <Popover
      width={220}
      className="p-[7px]"
      trigger={(props, open) => (
        <button type="button" {...props} className={`${pill} ${pillState(value !== options[0].value, open)}`}>
          {label}: {current.label}
          <Icon icon={ArrowDown01Icon} size={14} />
        </button>
      )}
    >
      {(close) => (
        <div className="flex flex-col gap-0.5">
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              role="menuitemradio"
              aria-checked={o.value === value}
              onClick={() => {
                onChange(o.value);
                close();
              }}
              className={`flex h-10 items-center rounded-md px-3 text-left text-sm text-strong ${
                o.value === value ? "bg-neutral-soft font-medium" : "hover:bg-neutral-weak"
              }`}
            >
              <span className="flex-1">{o.label}</span>
              {o.value === value && <Icon icon={Tick02Icon} size={18} className="text-brand" />}
            </button>
          ))}
        </div>
      )}
    </Popover>
  );
}

export function ErrorsOnlyToggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div
      className={`flex h-11 items-center gap-3 rounded-full border bg-surface px-[15px] transition-colors ${
        value ? "border-2 border-brand px-[14px]" : "border-stroke"
      }`}
    >
      <span className="text-xs text-strong">Errors only</span>
      <Toggle checked={value} onChange={onChange} label="Errors only" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Kolom (centang + drag untuk mengurutkan)                            */
/* ------------------------------------------------------------------ */

export function ColumnsPopover({
  value,
  onChange,
}: {
  value: { id: ColumnId; on: boolean }[];
  onChange: (v: { id: ColumnId; on: boolean }[]) => void;
}) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const move = (from: number, to: number) => {
    if (from === to || to === 0) return; // Time selalu pertama
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };
  return (
    <Popover
      align="end"
      width={280}
      role="dialog"
      trigger={(props, open) => (
        <button
          type="button"
          aria-label="Columns"
          {...props}
          className={`flex size-11 items-center justify-center rounded-full border bg-surface text-strong transition-colors hover:bg-neutral-weak ${
            open ? "border-2 border-brand" : "border-stroke"
          }`}
        >
          <Icon icon={LayoutTwoColumnIcon} size={20} />
        </button>
      )}
    >
      {() => (
        <>
          <div className="flex items-center justify-between px-[19px] py-[15px]">
            <h2 className="text-base font-medium leading-5 text-strong">Columns</h2>
            <button type="button" onClick={() => onChange(defaultColumns)} className="text-xs font-medium text-brand hover:underline">
              Reset
            </button>
          </div>
          <ul className="border-t border-stroke-soft px-[7px] py-1.5">
            {value.map((c, i) => {
              const locked = c.id === "time";
              return (
                <li
                  key={c.id}
                  draggable={!locked}
                  onDragStart={() => setDragIndex(i)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragIndex !== null && dragIndex !== i) {
                      move(dragIndex, i);
                      setDragIndex(i);
                    }
                  }}
                  onDragEnd={() => setDragIndex(null)}
                  className={`flex h-9 items-center gap-2.5 rounded-md px-2 ${dragIndex === i ? "bg-brand-subtle" : "hover:bg-neutral-weak"}`}
                >
                  <span className={locked ? "text-disabled" : "cursor-grab text-soft"} aria-hidden>
                    <Icon icon={DragDropVerticalIcon} size={16} />
                  </span>
                  {locked ? (
                    <>
                      <Icon icon={SquareLock01Icon} size={18} className="text-soft" />
                      <span className="flex-1 text-xs text-strong">{columnLabels[c.id]}</span>
                      <span className="text-xs text-soft">Always on</span>
                    </>
                  ) : (
                    <button
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={c.on}
                      onClick={() => onChange(value.map((x) => (x.id === c.id ? { ...x, on: !x.on } : x)))}
                      className="flex flex-1 items-center gap-2.5 text-left"
                    >
                      <Checkbox checked={c.on} color="var(--color-brand)" />
                      <span className={`text-xs ${c.on ? "text-strong" : "text-muted"}`}>{columnLabels[c.id]}</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="border-t border-stroke-soft px-[19px] py-3 text-xs text-muted">Drag to reorder</p>
        </>
      )}
    </Popover>
  );
}

/* ------------------------------------------------------------------ */
/* Export                                                              */
/* ------------------------------------------------------------------ */

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export function ExportLogsPopover({ allRows, filteredRows }: { allRows: LogRow[]; filteredRows: LogRow[] }) {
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
          Export
        </button>
      )}
    >
      {(close) => <ExportBody allRows={allRows} filteredRows={filteredRows} onDone={close} />}
    </Popover>
  );
}

function ExportBody({ allRows, filteredRows, onDone }: { allRows: LogRow[]; filteredRows: LogRow[]; onDone: () => void }) {
  const [format, setFormat] = useState<"csv" | "json" | "ndjson">("csv");
  const [scope, setScope] = useState<"all" | "filtered">("all");
  const [bodies, setBodies] = useState(false);
  const label = "mb-2 text-xs font-medium leading-4 text-soft";

  const run = () => {
    const rows = (scope === "all" ? allRows : filteredRows).map((r) =>
      bodies ? { ...r, request_body: "[redacted in demo]", response_body: "[redacted in demo]" } : r,
    );
    const name = `orbit-logs-${scope}`;
    if (format === "csv") {
      const cols = Object.keys(rows[0] ?? { id: "" });
      download(`${name}.csv`, [cols.join(","), ...rows.map((r) => cols.map((c) => (r as Record<string, unknown>)[c]).join(","))].join("\n"), "text/csv");
    } else if (format === "json") download(`${name}.json`, JSON.stringify(rows, null, 2), "application/json");
    else download(`${name}.ndjson`, rows.map((r) => JSON.stringify(r)).join("\n"), "application/x-ndjson");
    onDone();
  };

  return (
    <>
      <div className="border-b border-stroke-soft px-[19px] pb-[13px] pt-4">
        <h2 className="text-base font-medium leading-5 text-strong">Export logs</h2>
        <p className="text-xs leading-[18px] text-muted">Last 24 hours · Production</p>
      </div>
      <div className="px-[19px] pb-4 pt-[15px]">
        <p className={label}>FORMAT</p>
        <div role="radiogroup" className="grid h-9 grid-cols-3 rounded-full bg-neutral-weak p-1">
          {(["csv", "json", "ndjson"] as const).map((f) => (
            <button
              key={f}
              type="button"
              role="radio"
              aria-checked={format === f}
              onClick={() => setFormat(f)}
              className={`rounded-full text-xs uppercase transition-colors ${format === f ? "bg-surface font-medium text-strong" : "text-muted hover:text-strong"}`}
            >
              {f}
            </button>
          ))}
        </div>
        <p className={`${label} mt-[15px]`}>ROWS</p>
        <div role="radiogroup" className="flex flex-col gap-[11px]">
          {(
            [
              ["all", `All ${TOTAL_REQUESTS.toLocaleString("en-US")} rows`],
              ["filtered", `Only current filters (${filteredRows.length})`],
            ] as const
          ).map(([id, l]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={scope === id}
              onClick={() => setScope(id)}
              className={`flex items-center gap-2.5 text-left text-xs text-strong ${scope === id ? "font-medium" : ""}`}
            >
              <Radio on={scope === id} />
              {l}
            </button>
          ))}
        </div>
        <p className={`${label} mt-[17px]`}>INCLUDE</p>
        <div className="flex items-center justify-between">
          <span className="text-xs text-strong">Request and response bodies</span>
          <Toggle checked={bodies} onChange={setBodies} label="Include request and response bodies" />
        </div>
        <p className="mt-3 flex items-center gap-2 rounded-md bg-neutral-weak px-3 py-2.5 text-xs text-muted">
          <Icon icon={LockKeyIcon} size={16} />
          Bodies may contain user data
        </p>
      </div>
      <div className="flex items-center justify-between border-t border-stroke-soft px-[19px] py-[11px]">
        <button type="button" onClick={onDone} className="text-xs font-medium text-muted hover:text-strong">
          Cancel
        </button>
        <button type="button" onClick={run} className="h-9 rounded-full bg-contrast px-[23px] text-xs font-medium text-white transition-transform active:scale-95">
          Download {format.toUpperCase()}
        </button>
      </div>
    </>
  );
}
