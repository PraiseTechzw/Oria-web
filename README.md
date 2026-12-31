# ORIA — Offline Bible Sanctuary

A warm, tactile Bible reading and study web application rewritten in **React 19, TypeScript, Vite, Tailwind CSS v4, and Express**.

## Features

- **5 Bundled Offline Bibles**: King James Version (KJV), American Standard Version (ASV), World English Bible (WEB), Biblica® Open Shona Contemporary Bible™ (SNA), and Biblica® Open Ndebele Contemporary Bible™ (NDE) parsed directly from local USFM archives (`public/bibles/`).
- **Home Sanctuary**: Live greeting, Verse of the Day, quick offline search with direct reference jump (e.g. `Psalm 23`), Continue Reading card, active Reading Plan progress ring, Daily Devotional, recent chapters, and favourites preview.
- **Bible Reader**: 66-book picker, chapter grid, 5 bundled reading fonts (`Lora`, `Literata`, `Source Serif 4`, `Cormorant Garamond`, `Plus Jakarta Sans`), spacing controls, focus mode, multi-verse selection, 5 highlight tones, bookmarks with folders, personal notes, side-by-side translation comparison, cross-references (`cross_references.tsv.gz`), book introductions, and downloadable PNG Verse Share Cards.
- **Audio Bible**: Browser Web Speech API narration with 5 narrator personas, pace & pitch tuning, word highlighting, sleep timer, auto-advance chapter, and local audio file playback.
- **Study Studio (9 Tabs)**: Advanced Search, Bookmarks & Folders, Highlights, Notes Notebook, Reading Plans (including custom plan builder), Strong's Lexicon & 66 Book Introductions, World Explorer (interactive SVG Biblical map, journeys & diagrams), SM-2 Memory Verses (5 practice modes), and Reading Insights.
- **AI Bible Studio**: Chat with study lenses, English/chiShona toggle, 6 structured Study Modes, Sermon Outline Studio, Lesson Creator, Prayer Journal, and Quizzes (instant **Offline Chapter Quizzes** plus optional **Gemini AI Quizzes**).
- **4 Serene Themes**: Ivory (Light), Sepia, Charcoal (Dark), and AMOLED.
- **Privacy & Backup**: All personal study data persists locally in `localStorage` with JSON export/restore and an optional 4-digit PIN lock.

## Architecture

- **Frontend (`src/`)**: React SPA with Tailwind CSS v4 and CSS custom properties for ORIA's warm-neumorphic design tokens.
- **Backend (`server.ts`)**: Express server parsing USFM `.zip` archives and `cross_references.tsv.gz` into memory, serving `/api/bibles/*`, `/api/compare/*`, `/api/cross-references/*`, and server-side `/api/ai/*` routes powered by `@google/genai` (`ai.interactions.create`).

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional: configure `GEMINI_API_KEY` in your environment (see `.env.example`) to enable the AI Bible Studio features. All offline Bible reading, search, Audio Bible, Memory Verses, and Offline Quizzes work without an API key.
3. Run development server (port 3000):
   ```bash
   npm run dev
   ```
4. Build and start for production:
   ```bash
   npm run build
   npm start
   ```

## Scripture Licensing & Attribution

- **KJV (1769)**, **ASV (1901)**, and **WEB**: Public Domain (courtesy of Crosswire Bible Society & eBible.org).
- **Shona (SNA)**: Biblica® Bhaibheri Dzvene Rakasununguka MuChiShona Chanhasi™, Copyright © 2005, 2018 by Biblica, Inc., licensed under CC BY-SA 4.0.
- **Ndebele (NDE)**: Biblica® IBhayibhili Elingcwele LesiNdebele Elifinyelelekayo™, Copyright © 2003, 2006, 2022 by Biblica, Inc., licensed under CC BY-SA 4.0.
