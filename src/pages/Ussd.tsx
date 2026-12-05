import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Signal, SignalZero, Phone, PhoneOff, Delete, Info, WifiOff, ShieldCheck, ArrowLeft } from "lucide-react";
import { useLang, type ContentLang as Lang } from "../lib/i18n";
import { EMERGENCY, INCIDENTS, PROVIDERS, providerFor, type IncidentType, type ServiceId, type StatusId } from "../lib/data";
import { createReferral, findReferral, readReferrals } from "../lib/store";
import { scanForWarnings } from "../lib/warnings";
import Logo from "../components/Logo";
import LangToggle from "../components/LangToggle";

const CODE = "*2462#"; // spells B-I-N-A on a keypad — simulated, not a real short code

type Screen =
  | { id: "idle" }
  | { id: "main" }
  | { id: "req_services" }
  | { id: "req_region"; services: ServiceId[] }
  | { id: "req_urgency"; services: ServiceId[]; region: string }
  | { id: "req_consent"; services: ServiceId[]; region: string; urgent: boolean }
  | { id: "provider"; service: ServiceId }
  | { id: "rep_type" }
  | { id: "rep_region"; type: IncidentType }
  | { id: "rep_to"; type: IncidentType; region: string }
  | { id: "rep_consent"; type: IncidentType; region: string; to: ServiceId[] }
  | { id: "learn" }
  | { id: "learn_text"; key: "forms" | "rights" | "emergency" }
  | { id: "status_ref" }
  | { id: "status_pin"; ref: string }
  | { id: "end"; text: string }
  | { id: "offline" }
  | { id: "offline_text"; key: "tips" | "services" | "emergency" };

const REGION_OPTS = ["addis", "amhara", "oromia", "sidama", "south", "tigray", "central", "unspecified"];
const REGION_LBL: Record<Lang, string[]> = {
  en: ["Addis Ababa", "Amhara", "Oromia", "Sidama", "South Ethiopia", "Tigray", "Other region", "Prefer not to say"],
  am: ["አዲስ አበባ", "አማራ", "ኦሮሚያ", "ሲዳማ", "ደቡብ ኢትዮጵያ", "ትግራይ", "ሌላ ክልል", "መግለጽ አልፈልግም"],
};
const SVC: Record<Lang, Record<ServiceId, string>> = {
  en: { legal: "Legal support", health: "Healthcare", shelter: "Safe accommodation", emotional: "Emotional support", police: "Police", women: "Women's affairs" },
  am: { legal: "የሕግ ድጋፍ", health: "የጤና አገልግሎት", shelter: "መጠለያ", emotional: "ስሜታዊ ድጋፍ", police: "ፖሊስ", women: "የሴቶች ጉዳይ" },
};
const ST: Record<Lang, Record<StatusId, string>> = {
  en: { received: "Received", contact_attempted: "Contact attempted", support_arranged: "Support arranged", completed: "Completed" },
  am: { received: "ደርሷል", contact_attempted: "ለመገናኘት ተሞክሯል", support_arranged: "ድጋፍ ተዘጋጅቷል", completed: "ተጠናቋል" },
};
const SVC_ORDER: ServiceId[] = ["legal", "health", "shelter", "emotional"];

