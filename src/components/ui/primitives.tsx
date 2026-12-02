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
      className={`h-full rounded-card transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 motion-reduce:transform-none ${
        dark ? "on-dark bg-contrast text-white hover:shadow-[0_16px_32px_-16px_rgb(22_25_29/0.45)]" : "bg-surface hover:shadow-e3"
      } ${className}`}
    >
      {children}
    </section>
  );
}

const badgeTone = {
  success: "bg-success-weak text-success",
  danger: "bg-danger-weak text-danger",
  warning: "bg-warning-weak text-orange",
  neutral: "bg-neutral-weak text-muted",
  brand: "bg-brand-weak text-brand",
} as const;

export function Badge({
  children,
  tone = "success",
  className = "",
}: {
  children: ReactNode;
  tone?: keyof typeof badgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium leading-4 ${badgeTone[tone]} ${className}`}
    >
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
      className="relative inline-flex shrink-0 items-center justify-center rounded-full border border-stroke bg-surface text-strong transition-[background-color,transform] duration-150 hover:bg-neutral-weak active:scale-95"
    >
      <Icon icon={icon} size={iconSize} />
      {dot && (
        <span className="absolute right-[10px] top-[9px] flex size-2">
          <span className="absolute inset-0 animate-ping rounded-full bg-brand opacity-60 motion-reduce:hidden [animation-iteration-count:3]" />
          <span className="relative size-2 rounded-full border-[1.5px] border-white bg-brand" />
        </span>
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
  tileClassName,
}: {
  icon?: IconSvgElement;
  /** Warna tile ikon, mis. "rounded-full bg-brand-weak text-brand" */
  tileClassName?: string;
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
          className={
            tileClassName ?? (dark ? "rounded-full bg-[#23282e] text-white" : "rounded-lg bg-neutral-weak text-strong")
          }
        />
      )}
      <div className="min-w-0 flex-1 pt-px">
        <h2 className={`truncate text-lg font-medium leading-6 ${dark ? "text-white" : "text-strong"}`}>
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
