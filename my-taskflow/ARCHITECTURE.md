# FocusFlow (`my-taskflow`) Architecture Map

> Read this file first before modifying code. It maps every module so changes only touch the exact files needed.

## Stack & Design Principles
- **Build:** TypeScript + React 18 (TSX) + esbuild (`npm run build` -> `main.js`).
- **Storage:** Single Vault JSON file (`settings.dataFilePath`, default `focusflow-tasks.json`). Syncs via Git / Obsidian Sync / iCloud.
- **Styling:** Single `styles.css` using Obsidian CSS variables (`--background-*`, `--text-*`, `--background-modifier-border`) + muted pastel accents.
- **Rule of Thumb:** Keep files small (~60–200 lines) and single-responsibility. Business logic stays in `src/core/`; React components stay purely presentational and read state via `useTaskStore`.

## File Map
| File | Responsibility |
| --- | --- |
| `src/main.ts` | Plugin entry: registers views, commands, ribbon icons, settings tab, and auto-opens sidebar if enabled. |
| `src/types.ts` | Single source of truth for `Task`, `Category`, `Priority`, `TaskFilter`, `TaskFlowSettings`. |
| `src/constants.ts` | View IDs, priority metadata/colors, default categories, and default settings. |
| `src/core/dateUtils.ts` | Local-timezone ISO date helpers (`YYYY-MM-DD`) and quick-input parser (`#category !priority @date`). |
| `src/core/TaskStore.ts` | Vault JSON persistence, external sync watcher, CRUD, subtask mutations, filtering, and sorting. |
| `src/core/useTaskStore.ts` | Tiny React hook subscribing components to `TaskStore` and plugin settings updates. |
| `src/components/QuickAddBar.tsx` | Reusable inline task input with smart shorthand parsing + category/priority/date selectors. |
| `src/components/TaskRow.tsx` | Shared task card (compact mode for Sidebar, expanded mode with notes/subtasks/note-link for Dashboard). |
| `src/components/FilterBar.tsx` | Search input, category pills, priority filter, sort dropdown, and completed toggle. |
| `src/views/SidebarView.tsx` | Right-sidebar `ItemView`: always-open Today / Focus mini list + quick add. |
| `src/views/DashboardView.tsx` | Full-page `ItemView`: Today / Upcoming / All / By Category views + summary stats. |
| `src/modals/QuickAddModal.tsx` | Command-palette / hotkey (`Ctrl+Shift+T`) quick capture modal. |
| `src/settings/SettingsTab.ts` | Obsidian settings UI: data file path, sidebar behavior, custom categories & colors. |
| `styles.css` | All TaskFlow CSS scoped under `.tf-*` classes. |

## Data Flow
```text
Vault JSON (taskflow-tasks.json)
        │  read / write / watch
        ▼
  TaskStore (src/core/TaskStore.ts)
        │  subscribe() via useTaskStore()
        ├──► SidebarView (Right Leaf — compact mode)
        └──► DashboardView (Main Tab — full mode)
```

## Planned Extensions (Phase 2 & 3)
- **Phase 2 (Calendar):** Add `src/components/CalendarGrid.tsx` + `"calendar"` tab in `DashboardView.tsx` + recurrence fields on `Task`.
- **Phase 3 (External Calendar):** Add `src/core/icsParser.ts` to pull read-only events from Google/Apple/Outlook ICS URLs alongside tasks.
