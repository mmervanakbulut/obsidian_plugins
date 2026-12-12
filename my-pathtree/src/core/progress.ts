import { STATUS_ORDER } from "../constants";
import {
  Goal,
  GoalProgressSummary,
  Phase,
  ProgressSummary,
  Topic,
  TopicStatus,
} from "../types";

export function computeTopicsProgress(topics: Topic[]): ProgressSummary {
  let done = 0;
  let inProgress = 0;
  let review = 0;
  let notStarted = 0;
  let notesCount = 0;

  for (const topic of topics) {
    if (topic.notePath) notesCount++;
    switch (topic.status) {
      case "done":
        done++;
        break;
      case "in-progress":
        inProgress++;
        break;
      case "review":
        review++;
        break;
      default:
        notStarted++;
        break;
    }
  }

  const total = topics.length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const isCompleted = total > 0 && done === total;

  return {
    total,
    done,
    inProgress,
    review,
    notStarted,
    percent,
    isCompleted,
    notesCount,
  };
}

export function computePhaseProgress(phase: Phase): ProgressSummary {
  return computeTopicsProgress(phase.topics);
}

export function computeGoalProgress(goal: Goal): GoalProgressSummary {
  const allTopics: Topic[] = [];
  let completedPhases = 0;

  for (const phase of goal.phases) {
    allTopics.push(...phase.topics);
    if (computePhaseProgress(phase).isCompleted) {
      completedPhases++;
    }
  }

  const base = computeTopicsProgress(allTopics);

  return {
    ...base,
    totalPhases: goal.phases.length,
    completedPhases,
  };
}

export function computeGlobalStats(goals: Goal[]): {
  activeGoals: number;
  completedGoals: number;
  totalTopics: number;
  doneTopics: number;
  totalNotes: number;
} {
  let activeGoals = 0;
  let completedGoals = 0;
  let totalTopics = 0;
  let doneTopics = 0;
  let totalNotes = 0;

  for (const goal of goals) {
    if (goal.archived) continue;
    const progress = computeGoalProgress(goal);
    if (progress.isCompleted) {
      completedGoals++;
    } else {
      activeGoals++;
    }
    totalTopics += progress.total;
    doneTopics += progress.done;
    totalNotes += progress.notesCount;
  }

  return {
    activeGoals,
    completedGoals,
    totalTopics,
    doneTopics,
    totalNotes,
  };
}

export function nextTopicStatus(current: TopicStatus): TopicStatus {
  const index = STATUS_ORDER.indexOf(current);
  const nextIndex = index === -1 ? 0 : (index + 1) % STATUS_ORDER.length;
  return STATUS_ORDER[nextIndex];
}
