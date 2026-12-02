import type { Metadata } from "next";
import { LogsView } from "@/components/logs/LogsView";

export const metadata: Metadata = { title: "Logs – Orbit AI" };

export default function LogsPage() {
  return <LogsView />;
}
