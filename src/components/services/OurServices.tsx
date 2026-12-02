import { Cabinet, Relay, Terminal } from "@lucasmarkes/hairline/react";
import { Card } from "@/components/ui/primitives";
import { FadeIn } from "@/components/ui/motion";
import { services, type ServiceFigure } from "@/data/dashboard";

const figures: Record<ServiceFigure, typeof Terminal> = {
  terminal: Terminal,
  relay: Relay,
  cabinet: Cabinet,
};

export function OurServices({ startIndex = 0 }: { startIndex?: number }) {
  return (
    <section aria-labelledby="our-services" className="mt-4">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 id="our-services" className="text-xl font-medium leading-7 tracking-[-0.2px] text-strong">
            Our services
          </h2>
          <p className="text-sm leading-[22px] text-muted">Everything your workspace runs on, in one platform.</p>
        </div>
      </div>

      <div className="hairline-theme grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {services.map((s, i) => {
          const Figure = figures[s.figure];
          return (
            <FadeIn key={s.id} index={startIndex + i} className="min-w-0">
              <Card className="flex flex-col p-5 sm:p-6">
                <div className="overflow-hidden rounded-2xl bg-surface">
                  <Figure intensity={0.6} aria-label={`${s.title} illustration`} />
                </div>
                <div className="mt-4 flex items-start justify-between gap-3">
                  <h3 className="text-base font-medium leading-6 text-strong">{s.title}</h3>
                  <span className="shrink-0 rounded-full bg-neutral-weak px-2.5 py-1 text-xs font-medium leading-4 text-muted">
                    {s.meta}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-[22px] text-muted">{s.description}</p>
              </Card>
            </FadeIn>
          );
        })}
      </div>
    </section>
  );
}
