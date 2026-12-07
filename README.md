<div align="center">

<img src="icons/icon128.png" width="96" alt="Env Badge logo">

# Env Badge

**Never mistake production for staging again.**

A tiny Chrome extension that paints a colored banner, border, tab-title prefix and favicon dot on the environments you choose: production, staging, dev or local.

[![CI](https://github.com/ismailjamiljauhari/env-badge/actions/workflows/ci.yml/badge.svg)](https://github.com/ismailjamiljauhari/env-badge/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/ismailjamiljauhari/env-badge)](https://github.com/ismailjamiljauhari/env-badge/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

[English](#features) · [Bahasa Indonesia](#bahasa-indonesia)

<!-- Replace with a 5–10s GIF: open a prod tab → red banner + border appears. -->
<img src="docs/demo.gif" width="720" alt="Env Badge demo">

</div>

---

## Why?

You have five tabs open: `admin.company.com`, `admin.staging.company.com`, `localhost:3000`…
They look identical. One wrong click on **Delete** and you're writing a post-mortem.

Env Badge makes the dangerous tab look dangerous.

## Features

- 🟥 **Banner**: top or bottom, built in Shadow DOM so page CSS can't break it. Hover to see through it, or click × to hide it until the page reloads.
- 🔲 **Screen border**: a colored frame around the viewport (recommended for production).
- 🏷️ **Tab title prefix**: `[PRODUCTION] Users · Admin`, easy to spot in a crowded tab bar.
- 🔴 **Favicon dot**: a colored dot on the site favicon, so you can spot the tab even when titles are truncated.
- ⚡ **One-click setup**: click the toolbar icon and pick Production, Staging, Dev or Local.
- 🧪 **URL tester**: check which rule matches before you rely on it.
- 👥 **Team sharing**: export and import rules as JSON.
- 🔄 **SPA aware**: updates when the URL changes without a reload.
- 🔒 **Private**: no servers and no tracking. Rules live in `chrome.storage.sync`.

## Install

**From a release (recommended):**
1. Download `env-badge-vX.Y.Z.zip` from [Releases](https://github.com/ismailjamiljauhari/env-badge/releases/latest) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the unzipped folder.

**From source:** clone this repo and load the folder the same way.

Works in Chrome, Edge, Brave, Arc and other Chromium browsers.

## Pattern syntax

Rules are checked **top to bottom, and the first match wins**. Put specific rules first and catch-all rules last.

| Pattern | Matches |
|---|---|
| `admin.company.com` | that exact host, any port and path |
| `localhost:5173` | only port 5173 |
| `*.prod.company.com` | every prod subdomain |
| `*staging*` | any host containing "staging" |
| `company.com/admin/*` | only that path |
| `https://*.company.com/*` | full URL, so it can tell `http` from `https` |
| `/^https:\/\/(app\|api)\.company\.com/` | a regex (wrapped in `/`) tested against the full URL |

> Globs without a port don't match hosts with a non-standard port (`:8443`). Use the exact-host form or a regex for those.

<details>
<summary>Example team config (Options → Import JSON)</summary>

```json
{
  "rules": [
    { "pattern": "localhost", "label": "LOCAL", "color": "#16a34a", "position": "bottom" },
    { "pattern": "*staging*", "label": "STAGING", "color": "#ea580c", "position": "top", "titlePrefix": true },
    { "pattern": "*.dev.company.com", "label": "DEV", "color": "#2563eb", "position": "bottom" },
    { "pattern": "*.company.com", "label": "⚠ PRODUCTION", "color": "#dc2626", "position": "top", "frame": true, "titlePrefix": true }
  ]
}
```
</details>

## Roadmap

- [ ] Firefox support
- [ ] Keyboard shortcut to hide or show the banner
- [ ] Preset packs for AWS, GCP, Vercel, Supabase and Stripe
- [ ] i18n (en, id, ms, vi)
- [ ] "Confirm before submit" guard on production forms

Want one of these? See [good first issues](https://github.com/ismailjamiljauhari/env-badge/labels/good%20first%20issue).

## Contributing

PRs are welcome! Read [CONTRIBUTING.md](CONTRIBUTING.md). There is no build step: edit, reload, done.

```bash
npm test   # pattern-matcher tests (Node 18+)
```

## Privacy

Env Badge reads the current tab's URL only to decide whether to show a badge. It makes no network requests and collects no data. The `<all_urls>` permission is required because a rule can match any site you configure.

## License

[MIT](LICENSE)

---

## Bahasa Indonesia

**Jangan pernah salah mengira production sebagai staging lagi.**

Env Badge memberi tanda warna (banner, bingkai layar, prefix judul tab, dan titik di favicon) pada lingkungan yang kamu tentukan, sehingga tab production langsung terlihat "berbahaya".

### Instalasi
1. Unduh `env-badge-vX.Y.Z.zip` dari [Releases](https://github.com/ismailjamiljauhari/env-badge/releases/latest), lalu ekstrak.
2. Buka `chrome://extensions` dan aktifkan **Developer mode**.
3. Klik **Load unpacked**, lalu pilih folder hasil ekstrak.

### Cara pakai
- **Cepat:** buka situs, klik ikon Env Badge, lalu pilih Production, Staging, Dev, atau Local.
- **Lengkap:** buka halaman **Options** untuk mengatur urutan aturan, menguji URL, dan mengekspor/impor JSON untuk tim.

Aturan dicek dari atas ke bawah, dan aturan pertama yang cocok yang dipakai. Lihat tabel [Pattern syntax](#pattern-syntax) di atas untuk contoh pola.

### Kontribusi
Kontribusi sangat diterima, termasuk issue dan PR dalam Bahasa Indonesia. Mulai dari issue berlabel [good first issue](https://github.com/ismailjamiljauhari/env-badge/labels/good%20first%20issue) dan baca [CONTRIBUTING.md](CONTRIBUTING.md).

Kalau extension ini bermanfaat, beri ⭐ supaya lebih banyak developer menemukannya.
