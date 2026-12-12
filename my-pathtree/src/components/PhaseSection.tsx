import React, { useState } from "react";
import { computePhaseProgress } from "../core/progress";
import { Phase, Topic, TopicFilterMode, TopicStatus } from "../types";
import { TopicRow } from "./TopicRow";

export interface PhaseSectionProps {
  phase: Phase;
  phaseIndex: number;
  isFirst: boolean;
  isLast: boolean;
  accentColor: string;
  filterMode: TopicFilterMode;
  checkNoteExists: (notePath: string | null) => boolean;
  onToggleCollapse: () => void;
  onRenamePhase: (newTitle: string) => void;
  onMovePhaseUp: () => void;
  onMovePhaseDown: () => void;
  onDeletePhase: () => void;
  onAddTopic: (title: string) => void;
  onTopicStatusChange: (topicId: string, status: TopicStatus) => void;
  onCycleTopicStatus: (topicId: string) => void;
  onRenameTopic: (topicId: string, newTitle: string) => void;
  onCreateTopicNote: (topic: Topic) => void;
  onOpenTopicNote: (topic: Topic) => void;
  onLinkTopicNote: (topic: Topic) => void;
  onUnlinkTopicNote: (topic: Topic) => void;
  onMoveTopic: (topicId: string, direction: -1 | 1) => void;
  onDeleteTopic: (topic: Topic) => void;
}

function matchesFilter(topic: Topic, filterMode: TopicFilterMode): boolean {
  if (filterMode === "all") return true;
  if (filterMode === "with-notes") return Boolean(topic.notePath);
  return topic.status === filterMode;
}

