/** Bina brand mark: emblem from the Bina logo + wordmark. `sub` labels a product area (e.g. "Connect"). */
export default function Logo({ light = false, sub }: { light?: boolean; sub?: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${light ? "bg-white" : ""}`}>
        <img src="/bina-mark.png" alt="" className="h-10 w-10 object-contain" aria-hidden />
      </span>
      <span className="leading-none">
        <span className={`block text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-plum-900"}`}>
          Bina
          {sub && <span className={`ml-1.5 rounded-md border-2 px-1.5 text-sm font-extrabold ${light ? "border-white bg-pink text-ink" : "border-ink bg-pink text-ink"}`}>{sub}</span>}
        </span>
        {!sub && <span className={`mt-0.5 block text-[10px] font-semibold ${light ? "text-white/80" : "text-muted"}`}>Speak. Get Help. Stay Safe.</span>}
      </span>
    </span>
  );
}
