import { App, Modal } from "obsidian";
import React from "react";
import { createRoot, Root } from "react-dom/client";
import { QuickAddBar } from "../components/QuickAddBar";
import { getTodayISO } from "../core/dateUtils";
import type TaskFlowPlugin from "../main";

export class QuickAddModal extends Modal {
  private plugin: TaskFlowPlugin;
  private root: Root | null = null;

  constructor(app: App, plugin: TaskFlowPlugin) {
    super(app);
    this.plugin = plugin;
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.empty();
    this.titleEl.setText("Quick Add Task");

    const mount = contentEl.createDiv();
    this.root = createRoot(mount);
    this.root.render(
      <QuickAddBar
        store={this.plugin.store}
        categories={this.plugin.settings.categories}
        defaultCategoryId={this.plugin.settings.defaultCategoryId}
        defaultDueDate={getTodayISO()}
        activeNotePath={this.plugin.getActiveNotePath()}
        onAdded={() => this.close()}
      />
    );

    // Focus the title input immediately
    window.setTimeout(() => {
      const input = contentEl.querySelector<HTMLInputElement>(".tf-quick-input");
      input?.focus();
    }, 30);
  }

  onClose(): void {
    this.root?.unmount();
    this.root = null;
    this.contentEl.empty();
  }
}
