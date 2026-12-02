// Data dummy halaman Models.

export type ModelId = "pro" | "fast" | "vision" | "mini" | "ultra";
export type ModelStatus = "enabled" | "not_enabled" | "preview" | "requested";

export type ModelInfo = {
  id: ModelId;
  label: string;
  color: string;
  description: string;
  type: string;
  bestFor: string;
  input: string;
  context: string;
  contextK: number;
  maxOutput: string;
  latency: string;
  latencyMs: number | null;
  rateLimit: number | null;
  requests7d: number | null; // ribuan
  share: number | null;
  peak: number | null;
  status: ModelStatus;
  isDefault?: boolean;
};

export const models: ModelInfo[] = [
  {
    id: "pro",
    label: "Orbit Pro",
    color: "var(--color-brand)",
    description: "Best quality for agents, tool use and long documents.",
    type: "Text · Tools",
    bestFor: "Agents and long documents",
    input: "Text, tools",
    context: "200K",
    contextK: 200,
    maxOutput: "16K",
    latency: "790 ms",
    latencyMs: 790,
    rateLimit: 3000,
    requests7d: 255,
    share: 52.9,
    peak: 90,
    status: "enabled",
    isDefault: true,
  },
  {
    id: "fast",
    label: "Orbit Fast",
    color: "var(--color-lime)",
    description: "Low latency and low cost for chat and classification.",
    type: "Text",
    bestFor: "Chat and classification",
    input: "Text",
    context: "128K",
    contextK: 128,
    maxOutput: "8K",
    latency: "290 ms",
    latencyMs: 290,
    rateLimit: 5000,
    requests7d: 176,
    share: 36.5,
    peak: 54,
    status: "enabled",
  },
  {
    id: "vision",
    label: "Orbit Vision",
    color: "var(--color-contrast)",
    description: "Reads images, screenshots and scanned files.",
    type: "Image + text",
    bestFor: "Images and scans",
    input: "Image + text",
    context: "64K",
    contextK: 64,
    maxOutput: "4K",
    latency: "1.10 s",
    latencyMs: 1100,
    rateLimit: 1000,
    requests7d: 51,
    share: 10.6,
    peak: 31,
    status: "enabled",
  },
  {
    id: "mini",
    label: "Orbit Mini",
    color: "var(--color-disabled)",
    description: "Smallest and fastest text model.",
    type: "Text",
    bestFor: "Routing and short answers",
    input: "Text",
    context: "32K",
    contextK: 32,
    maxOutput: "4K",
    latency: "140 ms",
    latencyMs: 140,
    rateLimit: 8000,
    requests7d: null,
    share: null,
    peak: null,
    status: "not_enabled",
  },
  {
    id: "ultra",
    label: "Orbit Ultra",
    color: "var(--color-disabled)",
    description: "Preview model with a 1M token context.",
    type: "Text · Tools",
    bestFor: "Very long documents",
    input: "Text, tools",
    context: "1M",
    contextK: 1000,
    maxOutput: "32K",
    latency: "—",
    latencyMs: null,
    rateLimit: null,
    requests7d: null,
    share: null,
    peak: null,
    status: "preview",
  },
];

export type AgentId = "support" | "sales" | "research";
export type Routing = {
  agent: AgentId;
  name: string;
  primary: ModelId;
  fallback: ModelId | null;
  on429: boolean;
  on5xx: boolean;
  latencyAbove: number | null;
};

export const initialRouting: Routing[] = [
  { agent: "support", name: "Support Agent", primary: "pro", fallback: "fast", on429: true, on5xx: true, latencyAbove: null },
  { agent: "sales", name: "Sales Agent", primary: "fast", fallback: "pro", on429: true, on5xx: false, latencyAbove: null },
  { agent: "research", name: "Research Agent", primary: "pro", fallback: null, on429: true, on5xx: true, latencyAbove: null },
];

export const usedBy: Record<ModelId, string> = {
  pro: "Support, Research",
  fast: "Sales",
  vision: "None",
  mini: "None",
  ultra: "None",
};
