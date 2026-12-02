import { Sidebar } from "@/components/layout/Sidebar";
import { OverlayProvider } from "@/components/overlays/OverlayProvider";

/** Kerangka bersama semua halaman: sidebar + area konten. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <OverlayProvider>
      <div className="flex min-h-screen items-start gap-6 p-4">
        <Sidebar />
        <main className="min-w-0 flex-1 pb-4 pt-[14px] lg:pr-4">{children}</main>
      </div>
    </OverlayProvider>
  );
}
