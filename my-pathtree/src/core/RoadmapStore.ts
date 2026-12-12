import { App, Notice, TAbstractFile, TFile } from "obsidian";
import { DATA_SCHEMA_VERSION, GOAL_COLOR_PALETTE } from "../constants";
import {
  Goal,
  PathTreeSettings,
  Phase,
  RoadmapDataFile,
  Topic,
  TopicStatus,
} from "../types";
import { getParentFolder, normalizeVaultPath } from "./pathUtils";
import { nextTopicStatus } from "./progress";

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `pt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (index < 0 || target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

export class RoadmapStore {
  private goals: Goal[] = [];
  private listeners = new Set<() => void>();
  private isWriting = false;

  constructor(
    private readonly app: App,
    private readonly getSettings: () => PathTreeSettings
  ) {}

  getGoals(): Goal[] {
    return this.goals;
  }

  getGoalById(goalId: string): Goal | undefined {
    return this.goals.find((g) => g.id === goalId);
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  private getDataPath(): string {
    return normalizeVaultPath(this.getSettings().dataFilePath) || "pathtree-roadmaps.json";
  }

  async load(): Promise<void> {
    const path = this.getDataPath();
    const existing = this.app.vault.getAbstractFileByPath(path);

    if (!existing) {
      this.goals = [];
      this.emit();
      return;
    }

    if (!(existing instanceof TFile)) {
      new Notice(`PathTree: Data path "${path}" is a folder, not a JSON file.`);
      return;
    }

    try {
      const raw = await this.app.vault.read(existing);
      if (!raw.trim()) {
        this.goals = [];
      } else {
        const parsed = JSON.parse(raw) as Partial<RoadmapDataFile>;
        this.goals = Array.isArray(parsed.goals) ? parsed.goals : [];
      }
      this.emit();
    } catch (error) {
      console.error("PathTree: Failed to read roadmap JSON", error);
      new Notice("PathTree: Could not parse roadmap JSON file.");
    }
  }

  private async save(): Promise<void> {
    const path = this.getDataPath();
    const payload: RoadmapDataFile = {
      version: DATA_SCHEMA_VERSION,
      goals: this.goals,
    };
    const serialized = JSON.stringify(payload, null, 2);

    this.isWriting = true;
    try {
      const existing = this.app.vault.getAbstractFileByPath(path);
      if (existing instanceof TFile) {
        await this.app.vault.modify(existing, serialized);
      } else {
        const parent = getParentFolder(path);
        if (parent && !this.app.vault.getAbstractFileByPath(parent)) {
          await this.app.vault.createFolder(parent);
        }
        await this.app.vault.create(path, serialized);
      }
    } catch (error) {
      console.error("PathTree: Failed to save roadmap JSON", error);
      new Notice("PathTree: Failed to save roadmaps.");
    } finally {
      window.setTimeout(() => {
        this.isWriting = false;
      }, 150);
    }
  }

  private async commit(nextGoals: Goal[]): Promise<void> {
    this.goals = nextGoals;
    this.emit();
    await this.save();
  }

  // ---------- Vault Watchers ----------

  async handleVaultModify(file: TAbstractFile): Promise<void> {
    if (this.isWriting) return;
    if (file instanceof TFile && file.path === this.getDataPath()) {
      await this.load();
    }
  }

  async handleVaultRename(file: TAbstractFile, oldPath: string): Promise<void> {
    if (!(file instanceof TFile)) return;
    const normalizedOld = normalizeVaultPath(oldPath);
    const normalizedNew = normalizeVaultPath(file.path);

    let changed = false;
    const nextGoals = this.goals.map((goal) => ({
      ...goal,
      phases: goal.phases.map((phase) => ({
        ...phase,
        topics: phase.topics.map((topic) => {
          if (topic.notePath && normalizeVaultPath(topic.notePath) === normalizedOld) {
            changed = true;
            return { ...topic, notePath: normalizedNew, updatedAt: nowIso() };
          }
          return topic;
        }),
      })),
    }));

    if (changed) {
      await this.commit(nextGoals);
    }
  }

  async handleVaultDelete(file: TAbstractFile): Promise<void> {
    if (!(file instanceof TFile)) return;
    const deletedPath = normalizeVaultPath(file.path);

    let changed = false;
    const nextGoals = this.goals.map((goal) => ({
      ...goal,
      phases: goal.phases.map((phase) => ({
        ...phase,
        topics: phase.topics.map((topic) => {
          if (topic.notePath && normalizeVaultPath(topic.notePath) === deletedPath) {
            changed = true;
            return { ...topic, notePath: null, updatedAt: nowIso() };
          }
          return topic;
        }),
      })),
    }));

    if (changed) {
      await this.commit(nextGoals);
    }
  }

  // ---------- Goal CRUD ----------

  async addGoal(input: {
    title: string;
    description?: string;
    color?: string;
  }): Promise<Goal> {
    const stamp = nowIso();
    const color =
      input.color ||
      GOAL_COLOR_PALETTE[this.goals.length % GOAL_COLOR_PALETTE.length];

    const goal: Goal = {
      id: createId(),
      title: input.title.trim(),
      description: input.description?.trim() || undefined,
      color,
      archived: false,
      phases: [],
      createdAt: stamp,
      updatedAt: stamp,
    };

    await this.commit([goal, ...this.goals]);
    return goal;
  }

  async updateGoal(
    goalId: string,
    patch: Partial<Pick<Goal, "title" | "description" | "color" | "archived">>
  ): Promise<void> {
    const next = this.goals.map((goal) => {
      if (goal.id !== goalId) return goal;
      return {
        ...goal,
        ...patch,
        title: patch.title !== undefined ? patch.title.trim() : goal.title,
        description:
          patch.description !== undefined
            ? patch.description.trim() || undefined
            : goal.description,
        updatedAt: nowIso(),
      };
    });
    await this.commit(next);
  }

  async deleteGoal(goalId: string): Promise<void> {
    await this.commit(this.goals.filter((g) => g.id !== goalId));
  }

  // ---------- Phase CRUD ----------

  async addPhase(goalId: string, title: string, description?: string): Promise<Phase | null> {
    const trimmed = title.trim();
    if (!trimmed) return null;

    const stamp = nowIso();
    const phase: Phase = {
      id: createId(),
      title: trimmed,
      description: description?.trim() || undefined,
      collapsed: false,
      topics: [],
      createdAt: stamp,
      updatedAt: stamp,
    };

    const next = this.goals.map((goal) =>
      goal.id === goalId
        ? { ...goal, phases: [...goal.phases, phase], updatedAt: stamp }
        : goal
    );

    await this.commit(next);
    return phase;
  }

  async updatePhase(
    goalId: string,
    phaseId: string,
    patch: Partial<Pick<Phase, "title" | "description" | "collapsed">>
  ): Promise<void> {
    const stamp = nowIso();
    const next = this.goals.map((goal) => {
      if (goal.id !== goalId) return goal;
      return {
        ...goal,
        updatedAt: stamp,
        phases: goal.phases.map((phase) => {
          if (phase.id !== phaseId) return phase;
          return {
            ...phase,
            ...patch,
            title: patch.title !== undefined ? patch.title.trim() : phase.title,
            updatedAt: stamp,
          };
        }),
      };
    });
    await this.commit(next);
  }

  async setAllPhasesCollapsed(goalId: string, collapsed: boolean): Promise<void> {
    const next = this.goals.map((goal) => {
      if (goal.id !== goalId) return goal;
      return {
        ...goal,
        phases: goal.phases.map((phase) => ({ ...phase, collapsed })),
      };
    });
    await this.commit(next);
  }

  async movePhase(goalId: string, phaseId: string, direction: -1 | 1): Promise<void> {
    const next = this.goals.map((goal) => {
      if (goal.id !== goalId) return goal;
      const idx = goal.phases.findIndex((p) => p.id === phaseId);
      return {
        ...goal,
        phases: moveItem(goal.phases, idx, direction),
        updatedAt: nowIso(),
      };
    });
    await this.commit(next);
  }

  async deletePhase(goalId: string, phaseId: string): Promise<void> {
    const next = this.goals.map((goal) =>
      goal.id === goalId
        ? {
            ...goal,
            phases: goal.phases.filter((p) => p.id !== phaseId),
            updatedAt: nowIso(),
          }
        : goal
    );
    await this.commit(next);
  }

  // ---------- Topic CRUD ----------

  async addTopic(goalId: string, phaseId: string, title: string): Promise<Topic | null> {
    const trimmed = title.trim();
    if (!trimmed) return null;

    const stamp = nowIso();
    const topic: Topic = {
      id: createId(),
      title: trimmed,
      status: "not-started",
      notePath: null,
      createdAt: stamp,
      updatedAt: stamp,
    };

    const next = this.goals.map((goal) => {
      if (goal.id !== goalId) return goal;
      return {
        ...goal,
        updatedAt: stamp,
        phases: goal.phases.map((phase) =>
          phase.id === phaseId
            ? { ...phase, collapsed: false, topics: [...phase.topics, topic], updatedAt: stamp }
            : phase
        ),
      };
    });

    await this.commit(next);
    return topic;
  }

  async updateTopic(
    goalId: string,
    phaseId: string,
    topicId: string,
    patch: Partial<Pick<Topic, "title" | "status" | "notePath">>
  ): Promise<void> {
    const stamp = nowIso();
    const next = this.goals.map((goal) => {
      if (goal.id !== goalId) return goal;
      return {
        ...goal,
        updatedAt: stamp,
        phases: goal.phases.map((phase) => {
          if (phase.id !== phaseId) return phase;
          return {
            ...phase,
            updatedAt: stamp,
            topics: phase.topics.map((topic) => {
              if (topic.id !== topicId) return topic;
              return {
                ...topic,
                ...patch,
                title: patch.title !== undefined ? patch.title.trim() : topic.title,
                updatedAt: stamp,
              };
            }),
          };
        }),
      };
    });
    await this.commit(next);
  }

  async setTopicStatus(
    goalId: string,
    phaseId: string,
    topicId: string,
    status: TopicStatus
  ): Promise<void> {
    await this.updateTopic(goalId, phaseId, topicId, { status });
  }

  async cycleTopicStatus(
    goalId: string,
    phaseId: string,
    topicId: string
  ): Promise<void> {
    const goal = this.getGoalById(goalId);
    const phase = goal?.phases.find((p) => p.id === phaseId);
    const topic = phase?.topics.find((t) => t.id === topicId);
    if (!topic) return;
    await this.setTopicStatus(goalId, phaseId, topicId, nextTopicStatus(topic.status));
  }

  async moveTopic(
    goalId: string,
    phaseId: string,
    topicId: string,
    direction: -1 | 1
  ): Promise<void> {
    const next = this.goals.map((goal) => {
      if (goal.id !== goalId) return goal;
      return {
        ...goal,
        updatedAt: nowIso(),
        phases: goal.phases.map((phase) => {
          if (phase.id !== phaseId) return phase;
          const idx = phase.topics.findIndex((t) => t.id === topicId);
          return {
            ...phase,
            topics: moveItem(phase.topics, idx, direction),
            updatedAt: nowIso(),
          };
        }),
      };
    });
    await this.commit(next);
  }

  async deleteTopic(
    goalId: string,
    phaseId: string,
    topicId: string
  ): Promise<void> {
    const next = this.goals.map((goal) => {
      if (goal.id !== goalId) return goal;
      return {
        ...goal,
        updatedAt: nowIso(),
        phases: goal.phases.map((phase) =>
          phase.id === phaseId
            ? {
                ...phase,
                topics: phase.topics.filter((t) => t.id !== topicId),
                updatedAt: nowIso(),
              }
            : phase
        ),
      };
    });
    await this.commit(next);
  }
}
