import { Plugin } from "obsidian";
import { DEFAULT_SETTINGS, VIEW_TYPE_ROADMAP } from "./constants";
import { NoteService } from "./core/NoteService";
import { RoadmapStore } from "./core/RoadmapStore";
import { GoalModal } from "./modals/GoalModal";
import { PathTreeSettingTab } from "./settings/SettingsTab";
import { PathTreeSettings } from "./types";
import { RoadmapView } from "./views/RoadmapView";

export default class PathTreePlugin extends Plugin {
  settings: PathTreeSettings = { ...DEFAULT_SETTINGS };
  store!: RoadmapStore;
  noteService!: NoteService;

  async onload(): Promise<void> {
    await this.loadSettings();

    this.noteService = new NoteService(this.app, () => this.settings);
    this.store = new RoadmapStore(this.app, () => this.settings);

    this.registerView(VIEW_TYPE_ROADMAP, (leaf) => new RoadmapView(leaf, this));

    this.addRibbonIcon("git-branch", "Open PathTree Roadmaps", () => {
      void this.activateRoadmapView();
    });

    this.addCommand({
      id: "open-pathtree-roadmaps",
      name: "Open Roadmaps",
      callback: () => {
        void this.activateRoadmapView();
      },
    });

    this.addCommand({
      id: "new-pathtree-goal",
      name: "New Goal",
      callback: () => {
        new GoalModal(this.app, async (values) => {
          await this.store.addGoal(values);
          await this.activateRoadmapView();
        }).open();
      },
    });

    this.addSettingTab(new PathTreeSettingTab(this.app, this));

    // Load roadmaps once workspace vault index is ready
    this.app.workspace.onLayoutReady(() => {
      void this.store.load();
    });

    // Keep roadmap links & external edits in sync with vault changes
    this.registerEvent(
      this.app.vault.on("modify", (file) => {
        void this.store.handleVaultModify(file);
      })
    );
    this.registerEvent(
      this.app.vault.on("rename", (file, oldPath) => {
        void this.store.handleVaultRename(file, oldPath);
      })
    );
    this.registerEvent(
      this.app.vault.on("delete", (file) => {
        void this.store.handleVaultDelete(file);
      })
    );
  }

  onunload(): void {
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_ROADMAP);
  }

  async loadSettings(): Promise<void> {
    const loaded = (await this.loadData()) as Partial<PathTreeSettings> | null;
    this.settings = { ...DEFAULT_SETTINGS, ...(loaded ?? {}) };
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

  async activateRoadmapView(): Promise<void> {
    const { workspace } = this.app;
    const existing = workspace.getLeavesOfType(VIEW_TYPE_ROADMAP);

    if (existing.length > 0) {
      workspace.revealLeaf(existing[0]);
      return;
    }

    const leaf = workspace.getLeaf("tab");
    await leaf.setViewState({
      type: VIEW_TYPE_ROADMAP,
      active: true,
    });
    workspace.revealLeaf(leaf);
  }
}
