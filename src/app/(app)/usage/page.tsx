import type { Metadata } from "next";
import { UsageView } from "@/components/usage/UsageView";

export const metadata: Metadata = { title: "Usage – Orbit AI" };

export default function UsagePage() {
  return <UsageView />;
}
