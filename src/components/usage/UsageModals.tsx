"use client";

import {
  ArrowDown01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Alert02Icon,
  Clock01Icon,
} from "@hugeicons/core-free-icons";
import { useState, type ReactNode } from "react";
import { Checkbox, Modal } from "@/components/ui/overlay";
import { Icon } from "@/components/ui/primitives";
import { user, type SeriesKey } from "@/data/dashboard";
import { budget, rateLimits, usd, type UsageAlert } from "@/data/usage";

/* ------------------------------------------------------------------ */
/* Bagian bersama                                                      */
/* ------------------------------------------------------------------ */

export function ModalHeader({ title, subtitle, onClose }: { title: string; subtitle: string; onClose: () => void }) {
  return (
    <div className="flex items-start justify-between border-b border-stroke-soft px-[27px] pb-[15px] pt-[23px]">
      <div>
        <h2 className="pt-1 text-xl font-medium leading-6 text-strong">{title}</h2>
        <p className="mt-[5px] text-xs leading-[18px] text-muted">{subtitle}</p>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="flex size-8 items-center justify-center rounded-full bg-neutral-weak text-strong transition-colors hover:bg-neutral-soft"
      >
        <Icon icon={Cancel01Icon} size={20} />
      </button>
    </div>
  );
}

export function ModalFooter({
  onCancel,
  submitLabel,
  disabled,
  onSubmit,
}: {
  onCancel: () => void;
  submitLabel: string;
  disabled?: boolean;
  onSubmit: () => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 border-t border-stroke-soft px-[27px] pb-[23px] pt-[19px]">
      <button
        type="button"
        onClick={onCancel}
        className="h-11 rounded-full border border-stroke bg-surface text-sm font-medium text-strong transition-[background-color,transform] hover:bg-neutral-weak active:scale-[0.98]"
      >
        Cancel
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={onSubmit}
        className="h-11 rounded-full bg-contrast text-sm font-medium text-white transition-[opacity,transform] hover:opacity-90 active:scale-[0.98] disabled:opacity-40"
      >
        {submitLabel}
      </button>
    </div>
  );
}

export function FieldLabel({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-[7px] block text-xs font-medium leading-4 text-soft">
      {children}
    </label>
  );
}

export const inputBox =
  "flex h-12 items-center rounded-xl border border-stroke bg-surface px-[15px] transition-colors focus-within:border-2 focus-within:border-brand focus-within:px-[14px]";

/** <select> asli bergaya desain (aksesibel & ringan). */
export function Select({
  value,
  onChange,
  options,
  label,
  className = "",
  prefix,
  suffix,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  label: string;
  className?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
}) {
  return (
    <div className={`relative ${inputBox} ${className}`}>
      {prefix}
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-full min-w-0 flex-1 cursor-pointer appearance-none bg-transparent pr-6 text-sm text-strong outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {suffix}
      <Icon icon={ArrowDown01Icon} size={16} className="pointer-events-none absolute right-[15px] text-muted" />
    </div>
  );
}

