import React, { useEffect, useState } from "react";
import { createRoot, Root } from "react-dom/client";
import { ItemView, WorkspaceLeaf } from "obsidian";
import { VIEW_TYPE_ROADMAP } from "../constants";
import { GoalList } from "../components/GoalList";
import { GoalRoadmap } from "../components/GoalRoadmap";
import { useRoadmapStore } from "../core/useRoadmapStore";
import { GoalModal } from "../modals/GoalModal";
import { NoteLinkModal } from "../modals/NoteLinkModal";
import type PathTreePlugin from "../main";
import { Goal, Phase, Topic } from "../types";

interface RoadmapAppProps {
  plugin: PathTreePlugin;
  initialGoalId?: string | null;
}

const RoadmapApp: React.FC<RoadmapAppProps> = ({ plugin, initialGoalId = null }) => {
  const goals = useRoadmapStore(plugin.store);
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(initialGoalId);

  const selectedGoal = selectedGoalId
    ? goals.find((g) => g.id === selectedGoalId) ?? null
    : null;

  useEffect(() => {
    if (selectedGoalId && !selectedGoal) {
      setSelectedGoalId(null);
    }
  }, [selectedGoalId, selectedGoal]);

  const confirmDelete = (message: string): boolean => {
    if (!plugin.settings.confirmBeforeDelete) return true;
    return window.confirm(message);
  };

  const openCreateGoalModal = () => {
    new GoalModal(plugin.app, async (values) => {
      const created = await plugin.store.addGoal(values);
      setSelectedGoalId(created.id);
    }).open();
  };

  const openEditGoalModal = (goal: Goal) => {
    new GoalModal(
      plugin.app,
      async (values) => {
        await plugin.store.updateGoal(goal.id, values);
      },
      goal
    ).open();
  };

  if (selectedGoal) {
    return (
      <div className="pt-root">
        <GoalRoadmap
          goal={selectedGoal}
          checkNoteExists={(notePath) => plugin.noteService.noteExists(notePath)}
          onBack={() => setSelectedGoalId(null)}
          onEditGoal={() => openEditGoalModal(selectedGoal)}
          onToggleArchive={() =>
            void plugin.store.updateGoal(selectedGoal.id, {
              archived: !selectedGoal.archived,
            })
          }
          onAddPhase={(title) => void plugin.store.addPhase(selectedGoal.id, title)}
          onTogglePhaseCollapse={(phaseId, collapsed) =>
            void plugin.store.updatePhase(selectedGoal.id, phaseId, { collapsed })
          }
          onSetAllCollapsed={(collapsed) =>
            void plugin.store.setAllPhasesCollapsed(selectedGoal.id, collapsed)
          }
          onRenamePhase={(phaseId, title) =>
            void plugin.store.updatePhase(selectedGoal.id, phaseId, { title })
          }
          onMovePhase={(phaseId, dir) =>
            void plugin.store.movePhase(selectedGoal.id, phaseId, dir)
          }
          onDeletePhase={(phase: Phase) => {
            if (!confirmDelete(`Delete phase "${phase.title}" and its topics from this roadmap? (Vault notes will NOT be deleted.)`)) {
              return;
            }
            void plugin.store.deletePhase(selectedGoal.id, phase.id);
          }}
          onAddTopic={(phaseId, title) =>
            void plugin.store.addTopic(selectedGoal.id, phaseId, title)
          }
          onTopicStatusChange={(phaseId, topicId, status) =>
            void plugin.store.setTopicStatus(selectedGoal.id, phaseId, topicId, status)
          }
          onCycleTopicStatus={(phaseId, topicId) =>
            void plugin.store.cycleTopicStatus(selectedGoal.id, phaseId, topicId)
          }
          onRenameTopic={(phaseId, topicId, title) =>
            void plugin.store.updateTopic(selectedGoal.id, phaseId, topicId, { title })
          }
          onCreateTopicNote={async (phase: Phase, topic: Topic) => {
            const notePath = await plugin.noteService.createBlankNoteAndOpen(
              selectedGoal.title,
              phase.title,
              topic.title
            );
            await plugin.store.updateTopic(selectedGoal.id, phase.id, topic.id, {
              notePath,
            });
          }}
          onOpenTopicNote={(topic: Topic) => {
            if (topic.notePath) {
              void plugin.noteService.openNoteInNewTab(topic.notePath);
            }
          }}
          onLinkTopicNote={(phase: Phase, topic: Topic) => {
            new NoteLinkModal(plugin.app, plugin.noteService, async (file) => {
              await plugin.store.updateTopic(selectedGoal.id, phase.id, topic.id, {
                notePath: file.path,
              });
            }).open();
          }}
          onUnlinkTopicNote={(phase: Phase, topic: Topic) => {
            void plugin.store.updateTopic(selectedGoal.id, phase.id, topic.id, {
              notePath: null,
            });
          }}
          onMoveTopic={(phaseId, topicId, dir) =>
            void plugin.store.moveTopic(selectedGoal.id, phaseId, topicId, dir)
          }
          onDeleteTopic={(phase: Phase, topic: Topic) => {
            if (!confirmDelete(`Delete topic "${topic.title}"? (Any linked Markdown note stays in your vault.)`)) {
              return;
            }
            void plugin.store.deleteTopic(selectedGoal.id, phase.id, topic.id);
          }}
        />
      </div>
    );
  }

  return (
    <div className="pt-root">
      <GoalList
        goals={goals}
        onSelectGoal={(goalId) => setSelectedGoalId(goalId)}
        onCreateGoal={openCreateGoalModal}
        onEditGoal={openEditGoalModal}
        onToggleArchiveGoal={(goal) =>
          void plugin.store.updateGoal(goal.id, { archived: !goal.archived })
        }
        onDeleteGoal={(goal) => {
          if (!confirmDelete(`Delete goal "${goal.title}" from PathTree? (Vault notes will NOT be deleted.)`)) {
            return;
          }
          void plugin.store.deleteGoal(goal.id);
        }}
      />
    </div>
  );
};

export class RoadmapView extends ItemView {
  private root: Root | null = null;

  constructor(leaf: WorkspaceLeaf, private readonly plugin: PathTreePlugin) {
    super(leaf);
  }

  getViewType(): string {
    return VIEW_TYPE_ROADMAP;
  }

  getDisplayText(): string {
    return "PathTree Roadmaps";
  }

  getIcon(): string {
    return "git-branch";
  }

  async onOpen(): Promise<void> {
    this.contentEl.empty();
    this.contentEl.addClass("pt-view-container");
    this.root = createRoot(this.contentEl);
    this.root.render(<RoadmapApp plugin={this.plugin} />);
  }

  async onClose(): Promise<void> {
    this.root?.unmount();
    this.root = null;
  }
}
