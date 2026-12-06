import type { Plugin } from "vite";
import type { IncomingMessage, ServerResponse } from "node:http";
import { toE164 } from "../src/lib/phone";

/**
 * POST /api/alert — deliver an emergency alert as SMS + voice call.
 *
 * Real delivery happens ONLY when a Twilio account is configured in .env:
 *   TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM
 *   ALERT_TO_POLICE, ALERT_TO_AMBULANCE, ALERT_TO_FIRE   (responder desk numbers)
 *   ALERT_ALLOW_TRUSTED=1   (also text the survivor's up-to-6 contacts)
 *
 * Responder numbers come from the server config, never from the browser, so the
 * demo can never text or ring 991/907/939 directly (those lines don't take SMS).
 * Without config, the alert is "simulated" and still appears in Bina Connect.
 * Message content is never logged.
 *
 * POST /api/warn — an area safety notice (repeat incidents in one place).
 * Sent for real only when Twilio is configured AND WARN_SEND=1. Recipients are
 * the numbers in WARN_TO (comma-separated, in language WARN_LANG, default "am")
 * plus, if she gave one, the survivor's own number from this device.
 */

type Body = { action?: string; sms?: string; voice?: string; contacts?: unknown; text?: Record<string, unknown>; own?: { phone?: unknown; lang?: unknown } };
type Delivery = { channel: "sms" | "voice"; to: string; mode: "sent" | "simulated" | "failed"; detail?: string };

const ENV_FOR: Record<string, string> = { police: "ALERT_TO_POLICE", ambulance: "ALERT_TO_AMBULANCE", fire: "ALERT_TO_FIRE" };

function readJson(req: IncomingMessage): Promise<Body> {
  const pre = (req as IncomingMessage & { body?: unknown }).body;
  if (pre !== undefined && pre !== null && pre !== "") return Promise.resolve((typeof pre === "string" ? JSON.parse(pre) : pre) as never);
  return new Promise((resolve, reject) => {
    let d = "";
    req.on("data", (c) => {
      d += c;
      if (d.length > 10_000) reject(new Error("too large"));
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(d || "{}"));
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

const json = (res: ServerResponse, status: number, body: unknown) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
};

const mask = (n: string) => (n.length > 4 ? `…${n.slice(-4)}` : n);
const xml = (s: string) => s.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);

async function twilio(path: string, params: Record<string, string>) {
  const sid = process.env.TWILIO_ACCOUNT_SID!, token = process.env.TWILIO_AUTH_TOKEN!;
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/${path}.json`, {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(params),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
}

export async function handleWarn(req: IncomingMessage, res: ServerResponse) {
        if (req.method !== "POST") return json(res, 405, { error: "method" });
        let b: Body;
        try {
          b = await readJson(req);
        } catch {
          return json(res, 400, { error: "bad request" });
        }
        const text = (l: unknown) => String(b.text?.[String(l)] ?? b.text?.en ?? "").slice(0, 600);
        if (!text("en")) return json(res, 400, { error: "empty" });
        const configured = !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM);
        if (!configured || process.env.WARN_SEND !== "1") return json(res, 200, { mode: "simulated", detail: "Area notices not enabled on the SMS gateway" });
        const to: { phone: string; body: string }[] = (process.env.WARN_TO ?? "")
          .split(",")
          .map((x) => toE164(x))
          .filter((x): x is string => !!x)
          .slice(0, 50)
          .map((phone) => ({ phone, body: text(process.env.WARN_LANG || "am") }));
        const own = b.own ? toE164(String(b.own.phone ?? "")) : null;
        if (own && !to.some((x) => x.phone === own)) to.push({ phone: own, body: text(b.own?.lang) });
        if (!to.length) return json(res, 200, { mode: "simulated", detail: "No registered numbers configured (WARN_TO)" });
        const results = await Promise.allSettled(to.map((x) => twilio("Messages", { To: x.phone, From: process.env.TWILIO_FROM!, Body: x.body })));
        const ok = results.filter((r) => r.status === "fulfilled").length;
        console.warn(`[warn] area notice: ${ok}/${to.length} sent`);
        return json(res, 200, { mode: ok ? "sent" : "failed", detail: `${ok}/${to.length} numbers` });
}

export async function handleAlert(req: IncomingMessage, res: ServerResponse) {
        if (req.method !== "POST") return json(res, 405, { error: "method" });
        let b: Body;
        try {
          b = await readJson(req);
        } catch {
          return json(res, 400, { error: "bad request" });
        }
        const sms = String(b.sms ?? "").slice(0, 600);
        const voice = String(b.voice ?? sms).slice(0, 1000);
        const action = String(b.action ?? "");
        if (!sms) return json(res, 400, { error: "empty" });

        const configured = !!(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM);
        const desk = ENV_FOR[action] ? process.env[ENV_FOR[action]] : undefined;
        const contacts = (Array.isArray(b.contacts) ? b.contacts : [])
          .map((c) => toE164(String(c)))
          .filter((c): c is string => !!c)
          .filter((c, i, all) => all.indexOf(c) === i)
          .slice(0, 6);
        const contactsReal = configured && process.env.ALERT_ALLOW_TRUSTED === "1";
        const deliveries: Delivery[] = [];

        // 1) Responder desk (police / ambulance / fire): SMS + voice call.
        if (action !== "trusted") {
          if (!configured || !desk) {
            deliveries.push(
              { channel: "sms", to: "responder desk", mode: "simulated", detail: "No SMS gateway configured" },
              { channel: "voice", to: "responder desk", mode: "simulated", detail: "No voice gateway configured" },
            );
          } else {
            try {
              await twilio("Messages", { To: desk, From: process.env.TWILIO_FROM!, Body: sms });
              deliveries.push({ channel: "sms", to: mask(desk), mode: "sent" });
            } catch (e) {
              deliveries.push({ channel: "sms", to: mask(desk), mode: "failed", detail: (e as Error).message });
            }
            try {
              const twiml = `<Response><Say voice="alice">${xml(voice)}</Say><Pause length="1"/><Say voice="alice">${xml(voice)}</Say></Response>`;
              await twilio("Calls", { To: desk, From: process.env.TWILIO_FROM!, Twiml: twiml });
              deliveries.push({ channel: "voice", to: mask(desk), mode: "sent" });
            } catch (e) {
              deliveries.push({ channel: "voice", to: mask(desk), mode: "failed", detail: (e as Error).message });
            }
          }
        }

        // 2) Her relatives / friends: SMS each one.
        if (contacts.length) {
          if (!contactsReal) {
            deliveries.push({ channel: "sms", to: `${contacts.length} contacts`, mode: "simulated", detail: "Contact SMS not enabled" });
          } else {
            const results = await Promise.allSettled(contacts.map((to) => twilio("Messages", { To: to, From: process.env.TWILIO_FROM!, Body: sms })));
            const ok = results.filter((r) => r.status === "fulfilled").length;
            deliveries.push({ channel: "sms", to: `${ok}/${contacts.length} contacts`, mode: ok ? "sent" : "failed" });
          }
        }
        console.warn(`[alert] ${action}: ${deliveries.map((d) => `${d.channel}=${d.mode}`).join(", ")}`);
        return json(res, 200, { deliveries });
}

export function alertApi(): Plugin {
  return {
    name: "sera-alert-api",
    configureServer(server) {
      server.middlewares.use("/api/warn", (req, res) => void handleWarn(req, res));

      server.middlewares.use("/api/alert", (req, res) => void handleAlert(req, res));
    },
  };
}
