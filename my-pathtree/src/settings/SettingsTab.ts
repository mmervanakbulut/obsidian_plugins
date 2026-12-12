import { App, PluginSettingTab, Setting } from "obsidian";
import { DEFAULT_SETTINGS } from "../constants";
import type PathTreePlugin from "../main";

export class PathTreeSettingTab extends PluginSettingTab {
  constructor(app: App, private readonly plugin: PathTreePlugin) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl("h2", { text: "PathTree Settings" });

    new Setting(containerEl)
      .setName("Roadmap data file path")
      .setDesc(
        "Vault path to the JSON file storing your goals, phases, statuses, and note links."
      )
      .addText((text) =>
        text
          .setPlaceholder(DEFAULT_SETTINGS.dataFilePath)
          .setValue(this.plugin.settings.dataFilePath)
          .onChange(async (value) => {
            const trimmed = value.trim() || DEFAULT_SETTINGS.dataFilePath;
            this.plugin.settings.dataFilePath = trimmed;
            await this.plugin.saveSettings();
            await this.plugin.store.load();
          })
      );

    new Setting(containerEl)
      .setName("Notes root folder")
      .setDesc(
        "Folder where optional topic notes are lazily created (Roadmaps/<Goal>/<Phase>/<Topic>.md). Leave empty to place goal folders at the vault root."
      )
      .addText((text) =>
        text
          .setPlaceholder(DEFAULT_SETTINGS.notesRootFolder)
          .setValue(this.plugin.settings.notesRootFolder)
          .onChange(async (value) => {
            this.plugin.settings.notesRootFolder = value.trim();
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Confirm before deleting")
      .setDesc(
        "Ask for confirmation before removing goals, phases, or topics. Deleting items never deletes your vault Markdown notes."
      )
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.confirmBeforeDelete)
          .onChange(async (value) => {
            this.plugin.settings.confirmBeforeDelete = value;
            await this.plugin.saveSettings();
          })
      );
  }
}
