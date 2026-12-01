"use client";

import { useFormStatus } from "react-dom";
import { addChannelById } from "@/app/kanallar/actions";

function AddButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="text-amber-400 hover:text-amber-300 disabled:opacity-50">
      {pending ? "Ekleniyor…" : "+ Kanallarıma ekle"}
    </button>
  );
}

export function ChannelFollow({
  channelId,
  alreadyAdded,
  videoPath,
}: {
  channelId: string;
  alreadyAdded: boolean;
  videoPath: string;
}) {
  if (alreadyAdded) {
    return <span className="text-emerald-400">✓ Kanallarında</span>;
  }

  return (
    <form action={addChannelById} className="inline">
      <input type="hidden" name="channelId" value={channelId} />
      <input type="hidden" name="returnTo" value={videoPath} />
      <AddButton />
    </form>
  );
}
