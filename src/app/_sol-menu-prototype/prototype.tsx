import type { Channel } from "@/lib/db";
import { DURATION_FILTERS, parseDurationFilter } from "@/lib/duration";
import { getUser, type RequestContext } from "@/lib/request-context";
import { ownScreening } from "@/lib/screening";
import { listChannelsForScope, listGoalsForScope } from "@/lib/tenancy";
import { PAGES, type PageKey, type ProtoData, type ProtoVideo, type Variant } from "./data";
import { PrototypeSwitcher } from "./switcher";
import { VariantA } from "./variant-a";
import { VariantB } from "./variant-b";
import { VariantC } from "./variant-c";

type FeedRowLike = {
  goal_id: string;
  goals: { name: string };
  videos: {
    id: string;
    title: string;
    channel_title: string;
    duration_seconds: number;
    thumbnail_url: string | null;
    source: string;
    screenings: { user_id: string; reason: string }[];
  };
};

type VitrineVideoLike = { id: string; title: string; channel_title: string; duration_seconds: number; thumbnail_url: string | null };

type Props = {
  variant: Variant;
  params: Record<string, string | string[] | undefined>;
  scope: RequestContext | null;
} & ({ feedDate: string | undefined; rows: FeedRowLike[] } | { vitrine: VitrineVideoLike[] });

const VIEWS = { A: VariantA, B: VariantB, C: VariantC };

export async function SolMenuPrototype(props: Props) {
  const { variant, params, scope } = props;
  const [user, goals, channels] = scope
    ? await Promise.all([getUser(), listGoalsForScope(scope), listChannelsForScope(scope) as Promise<Channel[]>])
    : [null, [], []];

  const filter = parseDurationFilter(typeof params.sure === "string" ? params.sure : undefined);
  const goalIds = new Set(goals.map((g) => g.id));
  let videos: ProtoVideo[];
  if ("rows" in props) {
    const { min, max } = DURATION_FILTERS[filter];
    videos = props.rows
      .filter((r) => goalIds.has(r.goal_id) && r.videos.duration_seconds >= min && r.videos.duration_seconds < max)
      .map(({ goal_id, goals: goal, videos: v }) => ({
        id: v.id,
        title: v.title,
        channelTitle: v.channel_title,
        durationSeconds: v.duration_seconds,
        thumbnailUrl: v.thumbnail_url,
        goalId: goal_id,
        goalName: goal.name,
        reason: ownScreening(v.screenings, scope?.userId)?.reason ?? null,
        discovered: v.source !== "channel",
      }));
  } else {
    videos = props.vitrine.map((v) => ({
      id: v.id,
      title: v.title,
      channelTitle: v.channel_title,
      durationSeconds: v.duration_seconds,
      thumbnailUrl: v.thumbnail_url,
      goalId: null,
      goalName: null,
      reason: null,
      discovered: false,
    }));
  }

  const param = (key: string) => (scope && typeof params[key] === "string" ? (params[key] as string) : null);
  const page = param("sayfa");
  const meta = user?.user_metadata as { full_name?: string; avatar_url?: string } | undefined;
  const data: ProtoData = {
    variant,
    signedIn: scope !== null,
    personal: "rows" in props,
    user: user ? { name: meta?.full_name ?? user.email ?? "Kullanıcı", avatarUrl: meta?.avatar_url ?? null } : null,
    goals: goals.map((g) => ({ ...g, count: videos.filter((v) => v.goalId === g.id).length })),
    channels: channels.map((c) => ({ id: c.id, title: c.title, thumbnailUrl: c.thumbnail_url })),
    videos,
    feedDate: "rows" in props ? (props.feedDate ?? null) : null,
    filter,
    goalId: goalIds.has(param("hedef") ?? "") ? param("hedef") : null,
    page: page && page in PAGES ? (page as PageKey) : null,
    channelId: param("kanal"),
  };
  const View = VIEWS[variant];

  return (
    <>
      <View {...data} />
      {process.env.NODE_ENV !== "production" && <PrototypeSwitcher current={variant} />}
    </>
  );
}
