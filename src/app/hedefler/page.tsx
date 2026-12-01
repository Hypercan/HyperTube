import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loading } from "@/components/loading";
import { SubmitButton } from "@/components/submit-button";
import { Flash } from "@/app/ayarlar/flash";
import { getRequestContext } from "@/lib/request-context";
import { listManagedGoals } from "@/lib/tenancy";
import { addGoal, deleteGoal, setGoalDiscovery, updateGoal } from "./actions";

const input = "w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-amber-400";

async function GoalsPageContent(props: PageProps<"/hedefler">) {
  const { ok, hata } = await props.searchParams;
  const scope = await getRequestContext();
  if (!scope) redirect("/giris");
  const goals = await listManagedGoals(scope.userId);

  return (
    <main className="mx-auto grid max-w-3xl gap-10 px-6 py-8">
      <Flash ok={ok} hata={hata} />

      <header className="grid gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">Hedefler</h1>
        <p className="text-sm text-zinc-400">
          Ad ve açıklamayı düzenle; Keşif aramasını Hedef başına açıp kapat. Düzenleme yalnızca senin Ön elemelerini yeniler.
        </p>
      </header>

      <ul className="grid gap-4">
        {goals.map((goal) => (
          <li key={goal.id} className="grid gap-3 rounded-md border border-zinc-800 px-4 py-4">
            <form action={updateGoal} className="grid gap-2">
              <input type="hidden" name="id" value={goal.id} />
              <input name="name" defaultValue={goal.name} required className={input} aria-label="Hedef adı" />
              <textarea
                name="description"
                rows={2}
                defaultValue={goal.description}
                placeholder="Kısa açıklama"
                className={input}
                aria-label="Hedef açıklaması"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-zinc-500">
                  {goal.videoCount === 0 ? "Henüz video yok" : `${goal.videoCount} video`}
                  {" · "}
                  Keşif {goal.discovery_enabled ? "açık" : "kapalı"}
                </p>
                <SubmitButton pendingLabel="Kaydediliyor…">Kaydet</SubmitButton>
              </div>
            </form>

            <div className="flex flex-wrap items-center gap-2 border-t border-zinc-800 pt-3">
              <form action={setGoalDiscovery}>
                <input type="hidden" name="id" value={goal.id} />
                <input type="hidden" name="discovery_enabled" value={goal.discovery_enabled ? "false" : "true"} />
                <SubmitButton variant="ghost" pendingLabel="…">
                  {goal.discovery_enabled ? "Keşfi kapat" : "Keşfi aç"}
                </SubmitButton>
              </form>
              <form action={deleteGoal}>
                <input type="hidden" name="id" value={goal.id} />
                <SubmitButton variant="ghost" pendingLabel="Siliniyor…">
                  Sil
                </SubmitButton>
              </form>
            </div>
          </li>
        ))}
      </ul>

      <form id="ekle" action={addGoal} className="grid scroll-mt-20 gap-2 rounded-md border border-dashed border-zinc-700 p-4">
        <h2 className="text-base font-medium">Hedef ekle</h2>
        <input name="name" placeholder="Hedef adı (ör. Backend mühendisliği)" required className={input} />
        <textarea
          name="description"
          rows={2}
          placeholder="Kısa açıklama (ör. Ölçeklenebilir backend sistemleri tasarlayıp kurabilmek istiyorum.)"
          className={input}
        />
        <div>
          <SubmitButton pendingLabel="Ekleniyor…">Hedef ekle</SubmitButton>
        </div>
      </form>
    </main>
  );
}

export default function GoalsPage(props: PageProps<"/hedefler">) {
  return (
    <Suspense fallback={<Loading />}>
      <GoalsPageContent {...props} />
    </Suspense>
  );
}
