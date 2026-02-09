export type InboxTarget = "decisions" | "next" | "unknown";
export type NextLane = "one" | "fifteen" | "focus" | "unspecified";

const DECISION_TAGS = ["#案件", "#decision"];
const NEXT_TAGS = [
  "#今日",
  "#next",
  "#1分",
  "#1min",
  "#15分",
  "#15min",
  "#集中",
  "#focus",
];

const ONE_MIN_TAGS = ["#1分", "#1min"];
const FIFTEEN_MIN_TAGS = ["#15分", "#15min"];
const FOCUS_TAGS = ["#集中", "#focus"];

function includesAny(content: string, tags: string[]): boolean {
  const normalized = content.toLowerCase();
  return tags.some((tag) => normalized.includes(tag));
}

export function inferTarget(content: string): InboxTarget {
  if (includesAny(content, DECISION_TAGS)) {
    return "decisions";
  }
  if (includesAny(content, NEXT_TAGS)) {
    return "next";
  }
  return "unknown";
}

export function inferNextLane(content: string): NextLane {
  if (includesAny(content, ONE_MIN_TAGS)) {
    return "one";
  }
  if (includesAny(content, FIFTEEN_MIN_TAGS)) {
    return "fifteen";
  }
  if (includesAny(content, FOCUS_TAGS)) {
    return "focus";
  }
  return "unspecified";
}