function render(s: Screen, lang: Lang): string {
  const am = lang === "am";
  switch (s.id) {
    case "idle":
      return am ? `ቁጥር ይደውሉ\n\n${CODE}\n\n(የማሳያ አጭር ቁጥር)` : `Dial\n\n${CODE}\n\n(simulated short code)`;
    case "main":
      return am
        ? "ቢና (ማሳያ)\n1. እርዳታ ጠይቅ\n2. የሕግ ድጋፍ ፈልግ\n3. የጤና አገልግሎት ፈልግ\n4. መጠለያ ፈልግ\n5. ስለ አገልግሎቶች\n6. የጥያቄ ሁኔታ\n7. የደረሰብኝን ሪፖርት አድርግ\n9. English"
        : "ቢና (DEMO)\n1. Request help\n2. Find legal support\n3. Find healthcare\n4. Find safe accommodation\n5. Learn about services\n6. Check my request\n7. Report what happened\n9. አማርኛ";
    case "req_services":
      return am
        ? "ድጋፍ ይምረጡ\n(ብዙ ከሆነ በአንድ ላይ፣ ለምሳሌ 13)\n1. የሕግ ድጋፍ\n2. የጤና አገልግሎት\n3. መጠለያ\n4. ስሜታዊ ድጋፍ\n0. ተመለስ"
        : "Choose support\n(several? type together, e.g. 13)\n1. Legal support\n2. Healthcare\n3. Safe accommodation\n4. Emotional support\n0. Back";
    case "req_region":
      return (am ? "ክልል\n" : "Region\n") + REGION_LBL[lang].map((r, i) => `${i + 1}. ${r}`).join("\n");
    case "req_urgency":
      return am ? "መቼ?\n1. በተቻለ ፍጥነት\n2. በጥቂት ቀናት\n3. መረጃ ብቻ" : "How soon?\n1. As soon as possible\n2. In a few days\n3. Information only";
    case "req_consent":
      return am
        ? `ጥያቄውን ለ${s.services.map((x) => SVC.am[x]).join(" እና ")} (ልብ ወለድ ድርጅቶች) እናጋራ?\nስም አይጋራም።\n1. አዎ፣ አጋራ\n2. አይ፣ አስቀምጥ ብቻ`
        : `Share with fictional ${s.services.map((x) => SVC.en[x]).join(" & ")} provider(s)?\nNo name is shared.\n1. Yes, share\n2. No, save only`;
    case "provider": {
      const p = providerFor(s.service);
      return am
        ? `${SVC.am[s.service]}\n${p.nameAm}\n(ልብ ወለድ)\nሰዓት፦ ${p.hours}\n\n1. ይህን ድጋፍ ጠይቅ\n0. ተመለስ`
        : `${SVC.en[s.service]}\n${p.name}\n(fictional)\nHours: ${p.hours}\n\n1. Request this support\n0. Back`;
    }
    case "rep_type":
      return (am ? "ምን ደረሰብዎ?\n" : "What happened?\n") + INCIDENTS.map((x, i) => `${i + 1}. ${x[lang]}`).join("\n") + (am ? "\n0. ተመለስ" : "\n0. Back");
    case "rep_region":
      return (am ? "የት? ክልል\n" : "Where? Region\n") + REGION_LBL[lang].map((r, i) => `${i + 1}. ${r}`).join("\n");
    case "rep_to":
      return am
        ? "ሪፖርቱን ለማን እንላክ?\n1. ፖሊስ (የሴቶች እና ሕፃናት ክፍል)\n2. የሴቶች ጉዳይ ጽ/ቤት\n3. ሁለቱም"
        : "Send the report to?\n1. Police (women & children unit)\n2. Women's affairs office\n3. Both";
    case "rep_consent":
      return am
        ? `ሪፖርቱን ለ${s.to.map((x) => SVC.am[x]).join(" እና ")} (ልብ ወለድ) እንላክ?\nስም አይላክም።\n1. አዎ፣ ላክ\n2. ሰርዝ`
        : `Send your report to fictional ${s.to.map((x) => SVC.en[x]).join(" & ")}?\nNo name is sent.\n1. Yes, send\n2. Cancel`;
    case "learn":
      return am ? "ስለ አገልግሎቶች\n1. የጥቃት ዓይነቶች\n2. መብቶችዎ\n3. የአደጋ ጊዜ ቁጥሮች\n0. ተመለስ" : "Learn\n1. Forms of abuse\n2. Your rights\n3. Emergency numbers\n0. Back";
    case "learn_text":
    case "offline_text": {
      const k = s.key;
      const back = am ? "\n\n0. ተመለስ" : "\n\n0. Back";
      if (k === "forms")
        return (am ? "ጥቃት፦ አካላዊ፣ ወሲባዊ (በባልም ቢሆን)፣ ስሜታዊ፣ ኢኮኖሚያዊ፣ ያለዕድሜ ጋብቻ እና ግርዛት። የእርስዎ ጥፋት አይደለም።" : "Abuse can be physical, sexual (even by a husband), emotional, economic, child marriage or FGM. It is not your fault.") + back;
      if (k === "rights")
        return (am ? "ደህንነትና ክብር ይገባዎታል። እርዳታ መጠየቅ እና የራስዎን ውሳኔ መወሰን ይችላሉ። አገልግሎቱ ነፃ ነው።" : "You deserve safety and respect. You can ask for help and still make your own decisions. This service is free.") + back;
      if (k === "emergency") return EMERGENCY.map((e) => `${e.label[lang]}: ${e.number}`).join("\n") + back;
      if (k === "tips")
        return (am
          ? "1. ወደሚያምኑት ሰው ወይም ጤና ኬላ ይሂዱ\n2. ከተጎዱ በ72 ሰዓት ውስጥ ሕክምና\n3. ሚስጥራዊ ቃል ይስማሙ"
          : "1. Go to someone you trust or a health post\n2. If hurt, seek care within 72 hrs\n3. Agree a code word") + back;
      return (am ? "የተቀመጡ (ልብ ወለድ)፦\n" : "Saved (fictional):\n") + PROVIDERS.map((p) => `${SVC[lang][p.service]}: ${am ? p.nameAm : p.name}`).join("\n") + back;
    }
    case "status_ref":
      return am ? "የጉዳይ መለያ ቁጥር ያስገቡ\n(ለምሳሌ SR-AB12-34)\n\nፊደል ለመጻፍ ኪቦርድ ይጠቀሙ" : "Enter case reference\n(e.g. SR-AB12-34)\n\nUse your keyboard for letters";
    case "status_pin":
      return am ? "ባለ 4 አሃዝ ሚስጥር ቁጥር" : "Enter 4-digit PIN";
    case "end":
      return s.text;
    case "offline":
      return am
        ? "ኔትወርክ የለም\nአዲስ ጥያቄ መላክ አይቻልም።\n\nየተቀመጠ መረጃ፦\n1. የደህንነት ምክሮች\n2. የተቀመጡ አገልግሎቶች\n3. የአደጋ ጊዜ ቁጥሮች"
        : "NO NETWORK\nNew requests cannot be sent.\n\nSaved on this phone:\n1. Safety tips\n2. Saved services\n3. Emergency numbers";
  }
}

