import "server-only";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Eksik ortam değişkeni: ${name} (bkz. .env.example)`);
  return value;
}

export const supabasePublic = {
  get url() {
    return required("NEXT_PUBLIC_SUPABASE_URL");
  },
  get anonKey() {
    return required("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  },
};

export function ownerEmail(): string {
  return required("OWNER_EMAIL").trim().toLowerCase();
}