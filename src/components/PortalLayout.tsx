import { Link, Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { UserPlus } from "lucide-react";
import { useProfile } from "../lib/voice";
import Logo from "./Logo";
import LangToggle from "./LangToggle";
import QuickExit from "./QuickExit";
import SideNav from "./SideNav";
import ThemeToggle from "./ThemeToggle";
import SiteFooter from "./SiteFooter";
import { useLang } from "../lib/i18n";

export default function PortalLayout() {
  const { t } = useLang();
  const profile = useProfile();
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="relative flex min-h-[calc(100vh-34px)] flex-col">
      {/* flat decorative shapes behind the glass panels */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
        <span className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-[#ffc4da] dark:bg-[#4a2c24]" />
        <span className="absolute -right-20 top-[45%] h-80 w-80 rounded-full bg-paper/70 dark:bg-paper/40" />
        <span className="absolute bottom-[-6rem] left-1/3 h-64 w-64 rounded-[3rem] bg-[#ffb0cd] rotate-12 dark:bg-[#55302a]" />
      </div>
      <header className="sticky top-0 z-20 border-b border-line bg-paper/30 backdrop-blur-xl backdrop-saturate-150 dark:bg-paper/35">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 lg:max-w-[1440px] lg:px-10">
          <Link to="/" aria-label={t("home")} className="ml-1 rounded-xl pl-2 lg:ml-2">
            <Logo />
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <LangToggle />
            <ThemeToggle />
            {profile ? (
              <Link
                to="/account"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-pink text-lg font-bold shadow-sm active:scale-[0.97]"
                aria-label={t("acct")}
                title={t("acct")}
                data-testid="account-chip"
              >
                {(profile.alias || "?").slice(0, 1).toUpperCase()}
              </Link>
            ) : (
              <Link
                to="/voice-setup"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-paper/70 shadow-sm active:scale-[0.97]"
                aria-label={t("wlStart")}
                title={t("wlStart")}
                data-testid="signup-chip"
              >
                <UserPlus className="h-5 w-5" aria-hidden />
              </Link>
            )}
            <QuickExit compact />
          </div>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-3xl flex-1 items-start gap-8 px-4 lg:max-w-[1440px] lg:px-10">
        <SideNav />
        <main className={`w-full min-w-0 max-w-3xl flex-1 py-6 ${pathname === "/" ? "lg:max-w-none" : "lg:max-w-5xl"}`}>
          <Outlet />
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}
