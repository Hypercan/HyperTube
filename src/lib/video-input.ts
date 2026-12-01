const VIDEO_ID = /^[\w-]{11}$/;

/** Accepts a bare video id or any common YouTube video link (watch, youtu.be, shorts, embed, live). */
export function parseVideoInput(raw: string): string | null {
  const input = raw.trim();
  if (!input) return null;
  if (VIDEO_ID.test(input)) return input;

  const url = toUrl(input);
  if (!url) return null;
  const [first, second] = url.pathname.split("/").filter(Boolean);
  const candidate =
    url.hostname === "youtu.be"
      ? first
      : /(^|\.)youtube\.com$/.test(url.hostname)
        ? first === "watch"
          ? url.searchParams.get("v")
          : ["shorts", "embed", "live"].includes(first ?? "")
            ? second
            : null
        : null;
  return candidate && VIDEO_ID.test(candidate) ? candidate : null;
}

function toUrl(input: string): URL | null {
  if (!/youtube\.com|youtu\.be/.test(input)) return null;
  try {
    return new URL(input.startsWith("http") ? input : `https://${input}`);
  } catch {
    return null;
  }
}