export default function Ussd() {
  const { lang, setLang } = useLang();
  const [online, setOnline] = useState(true);
  const [screen, setScreen] = useState<Screen>({ id: "idle" });
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setScreen(online ? { id: "idle" } : { id: "offline" });
    setInput("");
  }, [online]);

  const end = (text: string) => setScreen({ id: "end", text });

  const submit = () => {
    const v = input.trim();
    setInput("");
    const am = lang === "am";
    const s = screen;
    switch (s.id) {
      case "idle":
        if (v === CODE) setScreen({ id: "main" });
        else end(am ? "የማይታወቅ ቁጥር።\nEnd ይጫኑ።" : `Unknown code.\nTry ${CODE}`);
        return;
      case "main":
        if (v === "1") setScreen({ id: "req_services" });
        else if (v === "2") setScreen({ id: "provider", service: "legal" });
        else if (v === "3") setScreen({ id: "provider", service: "health" });
        else if (v === "4") setScreen({ id: "provider", service: "shelter" });
        else if (v === "5") setScreen({ id: "learn" });
        else if (v === "6") setScreen({ id: "status_ref" });
        else if (v === "7") setScreen({ id: "rep_type" });
        else if (v === "9") setLang(am ? "en" : "am");
        return;
      case "req_services": {
        if (v === "0") return setScreen({ id: "main" });
        const picks = [...new Set(v.split("").map((c) => SVC_ORDER[Number(c) - 1]).filter(Boolean))];
        if (picks.length) setScreen({ id: "req_region", services: picks });
        return;
      }
      case "req_region": {
        const r = REGION_OPTS[Number(v) - 1];
        if (r) setScreen({ id: "req_urgency", services: s.services, region: r });
        return;
      }
      case "req_urgency":
        if (["1", "2", "3"].includes(v)) setScreen({ id: "req_consent", services: s.services, region: s.region, urgent: v === "1" });
        return;
      case "req_consent": {
        if (v !== "1" && v !== "2") return;
        const r = createReferral({
          services: s.services,
          region: s.region,
          urgency: s.urgent ? "now" : "soon",
          contact: "check_ref",
          share: v === "1",
          channel: "ussd",
          lang,
        });
        end(
          am
            ? `ተቀምጧል${v === "1" ? " እና ተጋርቷል" : ""}።\nመለያ፦ ${r.ref}\nሚስጥር ቁጥር፦ ${r.pin}\nበጥንቃቄ ያስቀምጡ።\nሁኔታ ለማየት ${CODE} ከዚያ 6።`
            : `Saved${v === "1" ? " & shared" : ""}.\nRef: ${r.ref}\nPIN: ${r.pin}\nKeep these safe.\nCheck: ${CODE} then 6.`,
        );
        return;
      }
      case "rep_type": {
        if (v === "0") return setScreen({ id: "main" });
        const t = INCIDENTS[Number(v) - 1];
        if (t) setScreen({ id: "rep_region", type: t.id });
        return;
      }
      case "rep_region": {
        const r = REGION_OPTS[Number(v) - 1];
        if (r) setScreen({ id: "rep_to", type: s.type, region: r });
        return;
      }
      case "rep_to": {
        const to: ServiceId[] | undefined = ({ "1": ["police"], "2": ["women"], "3": ["police", "women"] } as Record<string, ServiceId[]>)[v];
        if (to) setScreen({ id: "rep_consent", type: s.type, region: s.region, to });
        return;
      }
      case "rep_consent": {
        if (v === "2") return end(am ? "ተሰርዟል። ምንም አልተላከም።" : "Cancelled. Nothing was sent.");
        if (v !== "1") return;
        const r = createReferral({
          kind: "report",
          incident: { type: s.type, when: "week", place: "other", by: "unsaid", ongoing: false },
          services: s.to,
          region: s.region,
          urgency: "soon",
          contact: "safe_call",
          share: true,
          channel: "ussd",
          lang,
        });
        scanForWarnings(readReferrals());
        end(
          am
            ? `ሪፖርትዎ ተልኳል።\nመለያ፦ ${r.ref}\nሚስጥር ቁጥር፦ ${r.pin}\nሁኔታ ለማየት ${CODE} ከዚያ 6።\nአደጋ ላይ ከሆኑ፦ 991`
            : `Report sent.\nRef: ${r.ref}\nPIN: ${r.pin}\nCheck: ${CODE} then 6.
In danger: 991`,
        );
        return;
      }
      case "provider":
        if (v === "1") setScreen({ id: "req_region", services: [s.service] });
        else if (v === "0") setScreen({ id: "main" });
        return;
      case "learn":
        if (v === "0") setScreen({ id: "main" });
        else if (v === "1") setScreen({ id: "learn_text", key: "forms" });
        else if (v === "2") setScreen({ id: "learn_text", key: "rights" });
        else if (v === "3") setScreen({ id: "learn_text", key: "emergency" });
        return;
      case "learn_text":
        setScreen({ id: "learn" });
        return;
      case "status_ref":
        if (v) setScreen({ id: "status_pin", ref: v.toUpperCase() });
        return;
      case "status_pin": {
        const r = findReferral(s.ref, v);
        if (!r) return end(am ? "አልተገኘም።" : "Not found.");
        if (!r.consent.shared) return end(`${r.ref}\n${am ? "ገና አልተጋራም" : "Not shared yet"}`);
        end(`${r.ref}\n` + r.items.map((i) => `${SVC[lang][i.service]}:\n ${ST[lang][i.status]}`).join("\n"));
        return;
      }
      case "offline":
        if (v === "1") setScreen({ id: "offline_text", key: "tips" });
        else if (v === "2") setScreen({ id: "offline_text", key: "services" });
        else if (v === "3") setScreen({ id: "offline_text", key: "emergency" });
        return;
      case "offline_text":
        setScreen({ id: "offline" });
        return;
      case "end":
        setScreen({ id: "idle" });
        return;
    }
  };

  const hangUp = () => {
    setInput("");
    setScreen(online ? { id: "idle" } : { id: "offline" });
  };
  const press = (k: string) => {
    setInput((x) => (x + k).slice(0, 20));
    inputRef.current?.focus();
  };

  const showInput = screen.id !== "end";

  return (
    <div className="min-h-[calc(100vh-34px)] bg-sand-100">
      <header className="border-b border-sand-200 bg-sand-50">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <Logo sub="Basic Phone" />
          </Link>
          <LangToggle />
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[360px_1fr]">
        {/* Phone */}
        <div className="mx-auto w-[300px]">
          <div className="rounded-[2.5rem] bg-[#2b2530] p-4 pb-6 shadow-2xl ring-4 ring-[#1b161f]">
            <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-[#1b161f]" />
            <div className="rounded-xl bg-[#c9d6b4] p-3 font-mono text-[13px] leading-snug text-[#1d2616] shadow-inner">
              <div className="mb-2 flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1">
                  {online ? <Signal className="h-3.5 w-3.5" aria-hidden /> : <SignalZero className="h-3.5 w-3.5" aria-hidden />}
                  {online ? "ET-NET" : "—"}
                </span>
                <span>USSD · SIM</span>
              </div>
              <pre className="h-[220px] overflow-y-auto whitespace-pre-wrap font-mono" data-testid="ussd-screen" aria-live="polite">
                {render(screen, lang)}
              </pre>
              {showInput && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submit();
                  }}
                  className="mt-2 border-t border-[#1d2616]/30 pt-2"
                >
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value.slice(0, 20))}
                    className="w-full bg-transparent font-mono text-base font-bold text-[#1d2616] outline-none placeholder:text-[#1d2616]/40"
                    placeholder={screen.id === "idle" ? CODE : "_"}
                    aria-label="Phone input"
                    autoComplete="off"
                  />
                </form>
              )}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <button onClick={submit} className="flex items-center justify-center rounded-full bg-emerald-600 py-2.5 text-white hover:bg-emerald-500" aria-label="Send / OK">
                <Phone className="h-5 w-5" aria-hidden />
              </button>
              <button onClick={() => setInput((x) => x.slice(0, -1))} className="flex items-center justify-center rounded-full bg-[#4a4250] py-2.5 text-white hover:bg-[#5a5161]" aria-label="Delete">
                <Delete className="h-5 w-5" aria-hidden />
              </button>
              <button onClick={hangUp} className="flex items-center justify-center rounded-full bg-red-600 py-2.5 text-white hover:bg-red-500" aria-label="End">
                <PhoneOff className="h-5 w-5" aria-hidden />
              </button>
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map((k) => (
                <button key={k} onClick={() => press(k)} className="rounded-2xl bg-[#3a3340] py-3 text-xl font-bold text-white hover:bg-[#4a4250] active:bg-[#5a5161]">
                  {k}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-muted">Type with the keypad or your keyboard · green = Send, red = End</p>
        </div>

        {/* Explanation */}
        <div className="space-y-4">
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 text-amber-950">
            <p className="flex items-center gap-2 font-bold">
              <Info className="h-5 w-5" aria-hidden /> USSD simulation — no real telecom connection
            </p>
            <p className="mt-1 text-sm">
              This screen imitates how a woman with a basic phone (no internet, no smartphone) could use Bina by dialling a short code. The code{" "}
              <span className="font-mono font-bold">{CODE}</span> is fictional. No SMS is sent and no call is made. Requests made here appear in the separate{" "}
              <Link to="/connect/ussd" className="font-bold underline">
                USSD dashboard
              </Link>
              .
            </p>
          </div>

          <div className="card p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold text-ink">Network simulation</p>
                <p className="text-sm text-muted">Switch off to see what happens without a connection.</p>
              </div>
              <button
                onClick={() => setOnline(!online)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-semibold ${online ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200" : "bg-red-50 text-red-800 ring-1 ring-red-200"}`}
                aria-pressed={!online}
              >
                {online ? <Signal className="h-4 w-4" aria-hidden /> : <WifiOff className="h-4 w-4" aria-hidden />}
                {online ? "Online" : "Offline"}
              </button>
            </div>
          </div>

          {!online && (
            <div className="card border-red-200 p-4">
              <p className="flex items-center gap-2 font-bold text-red-900">
                <WifiOff className="h-5 w-5" aria-hidden /> Offline information screen
              </p>
              <p className="mt-1 text-sm text-ink">
                Without a connection, <strong>new requests cannot be transmitted</strong> and status cannot be checked. The phone can still show information that was
                loaded earlier: basic safety guidance, emergency numbers and the saved service list. Saved information may be out of date.
              </p>
            </div>
          )}

          <div className="card p-4">
            <p className="font-bold text-ink">Try the demo scenario</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-ink">
              <li>
                Dial <span className="font-mono font-semibold">{CODE}</span> and press the green key.
              </li>
              <li>
                Press <span className="font-mono font-semibold">1</span> (Request help), then <span className="font-mono font-semibold">13</span> for legal support + safe accommodation.
              </li>
              <li>Choose a region and urgency, then <span className="font-mono font-semibold">1</span> to consent to sharing.</li>
              <li>
                Note the reference and PIN, then open the{" "}
                <Link to="/connect/ussd" className="font-bold underline">
                  USSD dashboard
                </Link>{" "}
                to see the request.
              </li>
              <li>
                Later: dial again and press <span className="font-mono font-semibold">6</span> to check status.
              </li>
            </ol>
          </div>

          <div className="card p-4">
            <p className="flex items-center gap-2 font-bold text-ink">
              <ShieldCheck className="h-5 w-5 text-plum-600" aria-hidden /> What a real rollout requires
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
              <li>A licensed USSD short code via a mobile network operator or aggregator.</li>
              <li>Sessions are short and time out; menus must stay under ~160 characters per screen.</li>
              <li>USSD menus leave no message history on the phone — useful for privacy — but network operators can see session data, so agreements are needed.</li>
              <li>Zero-rating so that dialling is free for survivors.</li>
            </ul>
          </div>

          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum-700 hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Survivor portal
          </Link>
        </div>
      </div>
    </div>
  );
}
