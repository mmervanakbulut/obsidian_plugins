import { App, Notice, PluginSettingTab, Setting } from "obsidian";
import { MUTED_COLOR_PALETTE } from "../constants";
import type TaskFlowPlugin from "../main";
import { Category } from "../types";

export class TaskFlowSettingTab extends PluginSettingTab {
  plugin: TaskFlowPlugin;

  constructor(app: App, plugin: TaskFlowPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl("h2", { text: "FocusFlow Settings" });

    new Setting(containerEl)
      .setName("Tasks data file path")
      .setDesc(
        "Vault-relative JSON file where tasks are stored (e.g. focusflow-tasks.json or Tasks/tasks.json)."
      )
      .addText((text) =>
        text
          .setPlaceholder("focusflow-tasks.json")
          .setValue(this.plugin.settings.dataFilePath)
          .onChange(async (value) => {
            this.plugin.settings.dataFilePath =
              value.trim() || "focusflow-tasks.json";
            await this.plugin.saveSettings();
          })
      )
      .addButton((btn) =>
        btn.setButtonText("Reload").onClick(async () => {
          await this.plugin.store.load();
          new Notice("FocusFlow: Reloaded tasks file.");
        })
      );

    new Setting(containerEl)
      .setName("Open right sidebar on startup")
      .setDesc("Automatically keep the compact FocusFlow mini list open in the right sidebar.")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.openSidebarOnLoad)
          .onChange(async (value) => {
            this.plugin.settings.openSidebarOnLoad = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Show completed tasks in sidebar by default")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.showCompletedInSidebar)
          .onChange(async (value) => {
            this.plugin.settings.showCompletedInSidebar = value;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Default category")
      .setDesc("Category pre-selected when adding a new task.")
      .addDropdown((dd) => {
        for (const cat of this.plugin.settings.categories) {
          dd.addOption(cat.id, cat.name);
        }
        dd.setValue(this.plugin.settings.defaultCategoryId).onChange(
          async (value) => {
            this.plugin.settings.defaultCategoryId = value;
            await this.plugin.saveSettings();
          }
        );
      });

    containerEl.createEl("h3", { text: "Categories & Accent Colors" });

    this.plugin.settings.categories.forEach((cat, idx) => {
      const setting = new Setting(containerEl).addText((text) =>
        text
          .setPlaceholder("Category name")
          .setValue(cat.name)
          .onChange(async (value) => {
            cat.name = value.trim() || "Untitled";
            await this.plugin.saveSettings();
          })
      );

      setting.addColorPicker((picker) =>
        picker.setValue(cat.color).onChange(async (value) => {
          cat.color = value;
          await this.plugin.saveSettings();
        })
      );

      // Muted pastel quick swatches
      const swatchRow = setting.controlEl.createDiv({ cls: "tf-swatch-row" });
      for (const hex of MUTED_COLOR_PALETTE) {
        const swatch = swatchRow.createEl("button", {
          cls: `tf-swatch ${
            cat.color.toLowerCase() === hex.toLowerCase()
              ? "tf-swatch--selected"
              : ""
          }`,
          attr: { type: "button", title: hex },
        });
        swatch.style.backgroundColor = hex;
        swatch.onclick = async () => {
          cat.color = hex;
          await this.plugin.saveSettings();
          this.display();
        };
      }

      if (this.plugin.settings.categories.length > 1) {
        setting.addExtraButton((btn) =>
          btn
            .setIcon("trash")
            .setTooltip("Delete category")
            .onClick(async () => {
              this.plugin.settings.categories.splice(idx, 1);
              if (this.plugin.settings.defaultCategoryId === cat.id) {
                this.plugin.settings.defaultCategoryId =
                  this.plugin.settings.categories[0].id;
              }
              await this.plugin.saveSettings();
              this.display();
            })
        );
      }
    });

    new Setting(containerEl).addButton((btn) =>
      btn
        .setButtonText("+ Add Category")
        .setCta()
        .onClick(async () => {
          const nextColor =
            MUTED_COLOR_PALETTE[
              this.plugin.settings.categories.length % MUTED_COLOR_PALETTE.length
            ];
          const newCat: Category = {
            id: `cat-${Date.now().toString(36)}`,
            name: "New Category",
            color: nextColor,
          };
          this.plugin.settings.categories.push(newCat);
          await this.plugin.saveSettings();
          this.display();
        })
    );
  }
}
