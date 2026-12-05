import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Phone, RotateCcw, Send, Bot, WifiOff, Siren } from "lucide-react";
import { useLang } from "../lib/i18n";
import { MAIN_OPTIONS, detectDanger, mockReply, type Reply } from "../lib/content";
import { EMERGENCY } from "../lib/data";
import BackLink from "../components/BackLink";

type Msg = { role: "user" | "assistant"; text: string; reply?: Reply };

/**
 * Conversation is held in memory only — never written to storage or logs.
 * Tapped options use the pre-written flows (instant, reliable); free text goes to
 * the server-side AI endpoint when configured, otherwise to the same mock engine.
 */
export default function Assistant() {
  const { t, lang, uiLang } = useLang();
  const [mode, setMode] = useState<"ai" | "mock">("mock");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/assistant")
      .then((r) => r.json())
      .then((d) => setMode(d.mode === "ai" ? "ai" : "mock"))
      .catch(() => setMode("mock"));
  }, []);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, busy]);

  const pick = (id: string, label: string) => {
    setMsgs((m) => [...m, { role: "user", text: label }, { role: "assistant", text: "", reply: mockReply(`#${id}`, lang) }]);
  };

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim();
    if (!q || busy) return;
    setText("");
    const next: Msg[] = [...msgs, { role: "user", text: q }];
    setMsgs(next);
    const danger = detectDanger(q);

    if (mode === "ai") {
      setBusy(true);
      try {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lang: uiLang,
            messages: next.map((m) => ({ role: m.role, content: m.reply?.text ?? m.text })),
          }),
        });
        const d = await res.json();
        if (d.mode === "ai" && d.reply) {
          setMsgs((m) => [...m, { role: "assistant", text: "", reply: { text: d.reply, danger, options: MAIN_OPTIONS(lang).slice(0, 3) } }]);
          return;
        }
      } catch {
        /* fall through to mock */
      } finally {
        setBusy(false);
      }
    }
    setMsgs((m) => [...m, { role: "assistant", text: "", reply: mockReply(q, lang) }]);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <BackLink />
        {msgs.length > 0 && (
          <button onClick={() => setMsgs([])} className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum-700 hover:underline">
            <RotateCcw className="h-4 w-4" aria-hidden /> {t("asClear")}
          </button>
        )}
      </div>
      <header className="flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-2xl font-bold text-plum-900">{t("asTitle")}</h1>
        <span className={`chip ${mode === "ai" ? "bg-plum-100 text-plum-800" : "bg-sand-200 text-ink"}`}>
          {mode === "ai" ? <Bot className="h-3.5 w-3.5" aria-hidden /> : <WifiOff className="h-3.5 w-3.5" aria-hidden />}
          {mode === "ai" ? t("asModeAi") : t("asModeMock")}
        </span>
      </header>

      <div className="card flex min-h-[420px] flex-col">
        <div className="flex-1 space-y-4 p-4" aria-live="polite">
          <Bubble>
            <p>{t("asIntro")}</p>
            <Options list={MAIN_OPTIONS(lang)} onPick={pick} />
          </Bubble>
          {msgs.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-md bg-plum-700 px-4 py-2.5 text-white">{m.text}</p>
              </div>
            ) : (
              <Bubble key={i}>
                {m.reply?.danger && <DangerCard />}
                <p className="whitespace-pre-line">{m.reply?.text}</p>
                {m.reply?.cta && (
                  <Link to={m.reply.cta.to} className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-plum-700 px-3 py-2 text-sm font-semibold text-white hover:bg-plum-800">
                    {m.reply.cta.label} <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                )}
                {m.reply?.options && i === msgs.length - 1 && <Options list={m.reply.options} onPick={pick} />}
              </Bubble>
            ),
          )}
          {busy && <Bubble><span className="text-muted">{t("asThinking")}</span></Bubble>}
          <div ref={endRef} />
        </div>
        <form onSubmit={send} className="flex gap-2 border-t border-sand-200 p-3">
          <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("asPlaceholder")} maxLength={1000} autoComplete="off" aria-label={t("asPlaceholder")} />
          <button className="btn-primary px-4" disabled={!text.trim() || busy} aria-label={t("asSend")}>
            <Send className="h-5 w-5" aria-hidden />
          </button>
        </form>
      </div>
      <p className="text-center text-xs text-muted">{t("asDisclaimer")}</p>
    </div>
  );
}

function Bubble({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-2.5">
      <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-plum-100 text-xs font-bold text-plum-800" aria-hidden>
        S
      </span>
      <div className="max-w-[88%] rounded-2xl rounded-tl-md bg-sand-100 px-4 py-3 text-ink">{children}</div>
    </div>
  );
}

function Options({ list, onPick }: { list: { id: string; label: string }[]; onPick: (id: string, label: string) => void }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {list.map((o) => (
        <button
          key={o.id}
          onClick={() => onPick(o.id, o.label)}
          className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${
            o.id === "danger" ? "border-red-200 bg-white text-red-800 hover:bg-red-50" : "border-plum-200 bg-white text-plum-800 hover:bg-plum-50"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function DangerCard() {
  const { t, tr } = useLang();
  return (
    <div className="mb-3 rounded-xl bg-red-700 p-3 text-white">
      <p className="flex items-center gap-1.5 font-bold">
        <Siren className="h-4 w-4" aria-hidden /> {t("asDanger")}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {EMERGENCY.slice(0, 2).map((e) => (
          <a key={e.number} href={`tel:${e.number}`} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-sm font-bold text-red-800">
            <Phone className="h-4 w-4" aria-hidden /> {tr(e.label)} {e.number}
          </a>
        ))}
        <Link to="/emergency" className="inline-flex items-center rounded-lg px-2 py-1.5 text-sm font-semibold underline">
          {t("inDangerSub")}
        </Link>
      </div>
    </div>
  );
}
