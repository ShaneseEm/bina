import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Mic, ShieldCheck, Lock, Siren, Ambulance, Flame, Check } from "lucide-react";
import { LANGS, useLang } from "../lib/i18n";
import { loadProfile } from "../lib/voice";
import RegGuide from "./RegGuide";

const KEY = "sera.welcomed";
export const needsWelcome = () => !localStorage.getItem(KEY) && !loadProfile();
const markWelcomed = () => localStorage.setItem(KEY, "1");

const EXAMPLES = [
  { k: "wlEx1", icon: Siren },
  { k: "wlEx2", icon: Ambulance },
  { k: "wlEx3", icon: Flame },
] as const;

/** First screen of the app: pick a language, then register 3 safety words (or skip). */
export default function Welcome({ onSkip }: { onSkip: () => void }) {
  const { t, uiLang, setLang } = useLang();
  const navigate = useNavigate();
  // Hide the desktop sidebar while she is on the welcome / sign-up screen.
  useEffect(() => {
    document.documentElement.dataset.welcome = "1";
    return () => void delete document.documentElement.dataset.welcome;
  }, []);
  return (
    <div className="mx-auto max-w-3xl space-y-5" data-testid="welcome">
      <RegGuide screen="welcome" />
      <div className="grid grid-cols-2 gap-3" data-tour="langs">
        {LANGS.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setLang(id)}
            aria-pressed={uiLang === id}
            className={`btn py-4 text-lg ${uiLang === id ? "bg-pink-strong" : "bg-paper/70 backdrop-blur hover:bg-paper"}`}
            data-testid={`welcome-lang-${id}`}
          >
            {uiLang === id && <Check className="h-5 w-5 shrink-0" aria-hidden />}
            {label}
          </button>
        ))}
      </div>

      <section className="card p-6">
        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-line bg-red-600 text-white shadow-sm">
          <Mic className="h-8 w-8" aria-hidden />
        </span>
        <h1 className="mt-4 text-3xl font-bold leading-tight">{t("wlTitle")}</h1>
        <p className="mt-2 text-lg">{t("wlBody")}</p>
        <ul className="mt-5 space-y-2.5">
          {EXAMPLES.map(({ k, icon: Icon }) => (
            <li key={k} className="flex items-center gap-3 rounded-2xl border border-line bg-paper/70 px-4 py-3 text-lg font-bold">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-pink">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              {t(k)}
            </li>
          ))}
        </ul>
        <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-muted">
          <Lock className="h-4 w-4" aria-hidden /> {t("wlTime")}
        </p>
      </section>

      <button
        className="btn-primary w-full py-4 text-lg"
        onClick={() => {
          markWelcomed();
          navigate("/voice-setup");
        }}
        data-testid="welcome-register"
      >
        <ShieldCheck className="h-6 w-6" aria-hidden /> {t("wlStart")}
      </button>
      <button
        className="btn-ghost w-full"
        onClick={() => {
          markWelcomed();
          onSkip();
        }}
        data-testid="welcome-skip"
      >
        {t("wlSkip")}
      </button>
    </div>
  );
}
