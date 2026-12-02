// Data dummy halaman Logs. 10 baris teratas & baris error mengikuti desain Figma;
// sisanya dibuat secara deterministik (seeded) agar pagination bisa dicoba.
import type { SeriesKey } from "./dashboard";

export type SourceId = "support-agent" | "sales-agent" | "research-agent" | "prod-backend" | "support-widget" | "staging";

export const sources: Record<SourceId, { label: string; kind: "agent" | "key" }> = {
  "support-agent": { label: "Support Agent", kind: "agent" },
  "sales-agent": { label: "Sales Agent", kind: "agent" },
  "research-agent": { label: "Research Agent", kind: "agent" },
  "prod-backend": { label: "Production backend", kind: "key" },
  "support-widget": { label: "Support widget", kind: "key" },
  staging: { label: "Staging", kind: "key" },
};

export type LogRow = {
  id: string;
  time: string; // HH:MM:SS.mmm
  status: number;
  source: SourceId;
  model: SeriesKey;
  endpoint: string;
  tokensIn: number;
  tokensOut: number;
  latencyMs: number;
  cost: number;
  userId: string;
  region: string;
};

type Seed = [string, number, SourceId, SeriesKey, string, number, number, number, number];

// [time, status, source, model, endpoint, in, out, latencyMs, cost]
const designRows: Seed[] = [
  ["14:32:08.412", 200, "support-agent", "pro", "chat.completions", 1842, 296, 712, 0.0021],
  ["14:32:05.130", 200, "prod-backend", "fast", "chat.completions", 640, 118, 284, 0.0005],
  ["14:31:59.877", 429, "prod-backend", "pro", "chat.completions", 0, 0, 12, 0],
  ["14:31:57.204", 200, "sales-agent", "fast", "chat.completions", 2110, 402, 455, 0.0006],
  ["14:31:52.661", 504, "research-agent", "pro", "tools.web_search", 3204, 0, 30000, 0.0018],
  ["14:31:48.093", 200, "support-widget", "fast", "chat.completions", 512, 140, 251, 0.0004],
  ["14:31:44.520", 200, "prod-backend", "vision", "images.analyze", 1020, 88, 1180, 0.0013],
  ["14:31:40.318", 200, "support-agent", "pro", "chat.completions", 1566, 241, 688, 0.0019],
  ["14:31:33.745", 200, "prod-backend", "pro", "embeddings", 4096, 0, 190, 0.0003],
  ["14:31:30.002", 429, "support-widget", "pro", "chat.completions", 0, 0, 9, 0],
];

const errorRows: Seed[] = [
  ["14:29:14.385", 400, "staging", "fast", "chat.completions", 0, 0, 6, 0],
  ["14:27:41.950", 504, "research-agent", "pro", "tools.web_search", 2988, 0, 30000, 0.0016],
  ["14:25:03.118", 429, "prod-backend", "pro", "embeddings", 0, 0, 11, 0],
  ["14:22:47.602", 500, "prod-backend", "vision", "images.analyze", 1020, 0, 2840, 0.0013],
  ["14:19:30.244", 429, "support-widget", "pro", "chat.completions", 0, 0, 10, 0],
  ["14:16:12.731", 504, "research-agent", "pro", "tools.web_search", 3410, 0, 30000, 0.0019],
  ["14:12:58.409", 429, "prod-backend", "pro", "chat.completions", 0, 0, 13, 0],
];

