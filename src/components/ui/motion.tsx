"use client";

import { animate, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { EASE_OUT, STAGGER } from "./motion-config";

/**
 * Membungkus kartu: muncul dari bawah + fade in, berurutan sesuai `index`.
 */
export function FadeIn({
  children,
  index = 0,
  className = "",
}: {
  children: ReactNode;
  index?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * STAGGER, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

const NUMBER_RE = /^([^0-9]*)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/;

/**
 * Angka yang menghitung naik dari 0, mempertahankan prefix/suffix
 * dan format aslinya. Contoh: "$1,240.50", "482K", "98.6%", "640 ms".
 */
export function CountUp({
  value,
  delay = 0,
  duration = 1.2,
}: {
  value: string;
  delay?: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const match = value.match(NUMBER_RE);

  useEffect(() => {
    if (!match || reduce) return;
    const [, prefix, num, suffix] = match;
    const decimals = num.includes(".") ? num.split(".")[1].length : 0;
    const grouped = num.includes(",");
    const target = parseFloat(num.replace(/,/g, ""));
    const format = (v: number) =>
      v.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: grouped,
      });

    const controls = animate(0, target, {
      duration,
      delay,
      ease: EASE_OUT,
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = `${prefix}${format(v)}${suffix}`;
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, delay, duration, reduce]);

  return (
    <span ref={ref} className="tabular-nums">
      {value}
    </span>
  );
}

/**
 * Bar horizontal yang "terisi" dari kiri ke kanan (dipakai di Agent runs).
 */
export function RevealX({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { clipPath: "inset(0 100% 0 0 round 7px)" }}
      animate={{ clipPath: "inset(0 0% 0 0 round 7px)" }}
      transition={{ duration: 0.9, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Elemen vertikal yang tumbuh dari bawah (bar grafik).
 */
export function GrowY({
  children,
  delay = 0,
  className = "",
  style,
}: {
  children?: ReactNode;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className={className}
      style={{ ...style, originY: 1 }}
      initial={reduce ? false : { scaleY: 0 }}
      animate={{ scaleY: 1 }}
      transition={{ duration: 0.7, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.span>
  );
}
