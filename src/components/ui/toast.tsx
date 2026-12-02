"use client";

import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./primitives";

/** Toast sederhana: pesan singkat di bawah layar yang hilang sendiri. */
export function useToast(duration = 4000) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback(
    (msg: string) => {
      if (timer.current) clearTimeout(timer.current);
      setMessage(msg);
      timer.current = setTimeout(() => setMessage(null), duration);
    },
    [duration],
  );
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  return { message, show, hide: () => setMessage(null) };
}

export function Toast({ message }: { message: string | null }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      <AnimatePresence>
        {message && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-2.5 rounded-full bg-contrast px-4 py-2.5 text-xs font-medium text-white shadow-e4"
          >
            <Icon icon={CheckmarkCircle02Icon} size={18} className="text-lime" />
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
