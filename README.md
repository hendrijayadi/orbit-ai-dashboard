# Orbit AI Dashboard

Dashboard AI workspace (API requests, token usage, agent runs, credit balance) yang diimplementasikan dari desain Figma.

## Menjalankan di komputer sendiri

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## Script
| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server development (localhost:3000) |
| `npm run build` | Build produksi |
| `npm run start` | Menjalankan hasil build |
| `npm run lint` | Cek kualitas kode |

## Tech stack
Next.js 16 · TypeScript · Tailwind CSS v4 · Hugeicons

## Deployment
Di-deploy ke Vercel otomatis setiap push ke branch `main`.

## Tema
Light, Dark dan Auto (mengikuti perangkat). Ganti lewat menu akun di sidebar atau ⌘K → "Toggle dark mode".

## Halaman
- `/` Overview
- `/usage` Usage (spend, budget, rate limits, API keys, alerts)
- `/logs` Logs (histogram per jam, request log, drawer detail, live tail)
- `/playground` Playground (chat dengan streaming, settings, preset, view code)
- `/models` Models (kartu model, tabel, routing agent, compare/enable/request access)
- `/billing` Billing (plan, siklus tagihan, kredit, invoice PDF/CSV, billing details)
- `/api-keys` API keys (buat/rotate/revoke key, keamanan, requests per key)
- `/settings` Settings (workspace, data & logs, anggota, environment, danger zone)
- `/help` Help & docs (pencarian docs, panduan, chat & email support, status sistem)

## Progres
- [x] Step 01 – Desain Figma
- [x] Step 02 – Setup project & dokumentasi
- [x] Step 03/04 – Figma MCP → kode
- [x] Step 05 – Review di localhost
- [x] Step 06 – Visual QA & iterasi
- [x] Step 07 – GitHub
- [x] Step 08 – Vercel (https://orbit-ai-dashboard.vercel.app)
