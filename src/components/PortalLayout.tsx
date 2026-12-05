import { Link, Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Info, UserPlus } from "lucide-react";
import { useProfile } from "../lib/voice";
import Logo from "./Logo";
import LangToggle from "./LangToggle";
import QuickExit from "./QuickExit";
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
        <span className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-[#ffc4da]" />
        <span className="absolute -right-20 top-[45%] h-80 w-80 rounded-full bg-white/70" />
        <span className="absolute bottom-[-6rem] left-1/3 h-64 w-64 rounded-[3rem] bg-[#ffb0cd] rotate-12" />
      </div>
      <header className="sticky top-0 z-20 border-b-2 border-ink bg-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] backdrop-blur-md backdrop-saturate-150">
        <div className="mx-auto flex max-w-3xl items-start justify-between gap-2 px-4 py-3">
          <Link to="/" aria-label={t("home")}>
            <Logo />
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <LangToggle />
            {profile ? (
              <Link
                to="/account"
                className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink bg-pink text-lg font-extrabold shadow-[0_3px_0_0_#1c1719] active:translate-y-[3px] active:shadow-none"
                aria-label={t("acct")}
                title={t("acct")}
                data-testid="account-chip"
              >
                {(profile.alias || "?").slice(0, 1).toUpperCase()}
              </Link>
            ) : (
              <Link
                to="/voice-setup"
                className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink bg-white/70 shadow-[0_3px_0_0_#1c1719] active:translate-y-[3px] active:shadow-none"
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
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t-2 border-ink bg-white/50 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-start gap-2 px-4 py-4 text-xs text-muted">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>
            {t("demoBanner")}{" "}
            <Link to="/privacy" className="font-bold text-ink underline">
              {t("privacyTitle")}
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
