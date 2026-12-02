"use client";

import {
  Add01Icon,
  Logout03Icon,
  PreferenceHorizontalIcon,
  Sun03Icon,
  Moon02Icon,
  Tick02Icon,
  UserIcon,
  KeyboardIcon,
  ChartColumnIcon,
  ChartIncreaseIcon,
  CreditCardIcon,
  CubeIcon,
  DashboardSquare01Icon,
  HeadphonesIcon,
  HelpCircleIcon,
  Key01Icon,
  LeftToRightListBulletIcon,
  Search01Icon,
  Settings01Icon,
  SourceCodeSquareIcon,
  SparklesIcon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useOverlays } from "@/components/overlays/OverlayProvider";
import { useTheme, type ThemePref } from "@/components/theme/ThemeProvider";
import {
  MenuDivider,
  MenuItem,
  MenuLabel,
  Popover,
} from "@/components/ui/overlay";
import { Icon } from "@/components/ui/primitives";
import { user, workspaces } from "@/data/dashboard";

type NavItem = { label: string; icon: IconSvgElement; href?: string };

const groups: { title: string; items: NavItem[] }[] = [
  {
    title: "MONITOR",
    items: [
      { label: "Overview", icon: DashboardSquare01Icon, href: "/" },
      { label: "Usage", icon: ChartColumnIcon, href: "/usage" },
      { label: "Logs", icon: LeftToRightListBulletIcon, href: "/logs" },
    ],
  },
  {
    title: "BUILD",
    items: [
      { label: "Playground", icon: SourceCodeSquareIcon, href: "/playground" },
      { label: "Models", icon: CubeIcon, href: "/models" },
    ],
  },
];

const accountItems: NavItem[] = [
  { label: "Billing", icon: CreditCardIcon, href: "/billing" },
  { label: "API keys", icon: Key01Icon, href: "/api-keys" },
];

const footerItems: NavItem[] = [
  { label: "Settings", icon: Settings01Icon, href: "/settings" },
  { label: "Help & docs", icon: HelpCircleIcon, href: "/help" },
];

const agentItems = [
  {
    name: "Support Agent",
    icon: HeadphonesIcon,
    tile: "bg-brand-weak text-brand",
    status: "Live",
    tone: "text-success",
    dot: "bg-emerald",
  },
  {
    name: "Sales Agent",
    icon: ChartIncreaseIcon,
    tile: "bg-lime-weak text-lime-strong",
    status: "Idle",
    tone: "text-muted",
    dot: "bg-soft",
  },
  {
    name: "Research Agent",
    icon: Search01Icon,
    tile: "bg-neutral-weak text-strong",
    status: "Error",
    tone: "text-danger",
    dot: "bg-red",
  },
];

function NavLink({ item }: { item: NavItem }) {
  const pathname = usePathname();
  const active = item.href !== undefined && pathname === item.href;
  return (
    <Link
      href={item.href ?? "#"}
      aria-current={active ? "page" : undefined}
      className={`relative flex h-10 items-center gap-2.5 rounded-md px-3 text-sm font-medium leading-5 text-strong transition-colors ${
        active ? "bg-neutral-soft" : "hover:bg-neutral-weak"
      }`}
    >
      {active && <span className="absolute left-0 top-[11px] h-[18px] w-[3px] rounded-[2px] bg-brand" />}
      <Icon icon={item.icon} size={18} />
      {item.label}
    </Link>
  );
}

function GroupLabel({
  children,
  action,
}: {
  children: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between px-2 text-xs font-medium leading-4 text-soft">
      {children}
      {action}
    </div>
  );
}

