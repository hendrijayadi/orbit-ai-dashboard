"use client";

import {
  AiBrain01Icon,
  ArrowRight01Icon,
  ChartLineData01Icon,
  Cursor01Icon,
  ServerStack01Icon,
  SourceCodeIcon,
  WorkflowSquare03Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { Cabinet, Exploded, Relay, Terminal, Terrain } from "@lucasmarkes/hairline/react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { EASE_OUT } from "@/components/ui/motion-config";
import { Icon } from "@/components/ui/primitives";
import { services, type ServiceFigure } from "@/data/dashboard";

const figures: Record<ServiceFigure, typeof Terminal> = {
  terminal: Terminal,
  relay: Relay,
  cabinet: Cabinet,
  exploded: Exploded,
  terrain: Terrain,
};

const icons: Record<string, IconSvgElement> = {
  inference: SourceCodeIcon,
  agents: WorkflowSquare03Icon,
  capacity: ServerStack01Icon,
  finetune: AiBrain01Icon,
  observability: ChartLineData01Icon,
};

const total = services.length;
const pad = (n: number) => String(n).padStart(2, "0");

/** Pola titik halus di panel kiri (mengikuti token stroke). */
const dots =
  "bg-[radial-gradient(var(--color-stroke)_1px,transparent_1px)] [background-size:18px_18px]";

/* ---------- bagian kecil ---------- */

function Eyebrow({ children }: { children: string }) {
  const corner = "absolute size-2 border-strong";
  return (
    <span className="relative inline-block px-3 py-1.5 text-xs font-medium uppercase leading-4 tracking-[0.08em] text-strong">
      <span className={`${corner} left-0 top-0 border-l border-t`} />
      <span className={`${corner} right-0 top-0 border-r border-t`} />
      <span className={`${corner} bottom-0 left-0 border-b border-l`} />
      <span className={`${corner} bottom-0 right-0 border-b border-r`} />
      {children}
    </span>
  );
}

function ServiceText({ index }: { index: number }) {
  const s = services[index];
  return (
    <>
      <span className="flex size-14 items-center justify-center rounded-2xl border border-stroke-soft bg-surface text-brand shadow-e3">
        <Icon icon={icons[s.id]} size={26} />
      </span>
      <p className="mt-5 text-base leading-6 text-soft">
        {pad(index + 1)} / {pad(total)}
        <span className="mx-2">·</span>
        <span className="text-muted">{s.title}</span>
      </p>
      <h3 className="mt-4 max-w-[520px] text-[28px] font-medium leading-[34px] tracking-[-0.4px] text-strong sm:text-[36px] sm:leading-[42px] xl:text-[40px] xl:leading-[46px]">
        {s.headline}
      </h3>
      <div className="mt-7 flex flex-wrap items-center gap-3">
        {s.live ? (
          <a
            href="#"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-brand pl-5 pr-4 text-sm font-medium text-on-color shadow-[0_10px_24px_-10px_var(--color-brand)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-95"
          >
            {s.cta}
            <Icon icon={ArrowRight01Icon} size={18} />
          </a>
        ) : (
          <span className="inline-flex h-12 items-center rounded-full border border-stroke px-5 text-sm font-medium text-muted">
            {s.cta}
          </span>
        )}
        <span className="inline-flex h-12 items-center rounded-full bg-neutral-weak px-5 text-sm font-medium text-muted">
          {s.status}
        </span>
      </div>
    </>
  );
}

/** Jendela "aplikasi" berisi figur Hairline + pil read-out di bawahnya. */
function FigureWindow({
  active,
  stacked = false,
}: {
  /** indeks layanan yang tampil; figur lain tetap terpasang tapi disembunyikan */
  active: number;
  /** mode mobile: hanya merender satu figur */
  stacked?: boolean;
}) {
  // read-out per figur, supaya pil tidak menampilkan teks figur sebelumnya
  const [reads, setReads] = useState<Record<number, string>>({});
  const read = reads[active] ?? "rest";
  const s = services[active];
  const list = stacked ? [active] : services.map((_, i) => i);

  return (
    <div className="flex w-full max-w-[560px] flex-col items-center">
      <div className="hairline-theme w-full overflow-hidden rounded-[20px] border border-stroke-soft bg-surface shadow-e3">
        <div className="flex h-10 items-center border-b border-stroke-soft px-4">
          <span className="flex gap-1.5">
            {[0, 1, 2].map((d) => (
              <span key={d} className="size-2.5 rounded-full bg-neutral-soft" />
            ))}
          </span>
          <span className="flex-1 pr-[42px] text-center text-xs font-medium text-muted">Orbit · {s.title}</span>
        </div>
        <div className="relative px-6 py-2">
          {list.map((i) => {
            const Figure = figures[services[i].figure];
            const on = i === active;
            return (
              <div
                key={services[i].id}
                aria-hidden={!on}
                className={`transition-[opacity,transform] duration-500 ease-out ${
                  i === list[0] ? "relative" : "absolute inset-x-6 top-2"
                } ${on ? "opacity-100" : "pointer-events-none scale-95 opacity-0"}`}
              >
                <Figure
                  intensity={0.6}
                  play={on}
                  aria-label={`${services[i].title} illustration`}
                  onRead={(text) => setReads((r) => (r[i] === text ? r : { ...r, [i]: text }))}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="on-dark mt-6 inline-flex h-12 items-center gap-2.5 rounded-full bg-contrast pl-4 pr-5 text-sm font-medium text-white">
        <Icon icon={Cursor01Icon} size={18} />
        <span>
          Hover to explore · <span className="tabular-nums text-soft">{read}</span>
        </span>
      </div>
    </div>
  );
}

/* ---------- section ---------- */

export function OurServices() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setActive(Math.min(total - 1, Math.max(0, Math.floor(p * total))));
  });

  /** klik indikator → gulir ke langkah tersebut */
  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const step = (el.offsetHeight - window.innerHeight) / total;
    window.scrollTo({ top: top + step * i + step / 2, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section aria-labelledby="our-services" className="mt-4 rounded-card bg-surface">
      <header className="flex flex-col items-center px-6 pb-14 pt-16 text-center">
        <Eyebrow>Our services</Eyebrow>
        <h2
          id="our-services"
          className="mt-5 max-w-[720px] text-[36px] font-medium leading-[40px] tracking-[-1px] text-strong sm:text-[56px] sm:leading-[60px]"
        >
          Built for every workload you ship.
        </h2>
      </header>

      {/* Desktop: panel menempel, layanan berganti mengikuti scroll */}
      <div ref={track} className="relative hidden border-t border-stroke-soft lg:block" style={{ height: `${total * 80 + 20}vh` }}>
        <div className="sticky top-[max(0px,calc((100svh-860px)/2))] grid h-svh max-h-[860px] grid-cols-2 overflow-hidden rounded-b-card">
          <div className={`relative flex flex-col justify-center px-10 xl:px-16 ${dots}`}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                initial={reduce ? false : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: EASE_OUT }}
              >
                <ServiceText index={active} />
              </motion.div>
            </AnimatePresence>

            {/* indikator langkah */}
            <nav aria-label="Services" className="absolute bottom-10 left-10 flex gap-2 xl:left-16">
              {services.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={s.title}
                  aria-current={i === active ? "step" : undefined}
                  onClick={() => goTo(i)}
                  className="group flex h-6 items-center"
                >
                  <span
                    className={`block h-1 rounded-full transition-all duration-300 ${
                      i === active ? "w-10 bg-brand" : "w-5 bg-neutral-soft group-hover:bg-stroke"
                    }`}
                  />
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center justify-center bg-neutral-weak px-10">
            <FigureWindow active={active} />
          </div>
        </div>
      </div>

      {/* Tablet & mobile: ditumpuk, muncul saat masuk layar */}
      <div className="flex flex-col border-t border-stroke-soft lg:hidden">
        {services.map((s, i) => (
          <motion.article
            key={s.id}
            initial={reduce ? false : { opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className="flex flex-col gap-8 border-b border-stroke-soft px-5 py-10 last:border-b-0 sm:px-8"
          >
            <div>
              <ServiceText index={i} />
            </div>
            <div className="flex justify-center rounded-card bg-neutral-weak p-4 sm:p-8">
              <FigureWindow active={i} stacked />
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
