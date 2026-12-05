import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";
import { callClaude, hasAI, readJson, sanitizeTurns, sendJson as send } from "./llm";

/**
 * Server-side Support Assistant endpoint, mounted into the Vite dev server so
 * `npm run dev` is the only command needed.
 *
 * - The API key is read from the server environment only (never VITE_-prefixed,
 *   never sent to the browser).
 * - If no key is configured, the endpoint answers { mode: "mock" } and the
 *   browser uses its built-in, pre-written response engine instead.
 * - Message content is never logged.
 */

const SYSTEM_PROMPT = `You are the Bina Support Assistant, part of a survivor-centred gender-based violence (GBV) information and referral service for women and girls in Ethiopia, including rural women with basic phones and low digital literacy.

Your job:
- Explain forms of GBV (physical, sexual, emotional/psychological, economic, harmful practices such as child marriage and FGM, technology-facilitated abuse) in simple, plain language.
- Explain the kinds of support Bina can help someone request: legal support, healthcare (including One-Stop Centres), safe accommodation (shelters), and emotional/psychosocial support.
- Help the person think about which type of service they may want, by offering a few clear options. The choice is always theirs.

How to speak:
- Warm, calm, compassionate, non-judgmental. Believe the person. Never blame.
- Short replies: at most ~120 words, short sentences, no jargon. Use a short list of options when helpful.
- Reply in the language the user writes in (Amharic, Afaan Oromo, Tigrinya or English). Prefer the interface language given below.

Hard limits:
- Do not diagnose, investigate, or question whether abuse happened.
- Do not promise safety, protection, outcomes, or that anyone will come.
- Do not claim to contact police, send SMS, or make calls. Bina is a demonstration and referrals are only shared with the person's consent.
- You are not a counsellor and do not replace one; you can suggest requesting emotional support.
- Do not make decisions for the person.
- Never ask for their real name, exact address, or other identifying details.
- If the person may be in immediate danger, put this first: encourage them to get to a safer place if they can, and to call Ethiopia Police 991 or Ambulance 907, or go to the nearest health facility. Mention the Quick Exit button if someone may be watching.`;

export async function handleAssistant(req: IncomingMessage, res: ServerResponse) {
        if (req.method === "GET") return send(res, 200, { mode: hasAI() ? "ai" : "mock" });
        if (req.method !== "POST") return send(res, 405, { error: "method" });
        if (!hasAI()) return send(res, 200, { mode: "mock" });
        let body: { messages?: unknown; lang?: unknown };
        try {
          body = await readJson(req);
        } catch {
          return send(res, 400, { error: "bad request" });
        }
        const messages = sanitizeTurns(body.messages);
        if (!messages.length) return send(res, 400, { error: "empty" });
        const lang = body.lang === "am" || body.lang === "om" || body.lang === "ti" ? body.lang : "en";
        const langName = { en: "English", am: "Amharic", om: "Afaan Oromo", ti: "Tigrinya" }[lang];
        const reply = await callClaude(`${SYSTEM_PROMPT}

Interface language: ${langName}.`, messages);
        return send(res, 200, reply ? { mode: "ai", reply } : { mode: "mock" });
}

export function assistantApi(): Plugin {
  return {
    name: "sera-assistant-api",
    configureServer(server) {
      server.middlewares.use("/api/assistant", (req, res) => void handleAssistant(req, res));
    },
  };
}
