# DailyFlow

A premium, responsive daily task manager built with React, Vite, Tailwind CSS, and Lucide React. DailyFlow is designed for focused personal planning without an account, backend, tracking, or AI features.

## Features

- **Dashboard:** personalized greeting, today's task totals, completion rate, progress ring, and today's task list.
- **My Day:** date navigation, day-specific tasks, and daily completion progress.
- **Task management:** create, edit, complete, reopen, search, filter, sort, and delete tasks.
- **Task details:** descriptions, due dates, optional start times, priority levels, and categories.
- **Views:** Dashboard, My Day, Upcoming, All Tasks, and Completed.
- **Categories:** create, rename, and delete custom categories; tasks are reassigned safely when a category is removed.
- **Settings:** save a display name, switch between dark and light themes, and clear tasks.
- **Persistence:** tasks, categories, theme, and settings are stored in browser LocalStorage.
- **Responsive UI:** desktop sidebar, mobile navigation, accessible controls, and keyboard-dismissable task dialog.
- No AI features, AI APIs, chatbots, or external AI services.

## Tech stack

- React 18
- Vite 6
- JavaScript
- Tailwind CSS 4 (Vite plugin)
- Lucide React
- Browser LocalStorage

## Getting started

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Project structure

```
src/
  components/
    dashboard/
      Dashboard.jsx
    tasks/
      TaskModal.jsx
  pages/
    Preferences.jsx
  App.jsx
  index.css
  main.jsx
```

## Data and privacy

DailyFlow works without a backend. Tasks, categories, theme preference, and display name are stored in LocalStorage in the current browser. They remain available after refresh but are not synchronized between browsers or devices. Clearing browser storage removes locally stored data. Existing data saved under the earlier `dailyflow-v1` key is migrated when the app first loads the new version.
