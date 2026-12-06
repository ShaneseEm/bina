import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Copy, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { useLang } from "../lib/i18n";
import { PROVIDERS, REGIONS, SERVICES, providerFor, type ServiceId } from "../lib/data";
import { createReferral, type ContactPref, type Referral, type Urgency } from "../lib/store";
import ServiceIcon, { serviceTint } from "../components/ServiceIcon";

export default function RequestHelp() {
  const { t, lang, tr } = useLang();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const pre = params.get("service") as ServiceId | null;

  const [step, setStep] = useState(1);
  const [services, setServices] = useState<ServiceId[]>(pre && SERVICES.includes(pre) ? [pre] : []);
  const [region, setRegion] = useState("");
  const [area, setArea] = useState("");
  const [urgency, setUrgency] = useState<Urgency>("soon");
  const [contact, setContact] = useState<ContactPref>("check_ref");
  const [safeTime, setSafeTime] = useState("");
  const [consent, setConsent] = useState(false);
  const [result, setResult] = useState<Referral | null>(null);

  const toggle = (s: ServiceId) => setServices((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));

  const submit = (share: boolean) => {
    const r = createReferral({
      services,
      region: region || "unspecified",
      area,
      urgency,
      contact,
      safeTime: contact === "safe_call" ? safeTime : undefined,
      share,
      channel: "web",
      lang,
    });
    setResult(r);
    setStep(4);
  };

  if (step === 4 && result) return <Done r={result} onView={() => navigate("/status", { state: { ref: result.ref, pin: result.pin } })} />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        {step === 1 ? (
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum-700 hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden /> {t("back")}
          </Link>
        ) : (
          <button onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum-700 hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden /> {t("back")}
          </button>
        )}
        <span className="text-sm font-medium text-muted">
          {t("step")} {step} {t("of")} 3
        </span>
      </div>
      <div className="flex gap-1.5" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-plum-600" : "bg-sand-200"}`} />
        ))}
      </div>

      {step === 1 && (
        <section className="space-y-4">
          <header>
            <h1 className="text-2xl font-bold text-plum-900">{t("q_services")}</h1>
            <p className="mt-1 text-muted">{t("q_services_hint")}</p>
          </header>
          <div className="grid gap-3">
            {SERVICES.map((s) => {
              const on = services.includes(s);
              return (
                <button
                  key={s}
                  onClick={() => toggle(s)}
                  aria-pressed={on}
                  className={`flex items-center gap-4 rounded-2xl border-2 bg-paper p-4 text-left transition-colors ${
                    on ? "border-plum-600 bg-plum-50" : "border-sand-200 hover:border-plum-300"
                  }`}
                >
                  <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${serviceTint[s]}`}>
                    <ServiceIcon service={s} className="h-6 w-6" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-lg font-bold text-ink">{t(`svc_${s}`)}</span>
                    <span className="block text-sm text-muted">{t(`svc_${s}_d`)}</span>
                  </span>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 ${
                      on ? "border-plum-700 bg-plum-700 text-white" : "border-sand-300"
                    }`}
                  >
                    {on && <Check className="h-4 w-4" aria-hidden />}
                  </span>
                </button>
              );
            })}
          </div>
          <button className="btn-primary w-full py-4 text-lg" disabled={!services.length} onClick={() => setStep(2)}>
            {t("next")} <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-5">
          <header>
            <h1 className="text-2xl font-bold text-plum-900">{t("q_details")}</h1>
            <p className="mt-1 text-muted">{t("q_details_hint")}</p>
          </header>
          <div className="card space-y-4 p-4">
            <div>
              <label className="label" htmlFor="region">
                {t("region")}
              </label>
              <select id="region" className="input" value={region} onChange={(e) => setRegion(e.target.value)}>
                <option value="">—</option>
                {REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {tr(r)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="area">
                {t("area")}
              </label>
              <input id="area" className="input" maxLength={60} value={area} onChange={(e) => setArea(e.target.value)} placeholder={t("areaPh")} autoComplete="off" />
            </div>
          </div>

          <fieldset className="card p-4">
            <legend className="label px-1">{t("urgency")}</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {(["now", "soon", "info"] as Urgency[]).map((u) => (
                <Radio key={u} checked={urgency === u} onChange={() => setUrgency(u)} name="urgency" label={t(`urg_${u}`)} />
              ))}
            </div>
          </fieldset>

          <fieldset className="card space-y-3 p-4">
            <legend className="label px-1">{t("contact")}</legend>
            <div className="grid gap-2">
              <Radio checked={contact === "check_ref"} onChange={() => setContact("check_ref")} name="contact" label={t("ct_ref")} />
              <Radio checked={contact === "safe_call"} onChange={() => setContact("safe_call")} name="contact" label={t("ct_safe")} />
            </div>
            {contact === "safe_call" && (
              <div>
                <label className="label" htmlFor="safetime">
                  {t("safeTime")}
                </label>
                <input id="safetime" className="input" maxLength={60} value={safeTime} onChange={(e) => setSafeTime(e.target.value)} placeholder={t("safeTimePh")} autoComplete="off" />
              </div>
            )}
            <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {t("noRealData")}
            </p>
          </fieldset>

          <button className="btn-primary w-full py-4 text-lg" onClick={() => setStep(3)}>
            {t("next")} <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-5">
          <header>
            <h1 className="text-2xl font-bold text-plum-900">{t("q_consent")}</h1>
            <p className="mt-1 text-muted">{t("q_consent_hint")}</p>
          </header>
          <ul className="space-y-2">
            {services.map((s) => {
              const p = providerFor(s);
              return (
                <li key={s} className="card flex items-center gap-3 p-3">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${serviceTint[s]}`}>
                    <ServiceIcon service={s} className="h-5 w-5" />
                  </span>
                  <span className="flex-1">
                    <span className="block font-bold text-ink">{lang === "am" ? p.nameAm : p.name}</span>
                    <span className="block text-sm text-muted">
                      {t(`svc_${s}`)} · <span className="italic">{t("fictional")}</span>
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-950">
              <p className="mb-1 flex items-center gap-1.5 font-bold">
                <Eye className="h-4 w-4" aria-hidden /> {t("willSee")}
              </p>
              {t("willSeeList")}
            </div>
            <div className="rounded-2xl bg-plum-50 p-4 text-sm text-plum-950">
              <p className="mb-1 flex items-center gap-1.5 font-bold">
                <EyeOff className="h-4 w-4" aria-hidden /> {t("willNotSee")}
              </p>
              {t("willNotSeeList")}
            </div>
          </div>
          <label className="card flex cursor-pointer items-start gap-3 p-4">
            <input type="checkbox" className="mt-1 h-5 w-5 accent-plum-700" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>
              <span className="block font-semibold text-ink">{t("consentLabel")}</span>
              <span className="block text-sm text-muted">{t("consentWithdraw")}</span>
            </span>
          </label>
          <div className="grid gap-2">
            <button className="btn-primary py-4 text-lg" disabled={!consent} onClick={() => submit(true)}>
              <ShieldCheck className="h-5 w-5" aria-hidden /> {t("submitShare")}
            </button>
            <button className="btn-ghost" onClick={() => submit(false)}>
              {t("submitNoShare")}
            </button>
          </div>
          <p className="text-center text-xs text-muted">{PROVIDERS.length} fictional demo organisations · synthetic data</p>
        </section>
      )}
    </div>
  );
}

function Radio({ checked, onChange, name, label }: { checked: boolean; onChange: () => void; name: string; label: string }) {
  return (
    <label className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-3 ${checked ? "border-plum-600 bg-plum-50" : "border-sand-200 bg-paper"}`}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="h-4 w-4 accent-plum-700" />
      <span className="font-medium">{label}</span>
    </label>
  );
}

export function Done({ r, onView }: { r: Referral; onView: () => void }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${r.ref}  PIN ${r.pin}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard may be blocked */
    }
  };
  return (
    <div className="space-y-5">
      <div className="text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" aria-hidden />
        <h1 className="mt-2 text-2xl font-bold text-plum-900">{t("doneTitle")}</h1>
        <p className="mt-1 text-muted">{r.consent.shared ? t("doneShared") : t("doneNotShared")}</p>
      </div>
      <div className="rounded-3xl bg-plum-800 p-6 text-center text-white">
        <p className="text-sm text-plum-200">{t("yourRef")}</p>
        <p className="mt-1 font-mono text-4xl font-bold tracking-wider text-gold-300" data-testid="case-ref">
          {r.ref}
        </p>
        <p className="mt-4 text-sm text-plum-200">{t("yourPin")}</p>
        <p className="mt-1 font-mono text-3xl font-bold tracking-[0.4em]" data-testid="case-pin">
          {r.pin}
        </p>
        <button onClick={copy} className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-plum-700 px-3 py-1.5 text-sm font-semibold hover:bg-plum-600">
          <Copy className="h-4 w-4" aria-hidden /> {copied ? t("copied") : t("copy")}
        </button>
      </div>
      <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">{t("keepSafe")}</p>
      <button className="btn-primary w-full py-4 text-lg" onClick={onView}>
        {t("viewStatus")} <ArrowRight className="h-5 w-5" aria-hidden />
      </button>
    </div>
  );
}
