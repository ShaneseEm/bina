import { useSyncExternalStore } from "react";
import { incidentName, regionName, type IncidentType } from "./data";
import type { Lang } from "./i18n";
import { nearestDesk } from "./location";
import type { Referral } from "./store";
import { loadProfile } from "./voice";

/**
 * Area safety notices.
 *
 * When the same kind of incident is reported several times in the same place
 * (THRESHOLD reports in WINDOW_DAYS), Bina texts a short, anonymous safety
 * notice to the women registered in that region who chose to receive notices.
 *
 * The notice never contains anything about a survivor or a case: only the kind
 * of incident, the town, the number of reports and where to get help.
 */

export const THRESHOLD = 3;
export const WINDOW_DAYS = 30;

export interface Warning {
  id: string;
  /** region|place|incident type */
  key: string;
  region: string;
  place: string;
  type: IncidentType;
  /** Number of reports when the notice was raised. */
  count: number;
  at: number;
  status: "pending" | "sent" | "dismissed";
  sentAt?: number;
  /** Registered women in the region who receive notices. */
  recipients?: number;
  delivery?: { mode: "sent" | "simulated" | "failed"; detail?: string };
  text: Record<Lang, string>;
}

const KEY = "sera.warnings.v1";
const AUTO = "sera.warnings.auto";
const EVT = "sera:warnings";
let cache: Warning[] | null = null;

