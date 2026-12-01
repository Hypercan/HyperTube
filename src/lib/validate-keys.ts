import "server-only";
import { GoogleGenAI } from "@google/genai";
import { env } from "./env";

export async function validateGeminiKey(apiKey: string): Promise<void> {
  const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
  await ai.models.generateContent({
    model: env.screeningModel,
    contents: "Yanıt: tamam",
    config: { maxOutputTokens: 8 },
  });
}

export async function validateYoutubeKey(apiKey: string): Promise<void> {
  const url = new URL("https://www.googleapis.com/youtube/v3/channels");
  url.searchParams.set("part", "id");
  url.searchParams.set("id", "UC_x5XG1OV2P6uZZ5FSM9Ttw");
  url.searchParams.set("key", apiKey.trim());
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`YouTube API ${res.status}`);
}