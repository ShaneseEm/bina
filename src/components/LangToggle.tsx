import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Languages } from "lucide-react";
import { LANGS, useLang } from "../lib/i18n";

/** Compact language picker: Amharic, Afaan Oromoo, Tigrinya, English. */
export default function LangToggle() {
  const { uiLang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const cur = LANGS.find((l) => l.id === uiLang)!;
  return (
    <div className="relative" ref={box}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Language"
        className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-ink bg-white/70 px-3 py-2 text-sm font-extrabold text-ink shadow-[0_3px_0_0_#1c1719] backdrop-blur active:translate-y-[3px] active:shadow-none"
        data-testid="lang-toggle"
      >
        <Languages className="h-4 w-4" aria-hidden />
        {cur.label}
        <ChevronDown className="h-4 w-4" aria-hidden />
      </button>
      {open && (
        <ul role="listbox" aria-label="Language" className="card absolute right-0 z-50 mt-2 w-52 space-y-1 p-2">
          {LANGS.map((l) => (
            <li key={l.id}>
              <button
                role="option"
                aria-selected={uiLang === l.id}
                onClick={() => {
                  setLang(l.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left font-bold ${uiLang === l.id ? "bg-pink" : "hover:bg-white/80"}`}
                data-testid={`lang-${l.id}`}
              >
                {l.label}
                {uiLang === l.id && <Check className="h-4 w-4" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
