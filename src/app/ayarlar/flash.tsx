export function Flash({ ok, hata }: { ok?: string | string[]; hata?: string | string[] }) {
  return (
    <>
      {ok && <p className="rounded-md border border-emerald-800 bg-emerald-950/50 px-4 py-2 text-sm text-emerald-300">{ok}</p>}
      {hata && <p className="rounded-md border border-red-800 bg-red-950/50 px-4 py-2 text-sm text-red-300">{hata}</p>}
    </>
  );
}
