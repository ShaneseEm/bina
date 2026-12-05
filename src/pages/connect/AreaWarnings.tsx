import { useEffect, useMemo, useState } from "react";
import { Megaphone, Send, X, MapPin, Clock, Eye } from "lucide-react";
import { incidentName, regionName } from "../../lib/data";
import { useReferrals } from "../../lib/store";
import { THRESHOLD, WINDOW_DAYS, clusters, dismissWarning, scanForWarnings, sendWarning, setAutoSend, useAutoSend, useWarnings } from "../../lib/warnings";

/**
 * Coordinator / police / women's affairs view of repeat incidents and the
 * anonymous area notices sent to registered women.
 */
export default function AreaWarnings() {
  const referrals = useReferrals();
  const warnings = useWarnings();
  const auto = useAutoSend();
  const [open, setOpen] = useState<string | null>(null);
  const watch = useMemo(() => clusters(referrals).filter((c) => c.count >= 2).slice(0, 6), [referrals]);

  // Catch anything that reached the threshold (e.g. reports from another tab).
  useEffect(() => {
    scanForWarnings(referrals);
  }, [referrals]);

  const where = (place: string, region: string) => (place === regionName(region) ? `${place} (whole region)` : `${place}, ${regionName(region)}`);
  const time = (ms: number) => new Date(ms).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" });

  return (
    <section className="card space-y-4 p-4" data-testid="area-warnings">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Megaphone className="h-5 w-5" aria-hidden /> Area safety notices
          </h2>
          <p className="max-w-2xl text-sm text-muted">
            When {THRESHOLD} or more reports of the same kind come from one place within {WINDOW_DAYS} days, an anonymous SMS notice goes to the women registered in that region who
            opted in. It names only the kind of incident, the town and where to get help, never a survivor or a case.
          </p>
        </div>
        <label className="flex items-center gap-2 rounded-xl border-2 border-ink bg-white/70 px-3 py-2 text-sm font-bold">
          <input type="checkbox" className="h-4 w-4 accent-[#1c1719]" checked={auto} onChange={(e) => setAutoSend(e.target.checked)} data-testid="warn-auto" />
          Send automatically
          <span className="font-normal text-muted">{auto ? "" : "(you approve each one)"}</span>
        </label>
      </div>

      {watch.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-bold">Repeat reports, last {WINDOW_DAYS} days</h3>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {watch.map((c) => (
              <li key={c.key} className="rounded-xl border-2 border-ink bg-white/70 p-3 text-sm" data-testid="warn-cluster">
                <p className="flex items-center gap-1 font-bold">
                  <MapPin className="h-4 w-4" aria-hidden /> {where(c.place, c.region)}
                </p>
                <p className="text-muted">{incidentName(c.type)}</p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-2.5 flex-1 rounded-full bg-sand-100" role="img" aria-label={`${c.count} of ${THRESHOLD} reports`}>
                    <div className="h-full rounded-full bg-plum-600" style={{ width: `${Math.min(100, (c.count / THRESHOLD) * 100)}%` }} />
                  </div>
                  <span className="text-xs font-bold tabular-nums">
                    {c.count} report{c.count === 1 ? "" : "s"}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {warnings.length === 0 ? (
        <p className="text-sm text-muted">No notices yet.</p>
      ) : (
        <ul className="space-y-2">
          {warnings.map((w) => (
            <li key={w.id} className="rounded-xl border-2 border-ink bg-white/80 p-3" data-testid="warn-item">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-mono font-bold">{w.id}</span>
                <span className="font-bold">
                  {incidentName(w.type)} · {where(w.place, w.region)}
                </span>
                <span className="text-muted">{w.count} reports</span>
                {w.status === "sent" && (
                  <span className="chip bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200" data-testid="warn-sent">
                    <Send className="h-3.5 w-3.5" aria-hidden /> Sent to {w.recipients?.toLocaleString("en-GB")} registered women
                    {w.delivery ? ` (${w.delivery.mode === "simulated" ? "simulated" : w.delivery.mode})` : " (sending…)"}
                  </span>
                )}
                {w.status === "pending" && <span className="chip bg-amber-50 text-amber-900 ring-1 ring-amber-200">Waiting for approval</span>}
                {w.status === "dismissed" && <span className="chip bg-sand-100 text-muted ring-1 ring-sand-300">Not sent</span>}
                <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted">
                  <Clock className="h-3 w-3" aria-hidden /> {time(w.sentAt ?? w.at)}
                </span>
              </div>
              {(open === w.id || w.status === "pending") && <p className="mt-2 rounded-lg bg-sand-100 p-2 text-sm">{w.text.en}</p>}
              <div className="mt-2 flex flex-wrap gap-2">
                {w.status === "pending" ? (
                  <>
                    <button className="btn-primary py-1.5 text-sm" onClick={() => sendWarning(w.id)} data-testid="warn-send">
                      <Send className="h-4 w-4" aria-hidden /> Send notice
                    </button>
                    <button className="btn-ghost py-1.5 text-sm" onClick={() => dismissWarning(w.id)}>
                      <X className="h-4 w-4" aria-hidden /> Don't send
                    </button>
                  </>
                ) : (
                  <button className="btn-ghost py-1 text-xs" onClick={() => setOpen(open === w.id ? null : w.id)}>
                    <Eye className="h-3.5 w-3.5" aria-hidden /> {open === w.id ? "Hide message" : "Show message"}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
