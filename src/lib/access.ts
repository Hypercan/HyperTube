/** Visitors may read the demo vitrini and existing syllabi, but nothing that spends Gemini or YouTube quota (ADR-0008). */
export function isPublicRequest(pathname: string, method: string): boolean {
  if (pathname === "/" || pathname.startsWith("/video/")) return true;
  return method === "GET" && pathname.includes("/syllabi");
}
