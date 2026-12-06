import { Moon, Sun } from "lucide-react";
import { setTheme, useTheme } from "../lib/theme";
import { useLang } from "../lib/i18n";

const LABEL = {
  dark: { en: "Dark mode", am: "ጨለማ ገጽታ", om: "Haala dukkanaa", ti: "ጸልማት ገጽ" },
  light: { en: "Light mode", am: "ብሩህ ገጽታ", om: "Haala ifaa", ti: "ብሩህ ገጽ" },
};

/** Round header button: switches between the pink and the chocolate theme. */
export default function ThemeToggle() {
  const theme = useTheme();
  const { tr } = useLang();
  const next = theme === "dark" ? "light" : "dark";
  const label = tr(LABEL[next]);
  return (
    <button
      onClick={() => setTheme(next)}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-paper/70 shadow-sm active:scale-[0.97]"
      aria-label={label}
      title={label}
      data-testid="theme-toggle"
    >
      {theme === "dark" ? <Sun className="h-5 w-5" aria-hidden /> : <Moon className="h-5 w-5" aria-hidden />}
    </button>
  );
}
