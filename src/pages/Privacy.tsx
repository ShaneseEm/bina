import { useState } from "react";
import { EyeOff, Handshake, Ban, TriangleAlert, History, Trash2, CheckCircle2 } from "lucide-react";
import { useLang } from "../lib/i18n";
import { deleteAllDemoData } from "../lib/store";
import BackLink from "../components/BackLink";

export default function Privacy() {
  const { t } = useLang();
  const [done, setDone] = useState(false);
  const items = [
    { icon: EyeOff, title: t("pv1t"), body: t("pv1") },
    { icon: Handshake, title: t("pv2t"), body: t("pv2") },
    { icon: Ban, title: t("pv3t"), body: t("pv3") },
    { icon: History, title: t("pv5t"), body: t("pv5") },
    { icon: TriangleAlert, title: t("pv4t"), body: t("pv4"), warn: true },
  ];
  return (
    <div className="space-y-5">
      <BackLink />
      <h1 className="text-2xl font-bold text-plum-900">{t("privacyTitle")}</h1>
      <div className="space-y-3">
        {items.map(({ icon: Icon, title, body, warn }) => (
          <div key={title} className={`card flex gap-3 p-4 ${warn ? "border-amber-300 bg-amber-50" : ""}`}>
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${warn ? "text-amber-700" : "text-plum-600"}`} aria-hidden />
            <div>
              <h2 className="font-bold text-ink">{title}</h2>
              <p className="mt-1 text-sm text-muted">{body}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="card p-4">
        {done ? (
          <p className="flex items-center gap-2 font-semibold text-emerald-800">
            <CheckCircle2 className="h-5 w-5" aria-hidden /> {t("deletedAll")}
          </p>
        ) : (
          <button
            className="btn border border-red-200 bg-paper text-red-800 hover:bg-red-50"
            onClick={() => {
              if (confirm(t("deleteDemoConfirm"))) {
                deleteAllDemoData();
                setDone(true);
              }
            }}
          >
            <Trash2 className="h-4 w-4" aria-hidden /> {t("deleteDemo")}
          </button>
        )}
      </div>
    </div>
  );
}