/** PRNG kecil dengan seed tetap supaya data selalu sama. */
function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const toMs = (t: string) => {
  const [h, m, s] = t.split(":");
  return (+h * 3600 + +m * 60 + parseFloat(s)) * 1000;
};
export const fmtTime = (ms: number) => {
  const h = Math.floor(ms / 3600000) % 24;
  const m = Math.floor(ms / 60000) % 60;
  const s = Math.floor(ms / 1000) % 60;
  const r = Math.floor(ms % 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(r).padStart(3, "0")}`;
};

const regions = ["us-east-1", "us-west-2", "eu-west-1"];
const okSources: SourceId[] = ["support-agent", "prod-backend", "prod-backend", "sales-agent", "support-widget", "research-agent", "staging"];
const endpointsFor: Record<SeriesKey, string[]> = {
  pro: ["chat.completions", "chat.completions", "embeddings", "tools.web_search"],
  fast: ["chat.completions", "chat.completions", "embeddings"],
  vision: ["images.analyze"],
};
const pricePer1K: Record<SeriesKey, number> = { pro: 0.00095, fast: 0.0007, vision: 0.0012 };

export function makeRandomRow(rand: () => number, timeMs: number, idx: number): LogRow {
  const model: SeriesKey = rand() < 0.55 ? "pro" : rand() < 0.8 ? "fast" : "vision";
  const endpoint = endpointsFor[model][Math.floor(rand() * endpointsFor[model].length)];
  const tokensIn = Math.round(300 + rand() * 3800);
  const tokensOut = endpoint === "embeddings" ? 0 : Math.round(60 + rand() * 420);
  return {
    id: `req_${(idx * 7919 + 104729).toString(36)}${Math.floor(rand() * 1e6).toString(36)}`,
    time: fmtTime(timeMs),
    status: 200,
    source: okSources[Math.floor(rand() * okSources.length)],
    model,
    endpoint,
    tokensIn,
    tokensOut,
    latencyMs: Math.round(model === "vision" ? 800 + rand() * 900 : 150 + rand() * 800),
    cost: +(((tokensIn + tokensOut) / 1000) * pricePer1K[model]).toFixed(4),
    userId: `usr_${Math.floor(rand() * 9e4 + 1e4)}`,
    region: regions[Math.floor(rand() * regions.length)],
  };
}

function fromSeed(s: Seed, i: number, rand: () => number): LogRow {
  return {
    id: `req_${(i * 104723 + 7).toString(36)}${Math.floor(rand() * 1e6).toString(36)}`,
    time: s[0],
    status: s[1],
    source: s[2],
    model: s[3],
    endpoint: s[4],
    tokensIn: s[5],
    tokensOut: s[6],
    latencyMs: s[7],
    cost: s[8],
    userId: `usr_${Math.floor(rand() * 9e4 + 1e4)}`,
    region: regions[Math.floor(rand() * regions.length)],
  };
}

function buildLogs(): LogRow[] {
  const rand = mulberry32(42);
  const rows = designRows.map((s, i) => fromSeed(s, i, rand));
  const errors = errorRows.map((s, i) => fromSeed(s, 100 + i, rand));
  let t = toMs("14:31:30.002");
  let i = 0;
  // isi baris sukses di antara error sampai ~14:05
  while (t > toMs("14:05:00.000")) {
    t -= 1500 + rand() * 4500;
    while (errors.length && toMs(errors[0].time) > t) rows.push(errors.shift()!);
    rows.push(makeRandomRow(rand, t, i++));
  }
  return rows;
}

export const logRows = buildLogs();
export const TOTAL_REQUESTS = 68412;
export const TOTAL_ERRORS = 958;

export const statusLabel: Record<number, string> = {
  200: "200 OK",
  400: "400",
  429: "429",
  500: "500",
  504: "504",
};

export const statusTree = [
  { id: "2xx", label: "2xx Success", count: 67454, dot: "bg-success", codes: [200] },
  {
    id: "4xx",
    label: "4xx Client errors",
    count: 742,
    dot: "bg-warning",
    codes: [429, 400],
    children: [
      { code: 429, label: "429 Rate limited", count: 640 },
      { code: 400, label: "400 Bad request", count: 102 },
    ],
  },
  {
    id: "5xx",
    label: "5xx Server errors",
    count: 216,
    dot: "bg-red",
    codes: [504, 500],
    children: [
      { code: 504, label: "504 Gateway timeout", count: 171 },
      { code: 500, label: "500 Internal error", count: 45 },
    ],
  },
] as const;

export const allStatusCodes = [200, 429, 400, 504, 500];

export const errorTitles: Record<number, { title: string; detail: (r: LogRow) => string; type: string }> = {
  400: { title: "Bad request", detail: () => "messages[0].content must be a string or an array.", type: "invalid_request" },
  429: { title: "Rate limited", detail: (r) => `${r.model === "pro" ? "Orbit Pro" : "Model"} is over 3,000 requests per minute.`, type: "rate_limit_exceeded" },
  500: { title: "Internal error", detail: () => "The model worker crashed while processing the image.", type: "internal_error" },
  504: { title: "Gateway timeout", detail: () => "tools.web_search did not respond within the 30 s limit.", type: "tool_timeout" },
};

/* Histogram per jam (24 jam terakhir). Nilai dalam jumlah request. */
const fills = [45, 41, 38, 33, 30, 26, 23, 21, 20, 20, 21, 26, 35, 46, 56, 63, 66, 69, 68, 66, 68, 69, 71, 73];
export const HOURLY_LIMIT = 5000;
export const hourly = fills.map((f, i) => {
  const hour = (15 + i) % 24;
  const total = Math.round(f * 62.5 + ((i * 37) % 23));
  const pro = Math.round(total * 0.53);
  const fast = Math.round(total * 0.365);
  return {
    hour,
    label: `${String(hour).padStart(2, "0")}:00`,
    total,
    pro,
    fast,
    vision: total - pro - fast,
    errors: hour === 11 ? 254 : Math.round(total * 0.012),
    spike: hour === 11,
  };
});
// 11:00 mengikuti tooltip di desain
Object.assign(hourly[20], { total: 4231, pro: 2238, fast: 1545, vision: 448 });