/** Baris "Theme" di menu akun: pilih Light / Dark / Auto. */
function ThemeRow() {
  const { theme, setTheme } = useTheme();
  const opts: [ThemePref, string][] = [
    ["light", "Light"],
    ["dark", "Dark"],
    ["system", "Auto"],
  ];
  return (
    <div className="flex h-10 items-center gap-2.5 px-3">
      <Icon icon={theme === "dark" ? Moon02Icon : Sun03Icon} size={18} className="text-strong" />
      <span className="flex-1 text-sm text-strong">Theme</span>
      <div role="radiogroup" aria-label="Theme" className="flex rounded-full bg-neutral-weak p-0.5">
        {opts.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={theme === id}
            onClick={() => setTheme(id)}
            className={`rounded-full px-2 py-0.5 text-xs transition-colors ${
              theme === id ? "bg-surface font-medium text-strong shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-muted hover:text-strong"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Sidebar() {
  const { openPalette } = useOverlays();
  const [workspaceId, setWorkspaceId] = useState("prod");
  const ws = workspaces.find((w) => w.id === workspaceId)!;

  return (
    <aside className="sticky top-4 z-30 hidden h-[calc(100vh-32px)] max-h-[992px] min-h-[480px] w-60 shrink-0 flex-col rounded-card bg-surface p-3 lg:flex">
      <nav className="flex min-h-0 flex-1 flex-col gap-4">
        {/* Workspace + search */}
        <div className="flex flex-col gap-3">
          <Popover
            width={280}
            trigger={(props) => (
              <button
                type="button"
                {...props}
                className="flex h-14 w-full items-center gap-2.5 rounded-xl bg-neutral-weak pl-2.5 pr-3 text-left transition-colors hover:bg-neutral-soft"
              >
                <span
                  className={`flex size-9 items-center justify-center rounded-md text-on-color ${ws.markBg}`}
                >
                  {ws.id === "sandbox" ? (
                    <span className="text-sm font-medium">{ws.mark}</span>
                  ) : (
                    <Icon icon={SparklesIcon} size={18} />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium leading-5 text-strong">
                    {ws.name}
                  </span>
                  <span className="flex items-center gap-1 text-xs leading-[18px] text-muted">
                    <span className="relative flex size-1.5">
                      {ws.id === "prod" && (
                        <span className="absolute inset-0 animate-ping rounded-full bg-emerald opacity-75 motion-reduce:hidden" />
                      )}
                      <span
                        className={`relative size-1.5 rounded-full ${ws.dot}`}
                      />
                    </span>
                    {ws.env}
                  </span>
                </span>
                <Icon icon={UnfoldMoreIcon} size={16} className="text-muted" />
              </button>
            )}
            className="p-[7px]"
          >
            {(close) => (
              <>
                <MenuLabel>WORKSPACES</MenuLabel>
                <div className="flex flex-col gap-1">
                  {workspaces.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={w.id === workspaceId}
                      onClick={() => {
                        setWorkspaceId(w.id);
                        close();
                      }}
                      className={`flex h-12 w-full items-center gap-2.5 rounded-md px-2.5 text-left transition-colors ${
                        w.id === workspaceId
                          ? "bg-neutral-soft"
                          : "hover:bg-neutral-weak"
                      }`}
                    >
                      <span
                        className={`flex size-8 items-center justify-center rounded-[9px] text-sm font-medium text-on-color ${w.markBg}`}
                      >
                        {w.mark}
                      </span>
                      <span className="flex-1">
                        <span className="block text-xs font-medium leading-4 text-strong">
                          {w.name}
                        </span>
                        <span className="flex items-center gap-1 text-xs leading-[18px] text-muted">
                          <span className={`size-1.5 rounded-full ${w.dot}`} />
                          {w.env}
                        </span>
                      </span>
                      {w.id === workspaceId && (
                        <Icon
                          icon={Tick02Icon}
                          size={18}
                          className="text-brand"
                        />
                      )}
                    </button>
                  ))}
                </div>
                <div className="-mx-[7px] my-[9px] h-px bg-stroke-soft" />
                <MenuItem icon={Add01Icon} onClick={close}>
                  <span className="text-xs">Create workspace</span>
                </MenuItem>
                <MenuItem icon={Sun03Icon} onClick={close}>
                  <span className="text-xs">Workspace settings</span>
                </MenuItem>
              </>
            )}
          </Popover>

          <button
            type="button"
            onClick={openPalette}
            className="flex h-10 items-center gap-2 rounded-lg border border-stroke px-[11px] text-left text-xs text-muted transition-colors hover:border-disabled"
          >
            <Icon icon={Search01Icon} size={16} className="text-strong" />
            <span className="flex-1 leading-[18px]">Search</span>
            <kbd className="rounded-xs bg-neutral-weak px-2 py-[3px] font-sans text-xs font-medium leading-4 text-muted">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Menu tengah bisa di-scroll di layar pendek; bagian atas & bawah tetap terlihat */}
        <div className="-mx-3 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-3 [scrollbar-width:thin]">
          {groups.map((g) => (
            <div key={g.title} className="flex flex-col gap-1">
              <GroupLabel>{g.title}</GroupLabel>
              <div className="flex flex-col gap-0.5">
                {g.items.map((item) => (
                  <NavLink key={item.label} item={item} />
                ))}
              </div>
            </div>
          ))}

          <div className="flex flex-col gap-1">
            <GroupLabel
              action={
                <button
                  type="button"
                  aria-label="Add agent"
                  className="text-icon hover:text-strong"
                >
                  <Icon icon={Add01Icon} size={16} />
                </button>
              }
            >
              AGENTS
            </GroupLabel>
            <div className="flex flex-col gap-0.5">
              {agentItems.map((a) => (
                <a
                  key={a.name}
                  href="#"
                  className="flex h-10 items-center gap-2 rounded-md pl-2 pr-2.5 transition-colors hover:bg-neutral-weak"
                >
                  <span
                    className={`flex size-[26px] items-center justify-center rounded-md ${a.tile}`}
                  >
                    <Icon icon={a.icon} size={13} />
                  </span>
                  <span className="flex-1 text-xs leading-[18px] text-strong">
                    {a.name}
                  </span>
                  <span
                    className={`flex items-center gap-1.5 text-xs font-medium leading-4 ${a.tone}`}
                  >
                    <span className="relative flex size-1.5">
                      {a.status === "Live" && (
                        <span
                          className={`absolute inset-0 animate-ping rounded-full opacity-75 motion-reduce:hidden ${a.dot}`}
                        />
                      )}
                      <span
                        className={`relative size-1.5 rounded-full ${a.dot}`}
                      />
                    </span>
                    {a.status}
                  </span>
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <GroupLabel>ACCOUNT</GroupLabel>
            <div className="flex flex-col gap-0.5">
              {accountItems.map((item) => (
                <NavLink key={item.label} item={item} />
              ))}
            </div>
          </div>
        </div>
      </nav>

      <div className="flex flex-col gap-3 pt-4">
        <div className="flex flex-col gap-0.5">
          {footerItems.map((item) => (
            <NavLink key={item.label} item={item} />
          ))}
        </div>
        <div className="h-px bg-stroke-soft" />
        <Popover
          side="top"
          offset={16}
          width={260}
          className="p-[7px]"
          trigger={(props, open) => (
            <div className="flex items-center gap-2.5 pl-2">
              <span className="flex size-9 items-center justify-center rounded-full bg-contrast text-xs font-medium text-white">
                {user.initials}
              </span>
              <div className="flex-1">
                <p className="text-sm font-medium leading-5 text-strong">
                  {user.name}
                </p>
                <p className="text-xs leading-[18px] text-muted">
                  View profile
                </p>
              </div>
              <button
                type="button"
                aria-label="Account menu"
                {...props}
                className={`flex size-8 items-center justify-center rounded-full border border-stroke text-strong transition-colors hover:bg-neutral-weak ${
                  open ? "bg-neutral-weak" : ""
                }`}
              >
                <Icon icon={UnfoldMoreIcon} size={14} />
              </button>
            </div>
          )}
        >
          {(close) => (
            <>
              <div className="-mx-[7px] -mt-[7px] mb-[7px] flex items-center gap-3 border-b border-stroke-soft px-[15px] py-[15px]">
                <span className="flex size-10 items-center justify-center rounded-full bg-contrast text-xs font-medium text-white">
                  {user.initials}
                </span>
                <div>
                  <p className="text-sm font-medium leading-5 text-strong">
                    {user.name}
                  </p>
                  <p className="text-xs leading-[18px] text-muted">
                    {user.email}
                  </p>
                </div>
              </div>
              <MenuItem icon={UserIcon} onClick={close}>
                Profile
              </MenuItem>
              <MenuItem icon={PreferenceHorizontalIcon} onClick={close}>
                Preferences
              </MenuItem>
              <ThemeRow />
              <MenuItem
                icon={KeyboardIcon}
                onClick={close}
                trailing={
                  <span className="text-xs font-medium text-muted">?</span>
                }
              >
                Keyboard shortcuts
              </MenuItem>
              <MenuDivider />
              <MenuItem icon={Logout03Icon} danger height={32} onClick={close}>
                Log out
              </MenuItem>
            </>
          )}
        </Popover>
      </div>
    </aside>
  );
}
