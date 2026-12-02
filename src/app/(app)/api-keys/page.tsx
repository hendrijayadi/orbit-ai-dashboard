import type { Metadata } from "next";
import { ApiKeysView } from "@/components/apikeys/ApiKeysView";

export const metadata: Metadata = { title: "API keys – Orbit AI" };

export default function ApiKeysPage() {
  return <ApiKeysView />;
}
