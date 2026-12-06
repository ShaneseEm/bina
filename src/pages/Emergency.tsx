import { Phone, ShieldAlert } from "lucide-react";
import { useLang } from "../lib/i18n";
import { EMERGENCY } from "../lib/data";
import BackLink from "../components/BackLink";
import VoiceSOS, { SOS } from "../components/VoiceSOS";

export default function Emergency() {
  const { t, tr } = useLang();
  return (
    <div className="space-y-5">
      <BackLink />
      <VoiceSOS />
      <section className="card p-5" data-testid="em-numbers">
        <h2 className="flex items-center gap-2 text-lg font-bold text-red-800">
          <Phone className="h-5 w-5" aria-hidden /> {tr(SOS.call)}
        </h2>
        <p className="mt-1 text-sm text-muted">{t("emBody")}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {EMERGENCY.map((e) => (
            <a key={e.number} href={`tel:${e.number}`} className="flex items-center gap-3 rounded-2xl border border-line bg-red-600 px-4 py-2.5 text-white shadow-sm hover:bg-red-700 active:scale-[0.97]">
              <Phone className="h-5 w-5" aria-hidden />
              <span>
                <span className="block text-xs font-semibold text-white/90">{tr(e.label)}</span>
                <span className="block text-xl font-bold tracking-wide">{e.number}</span>
              </span>
            </a>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">{t("emVerify")}</p>
      </section>
      <section className="card p-5">
        <h2 className="flex items-center gap-2 text-lg font-bold text-plum-900">
          <ShieldAlert className="h-5 w-5" aria-hidden /> {t("emTips")}
        </h2>
        <ul className="mt-3 space-y-3">
          {(["emTip1", "emTip2", "emTip3", "emTip4"] as const).map((k, i) => (
            <li key={k} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-plum-100 text-xs font-bold text-plum-800">{i + 1}</span>
              <span>{t(k)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
