import { Suspense } from "react";
import { Chip } from "@/components/chip";
import { Loading } from "@/components/loading";
import { VideoCard } from "@/components/video-card";
import Link from "next/link";
import { getRequestContext } from "@/lib/request-context";
import { listGoalsForScope } from "@/lib/tenancy";
import type { CandidateSource } from "@/lib/candidates";
import { ownScreening } from "@/lib/screening";
import { listDemoVitrine } from "@/lib/vitrine";
import { db, today, unwrap } from "@/lib/db";
import { DURATION_FILTERS, parseDurationFilter, type DurationFilter } from "@/lib/duration";
import { prototypeVariant } from "./_sol-menu-prototype/data";
import { SolMenuPrototype } from "./_sol-menu-prototype/prototype";

type FeedRow = {
  rank: number;
  goal_id: string;
  goals: { name: string };
  videos: {
    id: string;
    title: string;
    channel_title: string;
    duration_seconds: number;
    thumbnail_url: string | null;
    source: CandidateSource;
    screenings: { user_id: string; reason: string }[];
  };
};

async function FeedPageContent(props: PageProps<"/">) {
  const params = await props.searchParams;
  const filter = parseDurationFilter(typeof params.sure === "string" ? params.sure : undefined);
  const scope = await getRequestContext();
  const isLoggedIn = scope !== null;
  const personal = !!scope?.gemini;
  const variant = prototypeVariant(params.variant);

  if (!personal) {
    const visible = (await listDemoVitrine()).slice(0, 20);
    if (variant) return <SolMenuPrototype variant={variant} params={params} scope={scope} vitrine={visible.map(({ video }) => video)} />;

    return (
      <main className="mx-auto max-w-7xl px-6 py-6">
        <p className="mb-4 text-sm text-zinc-400">
          Demo vitrini — HyperTube fikrini görmek için seçilmiş videolar.
          {isLoggedIn && (
            <>
              {" "}
              Kendi Akış&apos;ın için{" "}
              <Link href="/ayarlar" className="text-amber-400 underline">
                Gemini anahtarını ekle
              </Link>
              .
            </>
          )}
        </p>
        {!visible.length ? (
          <Empty>Sahip henüz demo vitrinini doldurmadı.</Empty>
        ) : (
          <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
              />
            ))}
          </ul>
        )}
      </main>
    );
  }

  const goalFilter = isLoggedIn && typeof params.hedef === "string" ? params.hedef : undefined;
  const goals = (await listGoalsForScope(scope)).map((g) => ({ id: g.id, name: g.name }));
  const goalIds = new Set(goals.map((g) => g.id));
  const latest = unwrap(
    await db()
      .from("feed_entries")
      .select("feed_date")
      .eq("user_id", scope.userId)
      .lte("feed_date", today())
      .order("feed_date", { ascending: false })
      .limit(1),
  ) as { feed_date: string }[];
  const feedDate = latest[0]?.feed_date;

  const rows = feedDate
    ? (unwrap(
        await db()
          .from("feed_entries")
          .select(
            "rank, goal_id, goals(name), videos(id, title, channel_title, duration_seconds, thumbnail_url, source, screenings(user_id, reason))",
          )
          .eq("user_id", scope.userId)
          .eq("feed_date", feedDate)
          .order("rank"),
      ) as unknown as FeedRow[])
    : [];
  if (variant) return <SolMenuPrototype variant={variant} params={params} scope={scope} feedDate={feedDate} rows={rows} />;

  const { min, max } = DURATION_FILTERS[filter];
  const visible = rows
    .filter((r) => r.videos.duration_seconds >= min && r.videos.duration_seconds < max)
    .filter((r) => goalIds.has(r.goal_id))
    .filter((r) => !goalFilter || r.goal_id === goalFilter)
    .slice(0, 20);

  const href = (next: { sure?: DurationFilter; hedef?: string | null }) => {
    const q = new URLSearchParams();
    const sure = next.sure ?? filter;
    const hedef = next.hedef === undefined ? goalFilter : next.hedef;
    if (sure !== "20+") q.set("sure", sure);
    if (hedef) q.set("hedef", hedef);
    const s = q.toString();
    return s ? `/?${s}` : "/";
  };

  if (!goals.length) {
    return (
      <Empty>
        Henüz bir hedef yok. <Link href="/ayarlar" className="text-amber-400 underline">Hedeflerini ve kaynak kanallarını ekle</Link>,
        sonra Akış&apos;ı yenile.
      </Empty>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-6">
      <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
        {(Object.keys(DURATION_FILTERS) as DurationFilter[]).map((key) => (
          <Chip key={key} href={href({ sure: key })} active={key === filter}>
            {DURATION_FILTERS[key].label}
          </Chip>
        ))}
        <span className="mx-2 h-5 w-px bg-zinc-800" />
        <Chip href={href({ hedef: null })} active={!goalFilter}>
          Tüm hedefler
        </Chip>
        {goals.map((goal) => (
          <Chip key={goal.id} href={href({ hedef: goal.id })} active={goal.id === goalFilter}>
            {goal.name}
          </Chip>
        ))}
        {feedDate && <span className="ml-auto text-xs text-zinc-500">Akış: {feedDate}</span>}
      </div>

      {!feedDate ? (
        <Empty>
          Akış henüz hazırlanmadı. <Link href="/ayarlar" className="text-amber-400 underline">Kaynak kanal ekleyip Akış&apos;ı yenile.</Link>
        </Empty>
      ) : visible.length === 0 ? (
        <Empty>Bu filtrelerle bugünün Akış&apos;ında video yok.</Empty>
      ) : (
        <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map(({ videos: video, goals: goal }) => (
            <VideoCard
              key={video.id}
              id={video.id}
              title={video.title}
              channelTitle={video.channel_title}
              durationSeconds={video.duration_seconds}
              thumbnailUrl={video.thumbnail_url}
              goalName={goal.name}
              text={ownScreening(video.screenings, scope.userId)?.reason ?? null}
              badge={video.source === "channel" ? undefined : "Keşif"}
            />
          ))}
        </ul>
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