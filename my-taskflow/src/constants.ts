import { Category, Priority, TaskFlowSettings } from "./types";

export const VIEW_TYPE_SIDEBAR = "my-taskflow-sidebar-view";
export const VIEW_TYPE_DASHBOARD = "my-taskflow-dashboard-view";

export const PRIORITY_WEIGHT: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
  none: 0,
};

export const PRIORITY_META: Record<
  Priority,
  { label: string; short: string; color: string }
> = {
  high: { label: "High", short: "High", color: "#e06c75" },
  medium: { label: "Medium", short: "Med", color: "#d99b52" },
  low: { label: "Low", short: "Low", color: "#6aa2d8" },
  none: { label: "None", short: "None", color: "var(--text-faint)" },
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "work", name: "Work", color: "#5b8def" },
  { id: "home", name: "Home", color: "#52b788" },
  { id: "personal", name: "Personal", color: "#9b7ede" },
  { id: "health", name: "Health", color: "#e08e5a" },
];

export const MUTED_COLOR_PALETTE: string[] = [
  "#5b8def", // Soft Blue
  "#52b788", // Sage Green
  "#9b7ede", // Muted Lavender
  "#e08e5a", // Warm Terracotta
  "#d87093", // Dusty Rose
  "#4ea8b8", // Calm Teal
  "#c9a24b", // Soft Ochre
  "#7d8a99", // Slate Gray
];

export const DEFAULT_SETTINGS: TaskFlowSettings = {
  dataFilePath: "focusflow-tasks.json",
  categories: DEFAULT_CATEGORIES,
  defaultCategoryId: "personal",
  openSidebarOnLoad: true,
  showCompletedInSidebar: false,
};
