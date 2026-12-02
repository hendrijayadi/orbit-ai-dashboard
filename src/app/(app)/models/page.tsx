import type { Metadata } from "next";
import { Suspense } from "react";
import { ModelsView } from "@/components/models/ModelsView";

export const metadata: Metadata = { title: "Models – Orbit AI" };

export default function ModelsPage() {
  // ModelsView membaca ?enable= / ?request= dari URL, jadi perlu Suspense
  return (
    <Suspense>
      <ModelsView />
    </Suspense>
  );
}
