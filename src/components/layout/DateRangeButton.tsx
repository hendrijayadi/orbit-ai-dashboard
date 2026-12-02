"use client";

import { ArrowDown01Icon, Calendar03Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import { MenuDivider, Popover, Toggle } from "@/components/ui/overlay";
import { Icon } from "@/components/ui/primitives";
import { dateRanges } from "@/data/dashboard";

export type RangeOption = { id: string; label: string; range?: string };

/** Tombol + dropdown rentang tanggal (dipakai di semua halaman). */
export function DateRangeButton({
  options = dateRanges,
  defaultId = "7d",
  onChange,
}: {
  options?: readonly RangeOption[];
  defaultId?: string;
  onChange?: (id: string) => void;
}) {
  const [rangeId, setRangeId] = useState<string>(defaultId);
  const [compare, setCompare] = useState(true);
  const range = options.find((r) => r.id === rangeId)!;

  return (
    <Popover
      align="end"
      width={300}
      trigger={(props) => (
        <button
          type="button"
          {...props}
          className="flex h-11 items-center gap-1.5 rounded-full border border-stroke bg-surface px-[18px] text-sm font-medium leading-5 text-strong transition-colors hover:bg-neutral-weak"
        >
          <Icon icon={Calendar03Icon} size={18} />
          <span className="whitespace-nowrap">
            {range.label}
            {range.range && <span className="hidden sm:inline"> · {range.range}</span>}
          </span>
          <Icon icon={ArrowDown01Icon} size={16} />
        </button>
      )}
      className="p-[7px]"
    >
      {(close) => (
        <>
          <div className="flex flex-col gap-0.5">
            {options.map((r) => {
              const selected = r.id === rangeId;
              return (
                <button
                  key={r.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    setRangeId(r.id);
                    onChange?.(r.id);
                    close();
                  }}
                  className={`flex h-10 w-full items-center rounded-md px-3.5 text-left text-sm transition-colors ${
                    selected ? "bg-neutral-soft font-medium" : "hover:bg-neutral-weak"
                  } text-strong`}
                >
                  <span className="flex-1">{r.label}</span>
                  {selected && <Icon icon={Tick02Icon} size={18} className="text-brand" />}
                </button>
              );
            })}
          </div>
          <MenuDivider />
          <button
            type="button"
            onClick={close}
            className="flex h-10 w-full items-center gap-2.5 rounded-md px-3 text-left text-sm text-strong hover:bg-neutral-weak"
          >
            <Icon icon={Calendar03Icon} size={18} />
            Custom range…
          </button>
          <MenuDivider />
          <div className="flex items-center justify-between px-2 py-[9px]">
            <span className="text-xs leading-[18px] text-strong">Compare to previous period</span>
            <Toggle checked={compare} onChange={setCompare} label="Compare to previous period" />
          </div>
        </>
      )}
    </Popover>
  );
}
