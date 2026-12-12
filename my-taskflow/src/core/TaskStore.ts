import { App, normalizePath } from "obsidian";
import { PRIORITY_WEIGHT } from "../constants";
import {
  NewTaskInput,
  Task,
  TaskFileData,
  TaskFilter,
  TaskFlowSettings,
} from "../types";
import { getTodayISO, isOverdue, isToday, isUpcoming } from "./dateUtils";

type Listener = () => void;

function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export class TaskStore {
  private app: App;
  private getSettings: () => TaskFlowSettings;
  private tasks: Task[] = [];
  private listeners = new Set<Listener>();
  private lastWriteMs = 0;
  private loaded = false;

  constructor(app: App, getSettings: () => TaskFlowSettings) {
    this.app = app;
    this.getSettings = getSettings;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  getDataPath(): string {
    const raw = this.getSettings().dataFilePath.trim() || "focusflow-tasks.json";
    return normalizePath(raw);
  }

  isLoaded(): boolean {
    return this.loaded;
  }

  getTasks(): Task[] {
    return this.tasks;
  }

  async load(): Promise<void> {
    const path = this.getDataPath();
    const adapter = this.app.vault.adapter;
    try {
      if (await adapter.exists(path)) {
        const raw = await adapter.read(path);
        const parsed = JSON.parse(raw) as Partial<TaskFileData>;
        this.tasks = Array.isArray(parsed.tasks) ? parsed.tasks : [];
      } else {
        this.tasks = [];
        await this.save();
      }
    } catch (err) {
      console.error("[FocusFlow] Failed to load tasks:", err);
      this.tasks = [];
    }
    this.loaded = true;
    this.notify();
  }

  async handleExternalModify(modifiedPath: string): Promise<void> {
    if (normalizePath(modifiedPath) !== this.getDataPath()) return;
    // Ignore file events triggered by our own recent write
    if (Date.now() - this.lastWriteMs < 600) return;
    await this.load();
  }

  async save(): Promise<void> {
    const path = this.getDataPath();
    const adapter = this.app.vault.adapter;
    const slashIdx = path.lastIndexOf("/");
    if (slashIdx > 0) {
      const folder = path.slice(0, slashIdx);
      if (!(await adapter.exists(folder))) {
        await adapter.mkdir(folder);
      }
    }

    const payload: TaskFileData = {
      version: 1,
      tasks: this.tasks,
    };
    this.lastWriteMs = Date.now();
    await adapter.write(path, JSON.stringify(payload, null, 2));
  }

  async addTask(input: NewTaskInput): Promise<Task> {
    const settings = this.getSettings();
    const now = new Date().toISOString();
    const task: Task = {
      id: generateId(),
      title: input.title.trim(),
      notes: input.notes?.trim() || undefined,
      completed: false,
      priority: input.priority ?? "none",
      categoryId: input.categoryId ?? settings.defaultCategoryId,
      dueDate: input.dueDate || undefined,
      dueTime: input.dueTime || undefined,
      linkedNote: input.linkedNote || undefined,
      subtasks: [],
      createdAt: now,
      order: this.tasks.length,
    };

    this.tasks = [task, ...this.tasks];
    await this.save();
    this.notify();
    return task;
  }

  async updateTask(
    id: string,
    patch: Partial<Omit<Task, "id" | "createdAt">>
  ): Promise<void> {
    this.tasks = this.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t));
    await this.save();
    this.notify();
  }

  async toggleTask(id: string): Promise<void> {
    const now = new Date().toISOString();
    this.tasks = this.tasks.map((t) => {
      if (t.id !== id) return t;
      const completed = !t.completed;
      return {
        ...t,
        completed,
        completedAt: completed ? now : undefined,
      };
    });
    await this.save();
    this.notify();
  }

  async deleteTask(id: string): Promise<void> {
    this.tasks = this.tasks.filter((t) => t.id !== id);
    await this.save();
    this.notify();
  }

  async addSubtask(taskId: string, title: string): Promise<void> {
    const clean = title.trim();
    if (!clean) return;
    this.tasks = this.tasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            subtasks: [
              ...t.subtasks,
              { id: generateId(), title: clean, completed: false },
            ],
          }
        : t
    );
    await this.save();
    this.notify();
  }

  async toggleSubtask(taskId: string, subtaskId: string): Promise<void> {
    this.tasks = this.tasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            subtasks: t.subtasks.map((s) =>
              s.id === subtaskId ? { ...s, completed: !s.completed } : s
            ),
          }
        : t
    );
    await this.save();
    this.notify();
  }

  async deleteSubtask(taskId: string, subtaskId: string): Promise<void> {
    this.tasks = this.tasks.map((t) =>
      t.id === taskId
        ? { ...t, subtasks: t.subtasks.filter((s) => s.id !== subtaskId) }
        : t
    );
    await this.save();
    this.notify();
  }

  async clearCompleted(): Promise<number> {
    const before = this.tasks.length;
    this.tasks = this.tasks.filter((t) => !t.completed);
    const removed = before - this.tasks.length;
    if (removed > 0) {
      await this.save();
      this.notify();
    }
    return removed;
  }

  queryTasks(filter: TaskFilter): Task[] {
    const needle = filter.search.trim().toLowerCase();

    const filtered = this.tasks.filter((task) => {
      if (!filter.showCompleted && task.completed) return false;
      if (filter.categoryId !== "all" && task.categoryId !== filter.categoryId) {
        return false;
      }
      if (filter.priority !== "all" && task.priority !== filter.priority) {
        return false;
      }

      if (filter.tab === "today") {
        const dueTodayOrOverdue =
          isToday(task.dueDate) || isOverdue(task.dueDate, task.completed);
        const unscheduledHigh = !task.dueDate && task.priority === "high";
        if (!dueTodayOrOverdue && !unscheduledHigh) return false;
      } else if (filter.tab === "upcoming") {
        if (!isUpcoming(task.dueDate) && !isOverdue(task.dueDate, task.completed)) {
          return false;
        }
      }

      if (needle) {
        const hay = `${task.title} ${task.notes ?? ""}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }

      return true;
    });

    return filtered.sort((a, b) => {
      // Completed tasks always sink to bottom
      if (a.completed !== b.completed) return a.completed ? 1 : -1;

      if (filter.sortBy === "priority") {
        const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (diff !== 0) return diff;
        return compareDueDates(a.dueDate, b.dueDate);
      }

      if (filter.sortBy === "dueDate") {
        const diff = compareDueDates(a.dueDate, b.dueDate);
        if (diff !== 0) return diff;
        return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      }

      return b.createdAt.localeCompare(a.createdAt);
    });
  }

  getSidebarTasks(includeCompleted: boolean): Task[] {
    const today = getTodayISO();
    return this.tasks
      .filter((t) => {
        if (!includeCompleted && t.completed) return false;
        // Show overdue, due today, or undated tasks so sidebar is immediately useful
        if (!t.dueDate) return true;
        return t.dueDate <= today;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        const aOverdue = isOverdue(a.dueDate, a.completed) ? 1 : 0;
        const bOverdue = isOverdue(b.dueDate, b.completed) ? 1 : 0;
        if (aOverdue !== bOverdue) return bOverdue - aOverdue;
        const pDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (pDiff !== 0) return pDiff;
        return compareDueDates(a.dueDate, b.dueDate);
      });
  }

  getStats() {
    const today = getTodayISO();
    let totalActive = 0;
    let dueToday = 0;
    let overdue = 0;
    let completed = 0;

    for (const t of this.tasks) {
      if (t.completed) {
        completed++;
        continue;
      }
      totalActive++;
      if (t.dueDate === today) dueToday++;
      else if (t.dueDate && t.dueDate < today) overdue++;
    }

    return { totalActive, dueToday, overdue, completed };
  }
}

function compareDueDates(a?: string, b?: string): number {
  if (a && b) return a.localeCompare(b);
  if (a) return -1;
  if (b) return 1;
  return 0;
}
