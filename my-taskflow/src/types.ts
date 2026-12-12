export type Priority = "high" | "medium" | "low" | "none";

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  notes?: string;
  completed: boolean;
  priority: Priority;
  categoryId: string;
  dueDate?: string; // Local YYYY-MM-DD
  dueTime?: string; // HH:mm (optional, ready for calendar view)
  linkedNote?: string; // Vault file path or note name
  subtasks: SubTask[];
  createdAt: string;
  completedAt?: string;
  order: number;
}

export interface TaskFileData {
  version: 1;
  tasks: Task[];
}

export type DashboardTab = "today" | "upcoming" | "all" | "categories";

export type SortOption = "priority" | "dueDate" | "createdAt";

export interface TaskFilter {
  search: string;
  categoryId: string; // "all" or category id
  priority: Priority | "all";
  showCompleted: boolean;
  tab: DashboardTab;
  sortBy: SortOption;
}

export interface TaskFlowSettings {
  dataFilePath: string;
  categories: Category[];
  defaultCategoryId: string;
  openSidebarOnLoad: boolean;
  showCompletedInSidebar: boolean;
}

export interface NewTaskInput {
  title: string;
  notes?: string;
  priority?: Priority;
  categoryId?: string;
  dueDate?: string;
  dueTime?: string;
  linkedNote?: string;
}
