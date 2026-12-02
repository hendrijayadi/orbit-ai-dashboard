// Data dummy halaman Usage (angka mengikuti desain Figma).
import type { SeriesKey } from "./dashboard";

export const usageKpis = [
  { label: "Total spend", value: "$486.20", delta: "+11.5%", note: "vs $436.10 previous 7 days" },
  { label: "Tokens", value: "186M", delta: "+8.1%", note: "140.1M input · 45.9M output" },
  { label: "Requests", value: "482K", delta: "+12.4%", note: "vs 429K previous 7 days" },
  { label: "Cost per 1K requests", value: "$1.01", delta: "-0.8%", note: "vs $1.02 previous 7 days" },
];

export type UsageModel = {
  key: SeriesKey;
  label: string;
  color: string;
  requests: number; // ribuan
  inputTokens: number; // juta
  outputTokens: number; // juta
  spend: number; // USD
};

export const usageModels: UsageModel[] = [
  { key: "pro", label: "Orbit Pro", color: "var(--color-brand)", requests: 255, inputTokens: 79.6, outputTokens: 28.3, spend: 331.4 },
  { key: "fast", label: "Orbit Fast", color: "var(--color-lime)", requests: 176, inputTokens: 38.1, outputTokens: 12.1, spend: 90.1 },
  { key: "vision", label: "Orbit Vision", color: "var(--color-contrast)", requests: 51, inputTokens: 22.4, outputTokens: 5.5, spend: 64.7 },
];

export const totalSpend = usageModels.reduce((s, m) => s + m.spend, 0);

/** Satu baris per hari. Spend dipecah per model sesuai porsi mingguan. */
export const usageDays = [
  { day: "Wed", date: "Oct 28", spend: 72.4, tokens: 30.9, requests: 80 },
  { day: "Thu", date: "Oct 29", spend: 81.1, tokens: 34.0, requests: 88 },
  { day: "Fri", date: "Oct 30", spend: 66.3, tokens: 27.8, requests: 72 },
  { day: "Sat", date: "Oct 31", spend: 44.9, tokens: 17.8, requests: 46 },
  { day: "Sun", date: "Nov 1", spend: 39.2, tokens: 15.1, requests: 39 },
  { day: "Mon", date: "Nov 2", spend: 103.5, tokens: 37.4, requests: 97 },
  { day: "Tue", date: "Nov 3", spend: 78.8, tokens: 23.0, requests: 60 },
];
export type UsageDay = (typeof usageDays)[number];

export const BUDGET_PACE = 65; // USD per hari
export const INPUT_SHARE = 140.1 / 186; // porsi token input

/** Spend per model untuk satu hari. Angka hari Thu mengikuti tooltip di desain. */
export function spendByModel(d: UsageDay): Record<SeriesKey, number> {
  const pro = +(d.spend * 0.682).toFixed(2);
  const fast = +(d.spend * 0.185).toFixed(2);
  return { pro, fast, vision: +(d.spend - pro - fast).toFixed(2) };
}

export const budget = {
  spent: 1312.4,
  amount: 2000,
  cycle: "Oct 15 – Nov 14",
  dayOfCycle: 20,
  daysInCycle: 31,
  avgDaily: 65.62,
  projected: 2034,
  passesOn: "Nov 13",
};

export const rateLimits = [
  { key: "pro" as SeriesKey, label: "Orbit Pro", peak: 2700, limit: 3000 },
  { key: "fast" as SeriesKey, label: "Orbit Fast", peak: 2700, limit: 5000 },
  { key: "vision" as SeriesKey, label: "Orbit Vision", peak: 310, limit: 1000 },
];

export const apiKeys = [
  { id: "prod", name: "Production backend", masked: "sk-orb-…9f2a", requests: 312, spend: 318.9, lastUsed: "Just now", revoked: false },
  { id: "widget", name: "Support widget", masked: "sk-orb-…4c81", requests: 121, spend: 112.4, lastUsed: "2 min ago", revoked: false },
  { id: "staging", name: "Staging", masked: "sk-orb-…77de", requests: 49, spend: 54.9, lastUsed: "1 h ago", revoked: false },
  { id: "mobile", name: "Old mobile app", masked: "sk-orb-…01bb", requests: 0, spend: 0, lastUsed: "Revoked Sep 30", revoked: true },
];

export type AlertTone = "warning" | "danger" | "neutral";
export type UsageAlert = { id: string; name: string; status: string; tone: AlertTone; enabled: boolean };

export const initialAlerts: UsageAlert[] = [
  { id: "a1", name: "Daily spend over $100", status: "Triggered Nov 2", tone: "warning", enabled: true },
  { id: "a2", name: "Orbit Pro over 85% of RPM", status: "Triggered 3 h ago", tone: "danger", enabled: true },
  { id: "a3", name: "Monthly spend over $2,000", status: "Forecast Nov 13", tone: "neutral", enabled: true },
];

export const usd = (v: number, decimals = 2) =>
  `$${v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
