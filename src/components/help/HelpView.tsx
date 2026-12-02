"use client";

import {
  ArrowRight02Icon,
  Attachment01Icon,
  BookOpen01Icon,
  BotIcon,
  Cancel01Icon,
  CodeIcon,
  DashboardSpeed01Icon,
  File02Icon,
  Mail01Icon,
  Message01Icon,
  Rocket01Icon,
  Search01Icon,
  SentIcon,
  SparklesIcon,
  ActivityIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { FadeIn } from "@/components/ui/motion";
import { Drawer, Modal } from "@/components/ui/overlay";
import { Card, CardHeader, Icon } from "@/components/ui/primitives";
import { Toast, useToast } from "@/components/ui/toast";
import { FieldLabel, inputBox, ModalFooter, ModalHeader, Select } from "@/components/usage/UsageModals";
import { user } from "@/data/dashboard";

/* ------------------------------------------------------------------ */
/* Konten                                                              */
/* ------------------------------------------------------------------ */

type Doc = {
  id: string;
  title: string;
  kind: "guide" | "api";
  section: string;
  minutes: number;
  summary: string;
  body: string[];
  cta?: { label: string; href: string };
};

const docs: Doc[] = [
  {
    id: "quickstart",
    title: "Quickstart",
    kind: "guide",
    section: "Getting started",
    minutes: 5,
    summary: "Send your first request in 5 minutes",
    body: [
      "Create an API key, pick a model and send a chat request. Keys live in API keys and are shown in full only once.",
      "Start in Playground to try prompts and settings, then use View code to copy a ready request in cURL, Python or JavaScript.",
    ],
    cta: { label: "Open Playground", href: "/playground" },
  },
  {
    id: "api",
    title: "API reference",
    kind: "guide",
    section: "Reference",
    minutes: 8,
    summary: "Endpoints, parameters and errors",
    body: [
      "All endpoints accept JSON and return JSON. Authenticate with a Bearer token from API keys.",
      "Main endpoints: chat.create, embeddings.create, images.analyze and agents.update. Every response includes a request ID you can search in Logs.",
    ],
    cta: { label: "Create an API key", href: "/api-keys" },
  },
  {
    id: "agents",
    title: "Agents guide",
    kind: "guide",
    section: "Agents",
    minutes: 6,
    summary: "Build, test and deploy an agent",
    body: [
      "An agent is a preset (model, prompt and tools) plus routing rules. Test it in Playground, save it as a preset and apply it to Production when you're ready.",
      "Give every agent a fallback model so 429s and timeouts don't reach customers.",
    ],
    cta: { label: "Open Agent routing", href: "/models" },
  },
  {
    id: "errors",
    title: "Rate limits and errors",
    kind: "guide",
    section: "Reference",
    minutes: 4,
    summary: "What 429 and 5xx mean",
    body: [
      "429 means a model reached its requests-per-minute limit. Retry after the Retry-After header, or route to a fallback model.",
      "5xx errors are server-side or tool timeouts. They are safe to retry once. Check Logs with Errors only to see patterns.",
    ],
    cta: { label: "See errors in Logs", href: "/logs" },
  },
  {
    id: "handle-429",
    title: "Handle 429 rate limit errors",
    kind: "guide",
    section: "Rate limits and errors",
    minutes: 4,
    summary: "Retry with backoff or switch to a fallback",
    body: [
      "Read the Retry-After header and wait that many seconds before retrying. Use exponential backoff with jitter for bursts.",
      "If a model is close to its limit most days, request a higher limit in Usage → Rate limits.",
    ],
    cta: { label: "Open Rate limits", href: "/usage" },
  },
  {
    id: "fallback",
    title: "Add a fallback model to an agent",
    kind: "guide",
    section: "Agents guide",
    minutes: 3,
    summary: "Keep agents answering when a model is busy",
    body: [
      "Open Models → Agent routing and choose Edit on the agent. Pick a fallback model and when to use it: 429s, 5xx errors or slow responses.",
      "Orbit Fast is a good fallback for Orbit Pro: lower latency and a higher rate limit.",
    ],
    cta: { label: "Open Agent routing", href: "/models" },
  },
  {
    id: "timeouts",
    title: "Fix tool timeouts in web_search",
    kind: "guide",
    section: "Agents guide",
    minutes: 5,
    summary: "Shorter queries, lower timeouts, fallbacks",
    body: [
      "web_search times out after 30 s. Keep queries short and specific, and set max_results to 5 or less.",
      "While the tool has elevated timeouts, route the agent to a fallback model so users still get an answer.",
    ],
    cta: { label: "See timeouts in Logs", href: "/logs" },
  },
  {
    id: "rotate",
    title: "Rotate API keys without downtime",
    kind: "guide",
    section: "API keys",
    minutes: 3,
    summary: "Create, deploy, then revoke",
    body: [
      "Rotate a key from API keys. The new key works right away and the previous one keeps working for 24 hours.",
      "Deploy the new key, confirm traffic moved in Logs, then revoke the previous key.",
    ],
    cta: { label: "Open API keys", href: "/api-keys" },
  },
  {
    id: "alerts",
    title: "Set spend alerts and budgets",
    kind: "guide",
    section: "Billing",
    minutes: 2,
    summary: "Get warned before you pass your budget",
    body: ["Set a monthly budget in Usage and choose whether to notify or pause requests when it's reached.", "Add usage alerts for daily spend, tokens or requests."],
    cta: { label: "Open Usage", href: "/usage" },
  },
  {
    id: "agents-update",
    title: "agents.update · fallback_model",
    kind: "api",
    section: "API reference",
    minutes: 1,
    summary: "Set or clear the fallback model",
    body: ['PATCH /v1/agents/{id} with { "fallback_model": "orbit-fast" }. Send null to clear it.'],
  },
  {
    id: "error-429",
    title: "Error 429 · rate_limit_exceeded",
    kind: "api",
    section: "API reference",
    minutes: 1,
    summary: "Fields returned and retry headers",
    body: ["The body has error.type, error.message and error.limit. Headers include Retry-After (seconds) and X-RateLimit-Remaining."],
  },
];

const guideCards: { id: string; icon: IconSvgElement; tile: string }[] = [
  { id: "quickstart", icon: Rocket01Icon, tile: "bg-brand-weak text-brand" },
  { id: "api", icon: CodeIcon, tile: "bg-neutral-weak text-strong" },
  { id: "agents", icon: BotIcon, tile: "bg-lime-weak text-lime-strong" },
  { id: "errors", icon: DashboardSpeed01Icon, tile: "bg-danger-weak text-red" },
];

const suggested: { id: string; reason: string; tone: string }[] = [
  { id: "handle-429", reason: "Orbit Pro peaked at 90% of its limit", tone: "bg-warning-weak text-warning" },
  { id: "fallback", reason: "Research Agent has no fallback", tone: "bg-danger-weak text-danger" },
  { id: "timeouts", reason: "171 timeouts in the last 24 h", tone: "bg-danger-weak text-danger" },
  { id: "rotate", reason: "You rotated a production key today", tone: "bg-brand-weak text-brand" },
  { id: "alerts", reason: "Forecast passes $2,000 on Nov 13", tone: "bg-warning-weak text-warning" },
];

const status = [
  { name: "API", ok: true },
  { name: "Orbit Pro", ok: true },
  { name: "Orbit Fast", ok: true },
  { name: "Orbit Vision", ok: true },
  { name: "web_search tool", ok: false },
];

const byId = (id: string) => docs.find((d) => d.id === id)!;

/* ------------------------------------------------------------------ */
/* Halaman                                                             */
/* ------------------------------------------------------------------ */

export function HelpView() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [reading, setReading] = useState<Doc | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const toast = useToast();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const words = q.split(/\s+/);
    // cocok di judul diurutkan lebih dulu, lalu ringkasan, lalu isi
    const score = (d: Doc) => (words.every((w) => d.title.toLowerCase().includes(w)) ? 0 : words.every((w) => d.summary.toLowerCase().includes(w)) ? 1 : 2);
    return docs
      .filter((d) => words.every((w) => `${d.title} ${d.summary} ${d.section} ${d.body.join(" ")}`.toLowerCase().includes(w)))
      .sort((a, b) => score(a) - score(b))
      .slice(0, 6);
  }, [query]);
  const guides = results.filter((r) => r.kind === "guide");
  const apis = results.filter((r) => r.kind === "api");
  const ordered = [...guides, ...apis];

  // "/" fokus ke pencarian docs
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(t.tagName)) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);

  const openDoc = (d: Doc) => {
    setReading(d);
    setOpen(false);
  };

  return (
    <>
      <FadeIn index={0}>
        <header className="relative z-20 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-[28px] font-medium leading-9 tracking-[-0.32px] sm:text-[32px] sm:leading-10">Help &amp; docs</h1>
            <p className="mt-0.5 text-sm leading-[22px] text-muted">Guides, API reference and support</p>
          </div>
          <button
            type="button"
            onClick={() => document.getElementById("system-status")?.scrollIntoView({ behavior: "smooth", block: "center" })}
            className="flex items-center gap-2 self-start rounded-full border border-stroke bg-surface px-3.5 py-2 text-xs font-medium text-warning hover:bg-warning-weak md:self-auto"
          >
            <span className="size-1.5 rounded-full bg-orange" />
            web_search tool: elevated timeouts
          </button>
        </header>
      </FadeIn>

      <FadeIn index={1} className="relative z-30 mt-4">
        <div ref={box} className="relative">
          <label className="flex h-14 items-center gap-3 rounded-full border border-stroke bg-surface px-5 shadow-[0_1px_1px_-0.5px_rgb(0_0_0/0.03)] focus-within:border-brand">
            <Icon icon={Search01Icon} size={20} className="text-strong" />
            <input
              ref={input}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
                setOpen(true);
              }}
              // dibuka saat diklik/diketik, bukan saat fokus dikembalikan setelah panel ditutup
              onClick={() => setOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActive((i) => Math.min(i + 1, ordered.length - 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActive((i) => Math.max(i - 1, 0));
                } else if (e.key === "Enter" && ordered[active]) openDoc(ordered[active]);
                else if (e.key === "Escape") setOpen(false);
              }}
              placeholder="Search docs, for example: fallback model"
              aria-label="Search docs"
              className="min-w-0 flex-1 bg-transparent text-base text-strong outline-none placeholder:text-soft"
            />
            <kbd className="rounded-xs bg-neutral-weak px-2 py-1 font-sans text-xs font-medium text-muted">/</kbd>
          </label>
          {open && query.trim() && (
            <div className="absolute inset-x-0 top-[calc(100%+8px)] rounded-2xl border border-stroke bg-surface p-[7px] shadow-e4">
              {ordered.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-muted">No docs match “{query}”. Try “429”, “fallback” or “keys”.</p>
              ) : (
                <>
                  {[
                    ["GUIDES", guides],
                    ["API REFERENCE", apis],
                  ].map(([label, list]) =>
                    (list as Doc[]).length ? (
                      <div key={label as string}>
                        <p className="px-3 pb-1 pt-2 text-xs font-medium text-soft">{label as string}</p>
                        {(list as Doc[]).map((d) => {
                          const i = ordered.indexOf(d);
                          return (
                            <button
                              key={d.id}
                              type="button"
                              onMouseMove={() => setActive(i)}
                              onClick={() => openDoc(d)}
                              className={`flex w-full items-start gap-3 rounded-md px-3 py-2 text-left ${i === active ? "bg-neutral-soft" : ""}`}
                            >
                              <Icon icon={d.kind === "api" ? CodeIcon : File02Icon} size={18} className="mt-0.5 text-muted" />
                              <span>
                                <span className="block text-sm font-medium text-strong">{d.title}</span>
                                <span className="block text-xs text-muted">
                                  {d.kind === "api" ? d.summary : `${d.section} · ${d.minutes} min read`}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ) : null,
                  )}
                  <p className="px-3 pb-1 pt-2 text-xs text-muted">↑↓ to move · ↵ to open · esc to close</p>
                </>
              )}
            </div>
          )}
        </div>
      </FadeIn>

      <div className="mt-4 flex flex-col gap-4">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {guideCards.map((g, i) => {
            const d = byId(g.id);
            return (
              <FadeIn key={g.id} index={2 + i} className="min-w-0">
                <Card className="p-0">
                  <button type="button" onClick={() => openDoc(d)} className="block h-full w-full rounded-card px-5 py-5 text-left">
                    <span className={`flex size-10 items-center justify-center rounded-full ${g.tile}`}>
                      <Icon icon={g.icon} size={20} />
                    </span>
                    <span className="mt-4 block text-base font-medium text-strong">{d.title}</span>
                    <span className="block text-xs text-muted">{d.summary}</span>
                    <span className="mt-4 block text-xs font-medium text-brand">Read →</span>
                  </button>
                </Card>
              </FadeIn>
            );
          })}
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <FadeIn index={6} className="min-w-0">
            <Card className="min-w-0 px-6 pb-3 pt-[22px]">
              <CardHeader icon={BookOpen01Icon} tileClassName="rounded-full bg-brand-weak text-brand" title="Suggested for you" subtitle="Based on activity in your workspace" />
              <ul className="mt-5">
                {suggested.map((s) => {
                  const d = byId(s.id);
                  return (
                    <li key={s.id} className="border-b border-stroke-soft last:border-0">
                      <button type="button" onClick={() => openDoc(d)} className="group flex w-full items-center gap-4 py-4 text-left">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-weak text-strong">
                          <Icon icon={File02Icon} size={18} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-base font-medium text-strong">{d.title}</span>
                          <span className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                            <span className={`rounded-full px-2 py-0.5 font-medium ${s.tone}`}>{s.reason}</span>
                            <span className="text-muted">{d.minutes} min read</span>
                          </span>
                        </span>
                        <Icon icon={ArrowRight02Icon} size={18} className="text-muted transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </FadeIn>
          <div className="flex min-w-0 flex-col gap-4">
            <FadeIn index={7}>
              <Card className="px-6 pb-6 pt-[22px]">
                <CardHeader icon={Message01Icon} tileClassName="rounded-full bg-lime-weak text-lime-strong" title="Contact support" subtitle="Pro plan · replies within 4 hours" />
                <button type="button" onClick={() => setChatOpen(true)} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-contrast text-sm font-medium text-white hover:opacity-90">
                  <Icon icon={Message01Icon} size={18} />
                  Chat with support
                </button>
                <button type="button" onClick={() => setEmailOpen(true)} className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full border border-stroke text-sm font-medium text-strong hover:bg-neutral-weak">
                  <Icon icon={Mail01Icon} size={18} />
                  Email support
                </button>
                <p className="mt-4 rounded-xl bg-neutral-weak px-3.5 py-2.5 text-xs leading-[18px] text-muted">
                  Include a request ID from Logs so we can find the exact call faster.
                </p>
              </Card>
            </FadeIn>
            <FadeIn index={8}>
              <Card className="px-6 pb-5 pt-[22px]">
                <div id="system-status">
                  <CardHeader icon={ActivityIcon} tileClassName="rounded-full bg-neutral-weak text-strong" title="System status" subtitle="Updated 1 min ago" />
                </div>
                <ul className="mt-5 flex flex-col gap-3">
                  {status.map((s) => (
                    <li key={s.name} className="flex items-center text-sm text-strong">
                      <span className="flex-1">{s.name}</span>
                      <span className={`flex items-center gap-1.5 text-xs font-medium ${s.ok ? "text-success" : "text-warning"}`}>
                        <span className={`size-1.5 rounded-full ${s.ok ? "bg-emerald" : "bg-orange"}`} />
                        {s.ok ? "Operational" : "Elevated timeouts"}
                      </span>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => openDoc(byId("timeouts"))} className="mt-4 w-full border-t border-stroke-soft pt-3 text-left text-xs font-medium text-brand hover:underline">
                  What to do about web_search timeouts →
                </button>
              </Card>
            </FadeIn>
          </div>
        </section>
      </div>

      {/* Panel bacaan */}
      <Drawer open={reading !== null} onClose={() => setReading(null)} label={reading?.title ?? "Article"} width={480}>
        {reading && (
          <>
            <div className="flex items-start gap-3 border-b border-stroke-soft px-6 pb-4 pt-6">
              <div className="flex-1">
                <p className="text-xs font-medium text-soft">{reading.section.toUpperCase()}</p>
                <h2 className="mt-1 text-xl font-medium text-strong">{reading.title}</h2>
                <p className="mt-1 text-xs text-muted">{reading.minutes} min read</p>
              </div>
              <button type="button" data-autofocus aria-label="Close" onClick={() => setReading(null)} className="flex size-9 items-center justify-center rounded-full bg-neutral-weak text-strong hover:bg-neutral-soft">
                <Icon icon={Cancel01Icon} size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <p className="text-base font-medium text-strong">{reading.summary}</p>
              {reading.body.map((p) => (
                <p key={p} className="mt-4 text-sm leading-6 text-strong">
                  {p}
                </p>
              ))}
            </div>
            {reading.cta && (
              <div className="border-t border-stroke-soft px-6 py-5">
                <Link href={reading.cta.href} className="flex h-12 items-center justify-center gap-2 rounded-full bg-contrast text-sm font-medium text-white hover:opacity-90">
                  {reading.cta.label}
                  <Icon icon={ArrowRight02Icon} size={18} />
                </Link>
              </div>
            )}
          </>
        )}
      </Drawer>

      <ChatWidget open={chatOpen} onClose={() => setChatOpen(false)} />
      <EmailModal
        open={emailOpen}
        onClose={() => setEmailOpen(false)}
        onSend={() => toast.show(`Message sent. We'll reply to ${user.email} within 4 hours.`)}
      />
      <Toast message={toast.message} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Chat                                                                */
/* ------------------------------------------------------------------ */

type ChatMsg = { id: number; from: "agent" | "me"; text: string; link?: { label: string; href: string } };

function supportReply(text: string): Omit<ChatMsg, "id"> {
  const t = text.toLowerCase();
  if (t.includes("timeout") || t.includes("web_search"))
    return {
      from: "agent",
      text: "Thanks. web_search has elevated timeouts right now. Until it recovers, set Orbit Fast as a fallback in Models › Agent routing.",
      link: { label: "Open Agent routing", href: "/models" },
    };
  if (t.includes("429") || t.includes("rate"))
    return { from: "agent", text: "You can request a higher limit from Usage › Rate limits. Most requests are reviewed within 1–2 business days.", link: { label: "Open Usage", href: "/usage" } };
  if (t.includes("bill") || t.includes("invoice") || t.includes("charge"))
    return { from: "agent", text: "Invoices and plan changes are in Billing. I can also resend any invoice to your billing email.", link: { label: "Open Billing", href: "/billing" } };
  return { from: "agent", text: "Got it. Could you share a request ID from Logs? That helps us find the exact call." };
}

function ChatWidget({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [msgs, setMsgs] = useState<ChatMsg[]>([{ id: 1, from: "agent", text: `Hi ${user.name}. What can we help with today?` }]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    setMsgs((m) => [...m, { id: Date.now(), from: "me", text: t }]);
    setText("");
    setTyping(true);
    timer.current = setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: Date.now() + 1, ...supportReply(t) }]);
    }, 1400);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          role="dialog"
          aria-label="Chat with support"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-6 right-6 z-50 flex h-[min(600px,calc(100vh-48px))] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-card border border-stroke bg-surface shadow-e4"
        >
          <header className="on-dark flex items-center gap-3 bg-contrast px-5 py-4 text-white">
            <span className="flex size-9 items-center justify-center rounded-full bg-brand">
              <Icon icon={SparklesIcon} size={18} />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-medium">Orbit support</span>
              <span className="flex items-center gap-1.5 text-xs text-soft">
                <span className="size-1.5 rounded-full bg-emerald" />
                Typically replies in 2 min
              </span>
            </span>
            <button type="button" aria-label="Close chat" onClick={onClose} className="flex size-9 items-center justify-center rounded-full bg-[#23282e] hover:bg-[#3b4551]">
              <Icon icon={Cancel01Icon} size={18} />
            </button>
          </header>
          <div ref={list} className="flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
            <div className="flex flex-col gap-3">
              {msgs.map((m) => (
                <div key={m.id} className={m.from === "me" ? "flex justify-end" : ""}>
                  <p className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-xs leading-[18px] ${m.from === "me" ? "bg-contrast text-white" : "bg-neutral-weak text-strong"}`}>{m.text}</p>
                  {m.link && (
                    <Link href={m.link.href} className="mt-2 inline-flex rounded-full bg-brand-weak px-3 py-1 text-xs font-medium text-brand hover:opacity-85">
                      {m.link.label}
                    </Link>
                  )}
                </div>
              ))}
              {typing && (
                <p className="flex w-14 items-center justify-center gap-1 rounded-xl bg-neutral-weak py-3" aria-label="Support is typing">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="size-1.5 animate-bounce rounded-full bg-soft" style={{ animationDelay: `${i * 120}ms` }} />
                  ))}
                </p>
              )}
            </div>
          </div>
          <div className="border-t border-stroke-soft p-3">
            <div className="flex items-center gap-2 rounded-full bg-neutral-weak py-1.5 pl-4 pr-1.5">
              <Icon icon={Attachment01Icon} size={16} className="text-muted" />
              <input
                autoFocus
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                placeholder="Write a message…"
                aria-label="Message to support"
                className="min-w-0 flex-1 bg-transparent text-xs text-strong outline-none placeholder:text-soft"
              />
              <button type="button" aria-label="Send" disabled={!text.trim()} onClick={send} className="flex size-9 items-center justify-center rounded-full bg-contrast text-white disabled:opacity-40">
                <Icon icon={SentIcon} size={16} />
              </button>
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Email                                                               */
/* ------------------------------------------------------------------ */

function EmailModal({ open, onClose, onSend }: { open: boolean; onClose: () => void; onSend: () => void }) {
  return (
    <Modal open={open} onClose={onClose} label="Email support" className="max-w-[480px] rounded-card">
      <EmailBody onClose={onClose} onSend={onSend} />
    </Modal>
  );
}

function EmailBody({ onClose, onSend }: { onClose: () => void; onSend: () => void }) {
  const [topic, setTopic] = useState("api");
  const [reqId, setReqId] = useState("");
  const [subject, setSubject] = useState("web_search timeouts on Research Agent");
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  const reqOk = !reqId || /^req_[a-z0-9]+$/i.test(reqId.trim());

  return (
    <>
      <ModalHeader title="Email support" subtitle={`We reply to ${user.email}`} onClose={onClose} />
      <div className="px-[27px] pb-6 pt-[19px]">
        <FieldLabel>TOPIC</FieldLabel>
        <Select
          label="Topic"
          value={topic}
          onChange={setTopic}
          options={[
            { value: "api", label: "API errors" },
            { value: "billing", label: "Billing" },
            { value: "agents", label: "Agents" },
            { value: "account", label: "Account and access" },
          ]}
          className="h-11"
        />
        <FieldLabel htmlFor="es-req">
          <span className="mt-4 block">REQUEST ID (OPTIONAL)</span>
        </FieldLabel>
        <div className={`${inputBox} h-11`}>
          <input id="es-req" value={reqId} onChange={(e) => setReqId(e.target.value)} placeholder="req_…" className="min-w-0 flex-1 bg-transparent font-mono text-xs text-strong outline-none placeholder:text-soft" />
        </div>
        {!reqOk && <p className="mt-1 text-xs text-danger">Request IDs start with req_ and use letters and numbers.</p>}
        <FieldLabel htmlFor="es-subject">
          <span className="mt-4 block">SUBJECT</span>
        </FieldLabel>
        <div className={`${inputBox} h-11`}>
          <input id="es-subject" data-autofocus value={subject} onChange={(e) => setSubject(e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm text-strong outline-none" />
        </div>
        <FieldLabel htmlFor="es-msg">
          <span className="mt-4 block">MESSAGE</span>
        </FieldLabel>
        <textarea
          id="es-msg"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Describe what happened, what you expected and when it started."
          className="block w-full resize-none rounded-xl border border-stroke px-[15px] py-2.5 text-xs leading-[18px] text-strong outline-none placeholder:text-soft focus:border-brand"
        />
        <input ref={fileInput} type="file" multiple className="hidden" onChange={(e) => setFiles((f) => [...f, ...Array.from(e.target.files ?? [])].slice(0, 5))} />
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-stroke text-xs font-medium text-strong hover:bg-neutral-weak"
        >
          <Icon icon={Attachment01Icon} size={16} />
          Attach logs or screenshots
        </button>
        {files.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="flex items-center gap-1 rounded-full bg-neutral-weak px-2.5 py-1 text-xs text-strong">
                {f.name}
                <button type="button" aria-label={`Remove ${f.name}`} onClick={() => setFiles((l) => l.filter((_, j) => j !== i))}>
                  <Icon icon={Cancel01Icon} size={12} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <ModalFooter
        onCancel={onClose}
        submitLabel="Send message"
        disabled={!subject.trim() || !message.trim() || !reqOk}
        onSubmit={() => {
          onSend();
          onClose();
        }}
      />
    </>
  );
}
