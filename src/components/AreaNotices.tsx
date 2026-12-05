import { useSyncExternalStore } from "react";
import { Megaphone, Phone } from "lucide-react";
import { useLang } from "../lib/i18n";
import { RT } from "../lib/report-text";
import { useProfile } from "../lib/voice";
import { markNoticeSeen, seenNotices, useWarnings } from "../lib/warnings";

const sub = (cb: () => void) => {
  window.addEventListener("sera:warnings", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("sera:warnings", cb);
    window.removeEventListener("storage", cb);
  };
};
let seenCache = "";
const seenSnap = () => {
  const v = JSON.stringify(seenNotices());
  if (v !== seenCache) seenCache = v;
  return seenCache;
};

/** Area safety notices for the signed-in woman's region (if she keeps notices on). */
export default function AreaNotices() {
  const { tr, uiLang } = useLang();
  const profile = useProfile();
  const warnings = useWarnings();
  const seen: string[] = JSON.parse(useSyncExternalStore(sub, seenSnap, seenSnap));
  if (!profile || profile.notices === false) return null;
  const mine = warnings.filter((w) => w.status === "sent" && w.region === profile.region && !seen.includes(w.id));
  if (!mine.length) return null;
  return (
    <div className="space-y-2">
      {mine.slice(0, 2).map((w) => (
        <section key={w.id} className="card space-y-2 border-red-800 p-4" data-testid="area-notice" role="status">
          <p className="flex items-center gap-2 font-extrabold">
            <Megaphone className="h-5 w-5" aria-hidden /> {tr(RT.noticeTitle)} · {w.place}
          </p>
          <p className="text-sm">{w.text[uiLang]}</p>
          <div className="flex flex-wrap gap-2">
            <a href="tel:991" className="btn-secondary py-2 text-sm">
              <Phone className="h-4 w-4" aria-hidden /> 991
            </a>
            <button className="btn-ghost py-2 text-sm" onClick={() => markNoticeSeen(w.id)} data-testid="notice-ok">
              {tr(RT.noticeOk)}
            </button>
          </div>
        </section>
      ))}
    </div>
  );
}
