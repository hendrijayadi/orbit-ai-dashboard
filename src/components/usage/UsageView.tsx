"use client";

import { useState } from "react";
import { KpiCard } from "@/components/cards/KpiCard";
import { DateRangeButton } from "@/components/layout/DateRangeButton";
import { FadeIn } from "@/components/ui/motion";
import { STAGGER } from "@/components/ui/motion-config";
import type { SeriesKey } from "@/data/dashboard";
import { budget, initialAlerts, usageKpis, usageModels, usd } from "@/data/usage";
import { DailyUsageChart } from "./DailyUsageChart";
import { BreakdownCard, ByApiKeyCard, MonthlyBudgetCard, RateLimitsCard, UsageAlertsCard } from "./UsageCards";
import { BudgetModal, LimitIncreaseModal, NewAlertModal } from "./UsageModals";
import { ApiKeyFilter, ExportPopover, ModelFilter } from "./UsageToolbar";

export function UsageView() {
  const [models, setModels] = useState<Set<SeriesKey>>(() => new Set(usageModels.map((m) => m.key)));
  const [keyId, setKeyId] = useState("all");
  const [budgetAmount, setBudgetAmount] = useState(budget.amount);
  const [alerts, setAlerts] = useState(initialAlerts);
  const [pendingLimits, setPendingLimits] = useState<Partial<Record<SeriesKey, number>>>({});
  const [modal, setModal] = useState<null | "budget" | "limit" | "alert">(null);
  const close = () => setModal(null);

  // KPI "Total spend" ikut filter model
  const filteredSpend = usageModels.filter((m) => models.has(m.key)).reduce((s, m) => s + m.spend, 0);
  const kpis = usageKpis.map((k, i) =>
    i === 0 && models.size !== usageModels.length ? { ...k, value: usd(filteredSpend), note: "Filtered by model" } : k,
  );

  return (
    <>
      <FadeIn index={0}>
        <header className="relative z-20 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-[28px] font-medium leading-9 tracking-[-0.32px] sm:text-[32px] sm:leading-10">Usage</h1>
            <p className="mt-0.5 text-sm leading-[22px] text-muted">Spend, tokens and limits for Orbit AI · Production</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ExportPopover />
            <DateRangeButton />
          </div>
        </header>
      </FadeIn>

      <FadeIn index={1} className="relative z-10 mt-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <ModelFilter value={models} onApply={setModels} />
          <ApiKeyFilter value={keyId} onChange={setKeyId} />
          <span className="ml-auto text-xs leading-[18px] text-muted">Updated 2 min ago</span>
        </div>
      </FadeIn>

      <div className="mt-3 flex flex-col gap-4">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((k, i) => (
            <FadeIn key={k.label} index={2 + i}>
              <KpiCard {...k} delay={0.15 + (2 + i) * STAGGER} />
            </FadeIn>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <FadeIn index={6} className="min-w-0">
            <DailyUsageChart visibleModels={models} />
          </FadeIn>
          <FadeIn index={7} className="min-w-0">
            <MonthlyBudgetCard amount={budgetAmount} onAdjust={() => setModal("budget")} />
          </FadeIn>
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <FadeIn index={8} className="min-w-0">
            <BreakdownCard visible={models} />
          </FadeIn>
          <FadeIn index={9} className="min-w-0">
            <RateLimitsCard pending={pendingLimits} onRequest={() => setModal("limit")} />
          </FadeIn>
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <FadeIn index={10} className="min-w-0">
            <ByApiKeyCard keyId={keyId} />
          </FadeIn>
          <FadeIn index={11} className="min-w-0">
            <UsageAlertsCard
              alerts={alerts}
              onToggle={(id, v) => setAlerts((list) => list.map((a) => (a.id === id ? { ...a, enabled: v } : a)))}
              onAdd={() => setModal("alert")}
            />
          </FadeIn>
        </section>
      </div>

      <BudgetModal open={modal === "budget"} onClose={close} amount={budgetAmount} onSave={setBudgetAmount} />
      <LimitIncreaseModal
        open={modal === "limit"}
        onClose={close}
        onSubmit={(m, l) => setPendingLimits((p) => ({ ...p, [m]: l }))}
      />
      <NewAlertModal open={modal === "alert"} onClose={close} onCreate={(a) => setAlerts((list) => [...list, a])} />
    </>
  );
}
