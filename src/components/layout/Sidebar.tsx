import {
  Add01Icon,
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
import { Icon } from "@/components/ui/primitives";
import { user } from "@/data/dashboard";

type NavItem = { label: string; icon: IconSvgElement; active?: boolean };

const groups: { title: string; items: NavItem[] }[] = [
  {
    title: "MONITOR",
    items: [
      { label: "Overview", icon: DashboardSquare01Icon, active: true },
      { label: "Usage", icon: ChartColumnIcon },
      { label: "Logs", icon: LeftToRightListBulletIcon },
    ],
  },
  {
    title: "BUILD",
    items: [
      { label: "Playground", icon: SourceCodeSquareIcon },
      { label: "Models", icon: CubeIcon },
    ],
  },
];

const accountItems: NavItem[] = [
  { label: "Billing", icon: CreditCardIcon },
  { label: "API keys", icon: Key01Icon },
];

const footerItems: NavItem[] = [
  { label: "Settings", icon: Settings01Icon },
  { label: "Help & docs", icon: HelpCircleIcon },
];

const agentItems = [
  { name: "Support Agent", icon: HeadphonesIcon, tile: "bg-brand-weak text-brand", status: "Live", tone: "text-success", dot: "bg-emerald" },
  { name: "Sales Agent", icon: ChartIncreaseIcon, tile: "bg-lime-weak text-lime-strong", status: "Idle", tone: "text-muted", dot: "bg-soft" },
  { name: "Research Agent", icon: Search01Icon, tile: "bg-neutral-weak text-strong", status: "Error", tone: "text-danger", dot: "bg-red" },
];

function NavLink({ item }: { item: NavItem }) {
  return (
    <a
      href="#"
      aria-current={item.active ? "page" : undefined}
      className={`relative flex h-10 items-center gap-2.5 rounded-md px-3 text-sm font-medium leading-5 text-strong transition-colors ${
        item.active ? "bg-neutral-soft" : "hover:bg-neutral-weak"
      }`}
    >
      {item.active && (
        <span className="absolute left-0 top-[11px] h-[18px] w-[3px] rounded-[2px] bg-brand" />
      )}
      <Icon icon={item.icon} size={18} />
      {item.label}
    </a>
  );
}

function GroupLabel({ children, action }: { children: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-2 text-xs font-medium leading-4 text-soft">
      {children}
      {action}
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="sticky top-4 hidden h-[calc(100vh-32px)] max-h-[992px] min-h-[640px] w-60 shrink-0 flex-col overflow-y-auto rounded-card bg-surface p-3 lg:flex">
      <nav className="flex flex-1 flex-col gap-4">
        {/* Workspace + search */}
        <div className="flex flex-col gap-3">
          <button
            type="button"
            className="flex h-14 items-center gap-2.5 rounded-xl bg-neutral-weak pl-2.5 pr-3 text-left"
          >
            <span className="flex size-9 items-center justify-center rounded-md bg-brand text-white">
              <Icon icon={SparklesIcon} size={18} />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-medium leading-5 text-strong">Orbit AI</span>
              <span className="flex items-center gap-1 text-xs leading-[18px] text-muted">
                <span className="relative flex size-1.5">
                  <span className="absolute inset-0 animate-ping rounded-full bg-emerald opacity-75 motion-reduce:hidden" />
                  <span className="relative size-1.5 rounded-full bg-emerald" />
                </span>
                Production
              </span>
            </span>
            <Icon icon={UnfoldMoreIcon} size={16} className="text-muted" />
          </button>

          <label className="flex h-10 items-center gap-2 rounded-lg border border-stroke px-[11px] text-xs text-muted focus-within:border-brand">
            <Icon icon={Search01Icon} size={16} className="text-strong" />
            <input
              type="search"
              placeholder="Search"
              className="min-w-0 flex-1 bg-transparent leading-[18px] text-strong outline-none placeholder:text-muted"
            />
            <kbd className="rounded-xs bg-neutral-weak px-2 py-[3px] font-sans text-xs font-medium leading-4 text-muted">
              ⌘K
            </kbd>
          </label>
        </div>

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
              <button type="button" aria-label="Add agent" className="text-icon hover:text-strong">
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
                <span className={`flex size-[26px] items-center justify-center rounded-md ${a.tile}`}>
                  <Icon icon={a.icon} size={13} />
                </span>
                <span className="flex-1 text-xs leading-[18px] text-strong">{a.name}</span>
                <span className={`flex items-center gap-1.5 text-xs font-medium leading-4 ${a.tone}`}>
                  <span className="relative flex size-1.5">
                    {a.status === "Live" && (
                      <span className={`absolute inset-0 animate-ping rounded-full opacity-75 motion-reduce:hidden ${a.dot}`} />
                    )}
                    <span className={`relative size-1.5 rounded-full ${a.dot}`} />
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
      </nav>

      <div className="flex flex-col gap-3 pt-4">
        <div className="flex flex-col gap-0.5">
          {footerItems.map((item) => (
            <NavLink key={item.label} item={item} />
          ))}
        </div>
        <div className="h-px bg-stroke-soft" />
        <div className="flex items-center gap-2.5 pl-2">
          <span className="flex size-9 items-center justify-center rounded-full bg-contrast text-xs font-medium text-white">
            {user.initials}
          </span>
          <div className="flex-1">
            <p className="text-sm font-medium leading-5 text-strong">{user.name}</p>
            <p className="text-xs leading-[18px] text-muted">View profile</p>
          </div>
          <button
            type="button"
            aria-label="Account menu"
            className="flex size-8 items-center justify-center rounded-full border border-stroke text-strong hover:bg-neutral-weak"
          >
            <Icon icon={UnfoldMoreIcon} size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
