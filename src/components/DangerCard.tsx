import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Siren } from "lucide-react";
import { useLang } from "../lib/i18n";
import { loadProfile, match } from "../lib/voice";
import { raiseAlert } from "../lib/alerts";
import { useVoiceRecorder } from "./useVoice";
import MicButton from "./MicButton";

/**
 * Home-screen "In danger" card. The microphone records right here, matches her
 * registered safety word on-device, sends the alert, then shows its status.
 */
export default function DangerCard() {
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
    navigate("/emergency", { state: { alertId: a.id } });
  };

  const busy = rec.busy || sending;
  return (
    <div className={`rounded-3xl border-2 border-ink p-4 shadow-[4px_4px_0_0_#1c1719] backdrop-blur-xl ${busy ? "bg-red-200/80" : "bg-red-50/75"}`} data-testid="danger-card">
      <div className="flex items-center gap-4">
        <Link to="/emergency" className="flex flex-1 items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-ink bg-white text-red-700">
            <Siren className="h-6 w-6" aria-hidden />
          </span>
          <span className="flex-1">
            <span className="block text-xl font-extrabold text-red-900">{t("inDanger")}</span>
            <span className="block text-sm text-red-900/80" aria-live="polite">
              {sending ? `${t("alSent")}…` : rec.phase === "starting" ? t("getReady") : rec.busy ? t("vsListening") : t("dangerMicHint")}
            </span>
          </span>
        </Link>
        <MicButton size="sm" tone="red" busy={busy} level={rec.level} onClick={onMic} label={t("vsSay")} testId="home-mic" />
      </div>
      {note && !busy && (
        <p className="mt-3 rounded-2xl border-2 border-ink bg-white/90 p-2.5 text-sm font-semibold text-red-900" data-testid="home-mic-note">
          {note}
        </p>
      )}
    </div>
  );
}
