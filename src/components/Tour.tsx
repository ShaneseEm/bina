import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { useLang } from "../lib/i18n";
import type { Lang } from "../lib/i18n";

/**
 * Guided tour: dims the page, spotlights one control at a time and points at it
 * with an arrow and a short explanation. Shown on the first visit and again
 * whenever she comes back after an hour or more (she can always skip it);
 * "Show me around" in the footer replays it.
 * Esc skips, arrow keys move. Quick exit stays usable underneath.
 */

const DONE = "sera.tour.done";
/** A guide comes back when she returns after this long (she can always skip it). */
const AGAIN_MS = 60 * 60 * 1000;
/** Stored value = when she last finished or skipped it. Old "1" values count as long ago. */
const due = (key: string) => {
  const at = Number(localStorage.getItem(key) || 0);
  return !at || Date.now() - at > AGAIN_MS;
};
const EVT = "sera:tour";
type L4 = Record<Lang, string>;

/** Each step points at the first VISIBLE element matching one of its selectors. */
export type Step = { sel: string[]; title: L4; body: L4 };
const STEPS: Step[] = [
  {
    sel: [],
    title: { en: "Welcome to Bina", am: "ወደ ቢና እንኳን ደህና መጣሽ", om: "Baga gara Bina dhufte", ti: "ናብ ቢና እንቋዕ ብደሓን መጻእኪ" },
    body: {
      en: "A quick 30-second tour of the most important buttons. You can skip it at any time.",
      am: "በጣም አስፈላጊ የሆኑትን ቁልፎች የሚያሳይ የ30 ሰከንድ አጭር ጉብኝት። በማንኛውም ጊዜ መዝለል ትችያለሽ።",
      om: "Daawwannaa gabaabaa sekondii 30 kan qabduuwwan baay'ee barbaachisoo agarsiisu. Yeroo kamiyyuu irra darbuu dandeessa.",
      ti: "ናይ 30 ካልኢት ሓጺር መግለጺ ናይ እቶም ኣገደስቲ መጠወቒታት። ኣብ ዝኾነ ግዜ ክትሓልፍዮ ትኽእሊ ኢኺ።",
    },
  },
  {
    sel: ['[data-testid="home-mic"]', '[data-testid="side-mic"]'],
    title: { en: "In danger? Tap and speak", am: "አደጋ ላይ ነሽ? ተጫኚና ተናገሪ", om: "Balaa keessa? Tuqiitii dubbadhu", ti: "ኣብ ሓደጋ? ጠውቂ ተዛረቢ" },
    body: {
      en: "Tap the red microphone and say your secret word. Bina recognises your voice on this phone and alerts help and your trusted people with your location.",
      am: "ቀዩን ማይክሮፎን ተጫኚና ሚስጥራዊ ቃልሽን ተናገሪ። ቢና ድምፅሽን በዚህ ስልክ ላይ አውቆ እርዳታን እና የምታምኛቸውን ሰዎች ከአካባቢሽ ጋር ያሳውቃል።",
      om: "Maayikiroofoonii diimaa tuqiitii jecha kee iccitii dubbadhu. Bina sagalee kee bilbila kana irratti beekee gargaarsaa fi namoota amanattu bakka kee wajjin beeksisa.",
      ti: "ነቲ ቀይሕ ማይክሮፎን ጠውቂ እሞ ምስጢራዊ ቃልኪ ተዛረቢ። ቢና ድምጽኺ ኣብዚ ስልኪ ፈሊጡ ንሓገዝን ንእተኣምንዮም ሰባትን ምስ ቦታኺ የፍልጥ።",
    },
  },
  {
    sel: ['[data-tour="help"]'],
    title: { en: "Ask for support", am: "ድጋፍ ጠይቂ", om: "Deeggarsa gaafadhu", ti: "ደገፍ ሕተቲ" },
    body: {
      en: "Choose legal help, healthcare, a safe place to stay or someone to talk to. Nothing is shared without your consent.",
      am: "የሕግ እርዳታ፣ የጤና አገልግሎት፣ ደህንነቱ የተጠበቀ መጠለያ ወይም የሚያወራሽ ሰው ምረጪ። ያለ ፈቃድሽ ምንም አይጋራም።",
      om: "Gargaarsa seeraa, tajaajila fayyaa, iddoo jireenyaa nagaa ykn nama siin haasa'u filadhu. Hayyama kee malee homtuu hin qoodamu.",
      ti: "ሕጋዊ ሓገዝ፡ ሕክምና፡ ውሑስ መዕቆቢ ወይ ዘዛርበኪ ሰብ ምረጺ። ብዘይ ፍቓድኪ ዋላ ሓንቲ ኣይክፈልን።",
    },
  },
  {
    sel: ['[data-testid="home-report"]'],
    title: { en: "Report what happened", am: "የደረሰብሽን ሪፖርት አድርጊ", om: "Waan si irra gahe gabaasi", ti: "ዘጋጠመኪ ሕበሪ" },
    body: {
      en: "If it already happened, send a report to the police and the Women's Affairs office, only if you agree.",
      am: "ቀድሞ ከተከሰተ፣ ከፈቀድሽ ብቻ ለፖሊስ እና ለሴቶች ጉዳይ ቢሮ ሪፖርት ላኪ።",
      om: "Yoo duraan ta'e, yoo walii galte qofa gabaasa poolisii fi waajjira dhimma dubartootaatti ergi.",
      ti: "እንተ ኣቐዲሙ ኣጋጢሙ፡ እንተ ተሰማሚዕኪ ጥራይ ንፖሊስን ንቤት ጽሕፈት ጉዳይ ደቂ ኣንስትዮን ጸብጻብ ስደዲ።",
    },
  },
  {
    sel: ['[data-tour="status"]'],
    title: { en: "Check your request", am: "ጥያቄሽን ተከታተዪ", om: "Gaaffii kee hordofi", ti: "ሕቶኺ ተኸታተሊ" },
    body: {
      en: "Use your private reference and PIN to see if someone is helping you.",
      am: "አንድ ሰው እየረዳሽ መሆኑን ለማየት የግል መለያ ቁጥርሽን እና ፒንሽን ተጠቀሚ።",
      om: "Namni si gargaaraa jiraachuu isaa ilaaluuf lakkoofsa kee dhuunfaa fi PIN fayyadami።",
      ti: "ሓደ ሰብ ይሕግዘኪ ምህላዉ ንምርኣይ ውልቃዊ መወከሲን PIN ተጠቐሚ።",
    },
  },
  {
    sel: ['[data-testid="ask-open"]'],
    title: { en: "Questions? Ask Bina", am: "ጥያቄ አለሽ? ቢናን ጠይቂ", om: "Gaaffii qabdaa? Bina gaafadhu", ti: "ሕቶ ኣለኪ? ንቢና ሕተቲ" },
    body: {
      en: "Ask anything about how the app works, in your language.",
      am: "ስለ መተግበሪያው አሠራር ማንኛውንም ነገር በቋንቋሽ ጠይቂ።",
      om: "Waa'ee akkaataa appiin itti hojjetu waan kamiyyuu afaan keetiin gaafadhu.",
      ti: "ብዛዕባ ኣሰራርሓ እቲ ኣፕ ዝኾነ ነገር ብቋንቋኺ ሕተቲ።",
    },
  },
  {
    sel: ['[data-testid="lang-toggle"]'],
    title: { en: "Your language", am: "ቋንቋሽ", om: "Afaan kee", ti: "ቋንቋኺ" },
    body: {
      en: "Switch between English, Amharic, Afaan Oromo and Tigrinya at any time.",
      am: "በእንግሊዝኛ፣ አማርኛ፣ አፋን ኦሮሞ እና ትግርኛ መካከል በማንኛውም ጊዜ ቀይሪ።",
      om: "Yeroo kamiyyuu Afaan Ingiliffaa, Amaariffaa, Afaan Oromoo fi Tigriffaa gidduu jijjiiri.",
      ti: "ኣብ ዝኾነ ግዜ ኣብ መንጎ እንግሊዝኛ፡ ኣምሓርኛ፡ ኦሮምኛን ትግርኛን ቀይሪ።",
    },
  },
  {
    sel: ['[data-tour="exit"]'],
    title: { en: "Quick exit", am: "ፈጣን መውጫ", om: "Ba'iinsa ariifataa", ti: "ቅልጡፍ መውጽኢ" },
    body: {
      en: "If someone comes near, tap here. The page switches to a weather page at once.",
      am: "አንድ ሰው ከቀረበ እዚህ ተጫኚ። ገጹ ወዲያውኑ ወደ የአየር ሁኔታ ገጽ ይቀየራል።",
      om: "Yoo namni sitti dhihaate, as tuqi. Fuulli battaluma gara marsariitii haala qilleensaatti jijjiirama.",
      ti: "ሓደ ሰብ እንተ ቀረበ፡ ኣብዚ ጠውቒ። እቲ ገጽ ብኡንብኡ ናብ መርበብ ሓበሬታ ኩነታት ኣየር ይቕየር።",
    },
  },
];

