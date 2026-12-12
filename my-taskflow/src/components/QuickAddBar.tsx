import React, { useState } from "react";
import { PRIORITY_META } from "../constants";
import { getTodayISO, parseQuickInput } from "../core/dateUtils";
import { TaskStore } from "../core/TaskStore";
import { Category, Priority } from "../types";

interface QuickAddBarProps {
  store: TaskStore;
  categories: Category[];
  defaultCategoryId: string;
  compact?: boolean;
  defaultDueDate?: string;
  activeNotePath?: string | null;
  onAdded?: () => void;
}

export const QuickAddBar: React.FC<QuickAddBarProps> = ({
  store,
  categories,
  defaultCategoryId,
  compact = false,
  defaultDueDate = "",
  activeNotePath = null,
  onAdded,
}) => {
  const [text, setText] = useState("");
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [priority, setPriority] = useState<Priority>("none");
  const [dueDate, setDueDate] = useState(defaultDueDate);
  const [linkActiveNote, setLinkActiveNote] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    const parsed = parseQuickInput(text, categories);
    const finalTitle = parsed.title || text.trim();

    await store.addTask({
      title: finalTitle,
      categoryId: parsed.categoryId ?? categoryId,
      priority: parsed.priority ?? priority,
      dueDate: parsed.dueDate ?? (dueDate || undefined),
      linkedNote: linkActiveNote && activeNotePath ? activeNotePath : undefined,
    });

    setText("");
    setPriority("none");
    setDueDate(defaultDueDate);
    setLinkActiveNote(false);
    onAdded?.();
  };

  return (
    <form
      className={`tf-quick-add ${compact ? "tf-quick-add--compact" : ""}`}
      onSubmit={handleSubmit}
    >
      <div className="tf-quick-add-row">
        <input
          type="text"
          className="tf-input tf-quick-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            compact
              ? "Add task... (#work !high @today)"
              : "Add a new task... tip: use #category !high @today"
          }
          aria-label="New task title"
        />
        <button
          type="submit"
          className="tf-btn tf-btn--primary"
          disabled={!text.trim()}
        >
          Add
        </button>
      </div>

      <div className="tf-quick-controls">
        <select
          className="tf-select"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          aria-label="Category"
        >
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          className="tf-select"
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority)}
          aria-label="Priority"
        >
          {(Object.keys(PRIORITY_META) as Priority[]).map((p) => (
            <option key={p} value={p}>
              {p === "none" ? "Priority: None" : `Priority: ${PRIORITY_META[p].label}`}
            </option>
          ))}
        </select>

        <div className="tf-date-group">
          <input
            type="date"
            className="tf-date-input"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            aria-label="Due date"
          />
          {dueDate !== getTodayISO() && (
            <button
              type="button"
              className="tf-chip-btn"
              onClick={() => setDueDate(getTodayISO())}
              title="Set due date to today"
            >
              Today
            </button>
          )}
        </div>

        {!compact && activeNotePath && (
          <label className="tf-inline-check" title={`Link to ${activeNotePath}`}>
            <input
              type="checkbox"
              checked={linkActiveNote}
              onChange={(e) => setLinkActiveNote(e.target.checked)}
            />
            <span>Link note</span>
          </label>
        )}
      </div>
    </form>
  );
};
