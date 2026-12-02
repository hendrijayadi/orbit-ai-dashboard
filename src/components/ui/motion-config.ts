// Konstanta animasi bersama (file biasa, bukan "use client",
// supaya bisa dipakai juga di server component).

/** Easing lembut yang dipakai di seluruh dashboard. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Jeda dasar per kartu saat halaman pertama dibuka (detik). */
export const STAGGER = 0.06;
