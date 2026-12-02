import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import type { ReactNode } from "react";

export function Icon({
  icon,
  size = 18,
  className,
}: {
  icon: IconSvgElement;
  size?: number;
  className?: string;
}) {
  return (
    <HugeiconsIcon
      icon={icon}
      size={size}
      strokeWidth={1.5}
      color="currentColor"
      className={className}
      aria-hidden
    />
  );
}

export function Card({
  children,
  className = "",
  dark = false,
}: {
  children: ReactNode;
  className?: string;
  dark?: boolean;
}) {
  return (
    <section
      className={`rounded-card ${dark ? "bg-contrast text-white" : "bg-surface"} ${className}`}
    >
      {children}
    </section>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center whitespace-nowrap rounded-full bg-success-weak px-2.5 py-1 text-xs font-medium leading-4 text-success">
      {children}
    </span>
  );
}

export function IconButton({
  icon,
  label,
  size = 44,
  iconSize = 20,
  dot = false,
}: {
  icon: IconSvgElement;
  label: string;
  size?: number;
  iconSize?: number;
  dot?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      style={{ width: size, height: size }}
      className="relative inline-flex shrink-0 items-center justify-center rounded-full border border-stroke bg-surface text-strong transition-colors hover:bg-neutral-weak"
    >
      <Icon icon={icon} size={iconSize} />
      {dot && (
        <span className="absolute right-[10px] top-[9px] size-2 rounded-full border-[1.5px] border-white bg-brand" />
      )}
    </button>
  );
}

export function IconTile({
  icon,
  size = 40,
  iconSize = 20,
  className = "bg-neutral-weak text-strong rounded-lg",
}: {
  icon: IconSvgElement;
  size?: number;
  iconSize?: number;
  className?: string;
}) {
  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center ${className}`}
    >
      <Icon icon={icon} size={iconSize} />
    </span>
  );
}

export function ListRow({
  icon,
  title,
  subtitle,
  value,
}: {
  icon: IconSvgElement;
  title: string;
  subtitle: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <IconTile icon={icon} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium leading-5 text-strong">{title}</p>
        <p className="truncate text-xs leading-[18px] text-muted">{subtitle}</p>
      </div>
      <p className="whitespace-nowrap text-base font-medium leading-5 text-strong">{value}</p>
    </div>
  );
}

export function CardHeader({
  icon,
  title,
  subtitle,
  dark = false,
  right,
}: {
  icon?: IconSvgElement;
  title: string;
  subtitle: string;
  dark?: boolean;
  right?: ReactNode;
}) {
  return (
    <header className="flex items-start gap-3">
      {icon && (
        <IconTile
          icon={icon}
          className={dark ? "rounded-full bg-[#23282e] text-white" : "rounded-lg bg-neutral-weak text-strong"}
        />
      )}
      <div className="min-w-0 flex-1 pt-px">
        <h2 className={`text-lg font-medium leading-6 ${dark ? "text-white" : "text-strong"}`}>
          {title}
        </h2>
        <p className={`text-xs leading-[18px] ${dark ? "text-soft" : "text-muted"}`}>{subtitle}</p>
      </div>
      {right}
    </header>
  );
}

export function CardFooterLink({ note, link }: { note: string; link: string }) {
  return (
    <footer className="mt-auto flex items-center justify-between border-t border-stroke-soft pt-2.5 text-xs">
      <span className="leading-[18px] text-muted">{note}</span>
      <a href="#" className="font-medium leading-4 text-brand hover:underline">
        {link} →
      </a>
    </footer>
  );
}
