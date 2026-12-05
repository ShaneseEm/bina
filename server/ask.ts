import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";
import { DOCS, contextFor, searchWithContext } from "../src/lib/kb";
import { callClaude, hasAI, readJson, sanitizeTurns, sendJson } from "./llm";

/**
 * POST /api/ask — "Ask Bina" RAG endpoint.
 *  1. Retrieve the most relevant Bina documentation (BM25 over the knowledge base).
 *  2. If an AI key is configured, Claude answers ONLY from those passages, citing them.
 *  3. Otherwise answer { mode: "offline", sources } and the browser shows the passages.
 */

const SYSTEM = `You are "Ask Bina", the help assistant on the Bina home page. Bina is a survivor-centred gender-based violence (GBV) support and referral app for women and girls in Ethiopia.

Answer questions about how Bina works using ONLY the documentation passages provided in <docs>. Each passage starts with an id in square brackets.

Rules:
- If the passages do not contain the answer, say you don't have that information and suggest what Bina can help with. Never invent features, numbers, organisations or promises.
- Keep answers short: 2–5 sentences or a short numbered list. Plain, warm, simple words.
- Reply in the user's language (Amharic, Afaan Oromo, Tigrinya or English). Interface language is given below; the docs are given in that language.
- End with the ids you used, exactly like: Sources: [id1] [id2]
- Never ask for a real name, address or phone number. You cannot contact anyone, send alerts, or check a specific request.
- If the user may be in immediate danger, first tell them to call Police 991 or Ambulance 907 if they can, or use the red microphone on the home screen, then answer.`;

export async function handleAsk(req: IncomingMessage, res: ServerResponse) {
        if (req.method === "GET") return sendJson(res, 200, { mode: hasAI() ? "ai" : "offline" });
        if (req.method !== "POST") return sendJson(res, 405, { error: "method" });
        let body: { messages?: unknown; lang?: unknown };
        try {
          body = await readJson(req);
        } catch {
          return sendJson(res, 400, { error: "bad request" });
        }
        const turns = sanitizeTurns(body.messages, 8);
        const last = turns.at(-1);
        if (!last || last.role !== "user") return sendJson(res, 400, { error: "empty" });
        const lang = body.lang === "am" || body.lang === "om" || body.lang === "ti" ? body.lang : "en";
        const langName = { en: "English", am: "Amharic", om: "Afaan Oromo", ti: "Tigrinya" }[lang];

        // Retrieve with the latest question plus the previous one (handles follow-ups like "and how do I cancel it?").
        const prevUser = [...turns].reverse().slice(1).find((t) => t.role === "user")?.content ?? "";
        const hits = searchWithContext(last.content, prevUser, 4);
        const sources = hits.map((h) => h.doc.id);

        if (!hasAI()) return sendJson(res, 200, { mode: "offline", sources });

        const docs = hits.length ? contextFor(hits, lang) : "(no matching documentation)";
        const messages = turns.map((t, i) =>
          i === turns.length - 1 ? { role: t.role, content: `<docs>\n${docs}\n</docs>\n\nQuestion: ${t.content}` } : t,
        );
        const answer = await callClaude(`${SYSTEM}\n\nInterface language: ${langName}.`, messages, 1500);
        if (!answer) return sendJson(res, 200, { mode: "offline", sources });

        // Show only sources the model actually cited (fall back to retrieved ones).
        const cited = [...answer.matchAll(/\[([a-z-]+)\]/g)].map((m) => m[1]).filter((id) => DOCS.some((d) => d.id === id));
        const clean = answer.replace(/\n*Sources:.*$/s, "").trim();
        return sendJson(res, 200, { mode: "ai", answer: clean, sources: cited.length ? [...new Set(cited)] : sources });
}

export function askApi(): Plugin {
  return {
    name: "sera-ask-api",
    configureServer(server) {
      server.middlewares.use("/api/ask", (req, res) => void handleAsk(req, res));
    },
  };
}
