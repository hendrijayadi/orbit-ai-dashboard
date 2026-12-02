"use client";

import { useOverlays } from "./OverlayProvider";

export function TopUpButton() {
  const { openTopUp } = useOverlays();
  return (
    <button
      type="button"
      onClick={openTopUp}
      className="mt-auto h-12 w-full rounded-full bg-surface px-4 text-base font-medium leading-6 text-strong transition-[background-color,transform] duration-150 hover:bg-neutral-soft active:scale-[0.98]"
    >
      Top up credits
    </button>
  );
}
