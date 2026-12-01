import { describe, expect, it } from "vitest";
import { noteFirstLine, noteToPlainText, parseTimestamp } from "./note";

describe("noteToPlainText", () => {
  it("puts each paragraph and heading on its own line", () => {
    const doc = {
      type: "doc",
      content: [
        { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Ana fikir" }] },
        {
          type: "paragraph",
          content: [
            { type: "text", text: "Önbellek " },
            { type: "text", marks: [{ type: "bold" }], text: "geçersiz kılma" },
            { type: "text", text: " zordur." },
          ],
        },
      ],
    };
    expect(noteToPlainText(doc)).toBe("Ana fikir\nÖnbellek geçersiz kılma zordur.");
  });

  it("marks bullet, numbered and to-do items", () => {
    const item = (type: string, text: string, attrs?: Record<string, unknown>) => ({
      type,
      attrs,
      content: [{ type: "paragraph", content: [{ type: "text", text }] }],
    });
    const doc = {
      type: "doc",
      content: [
        { type: "bulletList", content: [item("listItem", "TCP"), item("listItem", "UDP")] },
        { type: "orderedList", attrs: { start: 3 }, content: [item("listItem", "SYN"), item("listItem", "ACK")] },
        {
          type: "taskList",
          content: [item("taskItem", "Kitabı oku", { checked: true }), item("taskItem", "Uygula", { checked: false })],
        },
      ],
    };
    expect(noteToPlainText(doc)).toBe("- TCP\n- UDP\n3. SYN\n4. ACK\n[x] Kitabı oku\n[ ] Uygula");
  });

  it("indents nested list items", () => {
    const doc = {
      type: "doc",
      content: [
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [
                { type: "paragraph", content: [{ type: "text", text: "Ağ" }] },
                {
                  type: "bulletList",
                  content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "DNS" }] }] }],
                },
              ],
            },
          ],
        },
      ],
    };
    expect(noteToPlainText(doc)).toBe("- Ağ\n  - DNS");
  });

  it("writes zaman etiketleri as their video time and keeps line breaks", () => {
    const doc = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "timestamp", attrs: { seconds: 754 } },
            { type: "text", text: " indeks seçimi" },
            { type: "hardBreak" },
            { type: "timestamp", attrs: { seconds: 3723 } },
            { type: "text", text: " özet" },
          ],
        },
      ],
    };
    expect(noteToPlainText(doc)).toBe("[12:34] indeks seçimi\n[1:02:03] özet");
  });

  it("is empty for a blank note", () => {
    expect(noteToPlainText({ type: "doc", content: [{ type: "paragraph" }, { type: "paragraph" }] })).toBe("");
  });
});

describe("noteFirstLine", () => {
  it("is the first written line, without its list marker", () => {
    const doc = {
      type: "doc",
      content: [
        { type: "paragraph" },
        {
          type: "taskList",
          content: [
            { type: "taskItem", attrs: { checked: false }, content: [{ type: "paragraph", content: [{ type: "text", text: "  Tekrar izle" }] }] },
          ],
        },
        { type: "paragraph", content: [{ type: "text", text: "İkinci satır" }] },
      ],
    };
    expect(noteFirstLine(doc)).toBe("Tekrar izle");
  });

  it("keeps a leading zaman etiketi", () => {
    const doc = {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "timestamp", attrs: { seconds: 65 } }, { type: "text", text: " giriş" }] }],
    };
    expect(noteFirstLine(doc)).toBe("[1:05] giriş");
  });

  it("is empty for a blank note", () => {
    expect(noteFirstLine({ type: "doc", content: [{ type: "paragraph" }] })).toBe("");
  });
});

describe("parseTimestamp", () => {
  it.each([
    ["0:59", 59],
    ["12:34", 754],
    ["1:02:03", 3723],
    ["01:05", 65],
  ])("%s → %i", (input, expected) => {
    expect(parseTimestamp(input)).toBe(expected);
  });

  it.each(["1:75", "1:60:00", "12", "1:2", "a:bc", "1:02:03:04", ""])("rejects %s", (input) => {
    expect(parseTimestamp(input)).toBeNull();
  });
});
