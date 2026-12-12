import { App, Modal, Setting } from "obsidian";
import { GOAL_COLOR_PALETTE } from "../constants";
import { Goal } from "../types";

export interface GoalFormValues {
  title: string;
  description: string;
  color: string;
}

export class GoalModal extends Modal {
  private titleValue: string;
  private descriptionValue: string;
  private colorValue: string;
  private readonly isEdit: boolean;

  constructor(
    app: App,
    private readonly onSubmit: (values: GoalFormValues) => void | Promise<void>,
    existingGoal?: Goal
  ) {
    super(app);
    this.isEdit = Boolean(existingGoal);
    this.titleValue = existingGoal?.title ?? "";
    this.descriptionValue = existingGoal?.description ?? "";
    this.colorValue = existingGoal?.color ?? GOAL_COLOR_PALETTE[0];
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("pt-modal");

    contentEl.createEl("h2", {
      text: this.isEdit ? "Edit Goal" : "New Long-Term Goal",
      cls: "pt-modal-title",
    });

    let titleInputEl: HTMLInputElement | null = null;

    new Setting(contentEl)
      .setName("Goal title")
      .setDesc("What long-term milestone or learning track are you building?")
      .addText((text) => {
        titleInputEl = text.inputEl;
        text
          .setPlaceholder("e.g. System Design Mastery")
          .setValue(this.titleValue)
          .onChange((val) => {
            this.titleValue = val;
          });
        text.inputEl.addEventListener("keydown", (evt) => {
          if (evt.key === "Enter") {
            evt.preventDefault();
            this.submitForm();
          }
        });
      });

    new Setting(contentEl)
      .setName("Description (optional)")
      .setDesc("Brief context or outcome you want to achieve.")
      .addTextArea((area) => {
        area
          .setPlaceholder("Why this matters or what 'done' looks like...")
          .setValue(this.descriptionValue)
          .onChange((val) => {
            this.descriptionValue = val;
          });
        area.inputEl.rows = 3;
      });

    const colorSetting = new Setting(contentEl)
      .setName("Accent color")
      .setDesc("Subtle color used to identify this roadmap.");

    const swatchesEl = colorSetting.controlEl.createDiv({ cls: "pt-color-swatches" });
    const buttons: HTMLButtonElement[] = [];

    for (const color of GOAL_COLOR_PALETTE) {
      const btn = swatchesEl.createEl("button", {
        type: "button",
        cls: "pt-color-swatch",
        attr: { "aria-label": color },
      });
      btn.style.backgroundColor = color;
      if (color === this.colorValue) {
        btn.addClass("is-selected");
      }
      btn.addEventListener("click", () => {
        this.colorValue = color;
        for (const other of buttons) {
          other.removeClass("is-selected");
        }
        btn.addClass("is-selected");
      });
      buttons.push(btn);
    }

    const footerEl = contentEl.createDiv({ cls: "pt-modal-footer" });
    const cancelBtn = footerEl.createEl("button", {
      text: "Cancel",
      type: "button",
      cls: "pt-btn pt-btn-ghost",
    });
    cancelBtn.addEventListener("click", () => this.close());

    const submitBtn = footerEl.createEl("button", {
      text: this.isEdit ? "Save Changes" : "Create Goal",
      type: "button",
      cls: "pt-btn pt-btn-primary",
    });
    submitBtn.addEventListener("click", () => this.submitForm());

    window.setTimeout(() => titleInputEl?.focus(), 20);
  }

  onClose(): void {
    this.contentEl.empty();
  }

  private submitForm(): void {
    const trimmed = this.titleValue.trim();
    if (!trimmed) return;
    void this.onSubmit({
      title: trimmed,
      description: this.descriptionValue.trim(),
      color: this.colorValue,
    });
    this.close();
  }
}
