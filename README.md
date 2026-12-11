# DailyFlow

A premium, responsive daily task manager built with React, Vite, Tailwind CSS, and LocalStorage.

## Features
- Daily dashboard with progress and task statistics
- Daily planner with date navigation
- Create, edit, complete, search, filter, and delete tasks
- Priority, categories, due dates, descriptions, and optional start times
- Upcoming and completed task views
- Custom categories
- Dark and light themes
- Responsive navigation
- LocalStorage persistence — no account or backend required
- No AI features, external AI APIs, or tracking

## Tech stack
React 18 · Vite · Tailwind CSS 4 · Lucide React · LocalStorage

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

## Data & privacy
Tasks, categories, and theme preference are saved in LocalStorage in the current browser. Data remains after refresh but is not synchronized between devices. Clearing browser storage removes locally saved data.

## Structure
```
src/
  App.jsx
  index.css
  main.jsx
index.html
vite.config.js
package.json
```
