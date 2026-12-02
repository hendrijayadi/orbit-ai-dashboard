# Orbit AI Dashboard — panduan project

Implementasi kode dari desain Figma **Orbit AI → Home / v2 · Sidebar**.

- Figma file key: `5YBDRix83cxXrIpTwPuub8`
- Frame utama: `40004287:499` (Home / v2 · Sidebar, 1440×1024)
- Frame alternatif: `40004287:219` (Home / v1 · Top nav), dikerjakan nanti

## Stack
- Next.js 16 (App Router) + TypeScript — jaga versi Next.js tetap terbaru (Vercel memblokir deploy versi yang rentan)
- Tailwind CSS v4: token didefinisikan di `src/app/globals.css` lewat `@theme`
- Ikon: Hugeicons (`@hugeicons/react` + `@hugeicons/core-free-icons`), set ikon yang sama dengan desain Figma
- Grafik: SVG/CSS buatan sendiri (tanpa library chart) agar mirip piksel dengan desain

## Halaman (route)
| Route | Frame Figma |
|---|---|
| `/` Overview | `40004287:499` + state overlay di section `40004287:1348` |
| `/usage` Usage | section `40004287:8466` |
| `/logs` Logs | section `40004287:14345` |
| `/playground` Playground | section `40004287:25782` |
| `/models` Models | section `40004287:28600` (mendukung `?enable=mini` & `?request=ultra`) |
| `/billing` Billing | section `40004287:31384` |
| `/api-keys` API keys | section `40004287:33461` |
| `/settings` Settings | section `40004287:35253` |
| `/help` Help & docs | section `40004287:36843` (pencarian docs memakai shortcut `/`, karena ⌘K = command palette) |

## Struktur folder
```
src/
  app/
    layout.tsx        font + globals
    (app)/layout.tsx  kerangka bersama: Sidebar + OverlayProvider
    (app)/page.tsx    Overview
    (app)/usage/      halaman Usage
    (app)/logs/       halaman Logs
    (app)/playground/ halaman Playground
    (app)/models/     halaman Models
    (app)/billing/    halaman Billing
    (app)/api-keys/   halaman API keys
    (app)/settings/   halaman Settings
    (app)/help/       halaman Help & docs
    globals.css       design tokens (@theme)
  components/
    layout/       Sidebar, PageHeader, DateRangeButton
    cards/        kartu Overview
    usage/        grafik, kartu, toolbar & modal halaman Usage
    logs/         ringkasan, tabel, toolbar & drawer halaman Logs
    playground/   percakapan, panel settings & modal Playground
    models/       halaman & modal Models
    billing/      halaman & modal Billing
    apikeys/      halaman & modal API keys
    settings/     halaman & modal Settings
    help/         halaman Help & docs, chat widget, email support
    overlays/     command palette, top up (global)
    ui/           primitives (Card, Badge, Icon...), overlay (Popover, Modal, Drawer, Toggle, Checkbox), motion, toast
  data/           data dummy: dashboard.ts, usage.ts, logs.ts, playground.ts, models.ts
```

## Aturan desain
- Selalu pakai token (`bg-canvas`, `text-strong`, `text-surface`, `brand`, `lime`, dst.), jangan hex mentah.
- Font: Space Grotesk untuk semua teks.
- Kartu: background putih, radius 24px (`rounded-card`), padding 20–24px, tanpa border.
- Kartu gelap (Credit balance): `bg-contrast`, teks putih.
- Badge naik/turun: `bg-success-weak` + `text-success`, radius penuh.
- Seri grafik: Orbit Pro = `brand` (#6E7BFF), Orbit Fast = `lime` (#A8F04A), Orbit Vision = `contrast` (#16191D).
- Desktop target 1440px; layout harus tetap rapi di tablet & mobile (sidebar disembunyikan di < lg).

## Dark mode
- Sumber: section "· Dark" di Figma (mis. `40004318:41532` = Home v2 dark). Nilai token dark ada di `.dark { … }` pada `globals.css`.
- Tema dipasang lewat kelas `dark` di `<html>` (`ThemeProvider` + skrip anti-kedip di `app/layout.tsx`), pilihan Light/Dark/Auto disimpan di `localStorage` (`orbit-theme`).
- `contrast` = elemen "hitam" (tombol utama, Orbit Vision, tooltip) → menjadi putih di dark; `text-white` di atasnya ikut terbalik.
- Teks di atas latar berwarna (brand/merah) pakai `text-on-color` (selalu putih).
- Area yang harus tetap gelap di kedua tema (kartu kredit, blok kode, bar unsaved, header chat) diberi kelas `on-dark`.
- Jangan pakai hex mentah untuk warna yang harus mengikuti tema; tambah token baru di kedua blok bila perlu.

## Alur kerja
1. Ambil konteks desain via Figma MCP (`get_design_context` per kartu).
2. Implementasi komponen, data dari `src/data/dashboard.ts`.
3. `npm run dev` → bandingkan screenshot dengan Figma (Visual QA).
4. Commit kecil per komponen, push ke GitHub → Vercel auto-deploy.
