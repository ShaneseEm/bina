import { BellRing, Check, MessageSquareText, Volume2, MapPin, ShieldCheck, Clock, Navigation, Users, Loader } from "lucide-react";
import { mapsLink } from "../../lib/location";
import { regionName } from "../../lib/data";
import { ACTION_LABEL, acknowledgeAlert, speak, useAlerts, type Alert } from "../../lib/alerts";

/** Which signed-in organisation receives which alert type (least privilege). */
const SEES: Record<string, Alert["action"][] | "all"> = {
  coordinator: "all",
  "p-health": ["ambulance"],
};

export default function EmergencyAlerts({ org }: { org: string }) {
  const all = useAlerts();
  const scope = SEES[org];
  if (!scope) return null;
  const day = Date.now() - 24 * 3600_000;
  const list = all.filter((a) => a.at > day && (scope === "all" || scope.includes(a.action)));
  if (!list.length) return null;
  const active = list.filter((a) => a.status === "active").length;

  return (
    <section className={`overflow-hidden rounded-2xl border-2 ${active ? "border-red-300" : "border-sand-200"} bg-paper`} data-testid="alerts-panel">
      <header className={`flex items-center justify-between gap-2 px-4 py-3 ${active ? "bg-red-700 text-white" : "bg-sand-100 text-ink"}`}>
        <h2 className="flex items-center gap-2 font-bold">
          <BellRing className={`h-5 w-5 ${active ? "animate-pulse" : ""}`} aria-hidden /> Emergency alerts
          {active > 0 && <span className="chip bg-paper text-red-800">{active} active</span>}
        </h2>
        <span className={`text-xs ${active ? "text-red-100" : "text-muted"}`}>Raised by survivors' voice safety words · last 24 h</span>
      </header>
      <ul className="divide-y divide-sand-200">
        {list.map((a) => (
          <li key={a.id} className="grid gap-3 p-4 md:grid-cols-[1fr_auto]" data-testid={`alert-${a.id}`}>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-bold">{a.id}</span>
                <span className="chip bg-red-50 text-red-800 ring-1 ring-red-200">{ACTION_LABEL(a.action)}</span>
                {a.status === "active" && <span className="chip bg-red-700 text-white">ACTIVE</span>}
                {a.status === "acknowledged" && (
                  <span className="chip bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200">
                    <Check className="h-3.5 w-3.5" aria-hidden /> Acknowledged
                  </span>
                )}
                {a.status === "false_alarm" && (
                  <span className="chip bg-sand-100 text-ink ring-1 ring-sand-300">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Survivor marked safe
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-xs text-muted">
                  <Clock className="h-3 w-3" aria-hidden /> {new Date(a.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                </span>
              </div>
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink">
                <span>
                  <span className="text-muted">Who:</span> {a.alias}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-muted" aria-hidden /> {a.desk ? `${a.desk} area, ` : ""}
                  {regionName(a.region)}
                  {!a.desk && a.area ? `, ${a.area}` : ""}
                </span>
                <span>
                  <span className="text-muted">To:</span> {a.recipient}
                </span>
              </p>
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" data-testid="alert-location">
                {a.locating ? (
                  <span className="inline-flex items-center gap-1 text-muted">
                    <Loader className="h-3.5 w-3.5 animate-spin" aria-hidden /> Getting her location…
                  </span>
                ) : a.fix ? (
                  <a href={mapsLink(a.fix)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold underline">
                    <Navigation className="h-3.5 w-3.5" aria-hidden /> GPS {a.fix.lat.toFixed(5)}, {a.fix.lon.toFixed(5)} (±{a.fix.accuracy} m) — open map
                  </a>
                ) : (
                  <span className="text-muted">No GPS — registered region only</span>
                )}
                {a.fix && a.status !== "false_alarm" && (
                  <span className="chip bg-red-50 text-red-800 ring-1 ring-red-200" data-testid="alert-live">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-red-600" aria-hidden /> Live location
                    {a.updates?.length
                      ? ` · ${a.updates.length} update${a.updates.length === 1 ? "" : "s"}, last ${new Date(a.updates.at(-1)!.at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`
                      : ""}
                  </span>
                )}
                {a.contacts?.length > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-muted" aria-hidden /> Contacts notified: {a.contacts.join(", ")}
                  </span>
                )}
              </p>
              <blockquote className="flex gap-2 rounded-xl bg-sand-100 p-3 text-sm">
                <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden />
                <span data-testid="alert-sms">{a.sms}</span>
              </blockquote>
              <p className="text-xs text-muted">
                Delivery:{" "}
                {a.deliveries.length
                  ? a.deliveries.map((d) => `${d.channel.toUpperCase()} → ${d.to} (${d.mode === "simulated" ? "simulated — shown on this screen" : d.mode})`).join(" · ")
                  : "sending…"}
              </p>
            </div>
            <div className="flex flex-row gap-2 md:flex-col">
              <button className="btn-secondary py-2 text-sm" onClick={() => speak(a.voice, a.lang)}>
                <Volume2 className="h-4 w-4" aria-hidden /> Play voice message
              </button>
              {a.status === "active" && (
                <button className="btn bg-red-700 py-2 text-sm text-white hover:bg-red-800" onClick={() => acknowledgeAlert(a.id)} data-testid="ack">
                  <Check className="h-4 w-4" aria-hidden /> Acknowledge
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
