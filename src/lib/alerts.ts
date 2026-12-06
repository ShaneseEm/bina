import { useSyncExternalStore } from "react";
import { regionName } from "./data";
import { ACTIONS, type ActionId, type VoiceProfile } from "./voice";
import { getFix, mapsLink, metres, nearestDesk, watchFix, type Fix } from "./location";
import { toE164 } from "./phone";

/**
 * Emergency alerts raised by a voice safety word. Like referrals, they live in
 * this browser's storage (demo) and show up live in Bina Connect. If an SMS /
 * voice gateway is configured on the server, they are also sent for real.
 */

export type Delivery = { channel: "sms" | "voice"; to: string; mode: "sent" | "simulated" | "failed"; detail?: string };

export interface Alert {
  id: string;
  at: number;
  action: ActionId;
  recipient: string;
  alias: string;
  region: string;
  area?: string;
  lang: "en" | "am";
  sms: string;
  voice: string;
  status: "active" | "acknowledged" | "false_alarm";
  ackAt?: number;
  cancelAt?: number;
  deliveries: Delivery[];
  /** GPS position at the moment of the alert (if she allowed location). */
  fix?: Fix;
  /** Nearest regional desk chosen from her position, e.g. "Adama". */
  desk?: string;
  /** True while the phone is still getting her position. */
  locating?: boolean;
  /** Names of the relatives/friends notified. */
  contacts: string[];
  /** Live location: later, better or moved readings sent as updates while the alert is open. */
  updates?: { fix: Fix; at: number; sms: string }[];
}

const KEY = "sera.alerts.v1";
const EVT = "sera:alerts";
let cache: Alert[] | null = null;

const read = (): Alert[] => {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    cache = [];
  }
  return cache!;
};
const write = (list: Alert[]) => {
  cache = list;
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event(EVT));
};
const subscribe = (cb: () => void) => {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      cache = null;
      cb();
    }
  };
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", onStorage);
  };
};
export const useAlerts = () => useSyncExternalStore(subscribe, read, read);

const RECIPIENT: Record<Exclude<ActionId, "trusted">, string> = {
  police: "Police liaison desk",
  ambulance: "Ambulance / One-Stop Centre desk",
  fire: "Fire & emergency desk",
};

type Loc = { fix: Fix | null; desk: string | null; deskRegion: string | null };

export function recipientFor(action: ActionId, p: VoiceProfile, loc?: Loc) {
  const n = p.contacts?.length ?? 0;
  if (action === "trusted") return `${n} trusted contact${n === 1 ? "" : "s"}`;
  const desk = loc?.desk ? ` — ${loc.desk}` : loc?.fix ? " — national desk (outside regional coverage)" : "";
  return `${RECIPIENT[action]}${desk}${n ? ` + ${n} contact${n === 1 ? "" : "s"}` : ""}`;
}

const time = (ms: number) => new Date(ms).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/** Compose the message a third party can act on: who, what help, where (GPS if available), when. */
export function composeMessage(action: ActionId, p: VoiceProfile, id: string, at: number, loc?: Loc) {
  const lang = p.msgLang ?? "en";
  const help = ACTIONS[action];
  const region = regionName(loc?.deskRegion ?? p.region ?? "unspecified", lang);
  const place = [loc?.desk ? `${loc.desk} area, ${region}` : region, loc?.desk ? null : p.area].filter(Boolean).join(", ");
  const gps = loc?.fix ? ` GPS ${loc.fix.lat.toFixed(5)},${loc.fix.lon.toFixed(5)} (±${loc.fix.accuracy} m) ${mapsLink(loc.fix)}` : "";
  const who = p.alias || (lang === "am" ? "የቢና ተጠቃሚ" : "A Bina user");
  if (lang === "am") {
    const need = action === "trusted" ? "እርዳታዎን" : `${help.am} እርዳታ`;
    const sms = `ቢና አስቸኳይ ማንቂያ፦ ${who} አሁን ${need} ትፈልጋለች። ቦታ፦ ${place}።${gps} በሚስጥራዊ የድምፅ ቃሏ ${time(at)} ላይ ተልኳል። መለያ ${id}።`;
    return { sms, voice: `ቢና አስቸኳይ ማንቂያ፦ ${who} አሁን ${need} ትፈልጋለች። ቦታ፦ ${place}። መለያ ${id}።` };
  }
  const need = action === "trusted" ? "your help" : `${help.en.toUpperCase()} help`;
  const sms = `Bina EMERGENCY ALERT: ${who} needs ${need} now. Location: ${place}.${gps} Sent by her secret voice word at ${time(at)}. Ref ${id}.`;
  const voice = `This is an emergency alert from Bina. ${who} needs ${need} now. Location: ${place}.${loc?.fix ? " Her exact GPS position is in the text message." : ""} The alert was sent at ${time(at)}. Reference ${id.split("").join(" ")}. I repeat: ${who} needs ${need} now, in ${place}.`;
  return { sms, voice };
}

