import "server-only";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Eksik ortam değişkeni: ${name} (bkz. .env.example)`);
  return value;
}

let productionSecretsChecked = false;

/** Weak defaults are fine locally; production must use high-entropy secrets (public deploy). */
function assertProductionSecrets(): void {
  if (process.env.NODE_ENV !== "production" || productionSecretsChecked) return;
  productionSecretsChecked = true;
  const weak: string[] = [];
  if (required("CRON_SECRET").length < 32) weak.push("CRON_SECRET (en az 32 karakter)");
  if (weak.length) {
    throw new Error(`Üretimde zayıf sır: ${weak.join("; ")}. scripts/setup.sh veya openssl rand ile güçlü değer kullan.`);
  }
}

export const env = {
  get supabaseUrl() {
    return required("SUPABASE_URL");
  },
  get supabaseSecretKey() {
    return required("SUPABASE_SECRET_KEY");
  },
  get youtubeApiKey() {
    return required("YOUTUBE_API_KEY");
  },
  get geminiApiKey() {
    return required("GEMINI_API_KEY");
  },
  get screeningModel() {
    return process.env.GEMINI_SCREENING_MODEL || "gemini-3.5-flash-lite";
  },
  get syllabusModel() {
    return process.env.GEMINI_SYLLABUS_MODEL || "gemini-4-hydrogen";
  },
  get cronSecret() {
    const value = required("CRON_SECRET");
    assertProductionSecrets();
    return value;
  },
  get dailyDeepAnalysisSeconds() {
    return Number(process.env.DAILY_DEEP_ANALYSIS_MINUTES || 360) * 60;
  },
  get encryptionKey() {
    return required("ENCRYPTION_KEY");
  },
};