export const PhaseSection: React.FC<PhaseSectionProps> = ({
  phase,
  phaseIndex,
  isFirst,
  isLast,
  accentColor,
  filterMode,
  checkNoteExists,
  onToggleCollapse,
  onRenamePhase,
  onMovePhaseUp,
  onMovePhaseDown,
  onDeletePhase,
  onAddTopic,
  onTopicStatusChange,
  onCycleTopicStatus,
  onRenameTopic,
  onCreateTopicNote,
  onOpenTopicNote,
  onLinkTopicNote,
  onUnlinkTopicNote,
  onMoveTopic,
  onDeleteTopic,
}) => {
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(phase.title);
  const [newTopicTitle, setNewTopicTitle] = useState("");

  const progress = computePhaseProgress(phase);
  const visibleTopics = phase.topics.filter((t) => matchesFilter(t, filterMode));
  const isCollapsed = Boolean(phase.collapsed);

  const commitTitle = () => {
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== phase.title) {
      onRenamePhase(trimmed);
    } else {
      setTitleDraft(phase.title);
    }
    setEditingTitle(false);
  };

  const handleAddTopicSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTopicTitle.trim();
    if (!trimmed) return;
    onAddTopic(trimmed);
    setNewTopicTitle("");
  };

  return (
    <section className={`pt-phase ${progress.isCompleted ? "is-completed" : ""}`}>
      <div className="pt-phase-rail" aria-hidden="true">
        <div
          className={`pt-phase-node ${progress.isCompleted ? "is-done" : ""}`}
          style={{
            borderColor: progress.isCompleted ? "#4caf7d" : accentColor,
            backgroundColor: progress.isCompleted ? "#4caf7d" : "var(--background-primary)",
            color: progress.isCompleted ? "#ffffff" : accentColor,
          }}
        >
          {progress.isCompleted ? "✓" : phaseIndex + 1}
        </div>
        {!isLast && <div className="pt-phase-spine" />}
      </div>

      <div className="pt-phase-card">
        <div className="pt-phase-header">
          <button
            type="button"
            className="pt-collapse-btn"
            aria-label={isCollapsed ? "Expand phase" : "Collapse phase"}
            onClick={onToggleCollapse}
          >
            {isCollapsed ? "▸" : "▾"}
          </button>

          <div className="pt-phase-title-wrap">
            {editingTitle ? (
              <input
                type="text"
                className="pt-inline-input pt-phase-title-input"
                value={titleDraft}
                autoFocus
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={commitTitle}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitTitle();
                  if (e.key === "Escape") {
                    setTitleDraft(phase.title);
                    setEditingTitle(false);
                  }
                }}
              />
            ) : (
              <h3
                className="pt-phase-title"
                title="Double-click to rename phase"
                onDoubleClick={() => {
                  setTitleDraft(phase.title);
                  setEditingTitle(true);
                }}
              >
                {phase.title}
              </h3>
            )}

            <div className="pt-phase-meta">
              <span
                className={`pt-progress-pill ${progress.isCompleted ? "is-done" : ""}`}
              >
                {progress.done}/{progress.total} · {progress.percent}%
              </span>
              {progress.notesCount > 0 && (
                <span className="pt-meta-chip" title="Topics with attached notes">
                  ▤ {progress.notesCount}
                </span>
              )}
            </div>
          </div>

          <div className="pt-phase-actions pt-hover-only">
            <button
              type="button"
              className="pt-icon-btn"
              title="Rename phase"
              aria-label="Rename phase"
              onClick={() => {
                setTitleDraft(phase.title);
                setEditingTitle(true);
              }}
            >
              ✎
            </button>
            <button
              type="button"
              className="pt-icon-btn"
              disabled={isFirst}
              title="Move phase up"
              aria-label="Move phase up"
              onClick={onMovePhaseUp}
            >
              ↑
            </button>
            <button
              type="button"
              className="pt-icon-btn"
              disabled={isLast}
              title="Move phase down"
              aria-label="Move phase down"
              onClick={onMovePhaseDown}
            >
              ↓
            </button>
            <button
              type="button"
              className="pt-icon-btn is-danger"
              title="Delete phase"
              aria-label="Delete phase"
              onClick={onDeletePhase}
            >
              ✕
            </button>
          </div>
        </div>

        <div className="pt-progress-track pt-phase-bar">
          <div
            className="pt-progress-fill"
            style={{
              width: `${progress.percent}%`,
              backgroundColor: progress.isCompleted ? "#4caf7d" : accentColor,
            }}
          />
        </div>

        {!isCollapsed && (
          <div className="pt-phase-body">
            {visibleTopics.length > 0 ? (
              <div className="pt-topic-tree">
                {visibleTopics.map((topic) => {
                  const fullIndex = phase.topics.findIndex((t) => t.id === topic.id);
                  return (
                    <TopicRow
                      key={topic.id}
                      topic={topic}
                      isFirst={fullIndex === 0}
                      isLast={fullIndex === phase.topics.length - 1}
                      noteExists={checkNoteExists(topic.notePath)}
                      onStatusChange={(status) => onTopicStatusChange(topic.id, status)}
                      onCycleStatus={() => onCycleTopicStatus(topic.id)}
                      onRename={(title) => onRenameTopic(topic.id, title)}
                      onCreateNote={() => onCreateTopicNote(topic)}
                      onOpenNote={() => onOpenTopicNote(topic)}
                      onLinkNote={() => onLinkTopicNote(topic)}
                      onUnlinkNote={() => onUnlinkTopicNote(topic)}
                      onMoveUp={() => onMoveTopic(topic.id, -1)}
                      onMoveDown={() => onMoveTopic(topic.id, 1)}
                      onDelete={() => onDeleteTopic(topic)}
                    />
                  );
                })}
              </div>
            ) : (
              <p className="pt-empty-hint">
                {phase.topics.length === 0
                  ? "No topics yet. Add subtopics below — this phase completes automatically when all topics are Done."
                  : "No topics match the current filter."}
              </p>
            )}

            <form className="pt-quick-add" onSubmit={handleAddTopicSubmit}>
              <input
                type="text"
                className="pt-quick-add-input"
                placeholder="+ Add topic to this phase (press Enter)..."
                value={newTopicTitle}
                onChange={(e) => setNewTopicTitle(e.target.value)}
              />
              <button
                type="submit"
                className="pt-btn pt-btn-subtle"
                disabled={!newTopicTitle.trim()}
              >
                Add
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
};
