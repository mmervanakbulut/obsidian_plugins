import { Notice, Plugin, TAbstractFile, WorkspaceLeaf } from "obsidian";
import {
  DEFAULT_SETTINGS,
  VIEW_TYPE_DASHBOARD,
  VIEW_TYPE_SIDEBAR,
} from "./constants";
import { TaskStore } from "./core/TaskStore";
import { QuickAddModal } from "./modals/QuickAddModal";
import { TaskFlowSettingTab } from "./settings/SettingsTab";
import { TaskFlowSettings } from "./types";
import { DashboardView } from "./views/DashboardView";
import { SidebarView } from "./views/SidebarView";

export default class TaskFlowPlugin extends Plugin {
  settings: TaskFlowSettings = DEFAULT_SETTINGS;
  store!: TaskStore;

  async onload(): Promise<void> {
    await this.loadSettings();

    this.store = new TaskStore(this.app, () => this.settings);
    await this.store.load();

    // Register views
    this.registerView(
      VIEW_TYPE_SIDEBAR,
      (leaf) => new SidebarView(leaf, this)
    );
    this.registerView(
      VIEW_TYPE_DASHBOARD,
      (leaf) => new DashboardView(leaf, this)
    );

    // Ribbon icon opens the full-page dashboard
    this.addRibbonIcon("check-circle", "Open FocusFlow Dashboard", () => {
      void this.openDashboard();
    });

    // Commands
    this.addCommand({
      id: "open-dashboard",
      name: "Open Dashboard",
      callback: () => void this.openDashboard(),
    });

    this.addCommand({
      id: "open-sidebar",
      name: "Open Sidebar Mini List",
      callback: () => void this.openSidebar(true),
    });

    this.addCommand({
      id: "quick-add-task",
      name: "Quick Add Task",
      callback: () => new QuickAddModal(this.app, this).open(),
    });

    // Watch external edits (Obsidian Sync / Git / iCloud)
    this.registerEvent(
      this.app.vault.on("modify", (file: TAbstractFile) => {
        void this.store.handleExternalModify(file.path);
      })
    );

    // Settings tab
    this.addSettingTab(new TaskFlowSettingTab(this.app, this));

    // Keep sidebar mini-list available on startup without stealing focus
    this.app.workspace.onLayoutReady(() => {
      if (this.settings.openSidebarOnLoad) {
        void this.openSidebar(false);
      }
    });
  }

  onunload(): void {
    // Obsidian detaches registered views automatically
  }

  async loadSettings(): Promise<void> {
    const saved = (await this.loadData()) as Partial<TaskFlowSettings> | null;
    this.settings = {
      ...DEFAULT_SETTINGS,
      ...(saved ?? {}),
      categories:
        saved?.categories && saved.categories.length > 0
          ? saved.categories
          : DEFAULT_SETTINGS.categories.map((c) => ({ ...c })),
    };
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    this.store?.notify();
  }

  async openSidebar(reveal = true): Promise<void> {
    const { workspace } = this.app;
    let leaf: WorkspaceLeaf | null =
      workspace.getLeavesOfType(VIEW_TYPE_SIDEBAR)[0] ?? null;

    if (!leaf) {
      leaf = workspace.getRightLeaf(false);
      if (leaf) {
        await leaf.setViewState({ type: VIEW_TYPE_SIDEBAR, active: reveal });
      }
    }

    if (leaf && reveal) {
      workspace.revealLeaf(leaf);
    }
  }

  async openDashboard(): Promise<void> {
    const { workspace } = this.app;
    let leaf: WorkspaceLeaf | null =
      workspace.getLeavesOfType(VIEW_TYPE_DASHBOARD)[0] ?? null;

    if (!leaf) {
      leaf = workspace.getLeaf("tab");
      await leaf.setViewState({ type: VIEW_TYPE_DASHBOARD, active: true });
    }

    workspace.revealLeaf(leaf);
  }

  getActiveNotePath(): string | null {
    const file = this.app.workspace.getActiveFile();
    return file ? file.path : null;
  }

  async openLinkedNote(notePath: string): Promise<void> {
    const file = this.app.vault.getAbstractFileByPath(notePath);
    if (!file) {
      new Notice(`FocusFlow: Note not found (${notePath})`);
      return;
    }
    await this.app.workspace.openLinkText(notePath, "", false);
  }
}
