import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Crosshair, Loader, Lock, MapPin, Megaphone, Mic, ShieldCheck, X } from "lucide-react";
import { useLang, type Lang } from "../lib/i18n";
import { INCIDENTS, REGIONS, REPORT_TO, SERVICES, providerFor, type IncidentType, type ServiceId } from "../lib/data";
import { createReferral, useReferrals, type ContactPref, type Incident, type Referral } from "../lib/store";
import { getFix, mapsLink, type Fix } from "../lib/location";
import { RT } from "../lib/report-text";
import { loadProfile } from "../lib/voice";
import { scanForWarnings, type Warning } from "../lib/warnings";
import ServiceIcon from "../components/ServiceIcon";
import { Done } from "./RequestHelp";

const WHEN: Incident["when"][] = ["today", "week", "month", "older"];
const PLACES: Incident["place"][] = ["home", "street", "transport", "school", "work", "online", "other"];
const BY: Incident["by"][] = ["partner", "family", "known", "stranger", "unsaid"];

/**
 * Report something that already happened. It goes, with her consent, to the
 * police women & children unit and/or the women's affairs office (fictional
 * demo offices), and is tracked like any request with a reference + PIN.
 * Reports of the same kind in one place feed the area safety notices.
 */
export default function Report() {
  const { t, tr, uiLang } = useLang();
  const navigate = useNavigate();
  const all = useReferrals();
  const profile = loadProfile();

  const [step, setStep] = useState(1);
  const [type, setType] = useState<IncidentType | null>(null);
  const [ongoing, setOngoing] = useState<boolean | null>(null);
  const [when, setWhen] = useState<Incident["when"] | null>(null);
  const [place, setPlace] = useState<Incident["place"] | null>(null);
  const [region, setRegion] = useState(profile?.region && profile.region !== "unspecified" ? profile.region : "");
  const [area, setArea] = useState(profile?.area ?? "");
  const [fix, setFix] = useState<Fix | null>(null);
  const [loc, setLoc] = useState<"idle" | "getting" | "fail">("idle");
  const [to, setTo] = useState<ServiceId[]>(["police", "women"]);
  const [by, setBy] = useState<Incident["by"]>("unsaid");
  const [details, setDetails] = useState("");
  const [contact, setContact] = useState<ContactPref>("check_ref");
  const [safeTime, setSafeTime] = useState("");
  const [consent, setConsent] = useState(false);
  const [result, setResult] = useState<{ r: Referral; notice?: Warning } | null>(null);

  const toggle = (s: ServiceId) => setTo((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));
  const addLocation = async () => {
    setLoc("getting");
    const f = await getFix(8000);
    setFix(f);
    setLoc(f ? "idle" : "fail");
  };

  const submit = () => {
    const r = createReferral({
      kind: "report",
      incident: { type: type!, when: when!, place: place!, by, ongoing: !!ongoing, details, fix: fix ? { lat: fix.lat, lon: fix.lon, accuracy: fix.accuracy } : undefined },
      services: to,
      region: region || "unspecified",
      area,
      urgency: ongoing ? "now" : "soon",
      contact,
      safeTime: contact === "safe_call" ? safeTime : undefined,
      share: true,
      channel: "web",
      lang: uiLang,
    });
    // Same kind of incident reported again in the same place? Warn women registered there.
    const raised = scanForWarnings([r, ...all]);
    setResult({ r, notice: raised[0] });
    window.scrollTo(0, 0);
  };

  if (result)
    return (
      <div className="space-y-4">
        {result.notice && (
          <p className="card flex items-start gap-3 p-4 text-sm font-semibold" data-testid="report-notice">
            <Megaphone className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            {tr(RT.doneNotice).replace("{place}", result.notice.place)}
          </p>
        )}
        <Done r={result.r} onView={() => navigate("/status", { state: { ref: result.r.ref, pin: result.r.pin } })} />
      </div>
    );

  const back = () => (step === 1 ? navigate(-1) : setStep(step - 1));
  const chip = (on: boolean) =>
    `rounded-2xl border-2 border-ink px-3 py-2.5 text-left font-bold transition-transform active:translate-y-0.5 ${on ? "bg-pink shadow-[3px_3px_0_#1c1719]" : "bg-white/70 hover:bg-white"}`;

  return (
    <div className="space-y-5" data-testid="report">
      <div className="flex items-center justify-between">
        <button onClick={back} className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden /> {t("back")}
        </button>
        <span className="text-sm font-semibold text-muted">
          {t("step")} {step} {t("of")} 4
        </span>
      </div>
      <div className="flex gap-1.5" aria-hidden>
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={`h-3 flex-1 rounded-full border-2 border-ink ${i <= step ? "bg-pink" : "bg-white/60"}`} />
        ))}
      </div>

      {step === 1 && (
        <section className="space-y-4">
          <header>
            <p className="text-sm font-extrabold uppercase tracking-wide text-muted">{tr(RT.title)}</p>
            <h1 className="text-2xl font-extrabold">{tr(RT.q1)}</h1>
            <p className="mt-1 text-muted">{tr(RT.q1hint)}</p>
          </header>
          <div className="grid grid-cols-2 gap-2">
            {INCIDENTS.map((i) => (
              <button key={i.id} className={chip(type === i.id)} aria-pressed={type === i.id} onClick={() => setType(i.id)} data-testid={`inc-${i.id}`}>
                {tr(i)}
              </button>
            ))}
          </div>
          <fieldset className="card space-y-2 p-4">
            <legend className="sr-only">{tr(RT.ongoing)}</legend>
            <p className="font-extrabold">{tr(RT.ongoing)}</p>
            <div className="grid grid-cols-2 gap-2">
              <button className={chip(ongoing === true)} aria-pressed={ongoing === true} onClick={() => setOngoing(true)} data-testid="ongoing-yes">
                {tr(RT.yes)}
              </button>
              <button className={chip(ongoing === false)} aria-pressed={ongoing === false} onClick={() => setOngoing(false)} data-testid="ongoing-no">
                {tr(RT.no)}
              </button>
            </div>
            {ongoing && (
              <Link to="/emergency" className="mt-2 flex items-center gap-2 rounded-2xl border-2 border-ink bg-red-700 p-3 text-sm font-bold text-white">
                <Mic className="h-5 w-5 shrink-0" aria-hidden /> {tr(RT.dangerNow)}
              </Link>
            )}
          </fieldset>
          <button className="btn-primary w-full py-4 text-lg" disabled={!type || ongoing === null} onClick={() => setStep(2)} data-testid="next">
            {t("next")} <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
        </section>
      )}

      {step === 2 && (
        <section className="space-y-4">
          <h1 className="text-2xl font-extrabold">{tr(RT.q2)}</h1>
          <fieldset className="card space-y-2 p-4">
            <legend className="sr-only">{tr(RT.whenQ)}</legend>
            <p className="font-extrabold">{tr(RT.whenQ)}</p>
            <div className="grid grid-cols-2 gap-2">
              {WHEN.map((w) => (
                <button key={w} className={chip(when === w)} aria-pressed={when === w} onClick={() => setWhen(w)} data-testid={`when-${w}`}>
                  {tr(RT[`when_${w}`])}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="card space-y-2 p-4">
            <legend className="sr-only">{tr(RT.placeQ)}</legend>
            <p className="font-extrabold">{tr(RT.placeQ)}</p>
            <div className="grid grid-cols-2 gap-2">
              {PLACES.map((p) => (
                <button key={p} className={chip(place === p)} aria-pressed={place === p} onClick={() => setPlace(p)} data-testid={`place-${p}`}>
                  {tr(RT[`place_${p}`])}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="card space-y-3 p-4">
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
            {fix ? (
              <p className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-ink bg-white/70 p-3 text-sm" data-testid="report-fix">
                <MapPin className="h-4 w-4" aria-hidden />
                <span className="font-bold">{tr(RT.locAdded)}</span>
                <a href={mapsLink(fix)} target="_blank" rel="noreferrer" className="font-mono underline">
                  {fix.lat.toFixed(5)}, {fix.lon.toFixed(5)} (±{fix.accuracy} m)
                </a>
                <button className="ml-auto inline-flex items-center gap-1 font-semibold text-red-800" onClick={() => setFix(null)}>
                  <X className="h-4 w-4" aria-hidden /> {tr(RT.remove)}
                </button>
              </p>
            ) : (
              <div className="space-y-1.5">
                <button className="btn-secondary w-full" onClick={addLocation} disabled={loc === "getting"} data-testid="report-loc">
                  {loc === "getting" ? <Loader className="h-5 w-5 animate-spin" aria-hidden /> : <Crosshair className="h-5 w-5" aria-hidden />}
                  {loc === "getting" ? tr(RT.locGetting) : tr(RT.locBtn)}
                </button>
                <p className="text-xs text-muted">{loc === "fail" ? tr(RT.locFail) : tr(RT.locHint)}</p>
              </div>
            )}
          </div>
          <button className="btn-primary w-full py-4 text-lg" disabled={!when || !place} onClick={() => setStep(3)} data-testid="next">
            {t("next")} <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
        </section>
      )}

      {step === 3 && (
        <section className="space-y-4">
          <header>
            <h1 className="text-2xl font-extrabold">{tr(RT.q3)}</h1>
            <p className="mt-1 text-muted">{tr(RT.q3hint)}</p>
          </header>
          <div className="grid gap-2">
            {REPORT_TO.map((s) => (
              <ServiceToggle key={s} s={s} on={to.includes(s)} onClick={() => toggle(s)} lang={uiLang} />
            ))}
          </div>
          <p className="font-extrabold">{tr(RT.alsoSupport)}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {SERVICES.map((s) => (
              <ServiceToggle key={s} s={s} on={to.includes(s)} onClick={() => toggle(s)} lang={uiLang} small />
            ))}
          </div>
          <fieldset className="card space-y-2 p-4">
            <legend className="sr-only">{tr(RT.byQ)}</legend>
            <p className="font-extrabold">{tr(RT.byQ)}</p>
            <div className="grid grid-cols-2 gap-2">
              {BY.map((b) => (
                <button key={b} className={chip(by === b)} aria-pressed={by === b} onClick={() => setBy(b)}>
                  {tr(RT[`by_${b}`])}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="card space-y-2 p-4">
            <label className="font-extrabold" htmlFor="details">
              {tr(RT.details)}
            </label>
            <textarea id="details" className="input" rows={3} maxLength={400} value={details} onChange={(e) => setDetails(e.target.value)} />
            <p className="flex items-start gap-1.5 text-xs text-muted">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> {tr(RT.detailsHint)}
            </p>
          </div>
          <fieldset className="card space-y-2 p-4">
            <legend className="sr-only">{t("contact")}</legend>
            <p className="font-extrabold">{t("contact")}</p>
            {(["check_ref", "safe_call"] as ContactPref[]).map((c) => (
              <label key={c} className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-ink px-3 py-3 ${contact === c ? "bg-pink" : "bg-white/70"}`}>
                <input type="radio" name="contact" checked={contact === c} onChange={() => setContact(c)} className="h-4 w-4 accent-[#1c1719]" />
                <span className="font-semibold">{t(c === "check_ref" ? "ct_ref" : "ct_safe")}</span>
              </label>
            ))}
            {contact === "safe_call" && (
              <input className="input" maxLength={60} value={safeTime} onChange={(e) => setSafeTime(e.target.value)} placeholder={t("safeTimePh")} aria-label={t("safeTime")} />
            )}
          </fieldset>
          {!to.some((s) => REPORT_TO.includes(s)) && <p className="text-sm font-bold text-red-800">{tr(RT.needOne)}</p>}
          <button className="btn-primary w-full py-4 text-lg" disabled={!to.some((s) => REPORT_TO.includes(s))} onClick={() => setStep(4)} data-testid="next">
            {t("next")} <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
        </section>
      )}

      {step === 4 && (
        <section className="space-y-4">
          <header>
            <h1 className="text-2xl font-extrabold">{tr(RT.review)}</h1>
            <p className="mt-1 text-muted">{tr(RT.reviewHint)}</p>
          </header>
          <div className="card space-y-1.5 p-4 text-sm">
            <p className="text-lg font-extrabold">{tr(INCIDENTS.find((i) => i.id === type)!)}</p>
            <p>
              {tr(RT[`when_${when!}`])} · {tr(RT[`place_${place!}`])}
            </p>
            <p className="flex items-center gap-1">
              <MapPin className="h-4 w-4" aria-hidden /> {tr(REGIONS.find((r) => r.id === (region || "unspecified"))!)}
              {area ? `, ${area}` : ""}
              {fix ? ` · GPS ±${fix.accuracy} m` : ""}
            </p>
          </div>
          <ul className="space-y-2">
            {to.map((s) => {
              const p = providerFor(s);
              return (
                <li key={s} className="card flex items-center gap-3 p-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-pink">
                    <ServiceIcon service={s} className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-bold">{uiLang === "am" || uiLang === "ti" ? p.nameAm : p.name}</span>
                    <span className="block text-sm text-muted">
                      {t(`svc_${s}`)} · <span className="italic">{t("fictional")}</span>
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="flex items-start gap-2 rounded-2xl border-2 border-ink bg-white/70 p-3 text-sm">
            <Megaphone className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {tr(RT.helpsOthers)}
          </p>
          <label className="card flex cursor-pointer items-start gap-3 p-4">
            <input type="checkbox" className="mt-1 h-5 w-5 accent-[#1c1719]" checked={consent} onChange={(e) => setConsent(e.target.checked)} data-testid="report-consent" />
            <span>
              <span className="block font-semibold">{tr(RT.consent)}</span>
              <span className="block text-sm text-muted">{t("consentWithdraw")}</span>
            </span>
          </label>
          <button className="btn-primary w-full py-4 text-lg" disabled={!consent} onClick={submit} data-testid="report-send">
            <ShieldCheck className="h-5 w-5" aria-hidden /> {tr(RT.send)}
          </button>
        </section>
      )}
    </div>
  );
}

function ServiceToggle({ s, on, onClick, small, lang }: { s: ServiceId; on: boolean; onClick: () => void; small?: boolean; lang: Lang }) {
  const { t } = useLang();
  const p = providerFor(s);
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      data-testid={`to-${s}`}
      className={`flex items-center gap-3 rounded-2xl border-2 border-ink p-3 text-left ${on ? "bg-pink shadow-[3px_3px_0_#1c1719]" : "bg-white/70 hover:bg-white"}`}
    >
      <span className={`flex shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-white ${small ? "h-9 w-9" : "h-11 w-11"}`}>
        <ServiceIcon service={s} className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-extrabold">{t(`svc_${s}`)}</span>
        {!small && <span className="block text-sm text-muted">{t(`svc_${s}_d`)} · {lang === "am" || lang === "ti" ? p.nameAm : p.name}</span>}
      </span>
      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-ink ${on ? "bg-ink text-white" : "bg-white"}`}>
        {on && <Check className="h-4 w-4" aria-hidden />}
      </span>
    </button>
  );
}
