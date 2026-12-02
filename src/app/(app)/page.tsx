import {
  AgentRunsByAgent,
  AgentRunsByResult,
} from "@/components/cards/AgentRuns";
import { CreditBalance } from "@/components/cards/CreditBalance";
import { KpiCard } from "@/components/cards/KpiCard";
import { RequestsByModel } from "@/components/cards/RequestsByModel";
import { TokenUsage } from "@/components/cards/TokenUsage";
import { PageHeader } from "@/components/layout/PageHeader";
import { OurServices } from "@/components/services/OurServices";
import { FadeIn } from "@/components/ui/motion";
import { STAGGER } from "@/components/ui/motion-config";
import { kpis } from "@/data/dashboard";

export default function Home() {
  return (
    <>
      <FadeIn index={0}>
        <PageHeader />
      </FadeIn>

      <div className="mt-6 flex flex-col gap-4">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((k, i) => (
            <FadeIn key={k.label} index={1 + i}>
              <KpiCard {...k} delay={0.15 + (1 + i) * STAGGER} />
            </FadeIn>
          ))}
        </section>

        <section className="relative z-10 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <FadeIn index={5} className="min-w-0">
            <RequestsByModel />
          </FadeIn>
          <FadeIn index={6} className="min-w-0">
            <TokenUsage />
          </FadeIn>
        </section>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <FadeIn index={7} className="min-w-0">
            <AgentRunsByAgent />
          </FadeIn>
          <FadeIn index={8} className="min-w-0">
            <AgentRunsByResult />
          </FadeIn>
          <FadeIn index={9} className="min-w-0">
            <CreditBalance />
          </FadeIn>
        </section>

        <OurServices startIndex={10} />
      </div>
    </>
  );
}
