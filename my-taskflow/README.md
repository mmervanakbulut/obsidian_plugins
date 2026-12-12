# FocusFlow for Obsidian

A clean, subtly colorful task management plugin for Obsidian — designed to stay calm and readable in both Dark and Light themes without visual clutter.

## Highlights

- **Subtle Color Coding:** Muted pastel accent bars and soft category pills (*Work*, *Home*, *Personal*, *Health* — fully customizable in Settings).
- **Priority Levels:** Clean High / Medium / Low / None indicators with automatic priority + due-date sorting.
- **Always-Open Right Sidebar:** A compact *Today & Focus* mini list docked in the right sidebar so your tasks stay visible while taking notes.
- **Full-Page Dashboard:** Dedicated workspace tab with **Today**, **Upcoming**, **All Tasks**, and **By Category** board views, live search, filters, and quick stats.
- **Dedicated Single-File Storage:** Tasks live in one clean JSON file inside your vault (`focusflow-tasks.json` by default) — fast, reliable, and automatically synced via Obsidian Sync, Git, or iCloud.
- **Smart Quick Capture:** Type natural shorthand in any add bar or via the **Quick Add Task** command:
  ```text
  Prepare sprint slides #work !high @today
  Buy groceries #home !med @tomorrow
  Dentist appointment #health @2026-12-20
  ```
- **Subtasks & Note Linking:** Click any task to expand inline notes, manage subtasks, or link/open an Obsidian note (`[[Note]]`).

---

## Commands

Open the Command Palette (`Ctrl/Cmd + P`) and search for **FocusFlow**:

| Command | Action |
| --- | --- |
| `FocusFlow: Open Dashboard` | Opens the full-page dashboard in a workspace tab |
| `FocusFlow: Open Sidebar Mini List` | Opens or focuses the right-sidebar compact list |
| `FocusFlow: Quick Add Task` | Opens the quick-capture modal (assign a hotkey like `Ctrl+Shift+T` in Obsidian Hotkeys) |

---

## Installation (Manual / Local Development)

1. Install dependencies and build the plugin:
   ```bash
   npm install
   npm run build
   ```
2. In your Obsidian vault, create the folder:
   ```text
   <YourVault>/.obsidian/plugins/my-taskflow/
   ```
3. Copy these three files into that folder:
   - `main.js`
   - `manifest.json`
   - `styles.css`
4. Restart Obsidian (or reload plugins) and enable **FocusFlow** under **Settings → Community plugins**.

### Development Watch Mode
```bash
npm run dev
```

---

## Project Structure

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the modular file map and data flow.

## Roadmap

- **Phase 1 (Current — v0.1.0):** Dedicated JSON storage, Right Sidebar mini list, Full-Page Dashboard (Today / Upcoming / All / By Category), muted pastel categories, priority levels, subtasks, note linking, Quick Add modal & shorthand parser.
- **Phase 2 (Next):** Built-in Monthly / Weekly Calendar view, drag-and-drop rescheduling, Daily Notes integration, and recurring tasks.
- **Phase 3:** External Calendar integration (Google / Apple / Outlook ICS feeds displayed alongside tasks).
