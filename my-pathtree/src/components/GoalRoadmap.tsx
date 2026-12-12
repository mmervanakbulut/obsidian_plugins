import React, { useState } from "react";
import { STATUS_META, STATUS_ORDER } from "../constants";
import { computeGoalProgress } from "../core/progress";
import { Goal, Phase, Topic, TopicFilterMode, TopicStatus } from "../types";
import { PhaseSection } from "./PhaseSection";

export interface GoalRoadmapProps {
  goal: Goal;
  checkNoteExists: (notePath: string | null) => boolean;
  onBack: () => void;
  onEditGoal: () => void;
  onToggleArchive: () => void;
  onAddPhase: (title: string) => void;
  onTogglePhaseCollapse: (phaseId: string, collapsed: boolean) => void;
  onSetAllCollapsed: (collapsed: boolean) => void;
  onRenamePhase: (phaseId: string, title: string) => void;
  onMovePhase: (phaseId: string, direction: -1 | 1) => void;
  onDeletePhase: (phase: Phase) => void;
  onAddTopic: (phaseId: string, title: string) => void;
  onTopicStatusChange: (phaseId: string, topicId: string, status: TopicStatus) => void;
  onCycleTopicStatus: (phaseId: string, topicId: string) => void;
  onRenameTopic: (phaseId: string, topicId: string, title: string) => void;
  onCreateTopicNote: (phase: Phase, topic: Topic) => void;
  onOpenTopicNote: (topic: Topic) => void;
  onLinkTopicNote: (phase: Phase, topic: Topic) => void;
  onUnlinkTopicNote: (phase: Phase, topic: Topic) => void;
  onMoveTopic: (phaseId: string, topicId: string, direction: -1 | 1) => void;
  onDeleteTopic: (phase: Phase, topic: Topic) => void;
}

