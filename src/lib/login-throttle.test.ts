import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

process.env.CRON_SECRET = "vitest-cron-secret-32-chars-min!!";

const cookieStore = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieStore.get(name);
      return value ? { name, value } : undefined;
    },
    set: (name: string, value: string) => {
      cookieStore.set(name, value);
    },
    delete: (name: string) => {
      cookieStore.delete(name);
    },
  }),
}));

vi.mock("./env", () => ({
  env: { appPassword: "test-password-with-enough-entropy" },
}));

describe("login throttle", () => {
  afterEach(() => {
    cookieStore.clear();
    vi.resetModules();
  });

  it("locks out after repeated failures", async () => {
    const { assertLoginAllowed, recordFailedLogin, loginLockoutSeconds, clearLoginThrottle } = await import("./login-throttle");

    for (let i = 0; i < 5; i++) {
      await recordFailedLogin();
    }
    expect(await loginLockoutSeconds()).toBeGreaterThan(0);
    await expect(assertLoginAllowed()).rejects.toThrow("LOCKED");

    await clearLoginThrottle();
    expect(await loginLockoutSeconds()).toBe(0);
    await expect(assertLoginAllowed()).resolves.toBeUndefined();
  });
});