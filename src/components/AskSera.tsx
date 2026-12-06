import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { MessageCircleQuestion, X, Send, Bot as BotIcon, BookOpen, ArrowRight, Phone, Siren } from "lucide-react";
import { useLang, type Key } from "../lib/i18n";
import { DOCS, MIN_SCORE, searchWithContext, type Doc } from "../lib/kb";
import { detectDanger } from "../lib/content";
import { TALK, smallTalk, stripGreeting } from "../lib/smalltalk";

type Msg =
  | { role: "user"; text: string }
  | { role: "bot"; text: string; sources: string[]; kind: "ai" | "direct" | "maybe" | "none" | "chat"; danger?: boolean };

const SUGGEST: Key[] = ["askQ1", "askQ2", "askQ3", "askQ4"];
const docById = (id: string) => DOCS.find((d) => d.id === id);

/**
 * "Ask Bina" — a RAG help chatbot on the landing page.
 * Retrieval runs over Bina's own documentation; with an AI key the server
 * has Claude answer only from the retrieved passages, otherwise the best passage
 * is shown directly. Conversation is kept in memory only.
 */
export default function AskSera() {
  const { t, uiLang } = useLang();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"ai" | "offline">("offline");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    fetch("/api/ask")
      .then((r) => r.json())
      .then((d) => setMode(d.mode === "ai" ? "ai" : "offline"))
      .catch(() => setMode("offline"));
  }, [open]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [msgs, busy, expanded]);

  const offlineAnswer = (q: string, prev: string): Msg => {
    const hits = searchWithContext(q, prev, 3);
    const danger = detectDanger(q);
    if (!hits.length) return { role: "bot", kind: "none", text: t("askNone"), sources: ["request", "voice-alert", "consent"], danger };
    const top = hits[0];
    if (top.score < MIN_SCORE) return { role: "bot", kind: "none", text: t("askNone"), sources: hits.map((h) => h.doc.id), danger };
    return {
      role: "bot",
      kind: top.score < 4 ? "maybe" : "direct",
      text: top.doc.text[uiLang],
      sources: hits.map((h) => h.doc.id),
      danger,
    };
  };

  const ask = async (q: string) => {
    q = q.trim();
    if (!q || busy) return;
    setText("");
    setExpanded(null);
    const history = [...msgs, { role: "user", text: q } as Msg];
    setMsgs(history);
    // Greetings, thanks, "who are you"... answer right away (no search, no AI call).
    const talk = smallTalk(q);
    if (talk) {
      setMsgs((m) => [...m, { role: "bot", kind: "chat", text: TALK[talk][uiLang], sources: [], danger: detectDanger(q) }]);
      return;
    }
    const query = stripGreeting(q); // "hi, how do I get help?" -> "how do I get help"
    const prev = [...msgs].reverse().find((m) => m.role === "user" && !smallTalk(m.text))?.text ?? "";
    setBusy(true);
    let reply: Msg | null = null;
    try {
      const r = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang: uiLang,
          messages: history.map((m, i) => ({
            role: m.role === "user" ? "user" : "assistant",
            content: i === history.length - 1 ? query : m.text,
          })),
        }),
      });
      const d = await r.json();
      if (d.mode === "ai" && d.answer) reply = { role: "bot", kind: "ai", text: d.answer, sources: d.sources ?? [], danger: detectDanger(q) };
    } catch {
      /* offline */
    }
    setMsgs((m) => [...m, reply ?? offlineAnswer(query, prev)]);
    setBusy(false);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(text);
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="btn-primary fixed bottom-5 right-5 z-30 rounded-full px-5 py-3.5 text-lg"
          data-testid="ask-open"
        >
          <MessageCircleQuestion className="h-5 w-5" aria-hidden /> {t("askBtn")}
        </button>
      )}
      {open && (
        <div
          role="dialog"
          aria-label={t("askTitle")}
          className="fixed inset-x-0 bottom-0 z-40 flex max-h-[85vh] flex-col rounded-t-3xl border-2 border-ink bg-white/75 shadow-[6px_6px_0_0_#1c1719] backdrop-blur-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:max-h-[640px] sm:w-[400px] sm:rounded-3xl"
          data-testid="ask-panel"
        >
          <header className="flex items-start justify-between gap-2 rounded-t-[22px] border-b-2 border-ink bg-pink px-4 py-3 text-ink">
            <div>
              <p className="flex items-center gap-2 text-lg font-extrabold">
                <MessageCircleQuestion className="h-5 w-5" aria-hidden /> {t("askTitle")}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-ink/80">
                {mode === "ai" ? <BotIcon className="h-3 w-3" aria-hidden /> : <BookOpen className="h-3 w-3" aria-hidden />}
                {mode === "ai" ? t("askAi") : t("askOffline")}
              </p>
            </div>
            <button onClick={() => setOpen(false)} className="rounded-xl border-2 border-ink bg-white p-1.5 hover:bg-plum-50" aria-label="Close">
              <X className="h-5 w-5" aria-hidden />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            <Bot>
              <p>{t("askIntro")}</p>
            </Bot>
            {msgs.length === 0 && (
              <div className="flex flex-wrap gap-2 pl-9">
                {SUGGEST.map((k) => (
                  <button key={k} onClick={() => ask(t(k))} className="rounded-full border-2 border-ink bg-white px-3 py-1.5 text-sm font-bold text-ink shadow-[0_2px_0_0_#1c1719] hover:bg-pink active:translate-y-0.5 active:shadow-none">
                    {t(k)}
                  </button>
                ))}
              </div>
            )}
            {msgs.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="flex justify-end">
                  <p className="max-w-[85%] rounded-2xl rounded-br-md border-2 border-ink bg-pink px-3.5 py-2 font-semibold text-ink">{m.text}</p>
                </div>
              ) : (
                <Bot key={i}>
                  {m.danger && <DangerNote />}
                  {m.kind === "maybe" && <p className="mb-1 text-xs font-semibold text-muted">{t("askMaybe")}</p>}
                  <p className="whitespace-pre-line" data-testid="ask-answer">
                    {m.text}
                  </p>
                  {m.sources.length > 0 && (
                    <div className="mt-2.5 border-t border-sand-200 pt-2">
                      <p className="mb-1.5 text-xs font-semibold text-muted">{m.kind === "none" ? t("askRelated") : t("askSources")}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {m.sources.map(docById).filter((d): d is Doc => !!d).map((d) => (
                          <button
                            key={d.id}
                            onClick={() => (m.kind === "none" ? ask(d.title[uiLang]) : setExpanded(expanded === `${i}:${d.id}` ? null : `${i}:${d.id}`))}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold border-[1.5px] border-ink ${expanded === `${i}:${d.id}` ? "bg-pink-strong text-ink" : "bg-white text-ink hover:bg-pink"}`}
                            data-testid="ask-source"
                          >
                            <BookOpen className="h-3 w-3" aria-hidden /> {d.title[uiLang]}
                          </button>
                        ))}
                      </div>
                      {m.sources.map(docById).filter((d): d is Doc => !!d).map((d) =>
                        expanded === `${i}:${d.id}` ? (
                          <div key={d.id} className="mt-2 rounded-xl border-2 border-ink bg-white p-2.5 text-sm">
                            {d.text[uiLang]}
                            {d.link && (
                              <Link to={d.link.to} className="mt-1.5 flex items-center gap-1 text-sm font-semibold text-plum-700 hover:underline">
                                {d.link.label[uiLang]} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                              </Link>
                            )}
                          </div>
                        ) : null,
                      )}
                      {m.kind !== "none" && docById(m.sources[0])?.link && (
                        <Link to={docById(m.sources[0])!.link!.to} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-plum-700 hover:underline">
                          {docById(m.sources[0])!.link!.label[uiLang]} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                        </Link>
                      )}
                    </div>
                  )}
                </Bot>
              ),
            )}
            {msgs.at(-1)?.role === "bot" && (msgs.at(-1) as { kind: string }).kind === "chat" && !busy && (
              <div className="flex flex-wrap gap-2 pl-9" data-testid="ask-chips">
                {SUGGEST.map((k) => (
                  <button key={k} onClick={() => ask(t(k))} className="rounded-full border-2 border-ink bg-white px-3 py-1.5 text-sm font-bold text-ink shadow-[0_2px_0_0_#1c1719] hover:bg-pink active:translate-y-0.5 active:shadow-none">
                    {t(k)}
                  </button>
                ))}
              </div>
            )}
            {busy && (
              <Bot>
                <span className="inline-flex gap-1" aria-label="…">
                  {[0, 1, 2].map((k) => (
                    <span key={k} className="h-2 w-2 animate-bounce rounded-full bg-plum-400" style={{ animationDelay: `${k * 120}ms` }} />
                  ))}
                </span>
              </Bot>
            )}
            <div ref={end} />
          </div>

          <form onSubmit={submit} className="flex gap-2 border-t-2 border-ink p-3">
            <input
              className="input py-2.5"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("askPh")}
              maxLength={500}
              autoComplete="off"
              aria-label={t("askPh")}
              data-testid="ask-input"
            />
            <button className="btn-primary px-3.5 py-2.5" disabled={!text.trim() || busy} aria-label="Send">
              <Send className="h-5 w-5" aria-hidden />
            </button>
          </form>
          <p className="px-4 pb-3 text-center text-[11px] text-muted">{t("askNotChat")}</p>
        </div>
      )}
    </>
  );
}

function Bot({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-2">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-pink text-ink" aria-hidden>
        <MessageCircleQuestion className="h-4 w-4" />
      </span>
      <div className="max-w-[88%] rounded-2xl rounded-tl-md border-2 border-ink bg-white/85 px-3.5 py-2.5 text-sm text-ink">{children}</div>
    </div>
  );
}

function DangerNote() {
  const { t } = useLang();
  return (
    <div className="mb-2 rounded-xl border-2 border-ink bg-red-600 p-2.5 text-white">
      <p className="flex items-center gap-1.5 text-sm font-bold">
        <Siren className="h-4 w-4" aria-hidden /> {t("asDanger")}
      </p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        <a href="tel:991" className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-red-800">
          <Phone className="h-3.5 w-3.5" aria-hidden /> 991
        </a>
        <a href="tel:907" className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-red-800">
          <Phone className="h-3.5 w-3.5" aria-hidden /> 907
        </a>
      </div>
    </div>
  );
}
