export function Avatar({ src, name, className = "size-6" }: { src: string | null; name: string; className?: string }) {
  if (!src) {
    return (
      <span className={`${className} grid shrink-0 place-items-center rounded-full bg-zinc-700 text-[11px] font-medium text-zinc-200`}>
        {name.slice(0, 1).toLocaleUpperCase("tr")}
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- YouTube and Google images must be shown unmodified
  return <img src={src} alt="" referrerPolicy="no-referrer" className={`${className} shrink-0 rounded-full object-cover`} />;
}
