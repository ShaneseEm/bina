import { useEffect, useRef } from "react";
import { LogOut } from "lucide-react";
import { useLang } from "../lib/i18n";

export function quickExit() {
  try {
    sessionStorage.clear();
  } catch {
    /* ignore */
  }
  // replace() so the Back button does not return here.
  window.location.replace("https://www.google.com/search?q=weather+addis+ababa");
}

/** Large exit button + double-Esc shortcut. */
export default function QuickExit({ compact = false }: { compact?: boolean }) {
  const { t } = useLang();
  const last = useRef(0);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const now = Date.now();
      if (now - last.current < 800) quickExit();
      last.current = now;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <button
      onClick={quickExit}
      title={t("quickExitHint")}
      className={`inline-flex items-center gap-1.5 rounded-2xl border-2 border-ink bg-red-600 font-extrabold text-white shadow-[0_3px_0_0_#1c1719] hover:bg-red-700 active:translate-y-[3px] active:shadow-none ${compact ? "px-3 py-2 text-sm" : "px-4 py-2.5"}`}
    >
      <LogOut className="h-4 w-4" aria-hidden />
      {t("quickExit")}
    </button>
  );
}
