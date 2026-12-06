import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Mic, Check, CheckCircle2, Home, Lock, RotateCcw, Trash2, AlertTriangle, Siren, Ambulance, Flame, HeartHandshake, Plus, X, MapPin, Users, Megaphone, type LucideIcon } from "lucide-react";
import { useLang, type Labels } from "../lib/i18n";
import { REGIONS } from "../lib/data";
import { composeMessage } from "../lib/alerts";
import { ACTIONS, MAX_CONTACTS, calibrate, deleteProfile, learnFrom, loadProfile, match, saveProfile, type ActionId, type Contact, type Features, type VoiceProfile } from "../lib/voice";
import { getFix } from "../lib/location";
import { RT } from "../lib/report-text";
import { useVoiceRecorder } from "../components/useVoice";
import MicButton from "../components/MicButton";
import BackLink from "../components/BackLink";
import RegGuide from "../components/RegGuide";
import PhoneHint from "../components/PhoneHint";
import { toE164 } from "../lib/phone";

const TAKES = 2;
const DEFAULT_ACTIONS: ActionId[] = ["police", "ambulance", "fire"];
export const ACTION_ICON: Record<ActionId, LucideIcon> = { police: Siren, ambulance: Ambulance, fire: Flame, trusted: HeartHandshake };

function ActionIcon({ a, className = "h-5 w-5" }: { a: ActionId; className?: string }) {
  const Icon = ACTION_ICON[a];
  return <Icon className={`inline-block ${className}`} aria-hidden />;
}

type Word = { action: ActionId; takes: Features[] };

/**
 * Sign-up wizard (creates her account on this phone — she stays signed in):
 *   step 0  about you (nickname + region; the rest is optional)
 *   step 1  trusted people (1–6 relatives/friends) + allow location
 *   step 2–4  one screen per safety word — tap the mic, say the same word 2 times
 *   step 5  done: try a word, see the alert that would be sent
 */
