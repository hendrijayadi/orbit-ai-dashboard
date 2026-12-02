"use client";

import {
  Alert02Icon,
  ArrowDown01Icon,
  BotIcon,
  Calendar03Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  Notification03Icon,
  Search01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { useState } from "react";
import { useOverlays } from "@/components/overlays/OverlayProvider";
import { MenuDivider, Popover, Toggle } from "@/components/ui/overlay";
import { Icon } from "@/components/ui/primitives";
import { dateRanges, notifications as initialNotifications, user, type NotificationKind } from "@/data/dashboard";

const iconButton =
  "relative inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-stroke bg-surface text-strong transition-[background-color,transform] duration-150 hover:bg-neutral-weak active:scale-95";

const kindStyle: Record<NotificationKind, { icon: IconSvgElement; tile: string }> = {
  error: { icon: CancelCircleIcon, tile: "bg-danger-weak text-red" },
  deploy: { icon: BotIcon, tile: "bg-brand-weak text-brand" },
  warning: { icon: Alert02Icon, tile: "bg-warning-weak text-orange" },
  success: { icon: CheckmarkCircle02Icon, tile: "bg-success-weak text-success" },
};

function NotificationsButton() {
  const [items, setItems] = useState(initialNotifications);
  const [tab, setTab] = useState<"all" | "alerts">("all");
  const unread = items.filter((n) => n.unread).length;
  const shown = tab === "all" ? items : items.filter((n) => n.alert);

  return (
    <Popover
      align="end"
      width={380}
      role="dialog"
      // di layar HP: menempel ke tepi layar agar tidak terpotong
      className="max-sm:fixed! max-sm:inset-x-4! max-sm:top-[172px]! max-sm:w-auto!"
      trigger={(props) => (
        <button type="button" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} {...props} className={iconButton}>
          <Icon icon={Notification03Icon} size={20} />
          {unread > 0 && (
            <span className="absolute right-[10px] top-[9px] flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-brand opacity-60 motion-reduce:hidden [animation-iteration-count:3]" />
              <span className="relative size-2 rounded-full border-[1.5px] border-white bg-brand" />
            </span>
          )}
        </button>
      )}
    >
      {() => (
        <>
          <div className="px-[19px] pt-[17px]">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-medium leading-5 text-strong">Notifications</h2>
              <button
                type="button"
                disabled={!unread}
                onClick={() => setItems((list) => list.map((n) => ({ ...n, unread: false })))}
                className="text-xs font-medium leading-4 text-brand hover:underline disabled:text-soft disabled:no-underline"
              >
                Mark all as read
              </button>
            </div>
            <div role="tablist" className="mt-3.5 flex gap-2 pb-3">
              {(
                [
                  ["all", "All", items.length],
                  ["alerts", "Alerts", items.filter((n) => n.alert).length],
                ] as const
              ).map(([id, label, count]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium leading-4 transition-colors ${
                    tab === id ? "bg-contrast text-white" : "bg-neutral-weak text-strong hover:bg-neutral-soft"
                  }`}
                >
                  {label}&nbsp;&nbsp;{count}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1 border-t border-stroke-soft p-[7px]">
            {shown.map((n) => {
              const k = kindStyle[n.kind];
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setItems((list) => list.map((x) => (x.id === n.id ? { ...x, unread: false } : x)))}
                  className={`flex h-[68px] w-full items-center gap-3 rounded-lg px-3 text-left transition-colors ${
                    n.unread ? "bg-brand-subtle hover:bg-brand-weak" : "hover:bg-neutral-weak"
                  }`}
                >
                  <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${k.tile}`}>
                    <Icon icon={k.icon} size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium leading-4 text-strong">{n.title}</span>
                    <span className="mt-[3px] block truncate text-xs leading-[18px] text-muted">{n.meta}</span>
                  </span>
                  {n.unread && <span className="size-2 shrink-0 self-start mt-[14px] rounded-full bg-brand" />}
                </button>
              );
            })}
          </div>
          <div className="border-t border-stroke-soft py-[17px] text-center">
            <a href="#" className="text-xs font-medium leading-4 text-brand hover:underline">
              View all notifications
            </a>
          </div>
        </>
      )}
    </Popover>
  );
}

function DateRangeButton() {
  const [rangeId, setRangeId] = useState<string>("7d");
  const [compare, setCompare] = useState(true);
  const range = dateRanges.find((r) => r.id === rangeId)!;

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
            <span className="hidden sm:inline"> · {range.range}</span>
          </span>
          <Icon icon={ArrowDown01Icon} size={16} />
        </button>
      )}
      className="p-[7px]"
    >
      {(close) => (
        <>
          <div className="flex flex-col gap-0.5">
            {dateRanges.map((r) => {
              const selected = r.id === rangeId;
              return (
                <button
                  key={r.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    setRangeId(r.id);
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

export function PageHeader() {
  const { openPalette } = useOverlays();
  return (
    <header className="relative z-20 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-[28px] font-medium leading-9 tracking-[-0.32px] sm:text-[32px] sm:leading-10">
          Good morning, <span className="text-soft">{user.name}</span>
        </h1>
        <p className="text-sm leading-[22px] text-muted">
          Here&apos;s how your AI workspace performed in the last 7 days.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button type="button" aria-label="Search" onClick={openPalette} className={iconButton}>
          <Icon icon={Search01Icon} size={20} />
        </button>
        <NotificationsButton />
        <DateRangeButton />
      </div>
    </header>
  );
}