const UI = {
  next: { en: "Next", am: "ቀጣይ", om: "Itti aanu", ti: "ዝቕጽል" },
  back: { en: "Back", am: "ተመለስ", om: "Duubatti", ti: "ተመለስ" },
  skip: { en: "Skip tour", am: "ጉብኝቱን ዝለል", om: "Irra darbi", ti: "ሕለፎ" },
  done: { en: "Got it", am: "ገባኝ", om: "Hubadheera", ti: "ተረዲኡኒ" },
  of: { en: "of", am: "ከ", om: "keessaa", ti: "ካብ" },
};

export const tourDone = () => !due(DONE);
/** Replay the tour (footer button). Goes home first if needed. */
export function startTour() {
  localStorage.removeItem(DONE);
  if (window.location.pathname !== "/") {
    window.history.pushState({}, "", "/");
    window.dispatchEvent(new PopStateEvent("popstate"));
  }
  setTimeout(() => window.dispatchEvent(new Event(EVT)), 50);
}

const visible = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
};
const find = (sel: string[]) => {
  for (const s of sel) for (const el of document.querySelectorAll(s)) if (visible(el)) return el as HTMLElement;
  return null;
};

type Box = { top: number; left: number; width: number; height: number };

/** Home-page tour (first visit; replayable from the footer). */
export default function Tour() {
  return <Coach storageKey={DONE} steps={STEPS} replay />;
}

