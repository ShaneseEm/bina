import { Link } from "react-router-dom";
import { Compass, Info, Phone } from "lucide-react";
import { useLang } from "../lib/i18n";
import { EMERGENCY } from "../lib/data";
import { RT } from "../lib/report-text";
import { startTour } from "./Tour";
import Logo from "./Logo";

const F = {
  about: {
    en: "Free, private support for women and girls in Ethiopia. Ask for help, report what happened, or raise an alert with your voice.",
    am: "በኢትዮጵያ ላሉ ሴቶችና ልጃገረዶች ነፃ እና ሚስጥራዊ ድጋፍ። እርዳታ ጠይቂ፣ የደረሰብሽን ሪፖርት አድርጊ ወይም በድምፅሽ ማንቂያ ላኪ።",
    om: "Dubartootaa fi shamarran Itoophiyaaf deeggarsa bilisaa fi iccitii. Gargaarsa gaafadhu, waan si irra gahe gabaasi, ykn sagalee keetiin akeekkachiisa ergi.",
    ti: "ንደቂ ኣንስትዮን ኣዋልድን ኢትዮጵያ ናጻን ምስጢራውን ደገፍ። ሓገዝ ሕተቲ፡ ዘጋጠመኪ ሕበሪ፡ ወይ ብድምጽኺ መጠንቀቕታ ስደዲ።",
  },
  getHelp: { en: "Get help", am: "እርዳታ ያግኙ", om: "Gargaarsa argadhu", ti: "ሓገዝ ርኸቢ" },
  learn: { en: "Learn & privacy", am: "ይማሩ እና ግላዊነት", om: "Barumsaa fi iccitii", ti: "ተማሃሪ ብሕትውናን" },
  emergency: { en: "Emergency numbers", am: "የአደጋ ጊዜ ቁጥሮች", om: "Lakkoofsota balaa tasaa", ti: "ቁጽርታት ህጹጽ ሓደጋ" },
  tour: { en: "Show me around", am: "አስጎብኚኝ", om: "Naannoo na agarsiisi", ti: "ኣርእየኒ" },
  rights: {
    en: "© 2026 Bina. Never sold, never advertised against.",
    am: "© 2026 ቢና። መረጃሽ አይሸጥም፣ ለማስታወቂያ አይውልም።",
    om: "© 2026 Bina. Hin gurguramu, beeksisaaf hin oolu.",
    ti: "© 2026 ቢና። ኣይሽየጥን፡ ንመወዓውዒ ኣይውዕልን።",
  },
};

/** Site footer: about + tour, link columns, emergency numbers, legal line. */
export default function SiteFooter() {
  const { t, tr } = useLang();
  const col = (title: string, links: { to: string; label: string }[]) => (
    <nav aria-label={title}>
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      <ul className="mt-3 space-y-2">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="text-sm text-muted transition-colors hover:text-ink hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <footer className="mt-10 border-t border-line bg-paper/30 backdrop-blur-xl" data-testid="site-footer">
      <div className="mx-auto grid max-w-3xl gap-8 px-4 py-10 sm:grid-cols-2 lg:max-w-[1440px] lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-10">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted">{tr(F.about)}</p>
          <button onClick={startTour} className="btn-secondary mt-4 px-3 py-2 text-sm" data-testid="footer-tour">
            <Compass className="h-4 w-4" aria-hidden /> {tr(F.tour)}
          </button>
        </div>
        {col(tr(F.getHelp), [
          { to: "/help", label: t("needHelp") },
          { to: "/report", label: tr(RT.title) },
          { to: "/status", label: t("checkStatus") },
          { to: "/emergency", label: t("inDanger") },
        ])}
        {col(tr(F.learn), [
          { to: "/learn", label: t("learnTitle") },
          { to: "/assistant", label: t("assistantTitle") },
          { to: "/privacy", label: t("privacyTitle") },
          { to: "/ussd", label: t("basicPhone") },
        ])}
        <div>
          <h2 className="text-sm font-semibold text-ink">{tr(F.emergency)}</h2>
          <ul className="mt-3 space-y-2">
            {EMERGENCY.map((e) => (
              <li key={e.number}>
                <a href={`tel:${e.number}`} className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
                  <Phone className="h-3.5 w-3.5 text-red-700" aria-hidden />
                  {tr(e.label)} <span className="font-semibold text-ink">{e.number}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-3xl flex-col gap-2 px-4 py-4 pb-20 text-xs text-muted sm:pb-4 md:flex-row md:items-center md:justify-between lg:max-w-[1440px] lg:px-10">
          <p className="flex items-start gap-2">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> {t("demoBanner")}
          </p>
          <p className="shrink-0">{tr(F.rights)}</p>
        </div>
      </div>
    </footer>
  );
}
