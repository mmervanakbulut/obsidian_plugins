const INVALID_FILENAME_CHARS = /[\\/:*?"<>|]/g;
const MAX_SEGMENT_LENGTH = 80;

export function sanitizePathSegment(raw: string, fallback = "Untitled"): string {
  const cleaned = raw
    .replace(INVALID_FILENAME_CHARS, " ")
    .replace(/\s+/g, " ")
    .replace(/^\.+|\.+$/g, "")
    .trim()
    .slice(0, MAX_SEGMENT_LENGTH)
    .trim();

  return cleaned.length > 0 ? cleaned : fallback;
}

export function normalizeVaultPath(raw: string): string {
  return raw
    .replace(/\\/g, "/")
    .replace(/\/+/g, "/")
    .replace(/^\/+|\/+$/g, "")
    .trim();
}

export function buildDefaultNotePath(
  rootFolder: string,
  goalTitle: string,
  phaseTitle: string,
  topicTitle: string
): string {
  const segments: string[] = [];
  const root = normalizeVaultPath(rootFolder);
  if (root) {
    segments.push(root);
  }
  segments.push(sanitizePathSegment(goalTitle, "Goal"));
  segments.push(sanitizePathSegment(phaseTitle, "Phase"));

  const fileName = `${sanitizePathSegment(topicTitle, "Topic")}.md`;
  segments.push(fileName);

  return segments.join("/");
}

export function getParentFolder(filePath: string): string {
  const normalized = normalizeVaultPath(filePath);
  const lastSlash = normalized.lastIndexOf("/");
  return lastSlash === -1 ? "" : normalized.slice(0, lastSlash);
}

export function getNoteDisplayName(notePath: string): string {
  const normalized = normalizeVaultPath(notePath);
  const lastSlash = normalized.lastIndexOf("/");
  const fileName = lastSlash === -1 ? normalized : normalized.slice(lastSlash + 1);
  return fileName.endsWith(".md") ? fileName.slice(0, -3) : fileName;
}
