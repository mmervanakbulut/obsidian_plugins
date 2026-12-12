import { App, FuzzySuggestModal, TFile } from "obsidian";
import { NoteService } from "../core/NoteService";

export class NoteLinkModal extends FuzzySuggestModal<TFile> {
  constructor(
    app: App,
    private readonly noteService: NoteService,
    private readonly onSelectNote: (file: TFile) => void | Promise<void>
  ) {
    super(app);
    this.setPlaceholder("Search vault notes to link to this topic...");
  }

  getItems(): TFile[] {
    return this.noteService.listMarkdownFiles();
  }

  getItemText(item: TFile): string {
    return item.path;
  }

  onChooseItem(item: TFile): void {
    void this.onSelectNote(item);
  }
}
