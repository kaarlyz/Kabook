<div align="center">

<img src="./assets/banner.png" alt="Kabook Banner" width="100%" />

# Kabook

**High-Performance Telegram Bot Engine for 5,790+ Curated Book Summaries**  
*In-App Chapter Reader • Headless PDF Engine (Print A4 & Mobile A5) • Neural Audiobook Audio Stream*

[![Node.js Version](https://img.shields.io/badge/Node.js-22%2B%20%7C%2026-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![grammY Framework](https://img.shields.io/badge/grammY-v1.35-2481cc?style=flat-square&logo=telegram&logoColor=white)](https://grammy.dev/)
[![SQLite](https://img.shields.io/badge/Storage-node%3Asqlite-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Brave Headless](https://img.shields.io/badge/PDF_Engine-Brave_Headless-FB542B?style=flat-square&logo=brave&logoColor=white)](https://brave.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

[Live Bot Demo (@f15libary_bot)](https://t.me/f15libary_bot) • [Features](#key-features) • [Architecture](#architecture) • [Quick Start](#quick-start) • [Deployment](#systemd-daemon)

</div>

---

## ⚡ Overview

**Kabook** is an autonomous Telegram-first book library and reading engine built with modern Node.js and SQLite. It indexes over **5,790+ world-class non-fiction book summaries** across 14 curated categories, allowing readers to discover, read chapter-by-chapter inside Telegram, download publication-grade PDFs, or stream neural audio narration.

---

## ✨ Key Features

### 🔍 Instant Local & Live Search (<1ms)
Indexed with native `node:sqlite`. Users can type any title, author, or keyword (e.g. `atomic habits`, `psychology of money`, `steve jobs`) to receive immediate matching titles with real-time fallback.

### 📚 Interactive 14-Category Explorer
Paginated directory covering:
- 💰 **Wealth & Finance**
- 🧠 **Mind & Behavior**
- 👔 **Business & Leadership**
- 🌱 **Personal Growth**
- ⚡ **High Performance**
- 🚀 **Future & Innovation**
- 🗣️ **Communication Skills**
- 🧘 **Mindfulness & Wisdom**
- 🌿 **Health & Wellbeing**
- 📖 **Biography & Memoirs**, and more.

### 📖 In-Telegram Chapter Reader
Read complete book summaries chapter by chapter directly within Telegram messages formatted in clean typography, complete with seamless `⬅️ Prev` / `Next ➡️` navigation.

### 📄 Dual Headless PDF Engine
Leverages Brave's headless Chromium engine with publication-grade CSS `@page` styling:
- **A4 Print Edition:** Standard margins, Georgia serif typography, running headers, and page counters.
- **Mobile A5 Edition:** Compact layout with larger 12pt fonts tailored for smartphone and tablet reading without pinch-to-zoom fatigue.

### 🎧 Neural Audio Stream & Audiobook Delivery
- Streams official studio narration MP3s where available.
- Features intelligent fallback to **Microsoft Edge Neural Speech** (`id-ID-GadisNeural`) to generate audio overviews on-the-fly.

---

## 🏗️ Architecture

```
kabook/
├── assets/
│   ├── avatar.png          # Circular 512x512 Telegram bot profile image
│   ├── banner.png          # High-resolution README hero banner
│   └── banner.svg          # Responsive vector brand asset
├── src/
│   ├── database.js         # SQLite connection, indexing, and full-text search
│   ├── f15Service.js       # Live API parser for book metadata and chapters
│   ├── pdfService.js       # Headless Chromium print engine (A4 & Mobile)
│   ├── audioService.js     # Audio downloader and Edge-TTS synthesis engine
│   └── handlers/
│       ├── startHandler.js     # Welcome and help dialogues
│       ├── categoriesHandler.js# 14-category paginated navigation
│       ├── searchHandler.js    # Query search and random book picker
│       ├── bookHandler.js      # Rich book cards with cover illustrations
│       ├── readerHandler.js    # In-App chapter reader
│       └── downloadHandler.js  # Binary file streaming for PDF and MP3
├── index.js                # grammY bot router and polling orchestrator
├── package.json            # Dependencies and scripts
└── f15-bot.service         # Systemd production daemon unit
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js**: v22.0.0 or higher (v26 recommended for native `node:sqlite`)
- **Brave Browser** or **Chromium** (for headless PDF generation)
- **Python 3** with `edge-tts` (optional, for neural speech synthesis)

### 1. Clone & Install
```bash
git clone https://github.com/kaarlyz/Kabook.git
cd Kabook
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env` and insert your bot token:
```bash
cp .env.example .env
```
Edit `.env`:
```env
TELEGRAM_BOT_TOKEN=YOUR_BOT_TOKEN_FROM_BOTFATHER
DB_PATH=./f15.sqlite
CACHE_DIR=./cache
```

### 3. Initialize Catalog Database
Run the ingestion script to sync the 5,790+ book catalog into local SQLite:
```bash
node -e "require('./src/database')"
```

### 4. Start Bot
```bash
npm start
# or for development with auto-reload:
node --watch index.js
```

---

## 🛠️ Systemd Daemon (Linux / VPS)

To run Kabook 24/7 as a background service:

1. Copy the systemd unit file to user systemd directory:
```bash
mkdir -p ~/.config/systemd/user
cp f15-bot.service ~/.config/systemd/user/
```

2. Enable and start:
```bash
systemctl --user daemon-reload
systemctl --user enable f15-bot.service
systemctl --user start f15-bot.service
```

3. Check logs:
```bash
journalctl --user -u f15-bot.service -f
```

---

## 📜 License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.

---

<div align="center">
Built with precision by <a href="https://github.com/kaarlyz">Eka Restu Syahputra (@kaarlyz)</a>
</div>
