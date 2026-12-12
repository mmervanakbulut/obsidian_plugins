# PathTree for Obsidian

A calm, structured roadmap plugin for Obsidian built for long-term goals, phased learning paths, and optional per-topic knowledge notes.

## Highlights

- **Phased Roadmap Tree:** Break long-term goals into phases and subtopics in a clean vertical tree view.
- **Free Progression + Automatic Roll-Up:** Work on any phase or topic in any order. Phase progress (`3/5 · 60%`) and completion update automatically as topics finish.
- **Status Tracking:** Track every topic as **Not Started**, **In Progress**, **Review**, or **Done**.
- **Optional Lazy Markdown Notes:** Notes are never forced. Click **+ Note** on any topic to lazily create a blank `.md` file under `Roadmaps/<Goal>/<Phase>/<Topic>.md`, or link an existing vault note. Clicking an attached note opens it in Obsidian's standard new tab.
- **Vault-Sync Safe:** Automatically tracks note renames and deletions in your vault, and stores roadmap structure in a single clean JSON file (`pathtree-roadmaps.json` by default).

## Commands

Open the Command Palette (`Ctrl/Cmd + P`) and search for **PathTree**:

| Command | Action |
| --- | --- |
| `PathTree: Open Roadmaps` | Opens or focuses the PathTree roadmap tab |
| `PathTree: New Goal` | Opens the modal to create a new long-term goal |

## Installation (Manual / Local Development)

1. Install dependencies and build:
   ```bash
   npm install
   npm run build
   ```
2. In your Obsidian vault, create the folder:
   ```text
   <YourVault>/.obsidian/plugins/my-pathtree/
   ```
3. Copy these three files into that folder:
   - `main.js`
   - `manifest.json`
   - `styles.css`
4. Restart Obsidian (or reload plugins) and enable **PathTree** under **Settings → Community plugins**.

### Development Watch Mode
```bash
npm run dev
```

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the modular file map and data flow.
