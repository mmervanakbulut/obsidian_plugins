import { ItemView, WorkspaceLeaf } from "obsidian";
import React, { useState } from "react";
import { createRoot, Root } from "react-dom/client";
import { FilterBar } from "../components/FilterBar";
import { QuickAddBar } from "../components/QuickAddBar";
import { TaskRow } from "../components/TaskRow";
import { VIEW_TYPE_DASHBOARD } from "../constants";
import { getTodayISO } from "../core/dateUtils";
import { useTaskStore } from "../core/useTaskStore";
import type TaskFlowPlugin from "../main";
import { DashboardTab, TaskFilter } from "../types";

interface DashboardContentProps {
  plugin: TaskFlowPlugin;
}

const TABS: { id: DashboardTab; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "upcoming", label: "Upcoming" },
  { id: "all", label: "All Tasks" },
  { id: "categories", label: "By Category" },
];

const DashboardContent: React.FC<DashboardContentProps> = ({ plugin }) => {
  useTaskStore(plugin.store);

  const [filter, setFilter] = useState<TaskFilter>({
    search: "",
    categoryId: "all",
    priority: "all",
    showCompleted: false,
    tab: "today",
    sortBy: "priority",
  });

  const updateFilter = (patch: Partial<TaskFilter>) => {
    setFilter((prev) => ({ ...prev, ...patch }));
  };

  const categories = plugin.settings.categories;
  const allTasks = plugin.store.getTasks();
  const stats = plugin.store.getStats();
  const activeNotePath = plugin.getActiveNotePath();

  const queriedTasks = plugin.store.queryTasks(
    filter.tab === "categories" ? { ...filter, tab: "all" } : filter
  );

  const todayHeading = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="tf-root tf-dashboard">
      <header className="tf-dash-header">
        <div>
          <h1 className="tf-dash-title">FocusFlow</h1>
          <p className="tf-dash-subtitle">{todayHeading}</p>
        </div>

        <div className="tf-stats">
          <div className="tf-stat-card">
            <span>Active</span>
            <strong>{stats.totalActive}</strong>
          </div>
          <div className="tf-stat-card">
            <span>Today</span>
            <strong>{stats.dueToday}</strong>
          </div>
          {stats.overdue > 0 && (
            <div className="tf-stat-card tf-stat-card--warn">
              <span>Overdue</span>
              <strong>{stats.overdue}</strong>
            </div>
          )}
          <div className="tf-stat-card">
            <span>Done</span>
            <strong>{stats.completed}</strong>
          </div>
        </div>
      </header>

      <nav className="tf-tabs" aria-label="Task views">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tf-tab ${filter.tab === t.id ? "tf-tab--active" : ""}`}
            onClick={() => updateFilter({ tab: t.id })}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <QuickAddBar
        store={plugin.store}
        categories={categories}
        defaultCategoryId={
          filter.categoryId !== "all"
            ? filter.categoryId
            : plugin.settings.defaultCategoryId
        }
        defaultDueDate={filter.tab === "today" ? getTodayISO() : ""}
        activeNotePath={activeNotePath}
      />

      <FilterBar
        filter={filter}
        categories={categories}
        tasks={allTasks}
        onChange={updateFilter}
        onClearCompleted={() => plugin.store.clearCompleted()}
        completedCount={stats.completed}
      />

      {filter.tab === "categories" ? (
        <section className="tf-category-board">
          {categories.map((cat) => {
            const catTasks = queriedTasks.filter((t) => t.categoryId === cat.id);
            return (
              <div
                key={cat.id}
                className="tf-category-col"
                style={{ "--tf-cat-color": cat.color } as React.CSSProperties}
              >
                <div className="tf-category-col-header">
                  <span className="tf-category-col-title">
                    <span
                      className="tf-dot"
                      style={{ backgroundColor: cat.color }}
                    />
                    {cat.name}
                  </span>
                  <span className="tf-sidebar-badge">{catTasks.length}</span>
                </div>

                {catTasks.length === 0 ? (
                  <div className="tf-empty">No tasks in {cat.name}</div>
                ) : (
                  <div className="tf-task-list">
                    {catTasks.map((task) => (
                      <TaskRow
                        key={task.id}
                        task={task}
                        categories={categories}
                        store={plugin.store}
                        compact
                        onOpenNote={(path) => plugin.openLinkedNote(path)}
                        activeNotePath={activeNotePath}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      ) : (
        <section className="tf-task-list">
          {queriedTasks.length === 0 ? (
            <div className="tf-empty">
              {filter.tab === "today"
                ? "Nothing due today. Enjoy the calm or add a task above."
                : "No tasks match the current filters."}
            </div>
          ) : (
            queriedTasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                categories={categories}
                store={plugin.store}
                onOpenNote={(path) => plugin.openLinkedNote(path)}
                activeNotePath={activeNotePath}
              />
            ))
          )}
        </section>
      )}
    </div>
  );
};

export class DashboardView extends ItemView {
  private plugin: TaskFlowPlugin;
  private root: Root | null = null;

  constructor(leaf: WorkspaceLeaf, plugin: TaskFlowPlugin) {
    super(leaf);
    this.plugin = plugin;
  }

  getViewType(): string {
    return VIEW_TYPE_DASHBOARD;
  }

  getDisplayText(): string {
    return "FocusFlow Dashboard";
  }

  getIcon(): string {
    return "layout-dashboard";
  }

  async onOpen(): Promise<void> {
    this.contentEl.empty();
    this.root = createRoot(this.contentEl);
    this.root.render(<DashboardContent plugin={this.plugin} />);
  }

  async onClose(): Promise<void> {
    this.root?.unmount();
    this.root = null;
  }
}
