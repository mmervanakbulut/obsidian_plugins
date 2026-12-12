import { Category, Priority } from "../types";

function pad(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function toLocalISO(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function getTodayISO(): string {
  return toLocalISO(new Date());
}

export function addDaysISO(days: number, from = new Date()): string {
  const next = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days);
  return toLocalISO(next);
}

export function getTomorrowISO(): string {
  return addDaysISO(1);
}

export function isOverdue(dueDate?: string, completed = false): boolean {
  if (!dueDate || completed) return false;
  return dueDate < getTodayISO();
}

export function isToday(dueDate?: string): boolean {
  if (!dueDate) return false;
  return dueDate === getTodayISO();
}

export function isUpcoming(dueDate?: string): boolean {
  if (!dueDate) return false;
  return dueDate >= getTodayISO();
}

export function formatDueLabel(dueDate?: string): string {
  if (!dueDate) return "";
  const today = getTodayISO();
  if (dueDate === today) return "Today";
  if (dueDate === getTomorrowISO()) return "Tomorrow";
  if (dueDate === addDaysISO(-1)) return "Yesterday";

  const [y, m, d] = dueDate.split("-").map(Number);
  if (!y || !m || !d) return dueDate;
  const dt = new Date(y, m - 1, d);
  const currentYear = new Date().getFullYear();
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(y !== currentYear ? { year: "numeric" } : {}),
  });
}

export interface ParsedQuickInput {
  title: string;
  categoryId?: string;
  priority?: Priority;
  dueDate?: string;
}

/**
 * Supports optional inline shorthand:
 * - #work / #home (matches category id or name)
 * - !high / !med / !medium / !low
 * - @today / @tomorrow / @tom / @YYYY-MM-DD
 */
export function parseQuickInput(
  raw: string,
  categories: Category[]
): ParsedQuickInput {
  let categoryId: string | undefined;
  let priority: Priority | undefined;
  let dueDate: string | undefined;

  const tokens = raw.trim().split(/\s+/);
  const kept: string[] = [];

  for (const token of tokens) {
    if (token.startsWith("#") && token.length > 1 && !categoryId) {
      const needle = token.slice(1).toLowerCase();
      const match = categories.find(
        (c) => c.id.toLowerCase() === needle || c.name.toLowerCase() === needle
      );
      if (match) {
        categoryId = match.id;
        continue;
      }
    }

    if (token.startsWith("!") && token.length > 1 && !priority) {
      const p = token.slice(1).toLowerCase();
      if (p === "high" || p === "h" || p === "1") {
        priority = "high";
        continue;
      }
      if (p === "medium" || p === "med" || p === "m" || p === "2") {
        priority = "medium";
        continue;
      }
      if (p === "low" || p === "l" || p === "3") {
        priority = "low";
        continue;
      }
    }

    if (token.startsWith("@") && token.length > 1 && !dueDate) {
      const d = token.slice(1).toLowerCase();
      if (d === "today" || d === "tod") {
        dueDate = getTodayISO();
        continue;
      }
      if (d === "tomorrow" || d === "tom") {
        dueDate = getTomorrowISO();
        continue;
      }
      if (d === "nextweek" || d === "week") {
        dueDate = addDaysISO(7);
        continue;
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
        dueDate = d;
        continue;
      }
    }

    kept.push(token);
  }

  return {
    title: kept.join(" ").trim(),
    categoryId,
    priority,
    dueDate,
  };
}
