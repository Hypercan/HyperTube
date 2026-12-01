import { redirect } from "next/navigation";

/** Temporary bridge from ticket 06; Hedefler and Kanallar now have their own pages. */
export default function GoalsAndChannelsPage() {
  redirect("/hedefler");
}
