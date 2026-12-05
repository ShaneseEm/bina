import { Phone, Siren, ShieldAlert } from "lucide-react";
import { useLang } from "../lib/i18n";
import { EMERGENCY } from "../lib/data";
import BackLink from "../components/BackLink";
import VoiceSOS from "../components/VoiceSOS";

export default function Emergency() {
  const { t, tr } = useLang();
  return (
    <div className="space-y-5">
      <BackLink />
      <VoiceSOS />
      <section className="rounded-3xl bg-red-700 p-6 text-white">
        <Siren className="h-8 w-8" aria-hidden />
        <h1 className="mt-2 text-2xl font-bold">{t("emTitle")}</h1>
        <p className="mt-2 text-red-50">{t("emBody")}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {EMERGENCY.map((e) => (
            <a key={e.number} href={`tel:${e.number}`} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-red-800 hover:bg-red-50">
              <Phone className="h-6 w-6" aria-hidden />
              <span>
                <span className="block text-sm font-semibold">{tr(e.label)}</span>
                <span className="block text-2xl font-extrabold tracking-wide">{e.number}</span>
              </span>
            </a>
          ))}
        </div>
        <p className="mt-4 text-xs text-red-100">{t("emVerify")}</p>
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