const parseNum = (v: string) => {
  const n = parseFloat(v.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const withCommas = (v: string) => {
  const n = v.replace(/[^0-9]/g, "");
  return n ? Number(n).toLocaleString("en-US") : "";
};

/* ------------------------------------------------------------------ */
/* Monthly budget                                                      */
/* ------------------------------------------------------------------ */

export function BudgetModal({
  open,
  onClose,
  amount,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  amount: number;
  onSave: (v: number) => void;
}) {
  return (
    <Modal open={open} onClose={onClose} label="Monthly budget" className="max-w-[480px] rounded-card">
      <BudgetForm onClose={onClose} amount={amount} onSave={onSave} />
    </Modal>
  );
}

function BudgetForm({ onClose, amount, onSave }: { onClose: () => void; amount: number; onSave: (v: number) => void }) {
  const [value, setValue] = useState(amount.toLocaleString("en-US"));
  const [action, setAction] = useState<"notify" | "pause">("notify");
  const [thresholds, setThresholds] = useState<number[]>([50, 80, 100]);
  const n = parseNum(value);
  const within = budget.projected <= n;

  return (
    <>
      <ModalHeader title="Monthly budget" subtitle={`Billing cycle ${budget.cycle}`} onClose={onClose} />
      <div className="px-[27px] pb-6 pt-[19px]">
        <FieldLabel htmlFor="budget-amount">BUDGET AMOUNT</FieldLabel>
        <div className={`${inputBox} h-[52px]`}>
          <span className="mr-1.5 text-xl text-muted">$</span>
          <input
            id="budget-amount"
            data-autofocus
            inputMode="numeric"
            value={value}
            onChange={(e) => setValue(withCommas(e.target.value))}
            className="min-w-0 flex-1 bg-transparent text-xl font-medium text-strong outline-none"
          />
          <span className="text-xs font-medium text-muted">USD</span>
        </div>
        <p className={`mt-2.5 flex items-center gap-1.5 text-xs font-medium leading-4 ${within ? "text-success" : "text-danger"}`}>
          <Icon icon={within ? CheckmarkCircle02Icon : Alert02Icon} size={16} className={within ? "text-success" : "text-red"} />
          {within
            ? `Forecast ${usd(budget.projected, 0)} stays within this budget`
            : `Forecast ${usd(budget.projected, 0)} passes this budget on ${budget.passesOn}`}
        </p>

        <FieldLabel>
          <span className="mt-[22px] block">WHEN BUDGET IS REACHED</span>
        </FieldLabel>
        <div role="radiogroup" className="grid grid-cols-2 gap-3">
          {(
            [
              ["notify", "Notify only", "Requests keep running"],
              ["pause", "Pause requests", "API stops until the next cycle"],
            ] as const
          ).map(([id, title, desc]) => {
            const on = action === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setAction(id)}
                className={`rounded-xl px-[13px] py-3 text-left transition-colors ${
                  on ? "border-2 border-brand bg-brand-weak px-3 py-[11px]" : "border border-stroke hover:bg-neutral-weak"
                }`}
              >
                <span className="flex items-center gap-2.5 text-sm font-medium leading-5 text-strong">
                  <Radio on={on} />
                  {title}
                </span>
                <span className="mt-[7px] block text-xs leading-[18px] text-muted">{desc}</span>
              </button>
            );
          })}
        </div>

        <FieldLabel>
          <span className="mt-[22px] block">ALERT ME AT</span>
        </FieldLabel>
        <div className="flex flex-wrap gap-2">
          {[50, 80, 100].map((t) => {
            const on = thresholds.includes(t);
            return (
              <button
                key={t}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => setThresholds((list) => (on ? list.filter((x) => x !== t) : [...list, t]))}
                className="flex h-9 w-[88px] items-center gap-2.5 rounded-full border border-stroke px-[11px] text-xs leading-[18px] text-strong hover:bg-neutral-weak"
              >
                <Checkbox checked={on} color="var(--color-brand)" />
                {t}%
              </button>
            );
          })}
        </div>
      </div>
      <ModalFooter
        onCancel={onClose}
        submitLabel="Save budget"
        disabled={n <= 0}
        onSubmit={() => {
          onSave(n);
          onClose();
        }}
      />
    </>
  );
}