const read = (): Warning[] => {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    cache = [];
  }
  return cache!;
};
const write = (list: Warning[]) => {
  cache = list;
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event(EVT));
};
const subscribe = (cb: () => void) => {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === AUTO || e.key === null) {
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
export const useWarnings = () => useSyncExternalStore(subscribe, read, read);

/** Send notices automatically (default), or hold them for a coordinator to approve. */
export const autoSend = () => localStorage.getItem(AUTO) !== "0";
export const useAutoSend = () => useSyncExternalStore(subscribe, autoSend, autoSend);
export function setAutoSend(on: boolean) {
  localStorage.setItem(AUTO, on ? "1" : "0");
  window.dispatchEvent(new Event(EVT));
}

/** Synthetic number of registered women per region who opted in to notices (demo). */
const SUBSCRIBERS: Record<string, number> = {
  addis: 2310, oromia: 1875, amhara: 1420, tigray: 640, sidama: 515, south: 480, central: 455, somali: 260,
  afar: 190, diredawa: 330, harari: 120, benishangul: 140, gambela: 95, southwest: 210,
};

// ---------------- detection ----------------

const STOP = new Set(["area", "near", "around", "the", "town", "city", "kebele", "woreda", "zone", "of", "in", "at"]);

/** Where an incident happened, as a town-level place. GPS wins over typed text. */
export function placeOf(r: Referral): { region: string; place: string } {
  const f = r.incident?.fix;
  if (f) {
    const d = nearestDesk(f);
    if (d && d.km <= 40) return { region: d.region, place: d.city };
  }
  const word = (r.area ?? "")
    .split(/[^\p{L}\p{N}]+/u)
    .find((w) => w && !STOP.has(w.toLowerCase()));
  if (word) return { region: r.region, place: word[0].toUpperCase() + word.slice(1).toLowerCase() };
  return { region: r.region, place: regionName(r.region) };
}

export interface Cluster {
  key: string;
  region: string;
  place: string;
  type: IncidentType;
  count: number;
  last: number;
}

/** Group recent consented reports by place + kind of incident. */
export function clusters(referrals: Referral[], now = Date.now()): Cluster[] {
  const since = now - WINDOW_DAYS * 86_400_000;
  const map = new Map<string, Cluster>();
  for (const r of referrals) {
    if (r.kind !== "report" || !r.incident || !r.consent.shared || r.createdAt < since || r.region === "unspecified") continue;
    const { region, place } = placeOf(r);
    const key = `${region}|${place.toLowerCase()}|${r.incident.type}`;
    const c = map.get(key) ?? { key, region, place, type: r.incident.type, count: 0, last: 0 };
    c.count++;
    c.last = Math.max(c.last, r.createdAt);
    map.set(key, c);
  }
  return [...map.values()].sort((a, b) => b.count - a.count || b.last - a.last);
}

export function noticeText(c: { place: string; type: IncidentType; count: number }): Record<Lang, string> {
  const ty = (l: Lang) => incidentName(c.type, l);
  return {
    en: `Bina safety notice: ${c.count} women have reported ${ty("en").toLowerCase()} around ${c.place} in the last ${WINDOW_DAYS} days. If you can, avoid going there alone, especially after dark, and keep your phone with you. In danger: Police 991. Help or report: Bina app or *2462#.`,
    am: `የቢና የደህንነት ማሳሰቢያ፦ ባለፉት ${WINDOW_DAYS} ቀናት ${c.count} ሴቶች በ${c.place} አካባቢ ${ty("am")} እንደደረሰባቸው ሪፖርት አድርገዋል። ከተቻለ በተለይ ከጨለማ በኋላ ብቻዎን ወደዚያ አይሂዱ፣ ስልክዎን ይያዙ። አደጋ ላይ ከሆኑ፦ ፖሊስ 991። እርዳታ ወይም ሪፖርት፦ ቢና ወይም *2462#።`,
    om: `Beeksisa nageenyaa Bina: guyyoota ${WINDOW_DAYS} darban keessatti dubartoonni ${c.count} naannoo ${c.place}tti ${ty("om")} gabaasaniiru. Yoo dandeessan, keessumaa erga dukkanaa'ee booda kophaa achi hin deeminaa, bilbila keessan qabadhaa. Balaa keessa yoo jirtan: Poolisii 991. Gargaarsa ykn gabaasa: Bina ykn *2462#.`,
    ti: `ናይ ቢና መዘኻኸሪ ድሕንነት፦ ኣብ ዝሓለፈ ${WINDOW_DAYS} መዓልቲ ${c.count} ደቂ ኣንስትዮ ኣብ ከባቢ ${c.place} ${ty("ti")} ከም ዘጋጠመን ሓቢረን። እንተተኻኢሉ ብፍላይ ድሕሪ ጸልማት በይንኹም ናብኡ ኣይትኺዱ፣ ተሌፎንኩም ሓዙ። ኣብ ሓደጋ እንተሃሊኹም፦ ፖሊስ 991። ሓገዝ ወይ ጸብጻብ፦ ቢና ወይ *2462#።`,
  };
}

/**
 * Look for places that reached the threshold and raise a notice for each.
 * A place gets a new notice only after THRESHOLD more reports since the last one.
 * Returns the notices raised.
 */
export function scanForWarnings(referrals: Referral[]): Warning[] {
  const list = read();
  const raised: Warning[] = [];
  for (const c of clusters(referrals)) {
    if (c.count < THRESHOLD) continue;
    const prev = list.filter((w) => w.key === c.key).sort((a, b) => b.at - a.at)[0];
    if (prev && (prev.status === "pending" || c.count < prev.count + THRESHOLD)) {
      // Keep a pending notice's count up to date.
      if (prev.status === "pending" && prev.count !== c.count) Object.assign(prev, { count: c.count, text: noticeText(c) });
      continue;
    }
    raised.push({
      id: `N-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      key: c.key,
      region: c.region,
      place: c.place,
      type: c.type,
      count: c.count,
      at: Date.now(),
      status: "pending",
      text: noticeText(c),
    });
  }
  write([...raised, ...list]);
  if (autoSend()) for (const w of raised) void sendWarning(w.id);
  return raised;
}

/** Send a notice to the registered women in its region. */
export async function sendWarning(id: string) {
  const w = read().find((x) => x.id === id);
  if (!w || w.status === "sent") return;
  const me = loadProfile();
  const mine = !!me && me.notices !== false && me.region === w.region;
  const recipients = (SUBSCRIBERS[w.region] ?? 50) + (mine ? 1 : 0);
  patch(id, { status: "sent", sentAt: Date.now(), recipients });
  let delivery: Warning["delivery"] = { mode: "simulated", detail: "No SMS gateway configured" };
  try {
    const r = await fetch("/api/warn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: w.text,
        // Her own number only if she gave one for notices and lives in this region.
        own: mine && me?.noticePhone ? { phone: me.noticePhone, lang: (localStorage.getItem("sera.lang") as Lang) || "en" } : undefined,
      }),
    });
    const d = await r.json();
    if (d?.mode) delivery = { mode: d.mode, detail: d.detail };
  } catch {
    /* offline: simulated */
  }
  patch(id, { delivery });
}

export const dismissWarning = (id: string) => patch(id, { status: "dismissed" });

function patch(id: string, p: Partial<Warning>) {
  write(read().map((w) => (w.id === id ? { ...w, ...p } : w)));
}

// ---------------- survivor side ----------------

const SEEN = "sera.notices.seen";
export const seenNotices = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(SEEN) || "[]");
  } catch {
    return [];
  }
};
export function markNoticeSeen(id: string) {
  localStorage.setItem(SEEN, JSON.stringify([...new Set([...seenNotices(), id])]));
  window.dispatchEvent(new Event(EVT));
}
