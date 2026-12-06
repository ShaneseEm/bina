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
      <section className="card overflow-hidden" data-testid="voice-setup-cta">
        <div className="space-y-4 bg-red-700 p-6 text-white">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-line bg-red-600 shadow-sm">
            <Mic className="h-8 w-8" aria-hidden />
          </span>
          <h1 className="text-2xl font-bold">{tr(SOS.title)}</h1>
          <ol className="space-y-2">
            {SOS.steps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-paper text-sm font-bold text-red-800">{i + 1}</span>
                <span className="pt-0.5">{tr(step)}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="p-4">
          <Link to="/voice-setup" className="btn-primary w-full text-lg">
            <Mic className="h-5 w-5" aria-hidden /> {tr(SOS.setup)}
          </Link>
          <p className="mt-2 text-center text-sm text-muted">{tr(SOS.setupSub)}</p>
        </div>
      </section>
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
        <h1 className="text-2xl font-bold text-red-800">{tr(SOS.title)}</h1>
        <MicButton tone="red" busy={rec.busy || sending} level={rec.level} onClick={listen} label={t("vsSay")} testId="sos-mic" />
        <p className="flex items-center gap-2 text-lg font-bold text-ink" aria-live="polite">
          {sending && <Loader className="h-5 w-5 animate-spin" aria-hidden />}
          {sending ? t("alSent") + "…" : rec.phase === "starting" ? t("getReady") : rec.busy ? t("vsListening") : t("vsSay")}
        </p>
        <p className="max-w-md text-sm text-muted">{tr(SOS.how)}</p>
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

const SOS = {
  title: {
    en: "In danger? Tap and speak.",
    am: "አደጋ ላይ ነሽ? ተጫኚ እና ተናገሪ።",
    om: "Balaa keessa jirta? Tuqiitii dubbadhu.",
    ti: "ኣብ ሓደጋ ዲኺ? ጠውቂ እሞ ተዛረቢ።",
  },
  how: {
    en: "Bina recognises your secret word on this phone (your voice is never uploaded), then alerts the right help and your trusted people with your exact location.",
    am: "ቢና ሚስጥራዊ ቃልሽን በዚህ ስልክ ላይ ያውቀዋል (ድምፅሽ አይላክም)፣ ከዚያም ትክክለኛውን እርዳታ እና የምታምኛቸውን ሰዎች ከትክክለኛ አካባቢሽ ጋር ያሳውቃል።",
    om: "Bina jecha kee iccitii bilbila kana irratti ni beeka (sagaleen kee hin ergamu), achiis gargaarsa sirrii fi namoota amanattu bakka ati jirtu sirrii wajjin beeksisa.",
    ti: "ቢና ምስጢራዊ ቃልኪ ኣብዚ ስልኪ ይፈልጦ (ድምጽኺ ኣይለኣኽን)፡ ድሕሪኡ ንግቡእ ሓገዝን ንእተኣምንዮም ሰባትን ምስ ልክዕ ቦታኺ የፍልጥ።",
  },
  steps: [
    {
      en: "Tap the red microphone.",
      am: "ቀዩን ማይክሮፎን ተጫኚ።",
      om: "Maayikiroofoonii diimaa tuqi.",
      ti: "ነቲ ቀይሕ ማይክሮፎን ጠውቒ።",
    },
    {
      en: "Say your secret word: one for police, one for ambulance, one for emergency.",
      am: "ሚስጥራዊ ቃልሽን ተናገሪ፦ አንዱ ለፖሊስ፣ አንዱ ለአምቡላንስ፣ አንዱ ለአደጋ ጊዜ።",
      om: "Jecha kee iccitii dubbadhu: tokko poolisiif, tokko ambulaansiif, tokko balaa tasaaf.",
      ti: "ምስጢራዊ ቃልኪ ተዛረቢ፦ ሓደ ንፖሊስ፡ ሓደ ንኣምቡላንስ፡ ሓደ ንህጹጽ ሓደጋ።",
    },
    {
      en: "Bina recognises your voice and alerts help and your trusted people with your exact location.",
      am: "ቢና ድምፅሽን አውቆ እርዳታን የምታምኛቸውን ሰዎች ከትክክለኛ አካባቢሽ ጋር ያሳውቃል።",
      om: "Bina sagalee kee beekee gargaarsaa fi namoota amanattu bakka kee sirrii wajjin beeksisa.",
      ti: "ቢና ድምጽኺ ፈሊጡ ንሓገዝን ንእተኣምንዮም ሰባትን ምስ ልክዕ ቦታኺ የፍልጥ።",
    },
  ],
  setup: {
    en: "Set up my secret word",
    am: "ሚስጥራዊ ቃሌን አዘጋጅ",
    om: "Jecha koo iccitii qopheessi",
    ti: "ምስጢራዊ ቃለይ ኣዳሉ",
  },
  setupSub: {
    en: "Takes about 2 minutes. You only do it once.",
    am: "2 ደቂቃ ያህል ይወስዳል። አንድ ጊዜ ብቻ ነው።",
    om: "Daqiiqaa 2 qofa fudhata. Al tokko qofa.",
    ti: "ኣስታት 2 ደቒቕ ይወስድ። ሓንሳብ ጥራይ።",
  },
  call: {
    en: "Can't speak? Call directly",
    am: "መናገር አትችዪም? በቀጥታ ደውዪ",
    om: "Dubbachuu hin dandeessu? Kallattiin bilbili",
    ti: "ክትዛረቢ ኣይትኽእልን? ብቐጥታ ደውሊ",
  },
};
export { SOS };
