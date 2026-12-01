import { Suspense } from "react";
import { Chip } from "@/components/chip";
import { Loading } from "@/components/loading";
import { RefreshProgressPanel } from "@/components/refresh-progress";
import { VideoCard } from "@/components/video-card";
import { VideoGrid } from "@/components/video-grid";
import Link from "next/link";
import { listSavedVideoIds } from "@/lib/library-store";
import { getRequestContext } from "@/lib/request-context";
import { listGoalsForScope } from "@/lib/tenancy";
import { listDemoVitrine } from "@/lib/vitrine";
import { latestFeedDate, listVideos } from "@/lib/video-views";
import { ADD_CHANNEL_HREF, ADD_GOAL_HREF, SETTINGS_HREF } from "@/lib/menu";
import { DURATION_FILTERS, parseDurationFilter, type DurationFilter } from "@/lib/duration";

const SHOWN = 24;

async function FeedPageContent(props: PageProps<"/">) {
  const params = await props.searchParams;
  const filter = parseDurationFilter(typeof params.sure === "string" ? params.sure : undefined);
  const scope = await getRequestContext();
  const isLoggedIn = scope !== null;
  const personal = !!scope?.gemini;

  if (!personal) {
    const [visible, savedIds] = await Promise.all([
      listDemoVitrine().then((rows) => rows.slice(0, 20)),
      scope ? listSavedVideoIds(scope.userId) : Promise.resolve(new Set<string>()),
    ]);

    return (
      <main className="mx-auto max-w-7xl px-6 py-6">
        <p className="mb-4 text-sm text-zinc-400">
          Demo vitrini — HyperTube fikrini görmek için seçilmiş videolar.
          {isLoggedIn && (
            <>
              {" "}
              Kendi Akış&apos;ın için{" "}
              <Link href={SETTINGS_HREF} className="text-amber-400 underline">
                Gemini anahtarını ekle
              </Link>
              .
            </>
          )}
        </p>
        {!visible.length ? (
          <Empty>Sahip henüz demo vitrinini doldurmadı.</Empty>
        ) : (
          <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {visible.map(({ video }) => (
              <VideoCard
                key={video.id}
                id={video.id}
                title={video.title}
                channelTitle={video.channel_title}
                durationSeconds={video.duration_seconds}
                thumbnailUrl={video.thumbnail_url}
                text={null}
                badge="Demo"
                save={{ loggedIn: isLoggedIn, saved: savedIds.has(video.id) }}
              />
            ))}
          </ul>
        )}
      </main>
    );
  }

  const goals = await listGoalsForScope(scope);
  if (!goals.length) {
    return (
      <Empty>
        Henüz bir Hedef yok.{" "}
        <Link href={ADD_GOAL_HREF} className="text-amber-400 underline">
          Hedeflerini ve kaynak kanallarını ekle
        </Link>
        , sonra Akış&apos;ı yenile.
      </Empty>
    );
  }

  const goalId = typeof params.hedef === "string" ? params.hedef : undefined;
  const goal = goals.find((g) => g.id === goalId);
  const [videos, feedDate, savedIds] = await Promise.all([
    listVideos(scope, goal ? { name: "hedef", goalId: goal.id } : { name: "akis" }),
    latestFeedDate(scope.userId),
    listSavedVideoIds(scope.userId),
  ]);
  const { min, max } = DURATION_FILTERS[filter];
  const visible = videos.filter((v) => v.durationSeconds >= min && v.durationSeconds < max).slice(0, SHOWN);

  const href = (sure: DurationFilter) => {
    const q = new URLSearchParams();
    if (sure !== "20+") q.set("sure", sure);
    if (goal) q.set("hedef", goal.id);
    const s = q.toString();
    return s ? `/?${s}` : "/";
  };

  return (
    <main className="mx-auto max-w-7xl px-6 pb-6">
      <div className="sticky top-14 z-10 -mx-6 mb-4 flex items-center gap-2 overflow-x-auto bg-[#0b0b0c]/95 px-6 py-3 text-sm whitespace-nowrap backdrop-blur">
        {(Object.keys(DURATION_FILTERS) as DurationFilter[]).map((key) => (
          <Chip key={key} href={href(key)} active={key === filter}>
            {DURATION_FILTERS[key].label}
          </Chip>
        ))}
        {goal && (
          <>
            <span className="mx-2 h-5 w-px shrink-0 bg-zinc-800" />
            <Link
              href={filter === "20+" ? "/" : `/?sure=${filter}`}
              aria-label={`${goal.name} süzgecini kaldır`}
              className="rounded-full bg-zinc-800 px-3 py-1 text-zinc-100 hover:bg-zinc-700"
            >
              {goal.name} ✕
            </Link>
          </>
        )}
        {!goal && feedDate && <span className="ml-auto pl-4 text-xs text-zinc-500">Akış: {feedDate}</span>}
      </div>

      {goal && (
        <div className="mb-6">
          <h1 className="text-xl font-semibold">{goal.name}</h1>
          <p className="mt-1 text-sm text-zinc-400">Bu Hedefe atanmış, Ön eleme puanı 50 ve üstü videolar, puana göre.</p>
        </div>
      )}

      {!goal && !feedDate ? (
        <div className="mx-auto grid max-w-xl gap-4 px-6 py-24 text-center text-zinc-400">
          <p>
            Akış henüz hazırlanmadı.{" "}
            <Link href={ADD_CHANNEL_HREF} className="text-amber-400 underline">
              Kaynak kanal ekle
            </Link>
            , sonra aşağıdan yenile — ya da{" "}
            <Link href={SETTINGS_HREF} className="text-amber-400 underline">
              Ayarlar
            </Link>
            .
          </p>
          <div className="text-left">
            <RefreshProgressPanel allowStart />
          </div>
        </div>
      ) : goal && !videos.length ? (
        <Empty>Bu Hedef için henüz 50 puan ve üstü video yok. Akış&apos;ı yenileyince yeni adaylar puanlanır.</Empty>
      ) : visible.length === 0 ? (
        <Empty>Bu süzgeçlerle video yok.</Empty>
      ) : (
        <VideoGrid videos={visible} save={{ loggedIn: true, savedIds }} />
      )}
    </main>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="mx-auto max-w-xl px-6 py-24 text-center text-zinc-400">{children}</p>;
}

export default function FeedPage(props: PageProps<"/">) {
  return (
    <Suspense fallback={<Loading />}>
      <FeedPageContent {...props} />
    </Suspense>
  );
}
