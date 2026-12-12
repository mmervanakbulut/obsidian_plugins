import React, { useState } from "react";
import { PRIORITY_META } from "../constants";
import { formatDueLabel, isOverdue, isToday } from "../core/dateUtils";
import { TaskStore } from "../core/TaskStore";
import { Category, Priority, Task } from "../types";

interface TaskRowProps {
  task: Task;
  categories: Category[];
  store: TaskStore;
  compact?: boolean;
  onOpenNote?: (notePath: string) => void;
  activeNotePath?: string | null;
}

export const TaskRow: React.FC<TaskRowProps> = ({
  task,
  categories,
  store,
  compact = false,
  onOpenNote,
  activeNotePath = null,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editNotes, setEditNotes] = useState(task.notes ?? "");
  const [newSubtask, setNewSubtask] = useState("");

  const category = categories.find((c) => c.id === task.categoryId);
  const catColor = category?.color ?? "#7d8a99";
  const priorityInfo = PRIORITY_META[task.priority];
  const overdue = isOverdue(task.dueDate, task.completed);
  const dueToday = isToday(task.dueDate);
  const doneSubtasks = task.subtasks.filter((s) => s.completed).length;

  const handleSaveDetails = async () => {
    const cleanTitle = editTitle.trim();
    if (!cleanTitle) return;
    await store.updateTask(task.id, {
      title: cleanTitle,
      notes: editNotes.trim() || undefined,
    });
  };

  const handleAddSubtask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    await store.addSubtask(task.id, newSubtask);
    setNewSubtask("");
  };

  const noteDisplayName = task.linkedNote
    ? task.linkedNote.replace(/\.md$/i, "").split("/").pop()
    : "";

  return (
    <div
      className={`tf-task ${task.completed ? "tf-task--done" : ""} ${
        compact ? "tf-task--compact" : ""
      }`}
      style={{ "--tf-cat-color": catColor } as React.CSSProperties}
    >
      <div className="tf-task-main">
        <button
          type="button"
          className={`tf-checkbox ${task.completed ? "tf-checkbox--checked" : ""}`}
          style={
            !task.completed && task.priority !== "none"
              ? { borderColor: priorityInfo.color }
              : undefined
          }
          onClick={() => store.toggleTask(task.id)}
          aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}
        >
          {task.completed ? "✓" : ""}
        </button>

        <div
          className="tf-task-body"
          onClick={() => {
            if (!expanded) {
              setEditTitle(task.title);
              setEditNotes(task.notes ?? "");
            }
            setExpanded((prev) => !prev);
          }}
        >
          <div className="tf-task-title">{task.title}</div>

          <div className="tf-task-meta">
            {category && (
              <span
                className="tf-pill tf-pill--cat"
                style={{ "--tf-pill-color": catColor } as React.CSSProperties}
              >
                <span className="tf-dot" style={{ backgroundColor: catColor }} />
                {category.name}
              </span>
            )}

            {task.priority !== "none" && (
              <span
                className="tf-pill tf-pill--priority"
                style={
                  { "--tf-pill-color": priorityInfo.color } as React.CSSProperties
                }
              >
                {compact ? priorityInfo.short : priorityInfo.label}
              </span>
            )}

            {task.dueDate && (
              <span
                className={`tf-pill tf-pill--date ${
                  overdue ? "tf-pill--overdue" : dueToday ? "tf-pill--today" : ""
                }`}
              >
                {overdue ? "Overdue · " : ""}
                {formatDueLabel(task.dueDate)}
              </span>
            )}

            {task.subtasks.length > 0 && (
              <span className="tf-pill tf-pill--subtle">
                {doneSubtasks}/{task.subtasks.length} steps
              </span>
            )}

            {!compact && task.linkedNote && (
              <button
                type="button"
                className="tf-pill tf-pill--link"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenNote?.(task.linkedNote!);
                }}
                title={`Open ${task.linkedNote}`}
              >
                [[{noteDisplayName}]]
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          className="tf-icon-btn tf-task-delete"
          onClick={() => store.deleteTask(task.id)}
          title="Delete task"
          aria-label="Delete task"
        >
          ×
        </button>
      </div>

      {expanded && (
        <div className="tf-task-details">
          <div className="tf-detail-grid">
            <input
              type="text"
              className="tf-input"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onBlur={handleSaveDetails}
              placeholder="Task title"
            />
            <textarea
              className="tf-textarea"
              rows={2}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              onBlur={handleSaveDetails}
              placeholder="Notes or details..."
            />
          </div>

          <div className="tf-detail-controls">
            <select
              className="tf-select"
              value={task.categoryId}
              onChange={(e) =>
                store.updateTask(task.id, { categoryId: e.target.value })
              }
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              className="tf-select"
              value={task.priority}
              onChange={(e) =>
                store.updateTask(task.id, { priority: e.target.value as Priority })
              }
            >
              {(Object.keys(PRIORITY_META) as Priority[]).map((p) => (
                <option key={p} value={p}>
                  Priority: {PRIORITY_META[p].label}
                </option>
              ))}
            </select>

            <input
              type="date"
              className="tf-date-input"
              value={task.dueDate ?? ""}
              onChange={(e) =>
                store.updateTask(task.id, {
                  dueDate: e.target.value || undefined,
                })
              }
            />

            {task.linkedNote ? (
              <button
                type="button"
                className="tf-chip-btn"
                onClick={() => store.updateTask(task.id, { linkedNote: undefined })}
              >
                Unlink note
              </button>
            ) : (
              activeNotePath && (
                <button
                  type="button"
                  className="tf-chip-btn"
                  onClick={() =>
                    store.updateTask(task.id, { linkedNote: activeNotePath })
                  }
                >
                  Link current note
                </button>
              )
            )}
          </div>

          <div className="tf-subtasks">
            {task.subtasks.map((sub) => (
              <div key={sub.id} className="tf-subtask-row">
                <label className="tf-subtask-label">
                  <input
                    type="checkbox"
                    checked={sub.completed}
                    onChange={() => store.toggleSubtask(task.id, sub.id)}
                  />
                  <span className={sub.completed ? "tf-strike" : ""}>
                    {sub.title}
                  </span>
                </label>
                <button
                  type="button"
                  className="tf-icon-btn"
                  onClick={() => store.deleteSubtask(task.id, sub.id)}
                  aria-label="Remove subtask"
                >
                  ×
                </button>
              </div>
            ))}

            <form className="tf-subtask-form" onSubmit={handleAddSubtask}>
              <input
                type="text"
                className="tf-input tf-input--sm"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                placeholder="Add a subtask..."
              />
              <button
                type="submit"
                className="tf-chip-btn"
                disabled={!newSubtask.trim()}
              >
                + Add
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
