// Data dummy halaman Playground.
import type { SeriesKey } from "./dashboard";

export type PlayModel = { id: SeriesKey | "mini" | "ultra"; label: string; apiId: string; meta: string; color: string };

export const playModels: PlayModel[] = [
  { id: "pro", label: "Orbit Pro", apiId: "orbit-pro", meta: "790 ms · 200K context", color: "var(--color-brand)" },
  { id: "fast", label: "Orbit Fast", apiId: "orbit-fast", meta: "290 ms · 128K context", color: "var(--color-lime)" },
  { id: "vision", label: "Orbit Vision", apiId: "orbit-vision", meta: "1.10 s · 64K context", color: "var(--color-contrast)" },
];

export const unavailableModels = [
  { id: "mini", label: "Orbit Mini", badge: "Not enabled", action: "Enable" },
  { id: "ultra", label: "Orbit Ultra", badge: "Preview", action: "Request access" },
] as const;

export type ToolId = "knowledge_base" | "web_search" | "code_interpreter";
export const tools: { id: ToolId; label: string; desc: string }[] = [
  { id: "knowledge_base", label: "knowledge_base", desc: "Search help articles" },
  { id: "web_search", label: "web_search", desc: "Search the public web" },
  { id: "code_interpreter", label: "code_interpreter", desc: "Run Python in a sandbox" },
];

export type Settings = {
  model: SeriesKey;
  temperature: number;
  maxTokens: number;
  topP: number;
  format: "text" | "json";
  tools: Record<ToolId, boolean>;
};

export type Preset = { id: string; name: string; agent?: "support" | "sales" | "research"; settings: Settings };

const base = (model: SeriesKey, temperature: number, kb: boolean): Settings => ({
  model,
  temperature,
  maxTokens: 1024,
  topP: 1,
  format: "text",
  tools: { knowledge_base: kb, web_search: !kb && model === "pro", code_interpreter: false },
});

export const initialPresets: Preset[] = [
  { id: "support", name: "Support Agent", agent: "support", settings: base("pro", 0.7, true) },
  { id: "sales", name: "Sales Agent", agent: "sales", settings: base("fast", 0.9, false) },
  { id: "research", name: "Research Agent", agent: "research", settings: base("pro", 0.2, false) },
];

export const DEFAULT_SYSTEM =
  "You are the Support Agent for Orbit AI. Answer with facts from the knowledge base only. Keep replies under 120 words and offer a next step. If you are not sure, say so and hand off to a human.";

export type ToolCall = {
  name: string;
  results: number;
  ms: number;
  query: string;
  hits: { title: string; score: number }[];
};

export type Message =
  | { id: string; role: "user"; text: string }
  | {
      id: string;
      role: "assistant";
      model: SeriesKey;
      text: string;
      tool?: ToolCall;
      tokensIn?: number;
      tokensOut?: number;
      ms?: number;
      cost?: number;
      status: "done" | "streaming" | "stopped" | "rate_limited";
    };

export const kbCall: ToolCall = {
  name: "knowledge_base.search",
  results: 3,
  ms: 210,
  query: "duplicate charge refund October",
  hits: [
    { title: "Refunds for duplicate charges", score: 0.92 },
    { title: "How payment retries work", score: 0.88 },
    { title: "When to hand off to Billing", score: 0.71 },
  ],
};

export const EMAIL_REPLY =
  "Subject: Your duplicate October charge\n\nHi there, the second charge came from a payment retry and will be refunded within 5 to 7 business days. You don't need to do anything. If the refund hasn't arrived after 7 business days, reply to this email with the last 4 digits of your card and we'll sort it out right away.\n\nBest,\nOrbit AI Support";

export const initialMessages: Message[] = [
  { id: "m1", role: "user", text: "A customer says they were charged twice for the Pro plan in October. What should I tell them?" },
  {
    id: "m2",
    role: "assistant",
    model: "pro",
    tool: kbCall,
    text: "Sorry about the double charge. Duplicate charges in October came from a payment retry and are refunded automatically within 5 to 7 business days. Please ask the customer for the last 4 digits of the card and the invoice number so we can confirm the refund. If it has not arrived after 7 business days, hand the case to Billing.",
    tokensIn: 1284,
    tokensOut: 312,
    ms: 712,
    cost: 0.0021,
    status: "done",
  },
  { id: "m3", role: "user", text: "Write it as a short email I can send." },
];

/** Jawaban simulasi untuk pesan baru dari pengguna. */
export function mockReply(prompt: string): string {
  const p = prompt.toLowerCase();
  if (p.includes("shorter") || p.includes("short"))
    return "Hi there, the extra October charge was a payment retry. It will be refunded automatically within 5 to 7 business days. If it hasn't arrived by then, reply with the last 4 digits of your card and we'll fix it.";
  if (p.includes("spanish") || p.includes("español"))
    return "Hola, el segundo cargo de octubre fue un reintento de pago y se reembolsará automáticamente en 5 a 7 días hábiles.";
  return "Got it. Based on the knowledge base, duplicate charges come from payment retries and are refunded within 5 to 7 business days. If you share more details I can tailor the reply, or hand the case to Billing.";
}
