"use client";

import { useState } from "react";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icon";
import { channelHref } from "@/lib/menu";
import { NavLink } from "./nav-link";
import { menuRow } from "./side-menu-styles";

const SHOWN = 7;

export function ChannelList({ channels }: { channels: { id: string; title: string; thumbnailUrl: string | null }[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? channels : channels.slice(0, SHOWN);

  return (
    <>
      {shown.map((channel) => (
        <NavLink key={channel.id} href={channelHref(channel.id)} className={menuRow}>
          <Avatar src={channel.thumbnailUrl} name={channel.title} />
          <span className="truncate">{channel.title}</span>
        </NavLink>
      ))}
      {channels.length > SHOWN && (
        <button type="button" onClick={() => setAll(!all)} className={`${menuRow} text-left`}>
          <Icon name={all ? "up" : "down"} className="size-6 p-0.5" />
          {all ? "Daha az göster" : `${channels.length - SHOWN} kanal daha`}
        </button>
      )}
    </>
  );
}
