import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { BookOpen, FileWarning, Home, KeyRound, LifeBuoy, MessageCircleHeart, ShieldCheck, Smartphone, UserRound } from "lucide-react";
import type { ComponentType } from "react";
import { useLang } from "../lib/i18n";
import { RT } from "../lib/report-text";
import { loadProfile, match, useProfile } from "../lib/voice";
import { raiseAlert } from "../lib/alerts";
import { useVoiceRecorder } from "./useVoice";
import MicButton from "./MicButton";

type Item = { to: string; icon: ComponentType<{ className?: string }>; label: string };

/** Left sidebar on wide screens (lg+). On phones the same links stay as cards on the home page. */
export default function SideNav() {
  const { t, tr } = useLang();
  const profile = useProfile();

  const main: Item[] = [
    { to: "/", icon: Home, label: t("home") },
    { to: "/help", icon: LifeBuoy, label: t("needHelp") },
    { to: "/report", icon: FileWarning, label: tr(RT.title) },
    { to: "/status", icon: KeyRound, label: t("checkStatus") },
  ];
  const more: Item[] = [
    { to: "/learn", icon: BookOpen, label: t("learnTitle") },
    { to: "/assistant", icon: MessageCircleHeart, label: t("assistantTitle") },
    { to: "/privacy", icon: ShieldCheck, label: t("privacyTitle") },
    { to: "/ussd", icon: Smartphone, label: t("basicPhone") },
    ...(profile ? [{ to: "/account", icon: UserRound, label: t("acct") }] : []),
  ];

  const link = ({ to, icon: Icon, label }: Item) => (
    <NavLink
      key={to}
      to={to}
      end={to === "/"}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-2xl border px-3 py-2 transition-colors ${
          isActive ? "border-transparent bg-pink shadow-sm" : "border-transparent hover:bg-paper/60"
        }`
      }
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-line bg-paper">
        <Icon className="h-4 w-4" aria-hidden />
      </span>
      <span className="min-w-0 text-sm font-bold leading-snug">{label}</span>
    </NavLink>
  );

  return (
    <nav aria-label="Bina" className="sticky top-[5.5rem] hidden max-h-[calc(100vh-6rem)] w-60 shrink-0 overflow-y-auto py-6 lg:block" data-testid="side-nav">
      <div className="card space-y-1 p-3">{main.map(link)}</div>
      <div className="card mt-3 space-y-1 p-3">{more.map(link)}</div>
      <SideSOS />
    </nav>
  );
}

/**
 * Red "In danger" box in the sidebar: tap the microphone and say the secret word.
 * Same as the home-screen card: on-device recognition, then the alert is sent
 * with her location and the emergency page shows its live status.
 */
function SideSOS() {
  const { t } = useLang();
  const navigate = useNavigate();
  const rec = useVoiceRecorder();
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const onMic = async () => {
    const profile = loadProfile();
    if (!profile) return navigate("/voice-setup");
    setNote(null);
    const r = await rec.record();
    if (!r.ok) return setNote(r.reason === "mic" ? t("vsMicBlocked") : t("homeTryAgain"));
    const m = match(r.features, profile);
    if (m.index === null) return setNote(t("homeTryAgain"));
    setSending(true);
    const a = await raiseAlert(profile.words[m.index].action, profile);
    setSending(false);
    navigate("/emergency", { state: { alertId: a.id } });
  };

  const busy = rec.busy || sending;
  return (
    <div className="mt-3 rounded-2xl border border-line bg-red-600 p-3 text-white shadow-sm" data-testid="side-sos">
      <div className="flex items-center gap-3">
        <MicButton size="sm" tone="red" busy={busy} level={rec.level} onClick={onMic} label={t("vsSay")} testId="side-mic" />
        <span className="min-w-0">
          <span className="block text-sm font-bold">{t("inDanger")}</span>
          <span className="block text-xs leading-snug text-white/90" aria-live="polite">
            {sending ? `${t("alSent")}…` : rec.phase === "starting" ? t("getReady") : rec.busy ? t("vsListening") : t("dangerMicHint")}
          </span>
        </span>
      </div>
      {note && !busy && <p className="mt-2 rounded-xl bg-white/15 p-2 text-xs font-semibold" data-testid="side-mic-note">{note}</p>}
    </div>
  );
}
