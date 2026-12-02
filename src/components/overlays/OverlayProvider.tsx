"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { CommandPalette } from "./CommandPalette";
import { TopUpModal } from "./TopUpModal";

type OverlayContextValue = {
  openPalette: () => void;
  openTopUp: () => void;
};

const OverlayContext = createContext<OverlayContextValue | null>(null);

export function useOverlays() {
  const ctx = useContext(OverlayContext);
  if (!ctx) throw new Error("useOverlays must be used inside <OverlayProvider>");
  return ctx;
}

/**
 * Menyimpan state modal global (command palette & top up) dan
 * shortcut keyboard ⌘K / Ctrl+K.
 */
export function OverlayProvider({ children }: { children: ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [topUpOpen, setTopUpOpen] = useState(false);

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const openTopUp = useCallback(() => {
    setPaletteOpen(false);
    setTopUpOpen(true);
  }, []);
  const closeTopUp = useCallback(() => setTopUpOpen(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const value = useMemo(() => ({ openPalette, openTopUp }), [openPalette, openTopUp]);

  return (
    <OverlayContext.Provider value={value}>
      {children}
      <CommandPalette open={paletteOpen} onClose={closePalette} onTopUp={openTopUp} />
      <TopUpModal open={topUpOpen} onClose={closeTopUp} />
    </OverlayContext.Provider>
  );
}
