import { db, unwrap } from "@/lib/db";
import { runDailyPipeline } from "@/lib/pipeline";
import { formatStepReport, recordSteps } from "@/lib/step-timing";
import { contextForUser } from "@/lib/user-context";

const USAGE = `Akış yenilemesini gerçek bir kullanıcıyla çalıştırır ve adım başına süreyi yazar.
Gerçek YouTube/Gemini kotası harcar ve veritabanına yazar (Adaylar, Ön eleme, bugünün Akış'ı).

Kullanım: npm run measure:refresh -- <kullanıcı id | e-posta> [--budget=<saniye>]
  --budget  Süre bütçesi; varsayılan 150 (Ayarlar'daki "Akış'ı yenile" ile aynı).`;

const DEFAULT_BUDGET_SECONDS = 150;

function parseArgs(argv: string[]): { user: string; budgetMs: number } | null {
  const budgetArg = argv.find((a) => a.startsWith("--budget="));
  const positional = argv.filter((a) => !a.startsWith("--"));
  const budgetSeconds = budgetArg ? Number(budgetArg.slice("--budget=".length)) : DEFAULT_BUDGET_SECONDS;
  if (positional.length !== 1 || argv.includes("--help") || !(budgetSeconds > 0)) return null;
  return { user: positional[0], budgetMs: budgetSeconds * 1000 };
}

async function resolveUserId(user: string): Promise<string | null> {
  if (!user.includes("@")) return user;
  const row = unwrap(
    await db().from("profiles").select("id").eq("email", user.trim().toLowerCase()).maybeSingle(),
  ) as { id: string } | null;
  return row?.id ?? null;
}

async function main(): Promise<number> {
  const args = parseArgs(process.argv.slice(2));
  if (!args) {
    console.error(USAGE);
    return 1;
  }

  const userId = await resolveUserId(args.user);
  if (!userId) {
    console.error(`Kullanıcı bulunamadı: ${args.user}`);
    return 1;
  }

  const { time, steps } = recordSteps();
  const ctx = await time("bağlam", () => contextForUser(userId));
  console.log(
    `Kullanıcı ${userId}${ctx.isOwner ? " (Sahip)" : ""} · Gemini ${ctx.gemini ? "var" : "yok"} · ` +
      `Keşif araması ${ctx.youtubeSearch ? "var" : "yok"} · bütçe ${args.budgetMs / 1000}s\n`,
  );
  if (!ctx.gemini) {
    console.error("Gemini anahtarı yok: Akış yenilemesi hiçbir adımı çalıştırmadan döner.");
    return 1;
  }

  let failure: unknown;
  const report = await runDailyPipeline({ budgetMs: args.budgetMs, ctx, time }).catch((e: unknown) => {
    failure = e;
    return null;
  });

  console.log(formatStepReport(steps));
  if (report) console.log(`\n${JSON.stringify(report, null, 2)}`);
  if (failure) {
    console.error("\nYenileme yarıda kaldı:", failure);
    return 1;
  }
  return 0;
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  },
);
