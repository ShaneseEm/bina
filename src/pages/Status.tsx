import { useEffect, useState, type FormEvent } from "react";
import { useLocation } from "react-router-dom";
import { KeyRound, MessageSquareText, ShieldCheck, Trash2, EyeOff, Radio, CheckCircle2 } from "lucide-react";
import { useLang } from "../lib/i18n";
import { providerById, regionName } from "../lib/data";
import { deleteReferral, grantConsent, useReferrals } from "../lib/store";
import BackLink from "../components/BackLink";
import StatusTrack from "../components/StatusTrack";
import ServiceIcon, { serviceTint } from "../components/ServiceIcon";

const SESSION = "sera.session";

export default function Status() {
  const { t, lang, uiLang } = useLang();
  const loc = useLocation();
  const all = useReferrals();
  const initial = (loc.state as { ref?: string; pin?: string } | null) ?? JSON.parse(sessionStorage.getItem(SESSION) || "null") ?? {};
  const [ref, setRef] = useState(initial.ref ?? "");
  const [pin, setPin] = useState(initial.pin ?? "");
  const [open, setOpen] = useState<{ ref: string; pin: string } | null>(initial.ref && initial.pin ? { ref: initial.ref, pin: initial.pin } : null);
  const [error, setError] = useState(false);
  const [deleted, setDeleted] = useState(false);

  useEffect(() => {
    if (open) sessionStorage.setItem(SESSION, JSON.stringify(open));
    else sessionStorage.removeItem(SESSION);
  }, [open]);

  const r = open ? all.find((x) => x.ref === open.ref && x.pin === open.pin) : undefined;
  const fmt = (ms: number) => new Date(ms).toLocaleString(lang === "am" ? "am-ET" : "en-GB", { dateStyle: "medium", timeStyle: "short" });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const norm = { ref: ref.trim().toUpperCase().replace(/\s+/g, ""), pin: pin.trim() };
    const found = all.some((x) => x.ref === norm.ref && x.pin === norm.pin);
    setError(!found);
    setDeleted(false);
    if (found) setOpen(norm);
  };

  if (deleted)
    return (
      <div className="space-y-4">
        <BackLink />
        <p className="card flex items-center gap-2 p-5 font-semibold text-emerald-800">
          <CheckCircle2 className="h-5 w-5" aria-hidden /> {t("deleted")}
        </p>
      </div>
    );

  if (!r)
    return (
      <div className="space-y-5">
        <BackLink />
        <header>
          <h1 className="text-2xl font-bold text-plum-900">{t("statusTitle")}</h1>
          <p className="mt-1 text-muted">{t("statusHint")}</p>
        </header>
        <form onSubmit={submit} className="card space-y-4 p-5">
          <div>
            <label className="label" htmlFor="ref">
              {t("refLabel")}
            </label>
            <input id="ref" className="input font-mono uppercase tracking-wider" placeholder="SR-XXXX-00" value={ref} onChange={(e) => setRef(e.target.value)} autoComplete="off" />
          </div>
          <div>
            <label className="label" htmlFor="pin">
              {t("pinLabel")}
            </label>
            <input
              id="pin"
              className="input font-mono tracking-[0.4em]"
              inputMode="numeric"
              maxLength={4}
              type="password"
              placeholder="••••"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
              autoComplete="off"
            />
          </div>
          {error && <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800">{t("notFound")}</p>}
          <button className="btn-primary w-full py-3.5" disabled={!ref || pin.length !== 4}>
            <KeyRound className="h-5 w-5" aria-hidden /> {t("lookUp")}
          </button>
        </form>
      </div>
    );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <BackLink />
        <button onClick={() => setOpen(null)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum-700 hover:underline">
          <EyeOff className="h-4 w-4" aria-hidden /> {t("lockAgain")}
        </button>
      </div>
      <section className="rounded-3xl bg-plum-800 p-5 text-white">
        <p className="text-sm text-plum-200">{t("refLabel")}</p>
        <p className="font-mono text-3xl font-bold tracking-wider text-gold-300">{r.ref}</p>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
          <div>
            <dt className="text-plum-200">{t("submitted")}</dt>
            <dd className="font-semibold">{fmt(r.createdAt)}</dd>
          </div>
          <div>
            <dt className="text-plum-200">{t("lastUpdate")}</dt>
            <dd className="font-semibold">{fmt(r.updatedAt)}</dd>
          </div>
          <div>
            <dt className="text-plum-200">{t("region")}</dt>
            <dd className="font-semibold">
              {regionName(r.region, uiLang)}
              {r.area ? ` · ${r.area}` : ""}
            </dd>
          </div>
        </dl>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-plum-200">
          <Radio className="h-3.5 w-3.5" aria-hidden /> {t("autoUpdates")}
        </p>
      </section>

      {!r.consent.shared && (
        <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-4">
          <p className="font-semibold text-amber-950">{t("notSharedBox")}</p>
          <button className="btn-primary mt-3" onClick={() => grantConsent(r.ref)}>
            <ShieldCheck className="h-5 w-5" aria-hidden /> {t("shareNow")}
          </button>
        </div>
      )}

      <div className="space-y-3">
        {r.items.map((it) => {
          const p = providerById(it.providerId);
          const notes = it.history.filter((h) => h.note && h.shared);
          return (
            <article key={it.id} className="card space-y-4 p-4">
              <header className="flex items-center gap-3">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${serviceTint[it.service]}`}>
                  <ServiceIcon service={it.service} className="h-6 w-6" />
                </span>
                <span className="flex-1">
                  <span className="block text-lg font-bold text-ink">{t(`svc_${it.service}`)}</span>
                  <span className="block text-sm text-muted">{p ? (lang === "am" ? p.nameAm : p.name) : ""}</span>
                </span>
              </header>
              {r.consent.shared ? (
                <>
                  <StatusTrack status={it.status} label={(s) => t(`st_${s}`)} />
                  <p className="rounded-xl bg-plum-50 p-3 text-sm font-medium text-plum-900">{t(`stx_${it.status}`)}</p>
                  {notes.length > 0 && (
                    <div className="space-y-2">
                      {notes.map((n) => (
                        <div key={n.at} className="rounded-xl border border-sand-200 p-3 text-sm">
                          <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-muted">
                            <MessageSquareText className="h-3.5 w-3.5" aria-hidden /> {t("messageFromOrg")} · {fmt(n.at)}
                          </p>
                          {n.note}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted">{t("st_not_shared")}</p>
              )}
            </article>
          );
        })}
      </div>

      <button
        className="btn w-full border border-red-200 bg-paper text-red-800 hover:bg-red-50"
        onClick={() => {
          if (confirm(t("deleteConfirm"))) {
            deleteReferral(r.ref);
            setOpen(null);
            setDeleted(true);
          }
        }}
      >
        <Trash2 className="h-4 w-4" aria-hidden /> {t("deleteRequest")}
      </button>
    </div>
  );
}
