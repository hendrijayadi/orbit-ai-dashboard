"use client";

import {
  CheckmarkCircle02Icon,
  CubeIcon,
  EyeIcon,
  FlashIcon,
  InformationCircleIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { useState } from "react";
import { Checkbox, Modal } from "@/components/ui/overlay";
import { Icon } from "@/components/ui/primitives";
import { FieldLabel, inputBox, ModalFooter, ModalHeader, Select } from "@/components/usage/UsageModals";
import { user } from "@/data/dashboard";
import { models, usedBy, type ModelId, type ModelInfo, type Routing } from "@/data/models";

export const modelIcon: Record<ModelId, { icon: IconSvgElement; tile: string }> = {
  pro: { icon: CubeIcon, tile: "bg-brand-weak text-brand" },
  fast: { icon: FlashIcon, tile: "bg-lime-weak text-lime-strong" },
  vision: { icon: EyeIcon, tile: "bg-neutral-weak text-strong" },
  mini: { icon: CubeIcon, tile: "bg-neutral-weak text-muted" },
  ultra: { icon: CubeIcon, tile: "bg-neutral-weak text-muted" },
};

/* ------------------------------------------------------------------ */
/* Compare models                                                      */
/* ------------------------------------------------------------------ */

type Row = { label: string; value: (m: ModelInfo) => string; best?: (ms: ModelInfo[]) => ModelId | null; danger?: (m: ModelInfo) => boolean };

const rows: Row[] = [
  { label: "Best for", value: (m) => m.bestFor },
  { label: "Input", value: (m) => m.input },
  { label: "Context window", value: (m) => m.context, best: (ms) => [...ms].sort((a, b) => b.contextK - a.contextK)[0].id },
  { label: "Max output", value: (m) => m.maxOutput },
  { label: "Avg. latency", value: (m) => m.latency, best: (ms) => [...ms].sort((a, b) => (a.latencyMs ?? 1e9) - (b.latencyMs ?? 1e9))[0].id },
  { label: "Rate limit", value: (m) => (m.rateLimit ? `${m.rateLimit.toLocaleString("en-US")} RPM` : "—") },
  { label: "Peak usage", value: (m) => (m.peak ? `${m.peak}%` : "—"), danger: (m) => (m.peak ?? 0) >= 85 },
  { label: "Requests, 7 days", value: (m) => (m.requests7d ? `${m.requests7d}K` : "—") },
  { label: "Used by", value: (m) => usedBy[m.id] },
];

export function CompareModal({ open, onClose, enabled }: { open: boolean; onClose: () => void; enabled: ModelInfo[] }) {
  return (
    <Modal open={open} onClose={onClose} label="Compare models" className="max-w-[920px] rounded-card">
      <ModalHeader title="Compare models" subtitle="Enabled models in Orbit AI · Production" onClose={onClose} />
      <div className="overflow-x-auto px-[27px] pb-6 pt-4">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr>
              <th className="w-[210px]" />
              {enabled.map((m) => (
                <th key={m.id} className="py-3 font-normal">
                  <span className="flex items-center gap-2.5 text-base font-medium text-strong">
                    <span className={`flex size-8 items-center justify-center rounded-full ${modelIcon[m.id].tile}`}>
                      <Icon icon={modelIcon[m.id].icon} size={16} />
                    </span>
                    {m.label}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const best = r.best?.(enabled);
              return (
                <tr key={r.label} className={i % 2 === 0 ? "bg-neutral-weak" : ""}>
                  <th scope="row" className="rounded-l-xl px-4 py-3.5 font-normal text-muted">
                    {r.label}
                  </th>
                  {enabled.map((m, j) => (
                    <td
                      key={m.id}
                      className={`py-3.5 pr-4 ${j === enabled.length - 1 ? "rounded-r-xl" : ""} ${
                        r.danger?.(m) ? "font-medium text-danger" : best === m.id ? "font-medium text-strong" : "text-strong"
                      }`}
                    >
                      {r.value(m)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-4 text-xs text-muted">Bold marks the best value in a row. Red marks a value close to its limit.</p>
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/* Enable model                                                        */
/* ------------------------------------------------------------------ */

export function EnableModal({ open, onClose, onEnable }: { open: boolean; onClose: () => void; onEnable: () => void }) {
  return (
    <Modal open={open} onClose={onClose} label="Enable Orbit Mini" className="max-w-[480px] rounded-card">
      <EnableBody onClose={onClose} onEnable={onEnable} />
    </Modal>
  );
}

function EnableBody({ onClose, onEnable }: { onClose: () => void; onEnable: () => void }) {
  const [envs, setEnvs] = useState({ production: true, staging: true });
  const m = models.find((x) => x.id === "mini")!;
  return (
    <>
      <ModalHeader title={`Enable ${m.label}`} subtitle={m.description} onClose={onClose} />
      <div className="px-[27px] pb-6 pt-[19px]">
        <dl className="grid grid-cols-3 rounded-xl bg-neutral-weak px-4 py-3.5">
          {(
            [
              ["Context", m.context],
              ["Avg. latency", m.latency],
              ["Type", m.type],
            ] as const
          ).map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-muted">{k}</dt>
              <dd className="mt-0.5 text-base font-medium text-strong">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mb-2.5 mt-5 text-xs font-medium text-soft">ENABLE IN</p>
        {(
          [
            ["production", "Production", "Live traffic from your agents and keys"],
            ["staging", "Staging", "Testing and previews"],
          ] as const
        ).map(([id, l, d]) => (
          <button
            key={id}
            type="button"
            role="checkbox"
            aria-checked={envs[id]}
            onClick={() => setEnvs((e) => ({ ...e, [id]: !e[id] }))}
            className="mb-3 flex w-full items-start gap-3 text-left"
          >
            <Checkbox checked={envs[id]} color="var(--color-brand)" />
            <span>
              <span className="block text-sm font-medium leading-[18px] text-strong">{l}</span>
              <span className="block text-xs text-muted">{d}</span>
            </span>
          </button>
        ))}
        <p className="mt-2 flex gap-2.5 rounded-xl bg-brand-subtle px-4 py-3 text-xs leading-[18px] text-strong">
          <Icon icon={InformationCircleIcon} size={16} className="mt-px shrink-0 text-brand" />
          Enabling does not change any agent. Pick Orbit Mini in Agent routing or Playground to start using it.
        </p>
      </div>
      <ModalFooter
        onCancel={onClose}
        submitLabel="Enable model"
        disabled={!envs.production && !envs.staging}
        onSubmit={() => {
          onEnable();
          onClose();
        }}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Request access                                                      */
/* ------------------------------------------------------------------ */

export function RequestAccessModal({ open, onClose, onSubmit }: { open: boolean; onClose: () => void; onSubmit: (email: string) => void }) {
  return (
    <Modal open={open} onClose={onClose} label="Request access to Orbit Ultra" className="max-w-[480px] rounded-card">
      <RequestBody onClose={onClose} onSubmit={onSubmit} />
    </Modal>
  );
}

function RequestBody({ onClose, onSubmit }: { onClose: () => void; onSubmit: (email: string) => void }) {
  const [useCase, setUseCase] = useState("research");
  const [volume, setVolume] = useState("50,000");
  const [details, setDetails] = useState("Research Agent reads full contracts and reports. We hit the 200K limit on Orbit Pro several times a week.");
  const [email, setEmail] = useState(user.email);
  const valid = /^\S+@\S+\.\S+$/.test(email) && volume.replace(/\D/g, "").length > 0;
  return (
    <>
      <ModalHeader title="Request access to Orbit Ultra" subtitle="Preview model with a 1M token context" onClose={onClose} />
      <div className="px-[27px] pb-6 pt-[19px]">
        <FieldLabel>MAIN USE CASE</FieldLabel>
        <Select
          label="Main use case"
          value={useCase}
          onChange={setUseCase}
          options={[
            { value: "research", label: "Research and long documents" },
            { value: "code", label: "Large codebases" },
            { value: "support", label: "Support with long history" },
            { value: "other", label: "Something else" },
          ]}
          className="h-11"
        />
        <FieldLabel htmlFor="ultra-volume">
          <span className="mt-4 block">EXPECTED MONTHLY REQUESTS</span>
        </FieldLabel>
        <div className={`${inputBox} h-11`}>
          <input
            id="ultra-volume"
            data-autofocus
            inputMode="numeric"
            value={volume}
            onChange={(e) => {
              const n = e.target.value.replace(/\D/g, "");
              setVolume(n ? Number(n).toLocaleString("en-US") : "");
            }}
            className="min-w-0 flex-1 bg-transparent text-sm text-strong outline-none"
          />
          <span className="text-xs text-muted">requests</span>
        </div>
        <FieldLabel htmlFor="ultra-details">
          <span className="mt-4 block">TELL US MORE</span>
        </FieldLabel>
        <textarea
          id="ultra-details"
          rows={3}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          className="block w-full resize-none rounded-xl border border-stroke px-[15px] py-2.5 text-xs leading-[18px] text-strong outline-none focus:border-brand"
        />
        <FieldLabel htmlFor="ultra-email">
          <span className="mt-4 block">CONTACT</span>
        </FieldLabel>
        <div className={`${inputBox} h-11`}>
          <input id="ultra-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm text-strong outline-none" />
        </div>
      </div>
      <ModalFooter
        onCancel={onClose}
        submitLabel="Send request"
        disabled={!valid}
        onSubmit={() => {
          onSubmit(email);
          onClose();
        }}
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Edit routing                                                        */
/* ------------------------------------------------------------------ */

export function EditRoutingModal({
  routing,
  onClose,
  onSave,
  available,
}: {
  routing: Routing | null;
  onClose: () => void;
  onSave: (r: Routing) => void;
  available: ModelInfo[];
}) {
  return (
    <Modal open={routing !== null} onClose={onClose} label="Edit routing" className="max-w-[480px] rounded-card">
      {routing && <RoutingBody key={routing.agent} initial={routing} onClose={onClose} onSave={onSave} available={available} />}
    </Modal>
  );
}

function Dot({ id }: { id: ModelId | "none" }) {
  const m = models.find((x) => x.id === id);
  return <span className="mr-2.5 size-2 shrink-0 rounded-full" style={{ background: m?.color ?? "var(--color-disabled)" }} />;
}

function RoutingBody({
  initial,
  onClose,
  onSave,
  available,
}: {
  initial: Routing;
  onClose: () => void;
  onSave: (r: Routing) => void;
  available: ModelInfo[];
}) {
  const [r, setR] = useState<Routing>(initial.fallback ? initial : { ...initial, fallback: initial.primary === "fast" ? "pro" : "fast" });
  const [latency, setLatency] = useState(r.latencyAbove ? String(r.latencyAbove) : "");
  const options = available.map((m) => ({ value: m.id, label: m.label }));
  const conditions = [
    ["on429", "Rate limited (429)", "Primary model hits its RPM limit"],
    ["on5xx", "Timeout or server error (5xx)", "No response or a server error"],
  ] as const;
  const sameModel = r.fallback === r.primary;

  return (
    <>
      <ModalHeader title="Edit routing" subtitle={r.name} onClose={onClose} />
      <div className="px-[27px] pb-6 pt-[19px]">
        <FieldLabel>PRIMARY MODEL</FieldLabel>
        <Select label="Primary model" value={r.primary} onChange={(v) => setR({ ...r, primary: v as ModelId })} options={options} className="h-11" prefix={<Dot id={r.primary} />} />
        <FieldLabel>
          <span className="mt-4 block">FALLBACK MODEL</span>
        </FieldLabel>
        <Select
          label="Fallback model"
          value={r.fallback ?? "none"}
          onChange={(v) => setR({ ...r, fallback: v === "none" ? null : (v as ModelId) })}
          options={[...options, { value: "none", label: "No fallback" }]}
          className="h-11"
          prefix={<Dot id={r.fallback ?? "none"} />}
        />
        {sameModel && <p className="mt-1.5 text-xs text-danger">Pick a different model than the primary.</p>}

        <p className="mb-2.5 mt-5 text-xs font-medium text-soft">USE FALLBACK WHEN</p>
        {conditions.map(([k, l, d]) => (
          <button key={k} type="button" role="checkbox" aria-checked={r[k]} onClick={() => setR({ ...r, [k]: !r[k] })} className="mb-3 flex w-full items-start gap-3 text-left">
            <Checkbox checked={r[k]} color="var(--color-brand)" />
            <span>
              <span className="block text-sm font-medium leading-[18px] text-strong">{l}</span>
              <span className="block text-xs text-muted">{d}</span>
            </span>
          </button>
        ))}
        <div className="flex items-start gap-3">
          <button type="button" role="checkbox" aria-checked={!!latency} onClick={() => setLatency(latency ? "" : "10")} className="flex flex-1 items-start gap-3 text-left">
            <Checkbox checked={!!latency} color="var(--color-brand)" />
            <span>
              <span className="block text-sm font-medium leading-[18px] text-strong">Latency above</span>
              <span className="block text-xs text-muted">Slower than a set time</span>
            </span>
          </button>
          <label className="flex h-9 w-[66px] items-center rounded-lg border border-stroke px-2.5 text-xs text-muted focus-within:border-brand">
            <input
              aria-label="Latency threshold in seconds"
              inputMode="numeric"
              value={latency}
              onChange={(e) => setLatency(e.target.value.replace(/\D/g, ""))}
              placeholder="10"
              className="w-full min-w-0 bg-transparent text-strong outline-none placeholder:text-soft"
            />
            s
          </label>
        </div>
        <p className="mt-5 flex items-center gap-2.5 rounded-xl bg-success-weak px-4 py-3 text-xs font-medium text-success">
          <Icon icon={CheckmarkCircle02Icon} size={16} />
          Last week: 16 failed runs, all timeouts or 429s
        </p>
      </div>
      <ModalFooter
        onCancel={onClose}
        submitLabel="Save routing"
        disabled={sameModel}
        onSubmit={() => {
          onSave({ ...r, latencyAbove: latency ? Number(latency) : null });
          onClose();
        }}
      />
    </>
  );
}
