import React, { useMemo, useState } from "react";
import { computeGlobalStats, computeGoalProgress } from "../core/progress";
import { Goal, GoalFilterMode } from "../types";

export interface GoalListProps {
  goals: Goal[];
  onSelectGoal: (goalId: string) => void;
  onCreateGoal: () => void;
  onEditGoal: (goal: Goal) => void;
  onToggleArchiveGoal: (goal: Goal) => void;
  onDeleteGoal: (goal: Goal) => void;
}

export const GoalList: React.FC<GoalListProps> = ({
  goals,
  onSelectGoal,
  onCreateGoal,
  onEditGoal,
  onToggleArchiveGoal,
  onDeleteGoal,
}) => {
  const [filter, setFilter] = useState<GoalFilterMode>("active");
  const [query, setQuery] = useState("");

  const stats = useMemo(() => computeGlobalStats(goals), [goals]);

  const filteredGoals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return goals.filter((goal) => {
      const progress = computeGoalProgress(goal);
      if (filter === "archived") {
        if (!goal.archived) return false;
      } else if (filter === "completed") {
        if (goal.archived || !progress.isCompleted) return false;
      } else {
        if (goal.archived || progress.isCompleted) return false;
      }

      if (!q) return true;
      return (
        goal.title.toLowerCase().includes(q) ||
        (goal.description?.toLowerCase().includes(q) ?? false) ||
        goal.phases.some(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.topics.some((t) => t.title.toLowerCase().includes(q))
        )
      );
    });
  }, [goals, filter, query]);

  const archivedCount = goals.filter((g) => g.archived).length;

  return (
    <div className="pt-dashboard">
      <header className="pt-dash-header">
        <div>
          <h1 className="pt-dash-title">PathTree</h1>
          <p className="pt-dash-subtitle">
            Long-term goal roadmaps &amp; optional per-topic knowledge notes
          </p>
        </div>

        <button
          type="button"
          className="pt-btn pt-btn-primary"
          onClick={onCreateGoal}
        >
          + New Goal
        </button>
      </header>

      <div className="pt-stats-strip">
        <div className="pt-stat-card">
          <span className="pt-stat-value">{stats.activeGoals}</span>
          <span className="pt-stat-label">Active Goals</span>
        </div>
        <div className="pt-stat-card">
          <span className="pt-stat-value">
            {stats.doneTopics}/{stats.totalTopics}
          </span>
          <span className="pt-stat-label">Topics Done</span>
        </div>
        <div className="pt-stat-card">
          <span className="pt-stat-value">{stats.totalNotes}</span>
          <span className="pt-stat-label">Attached Notes</span>
        </div>
        <div className="pt-stat-card">
          <span className="pt-stat-value">{stats.completedGoals}</span>
          <span className="pt-stat-label">Completed</span>
        </div>
      </div>

      <div className="pt-toolbar">
        <div className="pt-filter-pills" role="tablist" aria-label="Goal status filter">
          <button
            type="button"
            className={`pt-pill ${filter === "active" ? "is-active" : ""}`}
            onClick={() => setFilter("active")}
          >
            Active ({stats.activeGoals})
          </button>
          <button
            type="button"
            className={`pt-pill ${filter === "completed" ? "is-active" : ""}`}
            onClick={() => setFilter("completed")}
          >
            Completed ({stats.completedGoals})
          </button>
          <button
            type="button"
            className={`pt-pill ${filter === "archived" ? "is-active" : ""}`}
            onClick={() => setFilter("archived")}
          >
            Archived ({archivedCount})
          </button>
        </div>

        <input
          type="search"
          className="pt-search-input"
          placeholder="Search goals, phases, or topics..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {filteredGoals.length === 0 ? (
        <div className="pt-empty-card">
          <p className="pt-empty-title">
            {goals.length === 0
              ? "No long-term goals yet"
              : "No goals in this view"}
          </p>
          <p className="pt-empty-desc">
            {goals.length === 0
              ? "Create your first goal, split it into phases and topics, and attach Markdown notes only where you need them."
              : "Try another filter or search term."}
          </p>
          {goals.length === 0 && (
            <button
              type="button"
              className="pt-btn pt-btn-primary"
              onClick={onCreateGoal}
            >
              + Create First Goal
            </button>
          )}
        </div>
      ) : (
        <div className="pt-goal-grid">
          {filteredGoals.map((goal) => {
            const progress = computeGoalProgress(goal);
            return (
              <article
                key={goal.id}
                className="pt-goal-card"
                style={{ borderTopColor: goal.color }}
                onClick={() => onSelectGoal(goal.id)}
              >
                <div className="pt-goal-card-head">
                  <h2 className="pt-goal-card-title">{goal.title}</h2>
                  <div
                    className="pt-goal-card-actions pt-hover-only"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="pt-icon-btn"
                      title="Edit goal"
                      aria-label="Edit goal"
                      onClick={() => onEditGoal(goal)}
                    >
                      ✎
                    </button>
                    <button
                      type="button"
                      className="pt-icon-btn"
                      title={goal.archived ? "Restore goal" : "Archive goal"}
                      aria-label={goal.archived ? "Restore goal" : "Archive goal"}
                      onClick={() => onToggleArchiveGoal(goal)}
                    >
                      {goal.archived ? "↩" : "⤓"}
                    </button>
                    <button
                      type="button"
                      className="pt-icon-btn is-danger"
                      title="Delete goal"
                      aria-label="Delete goal"
                      onClick={() => onDeleteGoal(goal)}
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {goal.description && (
                  <p className="pt-goal-card-desc">{goal.description}</p>
                )}

                <div className="pt-goal-card-progress">
                  <div className="pt-goal-card-progress-meta">
                    <span>
                      {progress.done}/{progress.total} topics
                    </span>
                    <strong style={{ color: progress.isCompleted ? "#4caf7d" : goal.color }}>
                      {progress.percent}%
                    </strong>
                  </div>
                  <div className="pt-progress-track">
                    <div
                      className="pt-progress-fill"
                      style={{
                        width: `${progress.percent}%`,
                        backgroundColor: progress.isCompleted ? "#4caf7d" : goal.color,
                      }}
                    />
                  </div>
                </div>

                <div className="pt-goal-card-footer">
                  <span>
                    {progress.completedPhases}/{progress.totalPhases} phases
                  </span>
                  {progress.inProgress > 0 && (
                    <span className="pt-footer-working">
                      • {progress.inProgress} working
                    </span>
                  )}
                  {progress.notesCount > 0 && (
                    <span>▤ {progress.notesCount} notes</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
