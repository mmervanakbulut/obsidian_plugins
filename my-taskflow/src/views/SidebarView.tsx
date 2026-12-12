import { ItemView, WorkspaceLeaf } from "obsidian";
import React, { useState } from "react";
import { createRoot, Root } from "react-dom/client";
import { QuickAddBar } from "../components/QuickAddBar";
import { TaskRow } from "../components/TaskRow";
import { VIEW_TYPE_SIDEBAR } from "../constants";
import { getTodayISO } from "../core/dateUtils";
import { useTaskStore } from "../core/useTaskStore";
import type TaskFlowPlugin from "../main";

interface SidebarContentProps {
  plugin: TaskFlowPlugin;
}

const SidebarContent: React.FC<SidebarContentProps> = ({ plugin }) => {
  useTaskStore(plugin.store);
  const [catFilter, setCatFilter] = useState<string>("all");
  const [showDone, setShowDone] = useState<boolean>(
    plugin.settings.showCompletedInSidebar
  );

  const categories = plugin.settings.categories;
  const allSidebarTasks = plugin.store.getSidebarTasks(showDone);
  const visibleTasks =
    catFilter === "all"
      ? allSidebarTasks
      : allSidebarTasks.filter((t) => t.categoryId === catFilter);

  const activeCount = visibleTasks.filter((t) => !t.completed).length;

  return (
    <div className="tf-root tf-sidebar">
      <div className="tf-sidebar-header">
        <h4 className="tf-sidebar-title">
          <span>FocusFlow</span>
          <span className="tf-sidebar-badge">{activeCount}</span>
        </h4>
        <div className="tf-sidebar-actions">
          <button
            type="button"
            className="tf-chip-btn"
            onClick={() => setShowDone((prev) => !prev)}
            title="Toggle completed tasks"
          >
            {showDone ? "Hide done" : "Show done"}
          </button>
          <button
            type="button"
            className="tf-chip-btn"
            onClick={() => plugin.openDashboard()}
            title="Open full-page dashboard"
          >
            Full view
          </button>
        </div>
      </div>

      <QuickAddBar
        store={plugin.store}
        categories={categories}
        defaultCategoryId={plugin.settings.defaultCategoryId}
        defaultDueDate={getTodayISO()}
        compact
      />

      <div className="tf-filter-cats">
        <button
          type="button"
          className={`tf-cat-chip ${
            catFilter === "all" ? "tf-cat-chip--active" : ""
          }`}
          onClick={() => setCatFilter("all")}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`tf-cat-chip ${
              catFilter === cat.id ? "tf-cat-chip--active" : ""
            }`}
            style={{ "--tf-pill-color": cat.color } as React.CSSProperties}
            onClick={() =>
              setCatFilter((prev) => (prev === cat.id ? "all" : cat.id))
            }
          >
            <span className="tf-dot" style={{ backgroundColor: cat.color }} />
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      <div className="tf-sidebar-list">
        {visibleTasks.length === 0 ? (
          <div className="tf-empty">
            All clear for today. Add a task above to get started.
          </div>
        ) : (
          visibleTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              categories={categories}
              store={plugin.store}
              compact
              onOpenNote={(path) => plugin.openLinkedNote(path)}
              activeNotePath={plugin.getActiveNotePath()}
            />
          ))
        )}
      </div>
    </div>
  );
};

export class SidebarView extends ItemView {
  private plugin: TaskFlowPlugin;
  private root: Root | null = null;

  constructor(leaf: WorkspaceLeaf, plugin: TaskFlowPlugin) {
    super(leaf);
    this.plugin = plugin;
  }

  getViewType(): string {
    return VIEW_TYPE_SIDEBAR;
  }

  getDisplayText(): string {
    return "FocusFlow";
  }

  getIcon(): string {
    return "check-circle";
  }

  async onOpen(): Promise<void> {
    this.contentEl.empty();
    this.root = createRoot(this.contentEl);
    this.root.render(<SidebarContent plugin={this.plugin} />);
  }

  async onClose(): Promise<void> {
    this.root?.unmount();
    this.root = null;
  }
}
