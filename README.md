# Abiye's AI Command Hub

An interactive desktop & web command center for daily AI, mail & builder tools (**ChatGPT, Claude, Gemini, Perplexity, Copilot, NotebookLM, Canva, YouTube, Google Apps Script, Google AI Studio, GitHub, Supabase, Google Vids, Google Flow, Vercel, Gmail, Yahoo Mail, Google Colab, Google Drive, and Antigravity**) paired with a cloud-synced **Prompt Knowledge Bank**, **Project Folders**, and **Quick Scratchpad** powered by **Supabase**.

## Features

- **1-Click AI, Mail & Builder Launcher:** Opens or focuses **ChatGPT, Claude, Gemini, Perplexity, Copilot, NotebookLM, Canva, YouTube, Google Apps Script, Google AI Studio, GitHub, Supabase, Google Vids, Google Flow, Vercel, Gmail, Yahoo Mail, Google Colab, and Google Drive** directly in your logged-in Google Chrome profile (zero Google embedded-webview warnings), plus launches/focuses the native **Antigravity** desktop app on Windows.
- **Side-by-Side Dock Mode (`Ctrl+D`):** Snaps the Knowledge Bank neatly beside your Chrome AI window with an optional Always-on-Top pin.
- **Project Folders & Quick Scratchpad (`Ctrl+J`):** Organize prompts into color-coded project folders and use an auto-synced cloud scratchpad to draft ideas and promote them straight into your Knowledge Bank.
- **Supabase Prompt Knowledge Bank:**
  - Email & password authentication with Postgres Row Level Security (RLS) so each user only sees their own prompts.
  - Reusable `{{variable}}` prompt templates with live Fill & Copy modal.
  - **Outcome & Lessons Learned** notes on every prompt card.
  - Automatic **Version History** snapshots with 1-click restore.
  - Global Quick-Capture shortcut (`Ctrl+Shift+K`) in desktop mode.
  - Search, AI tool/category/favorite filters, and Markdown/JSON export.
- **Vibrant Light Mode & Dark Mode:** Persistent theme switcher synced with Electron `nativeTheme`.

## Quick Start (Local)

1. Copy `.env.example` to `.env` and fill in your Supabase URL & Publishable Key.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build and launch the Desktop App:
   ```bash
   npm start
   ```
4. Or run the web version in your browser:
   ```bash
   npm run dev:renderer
   ```

## Hosting on GitHub Pages

This repository includes `.github/workflows/deploy.yml` for automatic GitHub Pages deployment:

1. Push this repo to GitHub.
2. In your GitHub repo go to **Settings → Secrets and variables → Actions → Variables** and add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
3. In **Settings → Pages**, set **Source** to **GitHub Actions**.
4. Push to `main` (or trigger the workflow) to publish your live shareable link!
