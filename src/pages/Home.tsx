import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, KeyRound, MessageCircleHeart, ShieldCheck, Smartphone, LifeBuoy, FileWarning } from "lucide-react";
import { useLang } from "../lib/i18n";
import { SERVICES } from "../lib/data";
import ServiceIcon, { serviceTint } from "../components/ServiceIcon";
import DangerCard from "../components/DangerCard";
import AskSera from "../components/AskSera";
import Welcome, { needsWelcome } from "../components/Welcome";
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useProfile } from "../lib/voice";
import { RT } from "../lib/report-text";
import AreaNotices from "../components/AreaNotices";
import Tour from "../components/Tour";

export default function Home() {
  const { t, tr } = useLang();
  const profile = useProfile();
  const signedOut = !!(useLocation().state as { signedOut?: boolean } | null)?.signedOut;
  const [welcome, setWelcome] = useState(needsWelcome);
  if (welcome || (signedOut && !profile && needsWelcome())) return <Welcome onSkip={() => setWelcome(false)} />;
  return (
    <div className="space-y-6 pb-16">
      <AskSera />
      <Tour />
      {profile?.alias && (
        <p className="text-lg font-bold" data-testid="hello">
          {t("hello").replace("{name}", profile.alias)}
        </p>
      )}
      <AreaNotices />
      <section className="card p-6 sm:p-8">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-line bg-pink px-3 py-1 text-sm font-bold">
          <ShieldCheck className="h-4 w-4" aria-hidden /> {t("free")}
        </p>
        <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">{t("heroTitle")}</h1>
        <p className="mt-3 max-w-2xl text-lg">{t("heroBody")}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Link to="/help" className="btn-primary justify-between px-5 py-4 text-left" data-tour="help">
            <span className="flex items-center gap-3">
              <LifeBuoy className="h-8 w-8 shrink-0" aria-hidden />
              <span>
                <span className="block text-xl font-bold">{t("needHelp")}</span>
                <span className="block text-sm font-semibold">{t("needHelpSub")}</span>
              </span>
            </span>
            <ArrowRight className="h-6 w-6 shrink-0" aria-hidden />
          </Link>
          <Link to="/report" className="btn-secondary justify-between px-5 py-4 text-left" data-testid="home-report">
            <span className="flex items-center gap-3">
              <FileWarning className="h-8 w-8 shrink-0" aria-hidden />
              <span>
                <span className="block text-lg font-bold">{tr(RT.title)}</span>
                <span className="block text-sm font-semibold text-muted">{tr(RT.sub)}</span>
              </span>
            </span>
            <ArrowRight className="h-6 w-6 shrink-0" aria-hidden />
          </Link>
          <Link to="/status" data-tour="status" className="btn-secondary justify-between px-5 py-4 text-left sm:col-span-2 xl:col-span-1">
            <span className="flex items-center gap-3">
              <KeyRound className="h-8 w-8 shrink-0" aria-hidden />
              <span>
                <span className="block text-lg font-bold">{t("checkStatus")}</span>
                <span className="block text-sm font-semibold text-muted">{t("checkStatusSub")}</span>
              </span>
            </span>
            <ArrowRight className="h-6 w-6 shrink-0" aria-hidden />
          </Link>
        </div>
      </section>

      <DangerCard />

      <section>
        <h2 className="mb-3 text-xl font-bold">{t("supportTypes")}</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {SERVICES.map((s) => (
            <Link key={s} to={`/help?service=${s}`} className="card flex flex-col gap-3 p-4 transition-transform hover:-translate-y-0.5 active:scale-[0.98]">
              <span className={`flex h-12 w-12 items-center justify-center rounded-2xl border border-line ${serviceTint[s]}`}>
                <ServiceIcon service={s} className="h-6 w-6" />
              </span>
              <span>
                <span className="block text-lg font-bold">{t(`svc_${s}`)}</span>
                <span className="block text-sm text-muted">{t(`svc_${s}_d`)}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:hidden">
        {[
          { to: "/learn", icon: BookOpen, title: t("learnTitle"), sub: t("learnSub") },
          { to: "/assistant", icon: MessageCircleHeart, title: t("assistantTitle"), sub: t("assistantSub") },
          { to: "/privacy", icon: ShieldCheck, title: t("privacyTitle"), sub: t("privacySub") },
          { to: "/ussd", icon: Smartphone, title: t("basicPhone"), sub: t("basicPhoneSub") },
        ].map(({ to, icon: Icon, title, sub }) => (
          <Link key={to} to={to} className="card flex items-center gap-3 p-4 transition-transform hover:-translate-y-0.5 active:scale-[0.98]">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-line bg-pink">
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            <span className="flex-1">
              <span className="block font-bold">{title}</span>
              <span className="block text-sm text-muted">{sub}</span>
            </span>
            <ArrowRight className="h-5 w-5" aria-hidden />
          </Link>
        ))}
      </section>
    </div>
  );
}
