import {
  ArrowDown01Icon,
  Calendar03Icon,
  Notification03Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { Icon, IconButton } from "@/components/ui/primitives";
import { dateRange, user } from "@/data/dashboard";

export function PageHeader() {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-0.5">
        <h1 className="text-[28px] font-medium leading-9 tracking-[-0.32px] sm:text-[32px] sm:leading-10">
          Good morning, <span className="text-soft">{user.name}</span>
        </h1>
        <p className="text-sm leading-[22px] text-muted">
          Here&apos;s how your AI workspace performed in the last 7 days.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <IconButton icon={Search01Icon} label="Search" />
        <IconButton icon={Notification03Icon} label="Notifications" dot />
        <button
          type="button"
          className="flex h-11 items-center gap-1.5 rounded-full border border-stroke bg-surface px-[18px] text-sm font-medium leading-5 text-strong transition-colors hover:bg-neutral-weak"
        >
          <Icon icon={Calendar03Icon} size={18} />
          <span className="whitespace-nowrap">
            {dateRange.split(" · ")[0]}
            <span className="hidden sm:inline"> · {dateRange.split(" · ")[1]}</span>
          </span>
          <Icon icon={ArrowDown01Icon} size={16} />
        </button>
      </div>
    </header>
  );
}
