import { Link } from "react-router-dom";
import { AlertTriangle, Heart, LifeBuoy } from "lucide-react";
import { useLang } from "../lib/i18n";
import { FORMS, SIGNS, TRUTHS } from "../lib/content";
import BackLink from "../components/BackLink";

export default function Learn() {
  const { t, lang } = useLang();
  return (
    <div className="space-y-6">
      <BackLink />
      <header>
        <h1 className="text-2xl font-bold text-plum-900">{t("learnTitle")}</h1>
        <p className="mt-2 text-lg text-ink">{t("learnIntro")}</p>
      </header>
      <section>
        <h2 className="mb-3 text-lg font-bold text-plum-900">{t("formsTitle")}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {FORMS.map((f) => (
            <details key={f.id} className="card group p-4 open:border-plum-300" open={f.id === "physical"}>
              <summary className="cursor-pointer list-none font-bold text-ink marker:hidden">
                <span className="flex items-center justify-between gap-2">
                  {f.title[lang]}
                  <span className="text-plum-500 transition-transform group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-2 text-sm text-muted">{f.body[lang]}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="card p-5">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-plum-900">
          <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden /> {t("signsTitle")}
        </h2>
        <ul className="space-y-2">
          {SIGNS.map((s) => (
            <li key={s.en} className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
              {s[lang]}
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-2xl bg-plum-50 p-5">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-plum-900">
          <Heart className="h-5 w-5 text-plum-600" aria-hidden /> {t("rightsTitle")}
        </h2>
        <ul className="space-y-2 font-medium text-plum-950">
          {TRUTHS.map((s) => (
            <li key={s.en}>{s[lang]}</li>
          ))}
        </ul>
        <Link to="/help" className="btn-primary mt-4">
          <LifeBuoy className="h-5 w-5" aria-hidden /> {t("needHelp")}
        </Link>
      </section>
    </div>
  );
}