export function Radio({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
        on ? "border-brand bg-surface" : "border-stroke bg-surface"
      }`}
    >
      {on && <span className="size-2 rounded-full bg-brand" />}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Rate limit increase                                                 */
/* ------------------------------------------------------------------ */

export function LimitIncreaseModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (model: SeriesKey, limit: number) => void;
}) {
  return (
    <Modal open={open} onClose={onClose} label="Request a higher rate limit" className="max-w-[480px] rounded-card">
      <LimitForm onClose={onClose} onSubmit={onSubmit} />
    </Modal>
  );
}

function LimitForm({ onClose, onSubmit }: { onClose: () => void; onSubmit: (m: SeriesKey, l: number) => void }) {
  const [model, setModel] = useState<SeriesKey>("pro");
  const current = rateLimits.find((r) => r.key === model)!;
  const [newLimit, setNewLimit] = useState("5,000");
  const [reason, setReason] = useState("");
  const pct = Math.round((current.peak / current.limit) * 100);
  const n = parseNum(newLimit);

  return (
    <>
      <ModalHeader title="Request a higher rate limit" subtitle="Orbit AI · Production" onClose={onClose} />
      <div className="px-[27px] pb-6 pt-[19px]">
        <FieldLabel>MODEL</FieldLabel>
        <Select
          label="Model"
          value={model}
          onChange={(v) => {
            setModel(v as SeriesKey);
            const r = rateLimits.find((x) => x.key === v)!;
            setNewLimit((r.limit * 2).toLocaleString("en-US"));
          }}
          options={rateLimits.map((r) => ({ value: r.key, label: r.label }))}
          prefix={
            <span
              className="mr-2.5 size-2.5 shrink-0 rounded-[3px]"
              style={{ background: model === "pro" ? "var(--color-brand)" : model === "fast" ? "var(--color-lime)" : "var(--color-contrast)" }}
            />
          }
          suffix={
            <span
              className={`mr-6 rounded-full px-2 py-0.5 text-xs font-medium leading-4 ${
                pct >= 85 ? "bg-danger-weak text-danger" : "bg-neutral-weak text-muted"
              }`}
            >
              Peak {pct}%
            </span>
          }
        />

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <FieldLabel>CURRENT LIMIT</FieldLabel>
            <div className="flex h-12 items-center rounded-xl border border-stroke bg-neutral-weak px-[15px] text-base text-muted">
              <span className="flex-1">{current.limit.toLocaleString("en-US")}</span>
              <span className="text-xs font-medium">RPM</span>
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="new-limit">NEW LIMIT</FieldLabel>
            <div className={inputBox}>
              <input
                id="new-limit"
                data-autofocus
                inputMode="numeric"
                value={newLimit}
                onChange={(e) => setNewLimit(withCommas(e.target.value))}
                className="min-w-0 flex-1 bg-transparent text-base text-strong outline-none"
              />
              <span className="text-xs font-medium text-muted">RPM</span>
            </div>
          </div>
        </div>

        <FieldLabel htmlFor="limit-reason">
          <span className="mt-4 block">REASON</span>
        </FieldLabel>
        <textarea
          id="limit-reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          placeholder="Tell us about the traffic you expect, for example a launch date or new customers."
          className="block w-full resize-none rounded-xl border border-stroke px-[15px] py-3 text-sm leading-[22px] text-strong outline-none transition-colors placeholder:text-soft focus:border-brand"
        />
        <p className="mt-3 flex items-center gap-1.5 text-xs leading-[18px] text-muted">
          <Icon icon={Clock01Icon} size={16} />
          Review time: usually 1–2 business days
        </p>
      </div>
      <ModalFooter
        onCancel={onClose}
        submitLabel="Submit request"
        disabled={n <= current.limit}
        onSubmit={() => {
          onSubmit(model, n);
          onClose();
        }}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* New usage alert                                                     */
/* ------------------------------------------------------------------ */

export function NewAlertModal({
  open,
  onClose,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (a: UsageAlert) => void;
}) {
  return (
    <Modal open={open} onClose={onClose} label="New usage alert" className="max-w-[480px] rounded-card">
      <AlertForm onClose={onClose} onCreate={onCreate} />
    </Modal>
  );
}

const metricOptions = [
  { value: "spend", label: "Spend" },
  { value: "tokens", label: "Tokens" },
  { value: "requests", label: "Requests" },
];

function AlertForm({ onClose, onCreate }: { onClose: () => void; onCreate: (a: UsageAlert) => void }) {
  const [metric, setMetric] = useState("spend");
  const [op, setOp] = useState("above");
  const [value, setValue] = useState("$500");
  const [period, setPeriod] = useState<"Day" | "Week" | "Month">("Week");
  const [via, setVia] = useState({ email: true, app: true, slack: false });
  const autoName = `${period === "Day" ? "Daily" : period === "Week" ? "Weekly" : "Monthly"} ${metric} ${op === "above" ? "over" : "under"} ${value || "…"}`;
  const [name, setName] = useState<string | null>(null);

  const channels = [
    ["email", "Email", <span key="e" className="text-xs text-muted">{user.email}</span>],
    ["app", "In-app notification", null],
    ["slack", "Slack", <button key="s" type="button" className="text-xs font-medium text-brand hover:underline">Connect</button>],
  ] as const;

  return (
    <>
      <ModalHeader title="New usage alert" subtitle="Get notified when usage crosses a limit" onClose={onClose} />
      <div className="px-[27px] pb-6 pt-[19px]">
        <FieldLabel htmlFor="alert-name">ALERT NAME</FieldLabel>
        <div className={`${inputBox} h-11`}>
          <input
            id="alert-name"
            value={name ?? autoName.charAt(0).toUpperCase() + autoName.slice(1)}
            onChange={(e) => setName(e.target.value)}
            className="min-w-0 flex-1 bg-transparent text-sm text-strong outline-none"
          />
        </div>

        <FieldLabel>
          <span className="mt-[15px] block">CONDITION</span>
        </FieldLabel>
        <div className="grid grid-cols-[1fr_1fr_1fr] gap-2">
          <Select label="Metric" value={metric} onChange={setMetric} options={metricOptions} className="h-11" />
          <Select
            label="Operator"
            value={op}
            onChange={setOp}
            options={[
              { value: "above", label: "is above" },
              { value: "below", label: "is below" },
            ]}
            className="h-11"
          />
          <div className={`${inputBox} h-11`}>
            <input
              data-autofocus
              aria-label="Threshold"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm font-medium text-strong outline-none"
            />
          </div>
        </div>

        <FieldLabel>
          <span className="mt-[15px] block">PERIOD</span>
        </FieldLabel>
        <div role="radiogroup" className="grid h-9 grid-cols-3 rounded-full bg-neutral-weak p-1">
          {(["Day", "Week", "Month"] as const).map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={period === p}
              onClick={() => setPeriod(p)}
              className={`rounded-full text-xs transition-colors ${
                period === p ? "bg-surface font-medium text-strong shadow-[0_1px_1px_-0.5px_rgb(0_0_0/0.05)]" : "text-muted hover:text-strong"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <FieldLabel>
          <span className="mt-[18px] block">NOTIFY VIA</span>
        </FieldLabel>
        <div className="flex flex-col gap-3">
          {channels.map(([id, label, extra]) => (
            <div key={id} className="flex items-center gap-2.5">
              <button
                type="button"
                role="checkbox"
                aria-checked={via[id]}
                onClick={() => setVia((v) => ({ ...v, [id]: !v[id] }))}
                className="flex flex-1 items-center gap-2.5 text-left text-sm leading-5 text-strong"
              >
                <Checkbox checked={via[id]} color="var(--color-brand)" />
                {label}
              </button>
              {extra}
            </div>
          ))}
        </div>
      </div>
      <ModalFooter
        onCancel={onClose}
        submitLabel="Create alert"
        disabled={!parseNum(value) || !(via.email || via.app || via.slack)}
        onSubmit={() => {
          const finalName = name ?? autoName.charAt(0).toUpperCase() + autoName.slice(1);
          onCreate({ id: `a${Date.now()}`, name: finalName, status: "Not triggered yet", tone: "neutral", enabled: true });
          onClose();
        }}
      />
    </>
  );
}
