# PathTree (`my-pathtree`) Architecture Map

> **AI Context Rule:** Read this file first before inspecting or editing source files. Each module has a single responsibility (~50–200 lines) so changes only touch the exact files needed.

## Stack & Design Principles
- **Build:** TypeScript + React 18 (TSX) + esbuild (`npm run build` -> `main.js`).
- **Hybrid Storage (SRP):**
  - Roadmap structure, ordering, status, and optional `notePath` links live in a single Vault JSON file (`settings.dataFilePath`, default `pathtree-roadmaps.json`).
  - Topic notes are **optional, lazily created blank `.md` files** under `settings.notesRootFolder` (default `Roadmaps/<Goal>/<Phase>/<Topic>.md`) and always open in Obsidian's standard new tab (never inline/split).
- **Pure Derived State:** Phase & goal completion and percentages are never stored redundantly; always computed via `src/core/progress.ts`.
- **Styling:** Single `styles.css` scoped under `.pt-*` using Obsidian CSS variables (`--background-*`, `--text-*`, `--background-modifier-border`) + muted pastel accents.
- **File Size Discipline:** Keep every file small, focused, and single-responsibility. Business/vault logic stays in `src/core/`; React components stay purely presentational.

## File Map
| File | Responsibility |
| --- | --- |
| `src/main.ts` | Plugin entry: wires store, note service, `RoadmapView`, ribbon icon, commands, and settings tab. |
| `src/types.ts` | Single source of truth for `Goal`, `Phase`, `Topic`, `TopicStatus`, `ProgressSummary`, `PathTreeSettings`. |
| `src/constants.ts` | View ID, status metadata/colors/labels, goal accent palette, and default settings. |
| `src/core/progress.ts` | Pure progress roll-up calculations for phases, goals, and global stats, plus status cycling. |
| `src/core/pathUtils.ts` | Pure filename/path sanitization and default note path builder (`Roadmaps/<Goal>/<Phase>/<Topic>.md`). |
| `src/core/NoteService.ts` | Vault `.md` operations: lazy blank note creation, opening in a normal new tab, link validation, folder creation. |
| `src/core/RoadmapStore.ts` | Vault JSON persistence, external sync + vault rename/delete watchers, and Goal/Phase/Topic CRUD + reorder. |
| `src/core/useRoadmapStore.ts` | Tiny React hook subscribing UI components to `RoadmapStore` updates. |
| `src/components/GoalList.tsx` | Dashboard view of all goals with progress bars, search, Active/Completed/Archived filters. |
| `src/components/GoalRoadmap.tsx` | Vertical roadmap tree header, overall progress, status filter, add-phase bar, and phase list. |
| `src/components/PhaseSection.tsx` | Collapsible phase node with auto-rollup badge, vertical tree spine, topic list, and quick-add topic input. |
| `src/components/TopicRow.tsx` | Single topic node: status selector/cycler, inline rename, optional note actions (+ Note / Open / Link / Unlink), reorder/delete. |
| `src/modals/GoalModal.tsx` | Create / edit Goal modal (title, description, accent color). |
| `src/modals/NoteLinkModal.tsx` | `FuzzySuggestModal` for linking an existing vault `.md` note to a topic. |
| `src/views/RoadmapView.tsx` | Full-page Obsidian `ItemView` switching between `GoalList` and `GoalRoadmap`. |
| `src/settings/SettingsTab.ts` | Obsidian settings UI: data file path, notes root folder, delete confirmation toggle. |
| `styles.css` | All PathTree styles scoped under `.pt-*`. |

## Data Flow
```text
Vault JSON (pathtree-roadmaps.json)     Vault Notes (Roadmaps/<Goal>/<Phase>/<Topic>.md)
        │  read / write / watch                 ▲  lazy create / open in new tab
        ▼                                       │  vault rename / delete sync
  RoadmapStore (src/core/RoadmapStore.ts) ◄─────┴── NoteService (src/core/NoteService.ts)
        │  subscribe() via useRoadmapStore()
        ▼
  RoadmapView (src/views/RoadmapView.tsx)
        ├──► GoalList (Overview Dashboard)
        └──► GoalRoadmap ──► PhaseSection ──► TopicRow
```
