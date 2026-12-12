export type TopicStatus = "not-started" | "in-progress" | "review" | "done";

export interface Topic {
  id: string;
  title: string;
  status: TopicStatus;
  /** Optional vault path to a linked Markdown note (created lazily on demand). */
  notePath: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Phase {
  id: string;
  title: string;
  description?: string;
  collapsed?: boolean;
  topics: Topic[];
  createdAt: string;
  updatedAt: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  color: string;
  archived?: boolean;
  phases: Phase[];
  createdAt: string;
  updatedAt: string;
}

export interface RoadmapDataFile {
  version: number;
  goals: Goal[];
}

export interface PathTreeSettings {
  dataFilePath: string;
  notesRootFolder: string;
  confirmBeforeDelete: boolean;
}

export interface ProgressSummary {
  total: number;
  done: number;
  inProgress: number;
  review: number;
  notStarted: number;
  percent: number;
  isCompleted: boolean;
  notesCount: number;
}

export interface GoalProgressSummary extends ProgressSummary {
  totalPhases: number;
  completedPhases: number;
}

export type TopicFilterMode = "all" | TopicStatus | "with-notes";
export type GoalFilterMode = "active" | "completed" | "archived";