const DONE = 5;
/** A contact counts once it has a name and a phone number we can text. */
const validContact = (c: Contact) => c.name.trim().length > 0 && !!toE164(c.phone);
export default function VoiceSetup() {
  const { t, lang, tr } = useLang();
  const existing = loadProfile();
  const [step, setStep] = useState(existing ? DONE : 0);
  const [words, setWords] = useState<Word[]>(() =>
    existing ? existing.words.map((w) => ({ action: w.action, takes: w.templates })) : DEFAULT_ACTIONS.map((a) => ({ action: a, takes: [] })),
  );
  const [alias, setAlias] = useState(existing?.alias ?? "");
  const [region, setRegion] = useState(existing?.region ?? "");
  const [area, setArea] = useState(existing?.area ?? "");
  const [msgLang, setMsgLang] = useState<"en" | "am">(existing?.msgLang ?? lang);
  const [contacts, setContacts] = useState<Contact[]>(() => (existing?.contacts?.length ? existing.contacts : [{ name: "", relation: "", phone: "" }]));
  const [shareLocation, setShareLocation] = useState(existing?.shareLocation ?? true);
  const [notices, setNotices] = useState(existing?.notices ?? true);
  const [loc, setLoc] = useState<"idle" | "asking" | "ok" | "denied">("idle");
  const [msg, setMsg] = useState<string | null>(null);
  const [saved, setSaved] = useState<VoiceProfile | null>(existing);
  const [test, setTest] = useState<{ ok: boolean; text: string } | null>(null);
  const rec = useVoiceRecorder();

  const wi = step - 2; // current word index on steps 2..4
  const word = words[wi];

  const recordTake = async () => {
    setMsg(null);
    const r = await rec.record();
    if (!r.ok) return setMsg(r.reason === "mic" ? t("vsMicBlocked") : t("vsNoSpeech"));
    setWords((ws) => ws.map((w, k) => (k === wi ? { ...w, takes: [...w.takes, r.features].slice(-TAKES) } : w)));
  };

  const finish = (force = false) => {
    const list = words.map((w, i) => ({ label: `${t("vsWord")} ${i + 1}`, action: w.action, templates: w.takes }));
    const cal = calibrate(list);
    if (cal.problem && !force) {
      // Send her straight to the word that needs fixing, with a specific reason.
      const name = (i: number) => `${tr(ACTIONS[words[i].action])} (${t("vsWord")} ${i + 1})`;
      const redo = cal.problem.kind === "similar" ? cal.problem.b : cal.problem.word;
      const text =
        cal.problem.kind === "similar"
          ? t("errSimilar").replace("{a}", name(cal.problem.a)).replaceAll("{b}", tr(ACTIONS[words[redo].action]))
          : t("errInconsistent").replace("{a}", name(redo));
      setStep(redo + 2);
      setMsg(text);
      return;
    }
    const p: VoiceProfile = {
      words: list,
      threshold: cal.threshold,
      alias: alias.trim() || undefined,
      region: region || "unspecified",
      area: area.trim() || undefined,
      msgLang,
      contacts: contacts.filter(validContact).map((c) => ({ name: c.name.trim(), relation: c.relation?.trim() || undefined, phone: toE164(c.phone)! })),
      shareLocation,
      notices,
      noticePhone: existing?.noticePhone,
      createdAt: Date.now(),
    };
    saveProfile(p);
    setSaved(p);
    setStep(DONE);
  };

  const next = () => {
    setMsg(null);
    if (step === 4) finish();
    else setStep(step + 1);
  };

  const runTest = async () => {
    if (!saved) return;
    setTest(null);
    const r = await rec.record();
    if (!r.ok) return setTest({ ok: false, text: r.reason === "mic" ? t("vsMicBlocked") : t("vsNoSpeech") });
    const m = match(r.features, saved);
    if (m.index === null) {
      const closest = m.scores.indexOf(Math.min(...m.scores));
      return setTest({ ok: false, text: `${t("vsTestNo")} (${t("closestWas")}: ${tr(ACTIONS[saved.words[closest].action])})` });
    }
    // Recognised: keep this recording so future matching adapts to how she really speaks.
    const updated = learnFrom(saved, m.index, r.features);
    saveProfile(updated);
    setSaved(updated);
    setTest({ ok: true, text: `${t("vsTestOk")} ${actionName(saved.words[m.index].action, tr)}. ${t("learned")}` });
  };

  const restart = () => {
    setWords(DEFAULT_ACTIONS.map((a) => ({ action: a, takes: [] })));
    setSaved(null);
    setTest(null);
    setStep(0);
    setContacts([{ name: "", relation: "", phone: "" }]);
  };

  return (
    <div className="space-y-5">
      <BackLink />
      <header>
        <h1 className="text-2xl font-bold text-plum-900">{t("regTitle")}</h1>
        {step < DONE && (
          <div className="mt-3 flex gap-1.5" aria-label={`${t("step")} ${step + 1} ${t("of")} 5`}>
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className={`h-4 flex-1 rounded-full border border-line ${i <= step ? "bg-pink-strong" : "bg-paper/60"}`} />
            ))}
          </div>
        )}
      </header>

      {/* Step 0 — about you */}
      {/* arrow guide for this screen (first time only) */}
      {step === 0 && <RegGuide screen="about" />}
      {step === 1 && <RegGuide screen="people" />}
      {step >= 2 && step <= 4 && <RegGuide screen="word" />}
      {step === DONE && saved && <RegGuide screen="done" />}
      {step === 0 && (
        <section className="space-y-4">
          <p className="text-muted">{t("regAboutHint")}</p>
          <label className="block">
            <span className="label">{t("regAlias")}</span>
            <input className="input text-lg" maxLength={24} value={alias} onChange={(e) => setAlias(e.target.value)} autoComplete="off" data-testid="reg-alias" />
          </label>
          <label className="block">
            <span className="label">{t("region")}</span>
            <select className="input text-lg" value={region} onChange={(e) => setRegion(e.target.value)} data-testid="reg-region">
              <option value="">—</option>
              {REGIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {tr(r)}
                </option>
              ))}
            </select>
          </label>
          <details className="card p-4">
            <summary className="cursor-pointer font-semibold text-plum-800">{t("more")}</summary>
            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="label">{t("area")}</span>
                <input className="input" maxLength={60} value={area} onChange={(e) => setArea(e.target.value)} placeholder={t("areaPh")} autoComplete="off" data-testid="reg-area" />
              </label>
              <label className="block">
                <span className="label">{t("regMsgLang")}</span>
                <select className="input" value={msgLang} onChange={(e) => setMsgLang(e.target.value as "en" | "am")} data-testid="reg-lang">
                  <option value="am">አማርኛ</option>
                  <option value="en">English</option>
                </select>
              </label>
            </div>
          </details>
          <p className="flex items-start gap-2 rounded-2xl border border-line bg-emerald-50/80 p-3 text-sm text-emerald-950">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {t("vsPrivacy")}
          </p>
          <button className="btn-primary w-full py-4 text-lg" onClick={next} data-testid="next">
            {t("next")} <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
        </section>
      )}

      {/* Step 1 — trusted people + location */}
      {step === 1 && (
        <section className="space-y-4" data-testid="step-contacts">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Users className="h-6 w-6" aria-hidden /> {t("regContacts")}
          </h2>
          <p className="text-muted">{t("regContactsHint")}</p>
          <ul className="space-y-3">
            {contacts.map((c, i) => (
              <li key={i} className="card space-y-2 p-3" data-testid={`contact-${i}`}>
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-pink font-bold">{i + 1}</span>
                  {contacts.length > 1 && (
                    <button onClick={() => setContacts((cs) => cs.filter((_, k) => k !== i))} className="inline-flex items-center gap-1 text-sm font-bold text-red-800 hover:underline">
                      <X className="h-4 w-4" aria-hidden /> {t("ctRemove")}
                    </button>
                  )}
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <input className="input" placeholder={t("ctName")} aria-label={t("ctName")} maxLength={30} value={c.name} autoComplete="off"
                    onChange={(e) => setContacts((cs) => cs.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))} data-testid={`ct-name-${i}`} />
                  <input className="input" placeholder={t("ctRelation")} aria-label={t("ctRelation")} maxLength={24} value={c.relation ?? ""} autoComplete="off"
                    onChange={(e) => setContacts((cs) => cs.map((x, k) => (k === i ? { ...x, relation: e.target.value } : x)))} />
                  <div>
                    <input className="input" placeholder="0911 234 567" aria-label={t("ctPhone")} inputMode="tel" maxLength={20} value={c.phone} autoComplete="off"
                      onChange={(e) => setContacts((cs) => cs.map((x, k) => (k === i ? { ...x, phone: e.target.value } : x)))} data-testid={`ct-phone-${i}`} />
                    <PhoneHint value={c.phone} testId={`ct-phone-hint-${i}`} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-muted">{t("ctCount").replace("{n}", String(contacts.filter(validContact).length))}</span>
            {contacts.length < MAX_CONTACTS && (
              <button className="btn-secondary py-2 text-sm" onClick={() => setContacts((cs) => [...cs, { name: "", relation: "", phone: "" }])} data-testid="ct-add">
                <Plus className="h-4 w-4" aria-hidden /> {t("ctAdd")}
              </button>
            )}
          </div>
          <p className="text-xs text-muted">{t("ctPhone")}</p>

          <div className="card space-y-2 p-4">
            <label className="flex items-start gap-3">
              <input type="checkbox" className="mt-1 h-5 w-5 accent-ink" checked={shareLocation} onChange={(e) => setShareLocation(e.target.checked)} />
              <span>
                <span className="flex items-center gap-1.5 font-bold">
                  <MapPin className="h-4 w-4" aria-hidden /> {t("locTitle")}
                </span>
                <span className="block text-sm text-muted">{t("locHint")}</span>
              </span>
            </label>
            {shareLocation && (
              <div className="pl-8">
                {loc === "ok" ? (
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-800">
                    <Check className="h-4 w-4" aria-hidden /> {t("locOk")}
                  </span>
                ) : loc === "denied" ? (
                  <span className="text-sm font-semibold text-amber-900">{t("locDenied")}</span>
                ) : (
                  <button
                    className="btn-secondary py-2 text-sm"
                    disabled={loc === "asking"}
                    onClick={async () => {
                      setLoc("asking");
                      setLoc((await getFix(8000)) ? "ok" : "denied");
                    }}
                    data-testid="loc-allow"
                  >
                    <MapPin className="h-4 w-4" aria-hidden /> {t("locAllow")}
                  </button>
                )}
              </div>
            )}
          </div>

          <label className="card flex items-start gap-3 p-4">
            <input type="checkbox" className="mt-1 h-5 w-5 accent-ink" checked={notices} onChange={(e) => setNotices(e.target.checked)} data-testid="notices-opt" />
            <span>
              <span className="flex items-center gap-1.5 font-bold">
                <Megaphone className="h-4 w-4" aria-hidden /> {tr(RT.noticesOpt)}
              </span>
              <span className="block text-sm text-muted">{tr(RT.noticesHint)}</span>
            </span>
          </label>

          {msg && <p className="rounded-2xl border border-line bg-amber-50/90 p-3 text-sm font-semibold text-amber-950">{msg}</p>}
          <button
            className="btn-primary w-full py-4 text-lg"
            onClick={() => {
              if (!contacts.some(validContact)) return setMsg(t("ctNeedOne"));
              // Never drop a person silently: a half-filled or wrong number must be fixed (or the row removed).
              if (contacts.some((c) => (c.name.trim() || c.phone.trim()) && !validContact(c))) return setMsg(tr(FIX_CONTACT));
              setContacts((cs) => cs.filter((c) => validContact(c) || cs.length === 1));
              next();
            }}
            data-testid="next"
          >
            {t("next")} <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
          <button onClick={() => { setMsg(null); setStep(0); }} className="text-sm font-semibold text-ink hover:underline">
            {t("back")}
          </button>
        </section>
      )}

      {/* Steps 2–4 — one word each */}
      {step >= 2 && step <= 4 && word && (
        <section className="space-y-5">
          <div className="card p-5 text-center">
            <p className="text-sm font-semibold text-muted">
              {t("vsWord")} {step - 1} · {t("stepWordFor")}
            </p>
            <p className="mt-1 text-3xl font-bold text-plum-950" data-testid="word-target">
              <ActionIcon a={word.action} className="mr-2 h-8 w-8 align-[-4px]" />
              {tr(ACTIONS[word.action])}
            </p>
            <label className="mt-2 inline-flex items-center gap-2 text-sm text-muted">
              {t("change")}:
              <select
                className="rounded-xl border border-line bg-paper px-2 py-1 font-semibold"
                value={word.action}
                onChange={(e) => setWords((ws) => ws.map((w, k) => (k === wi ? { ...w, action: e.target.value as ActionId } : w)))}
              >
                {(Object.keys(ACTIONS) as ActionId[]).map((a) => (
                  <option key={a} value={a}>
                    {tr(ACTIONS[a])}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-col items-center gap-4 py-2">
            {word.takes.length < TAKES ? (
              <>
                <MicButton busy={rec.busy} level={rec.level} onClick={recordTake} label={t("sayItN")} testId="rec-word" />
                <p className="text-lg font-bold text-ink" aria-live="polite">
                  {rec.phase === "starting" ? t("getReady") : rec.busy ? t("vsListening") : t("sayItN")}
                </p>
                <p className="text-sm text-muted">
                  {word.takes.length === 0 ? t("sameWordHint") : `${TAKES - word.takes.length} ${t("timesLeft")}`}
                </p>
              </>
            ) : (
              <span className="flex h-28 w-28 items-center justify-center rounded-full border border-line bg-emerald-500 text-white shadow-sm">
                <Check className="h-14 w-14" aria-hidden />
              </span>
            )}
            <div className="flex gap-2" aria-label={`${word.takes.length}/${TAKES}`}>
              {Array.from({ length: TAKES }, (_, k) => (
                <span key={k} className={`h-4 w-14 rounded-full border border-line ${k < word.takes.length ? "bg-emerald-500" : "bg-paper/60"}`} />
              ))}
            </div>
          </div>

          {msg && (
            <div className="space-y-3 rounded-2xl border border-line bg-amber-50/90 p-3 text-sm text-amber-950">
              <p className="flex items-start gap-2" data-testid="reg-error">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {msg}
              </p>
              {word.takes.length >= TAKES && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <button
                    className="btn-primary py-2.5"
                    onClick={() => setWords((ws) => ws.map((w, k) => (k === wi ? { ...w, takes: [] } : w)))}
                    data-testid="err-rerecord"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden /> {t("vsRedo")}
                  </button>
                  <button className="btn-secondary py-2.5" onClick={() => { setMsg(null); finish(true); }} data-testid="err-anyway">
                    {t("useAnyway")}
                  </button>
                </div>
              )}
            </div>
          )}

          <button className="btn-primary w-full py-4 text-lg" disabled={word.takes.length < TAKES || rec.busy} onClick={next} data-testid="next">
            {t("next")} <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
          <div className="flex justify-between text-sm font-semibold text-plum-700">
            <button onClick={() => setStep(step - 1)} className="hover:underline">
              {t("back")}
            </button>
            {word.takes.length > 0 && (
              <button onClick={() => setWords((ws) => ws.map((w, k) => (k === wi ? { ...w, takes: [] } : w)))} className="inline-flex items-center gap-1 hover:underline">
                <RotateCcw className="h-4 w-4" aria-hidden /> {t("vsRedo")}
              </button>
            )}
          </div>
        </section>
      )}

      {/* Step 5 — done */}
      {step === DONE && saved && (
        <section className="space-y-5">
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" aria-hidden />
            <h2 className="mt-2 text-2xl font-bold text-plum-900">{t("allSet")}</h2>
            <p className="mt-1 text-ink">{t("allSetBody")}</p>
          </div>
          <ul className="space-y-2">
            {saved.words.map((w, i) => (
              <li key={i} className="card flex items-center justify-between p-3 font-semibold">
                <span className="inline-flex items-center gap-2">
                  <Mic className="h-4 w-4 text-plum-600" aria-hidden /> {t("vsWord")} {i + 1}
                </span>
                <span>
                  <ActionIcon a={w.action} className="mr-1.5 h-5 w-5 align-[-4px]" />
                  {actionName(w.action, tr)}
                </span>
              </li>
            ))}
          </ul>

          {(saved.contacts?.length ?? 0) > 0 && (
            <div className="card p-3" data-testid="done-contacts">
              <p className="mb-2 flex items-center gap-1.5 text-sm font-bold">
                <Users className="h-4 w-4" aria-hidden /> {t("regContacts").replace(/^\d\.\s*/, "")}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {saved.contacts!.map((c, i) => (
                  <span key={i} className="chip bg-paper">
                    {c.name}
                    {c.relation ? ` · ${c.relation}` : ""}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="card flex items-center gap-4 p-4">
            <MicButton size="sm" busy={rec.busy} level={rec.level} onClick={runTest} label={t("vsTest")} testId="test-voice" />
            <div>
              <p className="font-semibold text-ink">{rec.phase === "starting" ? t("getReady") : rec.busy ? t("vsListening") : t("vsTest")}</p>
              {test && (
                <p className={`flex items-start gap-1.5 text-sm font-semibold ${test.ok ? "text-emerald-800" : "text-ink"}`} data-testid="test-result">
                  {test.ok && <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
                  {test.text}
                </p>
              )}
            </div>
          </div>

          <div className="glass rounded-2xl p-3 text-sm">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">{t("regPreview")}</p>
            <p className="text-ink" data-testid="alert-preview">
              {composeMessage(saved.words[0].action, saved, "A-XXXX", Date.now()).sms}
            </p>
          </div>

          <Link to="/" className="btn-primary w-full py-4 text-lg" data-testid="go-home">
            <Home className="h-5 w-5" aria-hidden /> {t("goHome")}
          </Link>
          <div className="flex justify-between text-sm font-semibold">
            <button onClick={restart} className="inline-flex items-center gap-1 text-plum-700 hover:underline">
              <RotateCcw className="h-4 w-4" aria-hidden /> {t("vsManage")}
            </button>
            <button
              onClick={() => {
                deleteProfile();
                restart();
              }}
              className="inline-flex items-center gap-1 text-red-800 hover:underline"
            >
              <Trash2 className="h-4 w-4" aria-hidden /> {t("vsDelete")}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

export function actionName(a: ActionId, tr: (l: Labels) => string) {
  if (a === "trusted") return tr(ACTIONS.trusted);
  return `${tr(ACTIONS[a])} ${ACTIONS[a].number}`;
}

const FIX_CONTACT = {
  en: "One of your people has a missing name or a phone number we can't text. Fix it or remove that person.",
  am: "ከሰዎችሽ አንዱ ስም የለውም ወይም መልእክት መላክ የማንችልበት ስልክ ቁጥር አለው። አስተካክዪው ወይም ያንን ሰው አስወግጂ።",
  om: "Namoota kee keessaa tokko maqaa hin qabu ykn lakkoofsa bilbilaa ergaa itti erguu hin dandeenye qaba. Sirreessi ykn nama sana haqi.",
  ti: "ሓደ ካብ ሰባትኪ ስም የብሉን ወይ መልእኽቲ ክንሰድደሉ ዘይንኽእል ቁጽሪ ስልኪ ኣለዎ። ኣዕርይዮ ወይ ነቲ ሰብ ኣልግስዮ።",
};