export const GoalRoadmap: React.FC<GoalRoadmapProps> = ({
  goal,
  checkNoteExists,
  onBack,
  onEditGoal,
  onToggleArchive,
  onAddPhase,
  onTogglePhaseCollapse,
  onSetAllCollapsed,
  onRenamePhase,
  onMovePhase,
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
  const [filterMode, setFilterMode] = useState<TopicFilterMode>("all");
  const [newPhaseTitle, setNewPhaseTitle] = useState("");

  const progress = computeGoalProgress(goal);
  const allCollapsed =
    goal.phases.length > 0 && goal.phases.every((phase) => Boolean(phase.collapsed));

  const handlePhaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPhaseTitle.trim();
    if (!trimmed) return;
    onAddPhase(trimmed);
    setNewPhaseTitle("");
  };

  return (
    <div className="pt-roadmap">
      <div className="pt-roadmap-topbar">
        <button type="button" className="pt-btn pt-btn-ghost" onClick={onBack}>
          ← All Goals
        </button>

        <div className="pt-roadmap-top-actions">
          <button type="button" className="pt-btn pt-btn-subtle" onClick={onEditGoal}>
            Edit Goal
          </button>
          <button
            type="button"
            className="pt-btn pt-btn-ghost"
            onClick={onToggleArchive}
          >
            {goal.archived ? "Restore" : "Archive"}
          </button>
        </div>
      </div>

      <header
        className="pt-goal-hero"
        style={{ borderLeftColor: goal.color }}
      >
        <div className="pt-goal-hero-head">
          <div>
            <h1 className="pt-goal-hero-title">
              {goal.title}
              {progress.isCompleted && (
                <span className="pt-done-badge">Completed</span>
              )}
              {goal.archived && (
                <span className="pt-archived-badge">Archived</span>
              )}
            </h1>
            {goal.description && (
              <p className="pt-goal-hero-desc">{goal.description}</p>
            )}
          </div>
          <div className="pt-goal-percent" style={{ color: progress.isCompleted ? "#4caf7d" : goal.color }}>
            {progress.percent}%
          </div>
        </div>

        <div className="pt-progress-track pt-hero-bar">
          <div
            className="pt-progress-fill"
            style={{
              width: `${progress.percent}%`,
              backgroundColor: progress.isCompleted ? "#4caf7d" : goal.color,
            }}
          />
        </div>

        <div className="pt-goal-hero-stats">
          <span>
            <strong>{progress.done}</strong>/{progress.total} topics done
          </span>
          <span>
            <strong>{progress.completedPhases}</strong>/{progress.totalPhases} phases done
          </span>
          <span>
            <strong>{progress.inProgress}</strong> in progress
          </span>
          {progress.review > 0 && (
            <span>
              <strong>{progress.review}</strong> review
            </span>
          )}
          <span>
            <strong>{progress.notesCount}</strong> notes attached
          </span>
        </div>
      </header>

      <div className="pt-toolbar">
        <div className="pt-filter-pills" role="tablist" aria-label="Filter topics">
          <button
            type="button"
            className={`pt-pill ${filterMode === "all" ? "is-active" : ""}`}
            onClick={() => setFilterMode("all")}
          >
            All ({progress.total})
          </button>
          {STATUS_ORDER.map((statusKey) => {
            const count =
              statusKey === "done"
                ? progress.done
                : statusKey === "in-progress"
                ? progress.inProgress
                : statusKey === "review"
                ? progress.review
                : progress.notStarted;
            return (
              <button
                key={statusKey}
                type="button"
                className={`pt-pill ${filterMode === statusKey ? "is-active" : ""}`}
                onClick={() => setFilterMode(statusKey)}
              >
                <span
                  className="pt-pill-dot"
                  style={{ backgroundColor: STATUS_META[statusKey].color }}
                />
                {STATUS_META[statusKey].shortLabel} ({count})
              </button>
            );
          })}
          <button
            type="button"
            className={`pt-pill ${filterMode === "with-notes" ? "is-active" : ""}`}
            onClick={() => setFilterMode("with-notes")}
          >
            ▤ Notes ({progress.notesCount})
          </button>
        </div>

        {goal.phases.length > 0 && (
          <button
            type="button"
            className="pt-btn pt-btn-ghost"
            onClick={() => onSetAllCollapsed(!allCollapsed)}
          >
            {allCollapsed ? "Expand All" : "Collapse All"}
          </button>
        )}
      </div>

      <div className="pt-phases-list">
        {goal.phases.length === 0 ? (
          <div className="pt-empty-card">
            <p className="pt-empty-title">Start shaping your roadmap</p>
            <p className="pt-empty-desc">
              Break this goal into phases (e.g. Phase 1: Foundations, Phase 2: Practice), then add topics underneath.
            </p>
          </div>
        ) : (
          goal.phases.map((phase, idx) => (
            <PhaseSection
              key={phase.id}
              phase={phase}
              phaseIndex={idx}
              isFirst={idx === 0}
              isLast={idx === goal.phases.length - 1}
              accentColor={goal.color}
              filterMode={filterMode}
              checkNoteExists={checkNoteExists}
              onToggleCollapse={() =>
                onTogglePhaseCollapse(phase.id, !Boolean(phase.collapsed))
              }
              onRenamePhase={(title) => onRenamePhase(phase.id, title)}
              onMovePhaseUp={() => onMovePhase(phase.id, -1)}
              onMovePhaseDown={() => onMovePhase(phase.id, 1)}
              onDeletePhase={() => onDeletePhase(phase)}
              onAddTopic={(title) => onAddTopic(phase.id, title)}
              onTopicStatusChange={(topicId, status) =>
                onTopicStatusChange(phase.id, topicId, status)
              }
              onCycleTopicStatus={(topicId) => onCycleTopicStatus(phase.id, topicId)}
              onRenameTopic={(topicId, title) => onRenameTopic(phase.id, topicId, title)}
              onCreateTopicNote={(topic) => onCreateTopicNote(phase, topic)}
              onOpenTopicNote={(topic) => onOpenTopicNote(topic)}
              onLinkTopicNote={(topic) => onLinkTopicNote(phase, topic)}
              onUnlinkTopicNote={(topic) => onUnlinkTopicNote(phase, topic)}
              onMoveTopic={(topicId, dir) => onMoveTopic(phase.id, topicId, dir)}
              onDeleteTopic={(topic) => onDeleteTopic(phase, topic)}
            />
          ))
        )}
      </div>

      <form className="pt-add-phase-bar" onSubmit={handlePhaseSubmit}>
        <input
          type="text"
          className="pt-add-phase-input"
          placeholder="+ Add a new phase (e.g. Phase 1: Foundations)..."
          value={newPhaseTitle}
          onChange={(e) => setNewPhaseTitle(e.target.value)}
        />
        <button
          type="submit"
          className="pt-btn pt-btn-primary"
          disabled={!newPhaseTitle.trim()}
        >
          Add Phase
        </button>
      </form>
    </div>
  );
};
