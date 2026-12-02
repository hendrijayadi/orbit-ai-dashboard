// Data dummy dashboard — nanti bisa diganti dengan data dari API.

export type SeriesKey = "pro" | "fast" | "vision";

export const user = { name: "Atika", initials: "AT", email: "atika@orbit.ai" };

export const dateRange = "Last 7 days · Oct 28 – Nov 3";

export const kpis = [
  { label: "API Requests", value: "482K", delta: "+12.4%", note: "vs 429K previous 7 days" },
  { label: "Tokens Used", value: "186M", delta: "+8.1%", note: "vs 172M previous 7 days" },
  { label: "Avg. Latency", value: "640 ms", delta: "-11.1%", note: "80 ms faster than before" },
  { label: "Success Rate", value: "98.6%", delta: "+0.4 pt", note: "6,748 failed requests" },
];

export const series: { key: SeriesKey; label: string; color: string }[] = [
  { key: "pro", label: "Orbit Pro", color: "var(--color-brand)" },
  { key: "fast", label: "Orbit Fast", color: "var(--color-lime)" },
  { key: "vision", label: "Orbit Vision", color: "var(--color-contrast)" },
];

/** Permintaan harian per model (dalam ribuan). Batas harian: 120K. */
export const dailyLimit = 120;
export const requestsByDay: {
  day: string;
  date: string;
  pro: number;
  fast: number;
  vision: number;
}[] = [
  { day: "Wed", date: "Oct 28", pro: 40, fast: 30, vision: 10 },
  { day: "Thu", date: "Oct 29", pro: 46, fast: 30, vision: 12 },
  { day: "Fri", date: "Oct 30", pro: 37, fast: 26, vision: 9 },
  { day: "Sat", date: "Oct 31", pro: 26, fast: 18, vision: 2 },
  { day: "Sun", date: "Nov 1", pro: 23, fast: 14, vision: 2 },
  { day: "Mon", date: "Nov 2", pro: 52, fast: 35, vision: 10 },
  { day: "Tue", date: "Nov 3", pro: 31, fast: 23, vision: 6 },
];

export const tokenUsage = {
  total: "186M",
  shares: [
    { key: "pro" as SeriesKey, label: "Orbit Pro", pct: 58 },
    { key: "fast" as SeriesKey, label: "Orbit Fast", pct: 27 },
    { key: "vision" as SeriesKey, label: "Orbit Vision", pct: 15 },
  ],
};

export const agents = [
  { name: "Support Agent", status: "Live", runs: 612, detail: "97.4% success · 16 failed" },
  { name: "Sales Agent", status: "Idle", runs: 398, detail: "97.7% success · 9 failed" },
  { name: "Research Agent", status: "Error", runs: 274, detail: "94.2% success · 16 failed" },
] as const;

export const agentRuns = {
  total: "1,284",
  delta: "+9.2% vs 1,176",
  successRate: "96.8%",
  successDelta: "+0.6 pt",
  succeeded: 1243,
  failed: 41,
  topFailure: "Top cause: timeout (18)",
  avgRunTime: "2m 14s",
  avgRunTimePrev: "Down from 2m 41s",
  lastFailure: "Last failure 12 min ago",
};

export const credit = {
  balance: "$1,240.50",
  daysLeft: "≈ 18 days left at current usage",
  spentThisWeek: "$486.20",
  monthlyBudget: "$2,000",
  autoTopUp: false,
  // tinggi relatif pengeluaran harian (0–1); index 5 = hari ini (Mon)
  daily: [
    { d: "W", v: 34 },
    { d: "T", v: 38 },
    { d: "F", v: 31 },
    { d: "S", v: 21 },
    { d: "S", v: 18 },
    { d: "M", v: 48 },
    { d: "T", v: 37 },
  ],
  todayIndex: 5,
};

/* ------------------------------------------------------------------ */
/* Overlay                                                             */
/* ------------------------------------------------------------------ */

export type Workspace = { id: string; name: string; env: string; mark: string; dot: string; markBg: string };

export const workspaces: Workspace[] = [
  { id: "prod", name: "Orbit AI", env: "Production", mark: "O", dot: "bg-emerald", markBg: "bg-brand" },
  { id: "staging", name: "Orbit AI", env: "Staging", mark: "O", dot: "bg-orange", markBg: "bg-brand" },
  { id: "sandbox", name: "Atika's sandbox", env: "Personal", mark: "A", dot: "bg-disabled", markBg: "bg-mark-gray" },
];

export const dateRanges = [
  { id: "today", label: "Today", range: "Nov 3" },
  { id: "yesterday", label: "Yesterday", range: "Nov 2" },
  { id: "7d", label: "Last 7 days", range: "Oct 28 – Nov 3" },
  { id: "30d", label: "Last 30 days", range: "Oct 5 – Nov 3" },
  { id: "month", label: "This month", range: "Nov 1 – Nov 3" },
  { id: "90d", label: "Last 90 days", range: "Aug 6 – Nov 3" },
] as const;

export type NotificationKind = "error" | "deploy" | "warning" | "success";

export const notifications: {
  id: string;
  kind: NotificationKind;
  title: string;
  meta: string;
  unread: boolean;
  alert: boolean;
}[] = [
  { id: "n1", kind: "error", title: "Research Agent failed 3 runs", meta: "Timeout on web search tool · 12 min ago", unread: true, alert: true },
  { id: "n2", kind: "deploy", title: "Support Agent deployed", meta: "Production · 1 h ago", unread: true, alert: false },
  { id: "n3", kind: "warning", title: "Rate limit at 90%", meta: "Orbit Pro · 3 h ago", unread: false, alert: true },
  { id: "n4", kind: "success", title: "Fine-tune job completed", meta: "Orbit Fast v1 · 5 h ago", unread: false, alert: false },
];

export const topUpAmounts = [100, 250, 500, 1000];
export const creditBalanceValue = 1240.5;

export type ServiceFigure = "terminal" | "relay" | "cabinet" | "exploded" | "terrain";

export const services: {
  id: string;
  figure: ServiceFigure;
  title: string;
  headline: string;
  cta: string;
  status: string;
  /** status "live" = tombol aktif, selain itu chip abu-abu */
  live: boolean;
}[] = [
  {
    id: "inference",
    figure: "terminal",
    title: "Inference API",
    headline: "Stream answers from Orbit Pro, Fast and Vision in milliseconds.",
    cta: "Read the API docs",
    status: "p50 · 320 ms",
    live: true,
  },
  {
    id: "agents",
    figure: "relay",
    title: "Agent orchestration",
    headline: "Route every task across tools and sub-agents, hop by hop.",
    cta: "Build an agent",
    status: "4 agents live",
    live: true,
  },
  {
    id: "capacity",
    figure: "cabinet",
    title: "Dedicated capacity",
    headline: "Reserve GPU blades that scale out the moment traffic spikes.",
    cta: "Talk to sales",
    status: "12 blades",
    live: true,
  },
  {
    id: "finetune",
    figure: "exploded",
    title: "Fine-tuning",
    headline: "Train Orbit on your own data, one layer at a time.",
    cta: "Start a job",
    status: "Beta",
    live: true,
  },
  {
    id: "observability",
    figure: "terrain",
    title: "Observability",
    headline: "See latency, cost and errors rise and fall across your workspace.",
    cta: "Join waitlist",
    status: "Coming soon",
    live: false,
  },
];
