# SHREYASH — Portfolio & Profile Management Website

A responsive personal portfolio and self-editable profile management web application built with **HTML5**, **CSS3 (Tailwind CSS v4)**, **jQuery**, and **JavaScript**.

No external backend or API keys are required—all edits are persisted locally in the browser (`localStorage`), with JSON backup export/import and instant A4 PDF resume generation.

## Features

- **Dark & Light Theme:** Midnight-navy space starfield canvas with mouse parallax, twinkling stars, and light mode toggle.
- **Self-Editable Profile Studio:** Click **Edit Profile** (or any section's edit button) to customize:
  - Hero identity, monogram, kicker, bio, About story, and highlight rows
  - Projects (add, edit, reorder, delete, set featured, attach/upload images, custom categories)
  - Core & expanding skills
  - Education, Experience & Campus Work, and Resume Summary groups
  - Contact info & social links
  - JSON backup export/import, `profileData.js` code export, and reset to defaults
- **Resume PDF Export & Print:** Download a formatted A4 PDF (`jsPDF`) or print directly from the browser, synced live with your edits.

## Run Locally

**Prerequisites:** Node.js (v18+)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run unit tests:
   ```bash
   npm test
   ```
3. Start the local development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