/**
 * Raise an alert. It is stored at once (so it shows on the responder screen
 * immediately), then her position is attached (≤4 s), and it is delivered to the
 * responder desk nearest to her plus all her contacts.
 */
export async function raiseAlert(action: ActionId, p: VoiceProfile): Promise<Alert> {
  const at = Date.now();
  const id = `A-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const contacts = (p.contacts ?? []).map((c) => c.name);
  const first = composeMessage(action, p, id, at);
  const alert: Alert = {
    id,
    at,
    action,
    recipient: recipientFor(action, p),
    alias: p.alias || "Anonymous",
    region: p.region ?? "unspecified",
    area: p.area,
    lang: p.msgLang ?? "en",
    sms: first.sms,
    voice: first.voice,
    status: "active",
    deliveries: [],
    locating: p.shareLocation !== false,
    contacts,
  };
  write([alert, ...read()]);
  void deliver(alert, p);
  return alert;
}

async function deliver(alert: Alert, p: VoiceProfile) {
  let loc: Loc | undefined;
  if (p.shareLocation !== false) {
    const fix = await getFix(4000);
    const desk = fix ? nearestDesk(fix) : null;
    loc = { fix, desk: desk?.city ?? null, deskRegion: desk?.region ?? null };
    const { sms, voice } = composeMessage(alert.action, p, alert.id, alert.at, loc);
    patch(alert.id, {
      sms,
      voice,
      fix: fix ?? undefined,
      desk: desk?.city,
      region: desk?.region ?? alert.region,
      recipient: recipientFor(alert.action, p, loc),
      locating: false,
    });
  }
  const cur = read().find((a) => a.id === alert.id) ?? alert;
  const deliveries = await send({ action: alert.action, sms: cur.sms, voice: cur.voice, contacts: contactPhones(p) });
  patch(alert.id, { deliveries });
  if (p.shareLocation !== false) followLocation(alert.id, p);
}

/**
 * Live location. While the alert is open (up to 10 min), keep reading GPS and
 * send an update when the position is much more exact (accuracy halves) or she
 * has moved more than 100 m — at most once every 30 s and 12 times in all.
 */
const LIVE_MS = 10 * 60_000, MIN_GAP = 30_000, MAX_UPDATES = 12;
const watching = new Map<string, () => void>();

function followLocation(id: string, p: VoiceProfile) {
  if (watching.has(id)) return;
  let lastSent = Date.now();
  let pending: Fix | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const consider = (f: Fix) => {
    const a = read().find((x) => x.id === id);
    if (!a || a.status === "false_alarm") return stopFollowing(id); // keep following after "acknowledged": responders are on the way
    const ups = a.updates ?? [];
    if (ups.length >= MAX_UPDATES) return stopFollowing(id);
    const prev = ups.at(-1)?.fix ?? a.fix;
    const better = !prev || f.accuracy <= prev.accuracy / 2;
    const moved = !!prev && metres(prev, f) > Math.max(100, f.accuracy);
    if (!(better || moved)) return;
    const wait = MIN_GAP - (Date.now() - lastSent);
    if (wait > 0) {
      // Too soon after the last message: keep the newest position and send it when allowed,
      // so a move is never lost just because she then stays still.
      pending = f;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const f2 = pending;
        pending = null;
        if (f2) consider(f2);
      }, wait + 50);
      return;
    }
    lastSent = Date.now();
    const sms = locationUpdate(a, f);
    const desk = nearestDesk(f);
    patch(id, {
      fix: f,
      updates: [...ups, { fix: f, at: Date.now(), sms }],
      ...(desk && !a.desk ? { desk: desk.city, region: desk.region } : {}),
    });
    void send({ action: a.action, sms, voice: sms, contacts: contactPhones(p) });
  };

  const stopWatch = watchFix(consider, LIVE_MS);
  watching.set(id, () => {
    clearTimeout(timer);
    stopWatch();
  });
}

function stopFollowing(id: string) {
  watching.get(id)?.();
  watching.delete(id);
}

function locationUpdate(a: Alert, f: Fix) {
  const gps = `${f.lat.toFixed(5)},${f.lon.toFixed(5)} (±${f.accuracy} m) ${mapsLink(f)}`;
  return a.lang === "am"
    ? `ቢና የቦታ ማሻሻያ ${a.id}፦ ${a.alias} አሁን ያለችበት ቦታ፦ GPS ${gps} (${time(Date.now())})።`
    : `Bina LOCATION UPDATE ${a.id}: ${a.alias} is now at GPS ${gps} (${time(Date.now())}).`;
}

/** Her contacts' numbers in international format (what the SMS gateway needs). */
const contactPhones = (p: VoiceProfile) =>
  (p.contacts ?? []).map((c) => toE164(c.phone)).filter((x): x is string => !!x);

async function send(body: { action: ActionId; sms: string; voice: string; contacts: string[] }): Promise<Delivery[]> {
  try {
    const r = await fetch("/api/alert", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json();
    if (Array.isArray(d.deliveries)) return d.deliveries;
  } catch {
    /* offline: fall through */
  }
  const out: Delivery[] = [];
  if (body.action !== "trusted") out.push({ channel: "sms", to: "responder desk", mode: "simulated" }, { channel: "voice", to: "responder desk", mode: "simulated" });
  if (body.contacts.length) out.push({ channel: "sms", to: `${body.contacts.length} contacts`, mode: "simulated" });
  return out;
}

function patch(id: string, p: Partial<Alert>) {
  write(read().map((a) => (a.id === id ? { ...a, ...p } : a)));
}

/** Survivor says she is safe: mark as false alarm and send a follow-up. */
export async function cancelAlert(a: Alert, p: VoiceProfile) {
  stopFollowing(a.id);
  patch(a.id, { status: "false_alarm", cancelAt: Date.now() });
  const sms =
    a.lang === "am"
      ? `ቢና ማሻሻያ ${a.id}፦ ${a.alias} ደህና መሆኗን አሳውቃለች። ማንቂያው ተሰርዟል።`
      : `Bina UPDATE ${a.id}: ${a.alias} has marked herself safe. The alert is cancelled.`;
  await send({ action: a.action, sms, voice: sms, contacts: contactPhones(p) });
}

export const acknowledgeAlert = (id: string) => patch(id, { status: "acknowledged", ackAt: Date.now() });

export function speak(text: string, lang: "en" | "am") {
  if (!("speechSynthesis" in window)) return false;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === "am" ? "am-ET" : "en-US";
  const v = speechSynthesis.getVoices().find((x) => x.lang.toLowerCase().startsWith(lang === "am" ? "am" : "en"));
  if (v) u.voice = v;
  u.rate = 0.95;
  speechSynthesis.speak(u);
  return true;
}

export const ACTION_LABEL = (a: ActionId) => `${ACTIONS[a].en}${ACTIONS[a].number ? ` (${ACTIONS[a].number})` : ""}`;
