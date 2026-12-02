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

## Struktur folder
```
src/
  app/            layout, page, globals.css (design tokens)
  components/
    layout/       Sidebar, PageHeader
    cards/        KpiCard, RequestsByModel, TokenUsage, AgentRuns, CreditBalance, ...
    ui/           komponen kecil: Badge, Card, IconButton, ...
  data/           data dummy dashboard (dashboard.ts)
```

## Aturan desain
- Selalu pakai token (`bg-canvas`, `text-strong`, `text-surface`, `brand`, `lime`, dst.), jangan hex mentah.
- Font: Space Grotesk untuk semua teks.
- Kartu: background putih, radius 24px (`rounded-card`), padding 20–24px, tanpa border.
- Kartu gelap (Credit balance): `bg-contrast`, teks putih.
- Badge naik/turun: `bg-success-weak` + `text-success`, radius penuh.
- Seri grafik: Orbit Pro = `brand` (#6E7BFF), Orbit Fast = `lime` (#A8F04A), Orbit Vision = `contrast` (#16191D).
- Desktop target 1440px; layout harus tetap rapi di tablet & mobile (sidebar disembunyikan di < lg).

## Alur kerja
1. Ambil konteks desain via Figma MCP (`get_design_context` per kartu).
2. Implementasi komponen, data dari `src/data/dashboard.ts`.
3. `npm run dev` → bandingkan screenshot dengan Figma (Visual QA).
4. Commit kecil per komponen, push ke GitHub → Vercel auto-deploy.
