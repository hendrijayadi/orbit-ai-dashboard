"use client";

import {
  BotIcon,
  ChartColumnIcon,
  CreditCardIcon,
  CubeIcon,
  HeadphonesIcon,
  Key01Icon,
  Moon02Icon,
  Search01Icon,
  SourceCodeSquareIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { useMemo, useState } from "react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Icon } from "@/components/ui/primitives";
import { Kbd, Modal } from "@/components/ui/overlay";

type Command = {
  id: string;
  group: "QUICK ACTIONS" | "RECENT";
  label: string;
  icon: IconSvgElement;
  hint?: string;
  shortcut?: string;
  action?: "topup" | "theme";
};

const commands: Command[] = [
  { id: "agent", group: "QUICK ACTIONS", label: "Create new agent", icon: BotIcon, shortcut: "⌘ N" },
  { id: "playground", group: "QUICK ACTIONS", label: "Open Playground", icon: SourceCodeSquareIcon, shortcut: "⌘ P" },
  { id: "topup", group: "QUICK ACTIONS", label: "Top up credits", icon: CreditCardIcon, action: "topup" },
  { id: "apikey", group: "QUICK ACTIONS", label: "Create API key", icon: Key01Icon },
  { id: "theme", group: "QUICK ACTIONS", label: "Toggle dark mode", icon: Moon02Icon, action: "theme" },
  { id: "support", group: "RECENT", label: "Support Agent", icon: HeadphonesIcon, hint: "Agent" },
  { id: "pro", group: "RECENT", label: "Orbit Pro", icon: CubeIcon, hint: "Model" },
  { id: "usage", group: "RECENT", label: "Usage, last 30 days", icon: ChartColumnIcon, hint: "Report" },
];

export function CommandPalette({
  open,
  onClose,
  onTopUp,
}: {
  open: boolean;
  onClose: () => void;
  onTopUp: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} label="Command palette" className="max-w-[640px] rounded-2xl">
      {/* Isi dipasang ulang setiap dibuka, jadi pencarian selalu mulai kosong */}
      <PaletteContent onClose={onClose} onTopUp={onTopUp} />
    </Modal>
  );
}

function PaletteContent({ onClose, onTopUp }: { onClose: () => void; onTopUp: () => void }) {
  const { resolved, setTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? commands.filter((c) => c.label.toLowerCase().includes(q)) : commands;
  }, [query]);

  const run = (c: Command | undefined) => {
    if (!c) return;
    if (c.action === "topup") onTopUp();
    else if (c.action === "theme") {
      setTheme(resolved === "dark" ? "light" : "dark");
      onClose();
    }
    else onClose();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(results[active]);
    }
  };

  const groups = (["QUICK ACTIONS", "RECENT"] as const)
    .map((g) => ({ g, items: results.filter((c) => c.group === g) }))
    .filter((x) => x.items.length);

  return (
    <>
      <div className="flex h-16 items-center gap-3 border-b border-stroke-soft px-[19px]">
        <Icon icon={Search01Icon} size={20} className="text-strong" />
        <input
          data-autofocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Search agents, models, or actions…"
          aria-label="Search"
          aria-controls="command-list"
          className="min-w-0 flex-1 bg-transparent text-base leading-[26px] text-strong outline-none placeholder:text-soft"
        />
        <button type="button" onClick={onClose} aria-label="Close">
          <Kbd>esc</Kbd>
        </button>
      </div>

      <div id="command-list" role="listbox" className="max-h-[min(368px,55vh)] overflow-y-auto px-[7px] pb-1.5 pt-[14px]">
        {groups.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-muted">No results for “{query}”</p>
        )}
        {groups.map(({ g, items }, gi) => (
          <div key={g} className={gi > 0 ? "mt-[15px]" : ""}>
            <p className="px-3 pb-[5px] text-xs font-medium leading-4 text-soft">{g}</p>
            <div className="flex flex-col gap-0.5">
              {items.map((c) => {
                const index = results.indexOf(c);
                const isActive = index === active;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onMouseMove={() => setActive(index)}
                    onClick={() => run(c)}
                    className={`flex h-10 w-full items-center gap-3 rounded-md px-3 text-left text-sm ${
                      isActive ? "bg-neutral-soft font-medium" : ""
                    }`}
                  >
                    <Icon icon={c.icon} size={18} className="text-strong" />
                    <span className="flex-1 leading-[22px] text-strong">{c.label}</span>
                    {c.shortcut && <span className="text-xs font-medium text-muted">{c.shortcut}</span>}
                    {c.hint && <span className="text-xs font-normal text-soft">{c.hint}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-4 border-t border-stroke-soft px-[19px] py-[13px] text-xs leading-[18px] text-muted">
        <span>↑↓ to navigate</span>
        <span>↵ to open</span>
        <span>esc to close</span>
      </div>
    </>
  );
}
