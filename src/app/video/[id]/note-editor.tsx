"use client";

import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { useCallback, useEffect, useRef, useState } from "react";
import type { NoteNode } from "@/lib/note";
import { Timestamp } from "./timestamp-node";

const SAVE_DELAY_MS = 800;

const EDITOR_CLASS = [
  "min-h-48 text-sm leading-relaxed text-zinc-200 outline-none",
  "[&_p]:my-1 [&_h1]:mt-3 [&_h1]:mb-1 [&_h1]:text-lg [&_h1]:font-semibold [&_h2]:mt-3 [&_h2]:mb-1 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:mt-2 [&_h3]:font-semibold",
  "[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li>p]:my-0.5",
  "[&_ul[data-type=taskList]]:list-none [&_ul[data-type=taskList]]:pl-0 [&_li[data-type=taskItem]]:flex [&_li[data-type=taskItem]]:gap-2 [&_li[data-type=taskItem]>div]:flex-1",
  "[&_li[data-checked=true]>div]:text-zinc-500 [&_li[data-checked=true]>div]:line-through [&_input[type=checkbox]]:accent-amber-400",
  "[&_mark]:rounded-sm [&_mark]:bg-amber-300/30 [&_mark]:text-inherit",
  "[&_blockquote]:border-l-2 [&_blockquote]:border-zinc-600 [&_blockquote]:pl-3 [&_blockquote]:text-zinc-400",
].join(" ");

type SaveState = "idle" | "saving" | "saved" | "error";

const SAVE_LABELS: Record<SaveState, string> = {
  idle: "",
  saving: "Kaydediliyor…",
  saved: "Kaydedildi",
  error: "Kaydedilemedi",
};

export function NotePanel({
  videoId,
  onSeek,
  currentTime,
}: {
  videoId: string;
  onSeek: (seconds: number) => void;
  currentTime: () => number;
}) {
  const [initial, setInitial] = useState<{ content: NoteNode | null } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/videos/${videoId}/note`, { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<{ content: NoteNode | null }>) : Promise.reject()))
      .then((body) => !cancelled && setInitial(body))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [videoId]);

  if (failed) return <p className="text-sm text-red-300">Not yüklenemedi.</p>;
  if (!initial) return <p className="animate-pulse text-sm text-zinc-400">Yükleniyor…</p>;
  return <NoteEditor videoId={videoId} initial={initial.content} onSeek={onSeek} currentTime={currentTime} />;
}

function NoteEditor({
  videoId,
  initial,
  onSeek,
  currentTime,
}: {
  videoId: string;
  initial: NoteNode | null;
  onSeek: (seconds: number) => void;
  currentTime: () => number;
}) {
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const unsaved = useRef<NoteNode | null>(null);
  const lastRequest = useRef(0);

  const flush = useCallback(
    (keepalive = false) => {
      clearTimeout(timer.current);
    const content = unsaved.current;
    if (!content) return;
    unsaved.current = null;
    const request = ++lastRequest.current;
    fetch(`/api/videos/${videoId}/note`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content }),
      keepalive,
    })
      .then((res) => (res.ok ? "saved" : Promise.reject()))
      .catch(() => {
        unsaved.current ??= content;
        return "error" as const;
      })
      .then((state) => request === lastRequest.current && setSaveState(state));
    },
    [videoId],
  );

  useEffect(() => {
    const onPageHide = () => flush(true);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      flush(true);
    };
  }, [flush]);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Highlight,
      TaskList,
      TaskItem.configure({ nested: true }),
      Timestamp.configure({ onSeek }),
    ],
    content: initial,
    editorProps: { attributes: { class: EDITOR_CLASS, "aria-label": "Not" } },
    onUpdate: ({ editor }) => {
      unsaved.current = editor.getJSON();
      setSaveState("saving");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => flush(), SAVE_DELAY_MS);
    },
  });

  const addTimestamp = () => {
    editor
      ?.chain()
      .focus()
      .insertContent([
        { type: "timestamp", attrs: { seconds: Math.floor(currentTime()) } },
        { type: "text", text: " " },
      ])
      .run();
  };

  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between">
        <p className="text-[11px] uppercase tracking-wide text-amber-400/90">Not</p>
        <p className={`text-[11px] ${saveState === "error" ? "text-red-300" : "text-zinc-500"}`}>{SAVE_LABELS[saveState]}</p>
      </div>
      {editor && <Toolbar editor={editor} onAddTimestamp={addTimestamp} />}
      <EditorContent editor={editor} className="rounded-md border border-zinc-800 bg-zinc-950/40 px-3 py-2" />
      <p className="text-[11px] text-zinc-600">⌘B ⌘I ⌘U · &quot;# &quot; başlık · &quot;- &quot; liste · &quot;[ ] &quot; yapılacak · [12:34] zaman etiketi</p>
    </div>
  );
}

function Toolbar({ editor, onAddTimestamp }: { editor: Editor; onAddTimestamp: () => void }) {
  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      heading: editor.isActive("heading", { level: 2 }),
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      underline: editor.isActive("underline"),
      highlight: editor.isActive("highlight"),
      bulletList: editor.isActive("bulletList"),
      orderedList: editor.isActive("orderedList"),
      taskList: editor.isActive("taskList"),
    }),
  });
  const run = () => editor.chain().focus();

  return (
    <div className="flex flex-wrap items-center gap-0.5">
      <ToolButton label="Başlık" title="Başlık" active={active.heading} onClick={() => run().toggleHeading({ level: 2 }).run()} />
      <ToolButton label={<b>B</b>} title="Kalın (⌘B)" active={active.bold} onClick={() => run().toggleBold().run()} />
      <ToolButton label={<i>I</i>} title="İtalik (⌘I)" active={active.italic} onClick={() => run().toggleItalic().run()} />
      <ToolButton label={<u>U</u>} title="Altı çizili (⌘U)" active={active.underline} onClick={() => run().toggleUnderline().run()} />
      <ToolButton
        label={<mark className="rounded-sm bg-amber-300/30 px-0.5 text-inherit">V</mark>}
        title="Vurgula (⌘⇧H)"
        active={active.highlight}
        onClick={() => run().toggleHighlight().run()}
      />
      <ToolButton label="•" title="Madde listesi" active={active.bulletList} onClick={() => run().toggleBulletList().run()} />
      <ToolButton label="1." title="Numaralı liste" active={active.orderedList} onClick={() => run().toggleOrderedList().run()} />
      <ToolButton label="☐" title="Yapılacaklar" active={active.taskList} onClick={() => run().toggleTaskList().run()} />
      <button
        type="button"
        onClick={onAddTimestamp}
        className="ml-auto rounded-md border border-zinc-700 px-2 py-1 text-xs text-amber-300 hover:border-zinc-500"
      >
        ⏱ Zaman ekle
      </button>
    </div>
  );
}

function ToolButton({
  label,
  title,
  active,
  onClick,
}: {
  label: React.ReactNode;
  title: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      onClick={onClick}
      className={`min-w-7 rounded px-1.5 py-1 text-xs ${active ? "bg-zinc-700 text-zinc-100" : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"}`}
    >
      {label}
    </button>
  );
}
