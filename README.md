# Olive Bubble Task App

A minimal futuristic olive-green task/reminder app built with React + Vite.

# LIVE DEMO - https://app-name-taski.vercel.app/

## Run in VS Code

1. Install Node.js (LTS).
2. Open this folder in VS Code.
3. Open Terminal.
4. Run:

```bash
npm install
npm run dev
```

5. Open the local URL shown by Vite.

## Features

- Create, edit, complete, and delete tasks
- Mild / Medium / High priority
- Reminder date and time
- 12-hour AM/PM display on task cards
- Browser notification permission
- Lightweight alarm sound when the page is active
- LocalStorage persistence
- Responsive bubble-style UI

## Important reminder limitation

This starter is a browser app. Browser JavaScript timers are not a reliable replacement for native phone alarms when the browser/app is completely closed or the operating system suspends it. For dependable background alarms on Android/iOS, migrate the reminder layer to native local notifications (for example React Native/Expo) before treating it as a production alarm app.

## GitHub

After testing:

```bash
git init
git add .
git commit -m "Initial Olive task app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```
