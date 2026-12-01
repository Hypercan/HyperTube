/** Visitors may read the demo vitrini and video pages, but nothing that spends Gemini or YouTube quota (ADR-0008). */
export function isPublicRequest(pathname: string): boolean {
  return pathname === "/" || pathname.startsWith("/video/");
}
