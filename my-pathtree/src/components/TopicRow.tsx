import React, { useState } from "react";
import { STATUS_META, STATUS_ORDER } from "../constants";
import { getNoteDisplayName } from "../core/pathUtils";
import { Topic, TopicStatus } from "../types";

export interface TopicRowProps {
  topic: Topic;
  isFirst: boolean;
  isLast: boolean;
  noteExists: boolean;
  onStatusChange: (status: TopicStatus) => void;
  onCycleStatus: () => void;
  onRename: (newTitle: string) => void;
  onCreateNote: () => void;
  onOpenNote: () => void;
  onLinkNote: () => void;
  onUnlinkNote: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
}

export const TopicRow: React.FC<TopicRowProps> = ({
  topic,
  isFirst,
  isLast,
  noteExists,
  onStatusChange,
  onCycleStatus,
  onRename,
  onCreateNote,
  onOpenNote,
  onLinkNote,
  onUnlinkNote,
  onMoveUp,
  onMoveDown,
  onDelete,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(topic.title);

  const meta = STATUS_META[topic.status];
  const hasNote = Boolean(topic.notePath);
  const isDone = topic.status === "done";

  const commitRename = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== topic.title) {
      onRename(trimmed);
    } else {
      setDraft(topic.title);
    }
    setEditing(false);
  };

  return (
    <div className={`pt-topic-row ${isDone ? "is-done" : ""}`}>
      <span className="pt-tree-branch" aria-hidden="true" />

      <button
        type="button"
        className={`pt-status-dot status-${topic.status}`}
        style={{
          borderColor: meta.color,
          backgroundColor: isDone ? meta.color : "transparent",
        }}
        title={`Status: ${meta.label} (click to cycle)`}
        aria-label={`Cycle status from ${meta.label}`}
        onClick={onCycleStatus}
      >
        {isDone ? "✓" : topic.status === "in-progress" ? "•" : topic.status === "review" ? "!" : ""}
      </button>

      <div className="pt-topic-main">
        {editing ? (
          <input
            type="text"
            className="pt-inline-input"
            value={draft}
            autoFocus
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename();
              if (e.key === "Escape") {
                setDraft(topic.title);
                setEditing(false);
              }
            }}
          />
        ) : (
          <span
            className="pt-topic-title"
            title="Double-click to rename"
            onDoubleClick={() => {
              setDraft(topic.title);
              setEditing(true);
            }}
          >
            {topic.title}
          </span>
        )}
      </div>

      <div className="pt-topic-controls">
        <select
          className="pt-status-select"
          value={topic.status}
          aria-label="Topic status"
          style={{
            color: meta.color,
            backgroundColor: meta.softBg,
            borderColor: `${meta.color}44`,
          }}
          onChange={(e) => onStatusChange(e.target.value as TopicStatus)}
        >
          {STATUS_ORDER.map((statusKey) => (
            <option key={statusKey} value={statusKey}>
              {STATUS_META[statusKey].label}
            </option>
          ))}
        </select>

        {hasNote ? (
          <div className="pt-note-group">
            <button
              type="button"
              className={`pt-note-btn is-attached ${!noteExists ? "is-missing" : ""}`}
              title={
                noteExists
                  ? `Open note in new tab: ${topic.notePath}`
                  : `Linked note not found: ${topic.notePath}`
              }
              onClick={onOpenNote}
            >
              <span className="pt-note-icon" aria-hidden="true">
                ▤
              </span>
              <span className="pt-note-label">
                {noteExists ? getNoteDisplayName(topic.notePath!) : "Missing"}
              </span>
            </button>
            <button
              type="button"
              className="pt-icon-btn pt-hover-only"
              title="Unlink note (keeps the file in vault)"
              aria-label="Unlink note"
              onClick={onUnlinkNote}
            >
              ×
            </button>
          </div>
        ) : (
          <div className="pt-note-group pt-note-optional">
            <button
              type="button"
              className="pt-note-btn is-empty"
              title="Create a blank Markdown note and open in a new tab"
              onClick={onCreateNote}
            >
              + Note
            </button>
            <button
              type="button"
              className="pt-icon-btn pt-hover-only"
              title="Link an existing vault note"
              aria-label="Link existing note"
              onClick={onLinkNote}
            >
              ⛓
            </button>
          </div>
        )}

        <div className="pt-row-actions pt-hover-only">
          <button
            type="button"
            className="pt-icon-btn"
            title="Rename topic"
            aria-label="Rename topic"
            onClick={() => {
              setDraft(topic.title);
              setEditing(true);
            }}
          >
            ✎
          </button>
          <button
            type="button"
            className="pt-icon-btn"
            disabled={isFirst}
            title="Move up"
            aria-label="Move topic up"
            onClick={onMoveUp}
          >
            ↑
          </button>
          <button
            type="button"
            className="pt-icon-btn"
            disabled={isLast}
            title="Move down"
            aria-label="Move topic down"
            onClick={onMoveDown}
          >
            ↓
          </button>
          <button
            type="button"
            className="pt-icon-btn is-danger"
            title="Delete topic"
            aria-label="Delete topic"
            onClick={onDelete}
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
};
