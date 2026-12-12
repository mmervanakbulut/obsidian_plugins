import { App, MarkdownView, Notice, TFile } from "obsidian";
import { PathTreeSettings } from "../types";
import {
  buildDefaultNotePath,
  getParentFolder,
  normalizeVaultPath,
} from "./pathUtils";

export class NoteService {
  constructor(
    private readonly app: App,
    private readonly getSettings: () => PathTreeSettings
  ) {}

  getNoteFile(notePath: string | null): TFile | null {
    if (!notePath) return null;
    const file = this.app.vault.getAbstractFileByPath(
      normalizeVaultPath(notePath)
    );
    return file instanceof TFile ? file : null;
  }

  noteExists(notePath: string | null): boolean {
    return this.getNoteFile(notePath) !== null;
  }

  async ensureFolderPath(folderPath: string): Promise<void> {
    const normalized = normalizeVaultPath(folderPath);
    if (!normalized) return;

    const parts = normalized.split("/");
    let current = "";

    for (const part of parts) {
      current = current ? `${current}/${part}` : part;
      const existing = this.app.vault.getAbstractFileByPath(current);
      if (!existing) {
        await this.app.vault.createFolder(current);
      }
    }
  }

  /**
   * Opens a vault note in Obsidian's standard new tab (never inline/split).
   * If the note is already open in an existing tab, activates that tab instead of duplicating.
   */
  async openNoteInNewTab(notePath: string): Promise<boolean> {
    const file = this.getNoteFile(notePath);
    if (!file) {
      new Notice(`PathTree: Note not found (${notePath})`);
      return false;
    }

    const existingLeaves = this.app.workspace.getLeavesOfType("markdown");
    for (const leaf of existingLeaves) {
      const view = leaf.view;
      if (view instanceof MarkdownView && view.file?.path === file.path) {
        this.app.workspace.setActiveLeaf(leaf, { focus: true });
        return true;
      }
    }

    const leaf = this.app.workspace.getLeaf("tab");
    await leaf.openFile(file, { active: true });
    this.app.workspace.setActiveLeaf(leaf, { focus: true });
    return true;
  }

  /**
   * Lazily creates a blank Markdown note at Roadmaps/<Goal>/<Phase>/<Topic>.md
   * without overwriting any existing unlinked file, then opens it in a normal new tab.
   */
  async createBlankNoteAndOpen(
    goalTitle: string,
    phaseTitle: string,
    topicTitle: string
  ): Promise<string> {
    const root = this.getSettings().notesRootFolder;
    const basePath = buildDefaultNotePath(root, goalTitle, phaseTitle, topicTitle);
    const parent = getParentFolder(basePath);
    await this.ensureFolderPath(parent);

    const uniquePath = this.resolveUniquePath(basePath);
    await this.app.vault.create(uniquePath, "");
    await this.openNoteInNewTab(uniquePath);
    return uniquePath;
  }

  listMarkdownFiles(): TFile[] {
    return this.app.vault
      .getMarkdownFiles()
      .sort((a, b) => a.path.localeCompare(b.path));
  }

  private resolveUniquePath(desiredPath: string): string {
    if (!this.app.vault.getAbstractFileByPath(desiredPath)) {
      return desiredPath;
    }

    const stem = desiredPath.endsWith(".md")
      ? desiredPath.slice(0, -3)
      : desiredPath;

    let counter = 2;
    while (this.app.vault.getAbstractFileByPath(`${stem} (${counter}).md`)) {
      counter++;
    }
    return `${stem} (${counter}).md`;
  }
}
