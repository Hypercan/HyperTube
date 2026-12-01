import { InputRule, mergeAttributes, Node } from "@tiptap/react";
import { Plugin } from "@tiptap/pm/state";
import { formatDuration } from "@/lib/duration";
import { parseTimestamp } from "@/lib/note";

/** Zaman etiketi: an inline atom pointing at a second of the video; typing "[12:34]" creates one. */
export const Timestamp = Node.create<{ onSeek: (seconds: number) => void }>({
  name: "timestamp",
  group: "inline",
  inline: true,
  atom: true,

  addOptions() {
    return { onSeek: () => {} };
  },

  addAttributes() {
    return {
      seconds: {
        default: 0,
        parseHTML: (element) => Number(element.getAttribute("data-seconds")),
        renderHTML: (attributes) => ({ "data-seconds": attributes.seconds }),
      },
    };
  },

  parseHTML() {
    return [{ tag: "span[data-timestamp]" }];
  },

  renderHTML({ node, HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-timestamp": "",
        class: "cursor-pointer rounded bg-amber-400/15 px-1 font-mono text-xs text-amber-300 hover:bg-amber-400/25",
      }),
      `⏱ ${formatDuration(node.attrs.seconds)}`,
    ];
  },

  renderText({ node }) {
    return `[${formatDuration(node.attrs.seconds)}]`;
  },

  addInputRules() {
    return [
      new InputRule({
        find: /\[(\d+:\d{1,2}(?::\d{2})?)\]$/,
        handler: ({ state, range, match }) => {
          const seconds = parseTimestamp(match[1]);
          if (seconds === null) return null;
          state.tr.replaceWith(range.from, range.to, this.type.create({ seconds }));
        },
      }),
    ];
  },

  addProseMirrorPlugins() {
    const { onSeek } = this.options;
    return [
      new Plugin({
        props: {
          handleClickOn: (_view, _pos, node) => {
            if (node.type.name !== this.name) return false;
            onSeek(node.attrs.seconds);
            return true;
          },
        },
      }),
    ];
  },
});
