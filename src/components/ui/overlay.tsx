"use client";

import type { IconSvgElement } from "@hugeicons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { Icon } from "./primitives";

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */

/** Tutup saat klik di luar `ref` atau menekan Escape. */
export function useDismiss(
  ref: RefObject<HTMLElement | null>,
  open: boolean,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref, open, onClose]);
}

/* ------------------------------------------------------------------ */
/* Popover                                                             */
/* ------------------------------------------------------------------ */

type TriggerProps = {
  onClick: () => void;
  "aria-expanded": boolean;
  "aria-haspopup": "menu" | "dialog";
};

/**
 * Popover/dropdown yang menempel pada tombol pemicunya.
 * - `align`: rata kiri ("start") atau kanan ("end") terhadap pemicu
 * - `side`: muncul di bawah atau di atas pemicu
 */
export function Popover({
  trigger,
  children,
  align = "start",
  side = "bottom",
  offset = 8,
  width,
  className = "",
  wrapperClassName = "relative",
  role = "menu",
}: {
  trigger: (props: TriggerProps, open: boolean) => ReactNode;
  children: (close: () => void) => ReactNode;
  align?: "start" | "end";
  side?: "bottom" | "top";
  offset?: number;
  width?: number;
  className?: string;
  wrapperClassName?: string;
  role?: "menu" | "dialog";
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  const dy = side === "bottom" ? -6 : 6;

  return (
    <div ref={ref} className={wrapperClassName}>
      {trigger(
        { onClick: () => setOpen((o) => !o), "aria-expanded": open, "aria-haspopup": role },
        open,
      )}
      <AnimatePresence>
        {open && (
          <motion.div
            role={role}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: dy, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: dy, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            style={{
              width,
              [side === "bottom" ? "top" : "bottom"]: `calc(100% + ${offset}px)`,
              transformOrigin: `${side === "bottom" ? "top" : "bottom"} ${align === "start" ? "left" : "right"}`,
            }}
            className={`absolute z-40 max-w-[calc(100vw-32px)] overflow-hidden rounded-2xl border border-stroke bg-surface shadow-e4 ${
              align === "start" ? "left-0" : "right-0"
            } ${className}`}
          >
            {children(close)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

/**
 * Perilaku dialog bersama (Modal & Drawer): Escape menutup, fokus terkunci
 * di dalam panel, scroll halaman dikunci, dan fokus dikembalikan saat tutup.
 */
function useDialogBehavior(open: boolean, onClose: () => void, panelRef: RefObject<HTMLDivElement | null>) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
      if (e.key === "Tab" && panelRef.current) {
        const items = panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      const target = panelRef.current?.querySelector<HTMLElement>("[data-autofocus]");
      (target ?? panelRef.current)?.focus();
    });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.();
    };
  }, [open, panelRef]);
}

export function Modal({
  open,
  onClose,
  children,
  label,
  className = "",
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  label: string;
  className?: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  useDialogBehavior(open, onClose, panelRef);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto px-4 pb-6 pt-[max(24px,13.5vh)]">
          <motion.div
            aria-hidden
            className="fixed inset-0 bg-[var(--scrim)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`relative w-full overflow-hidden border border-stroke bg-surface shadow-e4 outline-none ${className}`}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Drawer (panel dari kanan)                                           */
/* ------------------------------------------------------------------ */

export function Drawer({
  open,
  onClose,
  children,
  label,
  width = 520,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  label: string;
  width?: number;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  useDialogBehavior(open, onClose, panelRef);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-[var(--scrim)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            style={{ width }}
            initial={reduce ? { opacity: 0 } : { x: "100%" }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 right-0 flex max-w-full flex-col overflow-hidden rounded-l-card bg-surface shadow-e4 outline-none"
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Isi menu                                                            */
/* ------------------------------------------------------------------ */

export function MenuLabel({ children }: { children: ReactNode }) {
  return (
    <p className="px-2 pb-[5px] pt-1.5 text-xs font-medium leading-4 text-soft">{children}</p>
  );
}

export function MenuDivider() {
  return <div className="-mx-2 my-1 h-px bg-stroke-soft" />;
}

export function MenuItem({
  icon,
  children,
  trailing,
  active = false,
  selected = false,
  danger = false,
  onClick,
  height = 40,
}: {
  icon?: IconSvgElement;
  children: ReactNode;
  trailing?: ReactNode;
  active?: boolean;
  selected?: boolean;
  danger?: boolean;
  onClick?: () => void;
  height?: number;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      style={{ height }}
      className={`flex w-full items-center gap-2.5 rounded-md px-3 text-left text-sm leading-[22px] outline-none transition-colors focus-visible:bg-neutral-soft ${
        active ? "bg-neutral-soft" : "hover:bg-neutral-weak"
      } ${danger ? "font-medium text-danger" : "text-strong"} ${selected ? "font-medium" : ""}`}
    >
      {icon && <Icon icon={icon} size={18} className={danger ? "text-red" : "text-strong"} />}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {trailing}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Kontrol                                                             */
/* ------------------------------------------------------------------ */

export function Toggle({
  checked,
  onChange,
  label,
  tone = "brand",
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  /** Warna saat aktif: ungu (default) atau hijau untuk status live */
  tone?: "brand" | "success";
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${
        checked ? (tone === "success" ? "bg-emerald" : "bg-brand") : "bg-neutral-soft"
      }`}
    >
      <span
        className={`absolute top-0.5 size-4 rounded-full bg-on-color shadow-[0_1px_2px_rgb(0_0_0/0.15)] transition-[left] duration-200 ${
          checked ? "left-[18px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

export function Checkbox({ checked, color }: { checked: boolean; color: string }) {
  return (
    <span
      aria-hidden
      className="flex size-[18px] shrink-0 items-center justify-center rounded-[4px] border transition-colors"
      style={
        checked
          ? { background: color, borderColor: color }
          : { background: "var(--color-surface)", borderColor: "var(--color-stroke)" }
      }
    >
      {checked && (
        <svg viewBox="0 0 12 12" className="size-3" fill="none">
          <path d="M2.5 6.2 5 8.5l4.5-5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded-xs bg-neutral-weak px-2 py-1 font-sans text-xs font-medium leading-4 text-muted">
      {children}
    </kbd>
  );
}
