"use client";

import {
  Alert02Icon,
  ArrowDataTransferHorizontalIcon,
  ArrowRight02Icon,
  HeadphonesIcon,
  ChartIncreaseIcon,
  Route01Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { FadeIn, RevealX } from "@/components/ui/motion";
import { Card, CardHeader, Icon } from "@/components/ui/primitives";
import { Toast, useToast } from "@/components/ui/toast";
import { initialRouting, models as baseModels, type AgentId, type ModelId, type ModelInfo, type ModelStatus, type Routing } from "@/data/models";
import { CompareModal, EditRoutingModal, EnableModal, modelIcon, RequestAccessModal } from "./ModelsModals";

type Tab = "all" | "enabled" | "preview" | "not_enabled";

const statusBadge: Record<ModelStatus, { label: string; cls: string; dot: string }> = {
  enabled: { label: "Enabled", cls: "bg-success-weak text-success", dot: "bg-emerald" },
  not_enabled: { label: "Not enabled", cls: "bg-neutral-weak text-muted", dot: "bg-soft" },
  preview: { label: "Preview", cls: "bg-brand-weak text-brand", dot: "bg-brand" },
  requested: { label: "Requested", cls: "bg-warning-weak text-warning", dot: "bg-orange" },
};

function StatusPill({ status }: { status: ModelStatus }) {
  const s = statusBadge[status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium leading-[18px] ${s.cls}`}>
      <span className={`size-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

const agentIcon: Record<AgentId, { icon: IconSvgElement; tile: string }> = {
  support: { icon: HeadphonesIcon, tile: "bg-brand-weak text-brand" },
  sales: { icon: ChartIncreaseIcon, tile: "bg-lime-weak text-lime-strong" },
  research: { icon: Search01Icon, tile: "bg-surface text-strong" },
};

function ModelChip({ id }: { id: ModelId }) {
  const m = baseModels.find((x) => x.id === id)!;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-stroke bg-surface px-2.5 py-0.5 text-xs font-medium text-strong">
      <span className="size-1.5 rounded-full" style={{ background: m.color }} />
      {m.label}
    </span>
  );
}

/* ------------------------------------------------------------------ */

function ModelCard({ m, delay }: { m: ModelInfo; delay: number }) {
  const ic = modelIcon[m.id];
  const stats = [
    ["Context", m.context],
    ["Max output", m.maxOutput],
    ["Avg. latency", m.latency],
    ["Rate limit", m.rateLimit ? `${m.rateLimit.toLocaleString("en-US")} RPM` : "—"],
  ];
  return (
    <Card className="flex min-w-0 flex-col px-6 pb-4 pt-[22px]">
      <div className="flex items-start gap-3">
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${ic.tile}`}>
          <Icon icon={ic.icon} size={20} />
        </span>
        <div>
          <h2 className="text-lg font-medium leading-6 text-strong">{m.label}</h2>
          <div className="mt-1 flex gap-1.5">
            <StatusPill status="enabled" />
            {m.isDefault && <span className="rounded-full bg-neutral-weak px-2 py-0.5 text-xs font-medium text-muted">Default</span>}
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs leading-[18px] text-muted">{m.description}</p>
      <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-stroke-soft pt-5">
        {stats.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-muted">{k}</dt>
            <dd className="text-base font-medium leading-6 text-strong">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex justify-between text-xs">
        <span className="text-muted">Requests, last 7 days</span>
        <span className="font-medium text-strong">
          {m.requests7d}K · {m.share}%
        </span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-neutral-soft">
        <RevealX delay={delay} className="h-full">
          <span className="block h-full rounded-full" style={{ width: `${m.share}%`, background: m.color }} />
        </RevealX>
      </div>
      <div className="mt-auto flex items-center pt-5 text-xs">
        {(m.peak ?? 0) >= 85 && (
          <span className="flex items-center gap-1.5 font-medium text-danger">
            <Icon icon={Alert02Icon} size={15} className="text-red" />
            Peak {m.peak}% of rate limit
          </span>
        )}
        <Link href="/playground" className="ml-auto font-medium text-brand hover:underline">
          Open in Playground →
        </Link>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */

export function ModelsView() {
  const params = useSearchParams();
  const [statuses, setStatuses] = useState<Record<ModelId, ModelStatus>>(
    () => Object.fromEntries(baseModels.map((m) => [m.id, m.status])) as Record<ModelId, ModelStatus>,
  );
  const [routing, setRouting] = useState(initialRouting);
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [highlight, setHighlight] = useState<ModelId | null>(null);
  // Dibuka dari Playground: /models?enable=mini atau ?request=ultra
  const [modal, setModal] = useState<null | "compare" | "enable" | "request">(() =>
    params.get("enable") === "mini" ? "enable" : params.get("request") === "ultra" ? "request" : null,
  );
  const [editing, setEditing] = useState<Routing | null>(null);
  const toast = useToast();
  const searchRef = useRef<HTMLDivElement>(null);

  const models = baseModels.map((m) => ({ ...m, status: statuses[m.id] }));
  const enabled = models.filter((m) => m.status === "enabled");
  const counts = {
    all: models.length,
    enabled: enabled.length,
    preview: models.filter((m) => m.status === "preview" || m.status === "requested").length,
    not_enabled: models.filter((m) => m.status === "not_enabled").length,
  };
  const tabRows = models.filter((m) =>
    tab === "all" ? true : tab === "preview" ? m.status === "preview" || m.status === "requested" : m.status === tab,
  );
  const results = useMemo(
    () => (query.trim() ? models.filter((m) => `${m.label} ${m.type}`.toLowerCase().includes(query.trim().toLowerCase())) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [query, statuses],
  );
  const missingFallback = routing.filter((r) => !r.fallback);

  const jumpTo = (id: ModelId) => {
    setTab("all");
    setSearchOpen(false);
    setHighlight(id);
    requestAnimationFrame(() => document.getElementById(`model-row-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
    setTimeout(() => setHighlight(null), 2000);
  };

  useEffect(() => {
    if (!searchOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!searchRef.current?.contains(e.target as Node)) setSearchOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [searchOpen]);

  return (
    <>
      <FadeIn index={0}>
        <header className="relative z-20 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-[28px] font-medium leading-9 tracking-[-0.32px] sm:text-[32px] sm:leading-10">Models</h1>
            <p className="mt-0.5 text-sm leading-[22px] text-muted">Models available in Orbit AI · Production</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div ref={searchRef} className="relative">
              <label className="flex h-11 w-[240px] items-center gap-2.5 rounded-full border border-stroke bg-surface px-4 focus-within:border-brand">
                <Icon icon={Search01Icon} size={18} className="text-strong" />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  onFocus={() => setSearchOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && results[0]) jumpTo(results[0].id);
                    if (e.key === "Escape") setSearchOpen(false);
                  }}
                  placeholder="Search models"
                  aria-label="Search models"
                  className="min-w-0 flex-1 bg-transparent text-xs text-strong outline-none placeholder:text-soft"
                />
              </label>
              {searchOpen && query.trim() && (
                <div className="absolute left-0 top-[calc(100%+6px)] z-40 w-full rounded-2xl border border-stroke bg-surface p-[7px] shadow-e4">
                  <p className="px-2 pb-1 pt-1 text-xs font-medium text-soft">
                    {results.length} {results.length === 1 ? "RESULT" : "RESULTS"}
                  </p>
                  {results.map((m) => (
                    <button key={m.id} type="button" onClick={() => jumpTo(m.id)} className="flex w-full items-start gap-2.5 rounded-md px-3 py-2 text-left hover:bg-neutral-soft">
                      <span className="mt-1.5 size-2 rounded-[2px]" style={{ background: m.color }} />
                      <span>
                        <span className="block text-sm font-medium text-strong">{m.label}</span>
                        <span className="block text-xs text-muted">
                          {m.type} · {statusBadge[m.status].label}
                        </span>
                      </span>
                    </button>
                  ))}
                  {results.length === 0 && <p className="px-2 pb-2 text-xs text-muted">No models match “{query}”</p>}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setModal("compare")}
              className="flex h-11 items-center gap-2 rounded-full border border-stroke bg-surface px-[18px] text-sm font-medium text-strong hover:bg-neutral-weak"
            >
              <Icon icon={ArrowDataTransferHorizontalIcon} size={18} />
              Compare models
            </button>
          </div>
        </header>
      </FadeIn>

      <FadeIn index={1} className="mt-4">
        <div role="tablist" className="flex flex-wrap gap-2">
          {(
            [
              ["all", "All models"],
              ["enabled", "Enabled"],
              ["preview", "Preview"],
              ["not_enabled", "Not enabled"],
            ] as const
          ).map(([id, l]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`h-9 rounded-full px-3.5 text-xs font-medium transition-colors ${
                tab === id ? "bg-contrast text-white" : "border border-stroke bg-surface text-strong hover:bg-neutral-weak"
              }`}
            >
              {l}&nbsp;&nbsp;{counts[id]}
            </button>
          ))}
        </div>
      </FadeIn>

      <div className="mt-3 flex flex-col gap-4">
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {enabled.slice(0, 3).map((m, i) => (
            <FadeIn key={m.id} index={2 + i} className="min-w-0">
              <ModelCard m={m} delay={0.4 + i * 0.08} />
            </FadeIn>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <FadeIn index={5} className="min-w-0">
            <Card className="flex min-w-0 flex-col px-6 pb-5 pt-[22px]">
              <h2 className="text-lg font-medium leading-6 text-strong">All models</h2>
              <p className="text-xs leading-[18px] text-muted">Includes models not enabled in this workspace</p>
              <div className="-mx-6 mt-5 overflow-x-auto px-6">
                <table className="w-full min-w-[620px] text-left text-xs">
                  <thead className="border-b border-stroke-soft text-soft">
                    <tr>
                      {["MODEL", "TYPE", "CONTEXT", "LATENCY", "STATUS", ""].map((h, i) => (
                        <th key={i} className={`pb-2 font-medium ${i === 2 || i === 3 ? "text-right" : ""} ${i === 4 ? "pl-8" : ""}`}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tabRows.map((m) => {
                      const off = m.status !== "enabled";
                      return (
                        <tr
                          key={m.id}
                          id={`model-row-${m.id}`}
                          className={`h-[60px] border-b border-stroke-soft transition-colors last:border-0 ${highlight === m.id ? "bg-brand-subtle" : ""}`}
                        >
                          <td>
                            <span className={`flex items-center gap-2.5 text-sm font-medium ${off ? "text-muted" : "text-strong"}`}>
                              <span className="size-2.5 rounded-[3px]" style={{ background: m.color }} />
                              {m.label}
                            </span>
                          </td>
                          <td className="text-muted">{m.type}</td>
                          <td className="text-right text-strong">{m.context}</td>
                          <td className={`text-right ${m.latencyMs ? "text-strong" : "text-soft"}`}>{m.latency}</td>
                          <td className="pl-8">
                            <StatusPill status={m.status} />
                          </td>
                          <td className="text-right">
                            {m.status === "enabled" ? (
                              <Link href="/playground" className="inline-flex h-9 items-center rounded-full border border-stroke px-3.5 font-medium text-strong hover:bg-neutral-weak">
                                Open
                              </Link>
                            ) : m.status === "not_enabled" ? (
                              <button type="button" onClick={() => setModal("enable")} className="h-9 rounded-full border border-stroke px-3.5 font-medium text-strong hover:bg-neutral-weak">
                                Enable
                              </button>
                            ) : m.status === "preview" ? (
                              <button type="button" onClick={() => setModal("request")} className="h-9 rounded-full bg-contrast px-3.5 font-medium text-white hover:opacity-90">
                                Request access
                              </button>
                            ) : (
                              <span className="text-xs text-muted">Waiting for review</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {tabRows.length === 0 && <p className="py-10 text-center text-xs text-muted">No models in this group.</p>}
              </div>
              <p className="mt-auto pt-4 text-xs text-muted">Model versions update automatically. Pin a version in Settings.</p>
            </Card>
          </FadeIn>

          <FadeIn index={6} className="min-w-0">
            <Card className="flex min-w-0 flex-col px-6 pb-6 pt-[22px]">
              <CardHeader icon={Route01Icon} tileClassName="rounded-full bg-brand-weak text-brand" title="Agent routing" subtitle="Primary and fallback model" />
              <div className="mt-6 flex flex-col gap-3">
                {routing.map((r) => {
                  const ic = agentIcon[r.agent];
                  return (
                    <div key={r.agent} className="rounded-xl bg-neutral-weak px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className={`flex size-7 items-center justify-center rounded-full ${ic.tile}`}>
                          <Icon icon={ic.icon} size={14} />
                        </span>
                        <span className="flex-1 text-sm font-medium text-strong">{r.name}</span>
                        <button type="button" onClick={() => setEditing(r)} className="text-xs font-medium text-brand hover:underline">
                          Edit
                        </button>
                      </div>
                      <div className="mt-2.5 grid grid-cols-[1fr_auto_1fr] items-end gap-2 text-xs">
                        <div>
                          <p className="mb-1 text-muted">Primary</p>
                          <ModelChip id={r.primary} />
                        </div>
                        <Icon icon={ArrowRight02Icon} size={16} className="mb-1 text-soft" />
                        <div>
                          <p className="mb-1 text-muted">Fallback</p>
                          {r.fallback ? (
                            <ModelChip id={r.fallback} />
                          ) : (
                            <span className="inline-flex rounded-full bg-danger-weak px-2.5 py-0.5 text-xs font-medium text-danger">None set</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              {missingFallback.length > 0 && (
                <button
                  type="button"
                  onClick={() => setEditing(missingFallback[0])}
                  className="mt-4 flex items-center gap-2.5 rounded-xl bg-danger-weak px-4 py-3 text-left text-xs font-medium text-danger hover:bg-[#ffdfe4]"
                >
                  <Icon icon={Alert02Icon} size={16} className="text-red" />
                  {missingFallback[0].name} has no fallback for 429s
                </button>
              )}
            </Card>
          </FadeIn>
        </section>
      </div>

      <CompareModal open={modal === "compare"} onClose={() => setModal(null)} enabled={enabled} />
      <EnableModal
        open={modal === "enable"}
        onClose={() => setModal(null)}
        onEnable={() => {
          setStatuses((s) => ({ ...s, mini: "enabled" }));
          toast.show("Orbit Mini is enabled in Production and Staging.");
        }}
      />
      <RequestAccessModal
        open={modal === "request"}
        onClose={() => setModal(null)}
        onSubmit={(email) => {
          setStatuses((s) => ({ ...s, ultra: "requested" }));
          toast.show(`Access requested for Orbit Ultra. We will email ${email}.`);
        }}
      />
      <EditRoutingModal
        routing={editing}
        onClose={() => setEditing(null)}
        available={enabled}
        onSave={(r) => {
          setRouting((list) => list.map((x) => (x.agent === r.agent ? r : x)));
          toast.show(`Routing saved for ${r.name}.`);
        }}
      />
      <Toast message={toast.message} />
    </>
  );
}
