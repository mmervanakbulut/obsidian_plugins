import React from "react";
import { PRIORITY_META } from "../constants";
import { Category, Priority, SortOption, Task, TaskFilter } from "../types";

interface FilterBarProps {
  filter: TaskFilter;
  categories: Category[];
  tasks: Task[];
  onChange: (patch: Partial<TaskFilter>) => void;
  onClearCompleted: () => void;
  completedCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filter,
  categories,
  tasks,
  onChange,
  onClearCompleted,
  completedCount,
}) => {
  const countByCat = (catId: string) =>
    tasks.filter((t) => !t.completed && t.categoryId === catId).length;

  return (
    <div className="tf-filter-bar">
      <div className="tf-filter-cats">
        <button
          type="button"
          className={`tf-cat-chip ${
            filter.categoryId === "all" ? "tf-cat-chip--active" : ""
          }`}
          onClick={() => onChange({ categoryId: "all" })}
        >
          All
        </button>

        {categories.map((cat) => {
          const active = filter.categoryId === cat.id;
          const count = countByCat(cat.id);
          return (
            <button
              key={cat.id}
              type="button"
              className={`tf-cat-chip ${active ? "tf-cat-chip--active" : ""}`}
              style={{ "--tf-pill-color": cat.color } as React.CSSProperties}
              onClick={() =>
                onChange({ categoryId: active ? "all" : cat.id })
              }
            >
              <span className="tf-dot" style={{ backgroundColor: cat.color }} />
              <span>{cat.name}</span>
              {count > 0 && <span className="tf-count">{count}</span>}
            </button>
          );
        })}
      </div>

      <div className="tf-filter-tools">
        <input
          type="search"
          className="tf-input tf-search-input"
          value={filter.search}
          onChange={(e) => onChange({ search: e.target.value })}
          placeholder="Search tasks..."
        />

        <select
          className="tf-select"
          value={filter.priority}
          onChange={(e) =>
            onChange({ priority: e.target.value as Priority | "all" })
          }
          aria-label="Filter by priority"
        >
          <option value="all">All priorities</option>
          {(["high", "medium", "low", "none"] as Priority[]).map((p) => (
            <option key={p} value={p}>
              {PRIORITY_META[p].label}
            </option>
          ))}
        </select>

        <select
          className="tf-select"
          value={filter.sortBy}
          onChange={(e) => onChange({ sortBy: e.target.value as SortOption })}
          aria-label="Sort tasks"
        >
          <option value="priority">Sort: Priority</option>
          <option value="dueDate">Sort: Due Date</option>
          <option value="createdAt">Sort: Newest</option>
        </select>

        <label className="tf-inline-check">
          <input
            type="checkbox"
            checked={filter.showCompleted}
            onChange={(e) => onChange({ showCompleted: e.target.checked })}
          />
          <span>Completed</span>
        </label>

        {completedCount > 0 && (
          <button
            type="button"
            className="tf-chip-btn tf-chip-btn--danger"
            onClick={onClearCompleted}
            title="Delete all completed tasks"
          >
            Clear done ({completedCount})
          </button>
        )}
      </div>
    </div>
  );
};
