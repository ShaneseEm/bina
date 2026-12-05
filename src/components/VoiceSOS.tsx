import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Mic, Phone, Settings2, Info, MessageSquareText, Volume2, CheckCircle2, ShieldCheck, Loader, MapPin, Users, Radio } from "lucide-react";
import { useLang } from "../lib/i18n";
import { ACTIONS, loadProfile, match } from "../lib/voice";
import { cancelAlert, raiseAlert, useAlerts } from "../lib/alerts";
import { useVoiceRecorder } from "./useVoice";
import MicButton from "./MicButton";

/**
 * "In danger" voice trigger. Starts listening as soon as she arrives from the
 * "In danger" button, recognises her safety word on-device, and immediately
 * raises an alert (SMS-style text + spoken voice message) to the matching
 * responder. "I'm safe" sends a cancellation follow-up.
 */
export default function VoiceSOS() {
  const { t, tr } = useLang();
  const profile = loadProfile();
  const alerts = useAlerts();
  const rec = useVoiceRecorder();
  const fromHome = (useLocation().state as { alertId?: string } | null)?.alertId ?? null;
  const [alertId, setAlertId] = useState<string | null>(fromHome);
  const [sending, setSending] = useState(false);
  const [fail, setFail] = useState<string | null>(null);
  const started = useRef(false);
  const alert = alerts.find((a) => a.id === alertId);

  const listen = async () => {
    if (!profile || rec.busy || sending) return;
    setFail(null);
    const r = await rec.record();
    if (!r.ok) return setFail(r.reason === "mic" ? t("vsMicBlocked") : t("vsTryAgain"));
    const m = match(r.features, profile);
    if (m.index === null) return setFail(t("vsTryAgain"));
    setSending(true);
    const a = await raiseAlert(profile.words[m.index].action, profile);
    setAlertId(a.id);
    setSending(false);
  };

  useEffect(() => {
    if (started.current || !profile || fromHome) return;
    started.current = true;
    listen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!profile)
    return (
      <Link to="/voice-setup" className="card flex items-center gap-4 p-4 hover:border-plum-300" data-testid="voice-setup-cta">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-plum-100 text-plum-800">
          <Mic className="h-6 w-6" aria-hidden />
        </span>
        <span className="flex-1">
          <span className="block font-bold text-ink">{t("vsSetupCta")}</span>
          <span className="block text-sm text-muted">{t("vsSub")}</span>
        </span>
      </Link>
    );

  const footer = (
    <div className="flex justify-end border-t border-sand-200 px-4 py-2">
      <Link to="/voice-setup" className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum-700 hover:underline">
        <Settings2 className="h-4 w-4" aria-hidden /> {t("vsManage")}
      </Link>
    </div>
  );

  if (alert) {
    const real = alert.deliveries.some((d) => d.mode === "sent");
    const num = ACTIONS[alert.action].number;
    const safe = alert.status === "false_alarm";
    return (
      <section className="card overflow-hidden" data-testid="voice-sos">
        <div className={`space-y-3 p-5 text-white ${safe ? "bg-emerald-700" : "bg-red-700"}`}>
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-white/80">
            {safe ? <ShieldCheck className="h-4 w-4" aria-hidden /> : <CheckCircle2 className="h-4 w-4" aria-hidden />}
            {safe ? t("alCancelled") : t("alSent")}
          </p>
          <p className="text-2xl font-bold" data-testid="sos-target">
            {t("alTo")}: {tr(ACTIONS[alert.action])}
          </p>
          <p className="flex items-center gap-1.5 text-sm text-white/90">
            <MessageSquareText className="h-4 w-4" aria-hidden /> <Volume2 className="h-4 w-4" aria-hidden /> {t("alSmsVoice")}
          </p>
          <p className="flex items-start gap-1.5 text-sm font-semibold" data-testid="sos-location" aria-live="polite">
            {alert.locating ? <Loader className="mt-0.5 h-4 w-4 shrink-0 animate-spin" aria-hidden /> : <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
            {alert.locating ? t("alLocating") : alert.fix ? (alert.desk ? `${t("alLocated")} ${alert.desk}` : t("alNational")) : t("alNoLoc")}
          </p>
          {alert.fix && alert.status !== "false_alarm" && (
            <p className="flex items-start gap-1.5 text-sm" data-testid="sos-live">
              <Radio className="mt-0.5 h-4 w-4 shrink-0 animate-pulse" aria-hidden />
              <span>
                {t("alLive")} <span className="font-mono">±{alert.fix.accuracy} m</span>
                {alert.updates?.length ? ` · ${t("alLiveUpd")}: ${alert.updates.length}` : ""}
              </span>
            </p>
          )}
          {alert.contacts?.length > 0 && (
            <p className="flex items-start gap-1.5 text-sm font-semibold" data-testid="sos-contacts">
              <Users className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {t("alAlsoContacts")}: {alert.contacts.join(", ")}
            </p>
          )}
          {!safe && (
            <p className="rounded-xl bg-white/15 p-3 text-sm font-semibold" data-testid="sos-ack" aria-live="polite">
              {alert.status === "acknowledged" ? t("alAck") : t("alWaiting")}
            </p>
          )}
        </div>
        <div className="space-y-3 p-4">
          <blockquote className="rounded-xl bg-sand-100 p-3 text-sm text-ink" data-testid="sos-message">
            {alert.sms}
          </blockquote>
          <p className="flex items-start gap-2 text-xs text-muted">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> {real ? t("alRealSent") : t("alSimNote")}
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {num && (
              <a href={`tel:${num}`} className="btn-primary">
                <Phone className="h-5 w-5" aria-hidden /> {t("vsCallNow")} {num}
              </a>
            )}
            {!safe && (
              <button className="btn-secondary" onClick={() => cancelAlert(alert, profile)} data-testid="sos-safe">
                <ShieldCheck className="h-5 w-5" aria-hidden /> {t("alSafe")}
              </button>
            )}
            <button className="btn-ghost" onClick={() => { setAlertId(null); listen(); }}>
              <Mic className="h-5 w-5" aria-hidden /> {t("alAnother")}
            </button>
          </div>
        </div>
        {footer}
      </section>
    );
  }

  return (
    <section className="card overflow-hidden" data-testid="voice-sos">
      <div className="flex flex-col items-center gap-3 p-6 text-center">
        <MicButton tone="red" busy={rec.busy || sending} level={rec.level} onClick={listen} label={t("vsSay")} testId="sos-mic" />
        <p className="flex items-center gap-2 text-lg font-bold text-ink" aria-live="polite">
          {sending && <Loader className="h-5 w-5 animate-spin" aria-hidden />}
          {sending ? t("alSent") + "…" : rec.phase === "starting" ? t("getReady") : rec.busy ? t("vsListening") : t("vsSay")}
        </p>
        {fail && !rec.busy && (
          <p className="text-sm text-muted" data-testid="sos-fail">
            {fail}
          </p>
        )}
      </div>
      {footer}
    </section>
  );
}