/**
 * Generic arrow guide. Shows `steps` once per device (remembered under
 * `storageKey`); a step with no visible target is skipped.
 */
export function Coach({ storageKey, steps: all, replay = false }: { storageKey: string; steps: Step[]; replay?: boolean }) {
  const { tr } = useLang();
  const [open, setOpen] = useState(() => due(storageKey));
  const [ready, setReady] = useState(false);
  const [i, setI] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const [bh, setBh] = useState(190);

  // Steps whose target is not on screen (e.g. sidebar on phones) are skipped.
  const steps = ready ? all.filter((s) => !s.sel.length || find(s.sel)) : [];
  const step = steps[Math.min(i, steps.length - 1)];
  const last = i >= steps.length - 1;

  const close = useCallback(() => {
    localStorage.setItem(storageKey, String(Date.now()));
    setOpen(false);
  }, [storageKey]);

  // Wait until the page has rendered so targets can be found.
  useEffect(() => {
    const id = setTimeout(() => setReady(true), 250);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!replay) return;
    const again = () => {
      setI(0);
      setOpen(true);
    };
    window.addEventListener(EVT, again);
    return () => window.removeEventListener(EVT, again);
  }, [replay]);

  // Scroll the target into view when the step changes.
  useEffect(() => {
    if (!open || !step?.sel.length) return;
    find(step.sel)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [open, step]);

  // Follow the target while scrolling / resizing / animating.
  useEffect(() => {
    if (!open) return;
    let raf = 0;
    const tick = () => {
      const el = step?.sel.length ? find(step.sel) : null;
      const r = el?.getBoundingClientRect();
      setBox((b) => {
        if (!r) return b === null ? b : null;
        const n = { top: r.top, left: r.left, width: r.width, height: r.height };
        return b && Math.abs(b.top - n.top) < 0.5 && Math.abs(b.left - n.left) < 0.5 && b.width === n.width && b.height === n.height ? b : n;
      });
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [open, step]);

  useLayoutEffect(() => {
    if (bubble.current) setBh(bubble.current.offsetHeight);
  });

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") (last ? close() : setI((x) => x + 1));
      if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, last, close]);

  if (!open || !step) return null;

  // ---- layout: bubble below the target if it fits, otherwise above ----
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const W = Math.min(340, vw - 24);
  const PAD = 8; // spotlight padding
  const GAP = 44; // room for the arrow between target and bubble
  let top: number, left: number, below = true, arrowX = W / 2;
  if (box) {
    below = box.top + box.height + PAD + GAP + bh < vh || box.top < bh + GAP + PAD;
    top = below ? box.top + box.height + PAD + GAP : box.top - PAD - GAP - bh;
    const cx = box.left + box.width / 2;
    left = Math.max(12, Math.min(vw - W - 12, cx - W / 2));
    arrowX = Math.max(24, Math.min(W - 24, cx - left));
  } else {
    top = Math.max(12, vh / 2 - bh / 2);
    left = (vw - W) / 2;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={tr(step.title)} data-testid="tour">
      {/* dim layer with a hole around the target (click outside = nothing, so she doesn't lose her place) */}
      {box ? (
        <div
          className="pointer-events-none fixed rounded-2xl ring-2 ring-pink-strong transition-all duration-200"
          style={{
            top: box.top - PAD,
            left: box.left - PAD,
            width: box.width + PAD * 2,
            height: box.height + PAD * 2,
            boxShadow: "0 0 0 9999px rgb(20 10 8 / 0.6)",
          }}
          aria-hidden
        />
      ) : (
        <div className="fixed inset-0 bg-[rgb(20_10_8/0.6)]" aria-hidden />
      )}

      {/* the arrow pointing at the target */}
      {box && (
        <span
          className="pointer-events-none fixed flex h-9 w-9 animate-bounce items-center justify-center rounded-full bg-pink-strong text-ink shadow-lg"
          style={{ left: left + arrowX - 18, top: below ? top - GAP + 2 : top + bh + 6 }}
          aria-hidden
          data-testid="tour-arrow"
        >
          {below ? <ArrowUp className="h-5 w-5" /> : <ArrowDown className="h-5 w-5" />}
        </span>
      )}

      <div
        ref={bubble}
        className="pointer-events-auto fixed rounded-3xl border border-line bg-paper/90 p-5 text-ink shadow-2xl backdrop-blur-xl"
        style={{ top, left, width: W }}
        data-testid="tour-bubble"
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {i + 1} {tr(UI.of)} {steps.length}
          </p>
          <button onClick={close} className="-m-1 rounded-lg p-1 text-muted hover:bg-paper hover:text-ink" aria-label={tr(UI.skip)}>
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
        <h2 className="mt-1 text-lg font-bold">{tr(step.title)}</h2>
        <p className="mt-1.5 text-sm text-muted">{tr(step.body)}</p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <button onClick={close} className="text-sm font-semibold text-muted hover:text-ink hover:underline" data-testid="tour-skip">
            {tr(UI.skip)}
          </button>
          <div className="flex gap-2">
            {i > 0 && (
              <button onClick={() => setI(i - 1)} className="btn-secondary px-3 py-2 text-sm">
                {tr(UI.back)}
              </button>
            )}
            <button
              onClick={() => (last ? close() : setI(i + 1))}
              className="btn-primary px-4 py-2 text-sm"
              autoFocus
              data-testid="tour-next"
            >
              {last ? tr(UI.done) : tr(UI.next)}
            </button>
          </div>
        </div>
        <div className="mt-3 flex justify-center gap-1.5" aria-hidden>
          {steps.map((_, k) => (
            <span key={k} className={`h-1.5 rounded-full transition-all ${k === i ? "w-5 bg-pink-strong" : "w-1.5 bg-line"}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
