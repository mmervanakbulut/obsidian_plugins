import { PathTreeSettings, TopicStatus } from "./types";

export const VIEW_TYPE_ROADMAP = "pathtree-roadmap-view";
export const DATA_SCHEMA_VERSION = 1;

export interface StatusMeta {
  value: TopicStatus;
  label: string;
  shortLabel: string;
  color: string;
  softBg: string;
}

export const STATUS_ORDER: TopicStatus[] = [
  "not-started",
  "in-progress",
  "review",
  "done",
];

export const STATUS_META: Record<TopicStatus, StatusMeta> = {
  "not-started": {
    value: "not-started",
    label: "Not Started",
    shortLabel: "Todo",
    color: "#8b929e",
    softBg: "rgba(139, 146, 158, 0.14)",
  },
  "in-progress": {
    value: "in-progress",
    label: "In Progress",
    shortLabel: "Working",
    color: "#5b8def",
    softBg: "rgba(91, 141, 239, 0.16)",
  },
  review: {
    value: "review",
    label: "Review",
    shortLabel: "Review",
    color: "#d99b38",
    softBg: "rgba(217, 155, 56, 0.16)",
  },
  done: {
    value: "done",
    label: "Done",
    shortLabel: "Done",
    color: "#4caf7d",
    softBg: "rgba(76, 175, 125, 0.16)",
  },
};

export const GOAL_COLOR_PALETTE: string[] = [
  "#6c8ebf", // Muted slate blue
  "#6aa88f", // Soft sage green
  "#9a7ec2", // Muted lavender
  "#d18b6a", // Warm terracotta
  "#c99b52", // Soft ochre
  "#c4728a", // Dusty rose
  "#5ea2ad", // Calm teal
];

export const DEFAULT_SETTINGS: PathTreeSettings = {
  dataFilePath: "pathtree-roadmaps.json",
  notesRootFolder: "Roadmaps",
  confirmBeforeDelete: true,
};
