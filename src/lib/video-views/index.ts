import "server-only";
import type { RequestContext } from "../user-context";
import { akisView } from "./akis";
import { gecmisView } from "./gecmis";
import { hedefView } from "./hedef";
import { kanalView, kanallarView } from "./kanallar";
import { kesfetView } from "./kesfet";
import { kutuphaneView } from "./kutuphane";
import type { ViewVideo } from "./video";

export { latestFeedDate } from "./akis";
export { anyDiscoveryEnabled } from "./kesfet";
export { kesfetEmptyReason, type KesfetEmptyReason } from "./kesfet-selection";
export type { ViewVideo } from "./video";

/** Each view loads one list for one Kullanıcı; its second parameter becomes the rest of its `VideoView`. */
const VIEWS = {
  akis: akisView,
  hedef: hedefView,
  kesfet: kesfetView,
  kanallar: kanallarView,
  kanal: kanalView,
  gecmis: gecmisView,
  kutuphane: kutuphaneView,
};

type ViewParams<F> = F extends (ctx: RequestContext, params: infer P) => Promise<ViewVideo[]> ? P : never;

export type VideoView = { [N in keyof typeof VIEWS]: { name: N } & ViewParams<(typeof VIEWS)[N]> }[keyof typeof VIEWS];

/** This Kullanıcı's videos for one view, in the view's own order. Pages read videos only through here. */
export function listVideos(ctx: RequestContext, view: VideoView): Promise<ViewVideo[]> {
  const load = VIEWS[view.name] as (ctx: RequestContext, params: VideoView) => Promise<ViewVideo[]>;
  return load(ctx, view);
}
