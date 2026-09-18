# Design System Reverse Engineer

> **Turn any website into a structured, editable design system documentation in Markdown.**

[![Manifest V3](https://img.shields.io/badge/Chrome_Extension-Manifest_V3-blue.svg)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![React 19](https://img.shields.io/badge/React-19.0-61dafb.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38bdf8.svg)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-6.1-646cff.svg)](https://vitejs.dev/)

**Design System Reverse Engineer** adalah Chrome Extension (Manifest V3) yang secara otomatis menganalisis website yang sedang dibuka untuk mengidentifikasi, mengelompokkan, dan merekonstruksi *design tokens* (colors, typography, spacing, border radius, shadows, CSS variables) serta komponen UI.

---

## ✨ Fitur Utama

- 🎨 **Color Token Extraction**: Mengidentifikasi warna visual (`#RRGGBBAA`), mengelompokkannya berdasarkan peran (*primary, background, text, border, accent*), dan menghitung frekuensi penggunaan.
- 🔤 **Typography Hierarchy**: Ekstraksi *font family*, *font size*, *weight*, *line height*, dan *letter spacing* yang dikategorikan secara semantik (*Display, Heading, Body, Caption, Label, Button, Navigation*).
- 📐 **Spacing & Layout Scale**: Mengelompokkan *margin*, *padding*, dan *gap* ke dalam skala spasial terstandarisasi (px & rem).
- 🔲 **Border Radius & Elevation**: Menghasilkan skala *corner radius* (`radius-sm`, `md`, `lg`, `full`) dan daftar *box shadow*.
- 🏷️ **Discovered Root CSS Custom Properties**: Memindai variabel `--*` langsung dari stylesheet halaman.
- 🧩 **UI Component Pattern Detection**: Mendeteksi pola komponen berulang seperti *Button, Card, Input Field, Badge/Chip, Navigation Bar, Modal Dialog, Avatar, dan Table*.
- 🌐 **Multi-Page Crawling Mode**: Fitur crawler internal otomatis untuk meng-crawl hingga 20 halaman internal dan menghasilkan **Master Design System Specification** dengan *Global Consistency Score*.
- 🛡️ **Shadow DOM Style Isolation**: Diisolasi murni menggunakan Shadow DOM (`#chrome-ds-re-root`) sehingga UI extension 100% aman dari kontaminasi style website target.
- 📝 **WYSIWYG Markdown Editor & Export**:
  - Mode Editor: **Edit**, **Preview**, dan **Split View**.
  - **1-Click Copy Markdown** ke clipboard.
  - **1-Click Download `.md`**: Split ke dua file — **`{domain}-design.md`** (executive summary, typography, spacing, radius, shadows, CSS variables, components, export snippets) dan **`{domain}-color-token.md`** (Color Palette & Tokens).
  - Snippet Siap Pakai: **CSS Custom Properties (`:root`)** dan **Tailwind CSS Config (`tailwind.config.js`)**.

---

## 🛠️ Tech Stack & Architecture

- **Extension Standard:** Chrome Extension Manifest V3
- **Frontend Framework:** React 19 + TypeScript
- **Styling:** Tailwind CSS + PostCSS
- **Bundler:** Vite
- **Isolation:** Web Native Shadow DOM
- **Icons:** Lucide React

```text
Chrome Browser Page
      │
      ▼
Content Script (src/content/content.ts)
      │
      ├── DOM Scanner (src/content/dom-scanner.ts)
      ├── Style Scanner (src/content/style-scanner.ts)
      ├── Token Scanner (src/content/token-scanner.ts)
      └── Component Scanner (src/content/component-scanner.ts)
      │
      ▼
Normalizer & Confidence Engine (src/core/normalizer.ts)
      │
      ▼
Multi-Page Aggregator Engine (src/crawler/aggregator.ts)
      │
      ▼
Markdown Specification Generator (src/documentation/markdown-generator.ts)
      │
      ▼
Shadow DOM React Off-Canvas UI (src/ui/OffCanvasPanel.tsx)
```

---

## 🚀 Cara Instalasi di Chrome

1. Clone repositori ini atau download source code:
   ```bash
   git clone https://github.com/your-username/chrome-designmd.git
   cd chrome-designmd
   ```

2. Install dependensi dan jalankan build:
   ```bash
   npm install
   npm run build
   ```

3. Buka browser **Google Chrome** dan navigasi ke:
   ```text
   chrome://extensions
   ```

4. Aktifkan **Developer mode** di sudut kanan atas.

5. Klik tombol **Load unpacked** dan pilih folder **`dist`** di dalam proyek ini (`D:\tools\chrome-designmd\dist`).

6. Buka website apa pun (contoh: [github.com](https://github.com) atau [tailwindcss.com](https://tailwindcss.com)), lalu klik **icon Extension** di toolbar Chrome untuk membuka Off-Canvas Drawer!

---

## 💻 Perintah Pengembangan

| Command | Description |
|---|---|
| `npm run build` | Melakukan kompilasi TypeScript dan bundel Vite ke folder `dist/` |
| `npm run dev` | Menjalankan Vite build mode watch untuk pengembangan |
| `npx tsc --noEmit` | Memeriksa tipe TypeScript tanpa menghasilkan file output |

---

## 📁 Struktur Proyek

```text
chrome-designmd/
├── dist/                      # Output kompilasi Chrome Extension
├── public/
│   └── manifest.json          # Extension Manifest V3
├── src/
│   ├── ai/                    # Abstracted AI Provider & Fallback Synthesis
│   ├── background/            # Service Worker background script
│   ├── content/               # Content script, DOM scanner, Style scanner
│   ├── core/                  # TypeScript types, normalizer, confidence scoring
│   ├── crawler/               # Multi-page link discovery & result aggregator
│   ├── documentation/         # Markdown generator & serializer
│   └── ui/                    # React Off-Canvas Drawer, Dashboard, Editor, Swatches
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── vite.config.ts
```

---

## 📄 Lisensi

Proyek ini terlisensi di bawah [MIT License](LICENSE).
