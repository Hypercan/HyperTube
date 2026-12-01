import { describe, expect, it } from "vitest";

export function isOwnerEmail(email: string | undefined, owner: string): boolean {
  return (email ?? "").trim().toLowerCase() === owner.trim().toLowerCase();
}

describe("isOwnerEmail", () => {
  it("matches case-insensitively", () => {
    expect(isOwnerEmail("You@Example.com", "you@example.com")).toBe(true);
    expect(isOwnerEmail("other@example.com", "you@example.com")).toBe(false);
  });
});