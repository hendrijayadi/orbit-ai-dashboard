import { AgentRunsByAgent, AgentRunsByResult } from "@/components/cards/AgentRuns";
import { CreditBalance } from "@/components/cards/CreditBalance";
import { KpiCard } from "@/components/cards/KpiCard";
import { RequestsByModel } from "@/components/cards/RequestsByModel";
import { TokenUsage } from "@/components/cards/TokenUsage";
import { PageHeader } from "@/components/layout/PageHeader";
import { Sidebar } from "@/components/layout/Sidebar";
import { kpis } from "@/data/dashboard";

export default function Home() {
  return (
    <div className="flex min-h-screen items-start gap-6 p-4">
      <Sidebar />

      <main className="min-w-0 flex-1 pb-4 pt-[14px] lg:pr-4">
        <PageHeader />

        <div className="mt-6 flex flex-col gap-4">
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpis.map((k) => (
              <KpiCard key={k.label} {...k} />
            ))}
          </section>

          <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <RequestsByModel />
            <TokenUsage />
          </section>

          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <AgentRunsByAgent />
            <AgentRunsByResult />
            <CreditBalance />
          </section>
        </div>
      </main>
    </div>
  );
}
