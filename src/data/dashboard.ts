// Data dummy dashboard — nanti bisa diganti dengan data dari API.

export type SeriesKey = "pro" | "fast" | "vision";

export const user = { name: "Atika", initials: "AT" };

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
  { day: "Wed", date: "Oct 28", pro: 40, fast: 29, vision: 11 },
  { day: "Thu", date: "Oct 29", pro: 46, fast: 29, vision: 13 },
  { day: "Fri", date: "Oct 30", pro: 37, fast: 25, vision: 10 },
  { day: "Sat", date: "Oct 31", pro: 26, fast: 18, vision: 2 },
  { day: "Sun", date: "Nov 1", pro: 23, fast: 14, vision: 2 },
  { day: "Mon", date: "Nov 2", pro: 52, fast: 33, vision: 12 },
  { day: "Tue", date: "Nov 3", pro: 31, fast: 21, vision: 8 },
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
