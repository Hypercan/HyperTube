import { formatDuration } from "./duration";

/** A Not as stored: Tiptap's JSON document. */
export type NoteNode = {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  content?: NoteNode[];
};

const LIST_TYPES = new Set(["bulletList", "orderedList", "taskList"]);
const BLOCK_TYPES = new Set(["paragraph", "heading", "blockquote", "codeBlock", "horizontalRule", ...LIST_TYPES]);

function inline(node: NoteNode): string {
  if (node.type === "text") return node.text ?? "";
  if (node.type === "hardBreak") return "\n";
  if (node.type === "timestamp") return `[${formatDuration(Number(node.attrs?.seconds ?? 0))}]`;
  return (node.content ?? []).map(inline).join("");
}

function marker(list: NoteNode, item: NoteNode, index: number): string {
  if (list.type === "orderedList") return `${Number(list.attrs?.start ?? 1) + index}. `;
  if (item.type === "taskItem") return item.attrs?.checked ? "[x] " : "[ ] ";
  return "- ";
}

function blockLines(node: NoteNode): string[] {
  if (LIST_TYPES.has(node.type ?? "")) {
    return (node.content ?? []).flatMap((item, index) => {
      const [first = "", ...rest] = lines(item);
      return [marker(node, item, index) + first, ...rest.map((line) => `  ${line}`)];
    });
  }
  if (node.content?.some((child) => BLOCK_TYPES.has(child.type ?? ""))) return lines(node);
  return inline(node).split("\n");
}

function lines(node: NoteNode): string[] {
  return (node.content ?? []).flatMap(blockLines);
}

export function noteToPlainText(doc: NoteNode): string {
  return lines(doc).join("\n").trim();
}

const TIMESTAMP = /^(?:(\d+):)?(\d{1,2}):(\d{2})$/;

/** "12:34" or "1:02:03" in seconds; the inverse of formatDuration. */
export function parseTimestamp(value: string): number | null {
  const match = TIMESTAMP.exec(value);
  if (!match) return null;
  const [hours, minutes, seconds] = match.slice(1).map((part) => Number(part ?? 0));
  if (seconds >= 60 || (match[1] !== undefined && minutes >= 60)) return null;
  return hours * 3600 + minutes * 60 + seconds;
}

const LIST_MARKER = /^\s*(?:- |\d+\. |\[[ x]\] )/;

export function noteFirstLine(doc: NoteNode): string {
  for (const line of lines(doc)) {
    const text = line.replace(LIST_MARKER, "").trim();
    if (text) return text;
  }
  return "";
}
