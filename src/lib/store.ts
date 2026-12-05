import { useSyncExternalStore } from "react";
import { providerFor, type IncidentType, type ServiceId, type StatusId } from "./data";
import type { Lang } from "./i18n";

/**
 * Demo persistence layer. Everything lives in this browser's localStorage so the
 * survivor portal, USSD simulation and provider dashboard share one "backend".
 * Changes are broadcast within the tab (custom event) and across tabs ("storage").
 * No analytics, no logging of referral content.
 */

export type Channel = "web" | "ussd";
export type Urgency = "now" | "soon" | "info";
export type ContactPref = "check_ref" | "safe_call";

export interface HistoryEntry {
  status: StatusId;
  at: number;
  note?: string;
  /** Notes are internal unless the provider explicitly shares them with the survivor. */
  shared?: boolean;
}

export interface ReferralItem {
  id: string;
  service: ServiceId;
  providerId: string;
  status: StatusId;
  history: HistoryEntry[];
}

/** Details of something that already happened, when she reports it. */
export interface Incident {
  type: IncidentType;
  when: "today" | "week" | "month" | "older";
  place: "home" | "street" | "school" | "work" | "transport" | "online" | "other";
  by: "partner" | "family" | "known" | "stranger" | "unsaid";
  /** It is still happening / could happen again. */
  ongoing: boolean;
  details?: string;
  /** Exact position she chose to attach (where it happened, or where she is now). */
  fix?: { lat: number; lon: number; accuracy: number };
}

export interface Referral {
  /** "help" = request for support; "report" = report of a past incident to police / women's affairs. */
  kind?: "help" | "report";
  incident?: Incident;
  ref: string;
  pin: string;
  createdAt: number;
  updatedAt: number;
  channel: Channel;
  lang: Lang;
  region: string;
  area?: string;
  urgency: Urgency;
  contact: ContactPref;
  safeTime?: string;
  consent: { shared: boolean; at?: number };
  items: ReferralItem[];
  synthetic?: boolean;
}

const KEY = "sera.referrals.v1";
const SEEDED_REPORTS = "sera.seed.reports";
const EVT = "sera:update";

// ---------- id helpers ----------
const ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O/1/I/L
function rand(n: number, alphabet = ALPHA) {
  const buf = new Uint32Array(n);
  crypto.getRandomValues(buf);
  return Array.from(buf, (x) => alphabet[x % alphabet.length]).join("");
}
export const newRef = () => `SR-${rand(4)}-${rand(2, "0123456789")}`;
export const newPin = () => rand(4, "0123456789");
const newId = () => rand(10);

// ---------- raw storage ----------
let cache: Referral[] | null = null;

function read(): Referral[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    let list = raw ? (JSON.parse(raw) as Referral[]) : seed();
    let dirty = !raw;
    // Older demo data has no synthetic incident reports — add them once.
    if (raw && !localStorage.getItem(SEEDED_REPORTS) && !list.some((r) => r.kind === "report")) {
      list = [...list, ...seedReports()];
      dirty = true;
    }
    localStorage.setItem(SEEDED_REPORTS, "1");
    cache = list;
    if (dirty) localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    cache = [];
  }
  return cache;
}

function write(list: Referral[]) {
  cache = list;
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event(EVT));
}

function subscribe(cb: () => void) {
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
}

/** Current referrals, outside React. */
export const readReferrals = () => read();

export function useReferrals(): Referral[] {
  return useSyncExternalStore(subscribe, read, read);
}

// ---------- survivor actions ----------
export interface NewRequest {
  services: ServiceId[];
  region: string;
  area?: string;
  urgency: Urgency;
  contact: ContactPref;
  safeTime?: string;
  share: boolean;
  channel: Channel;
  lang: Lang;
  kind?: "help" | "report";
  incident?: Incident;
}

export function createReferral(input: NewRequest): Referral {
  const now = Date.now();
  const existing = new Set(read().map((r) => r.ref));
  let ref = newRef();
  while (existing.has(ref)) ref = newRef();
  const r: Referral = {
    ...(input.kind === "report" && input.incident
      ? { kind: "report" as const, incident: { ...input.incident, details: input.incident.details?.trim().slice(0, 400) || undefined } }
      : {}),
    ref,
    pin: newPin(),
    createdAt: now,
    updatedAt: now,
    channel: input.channel,
    lang: input.lang,
    region: input.region,
    area: input.area?.trim().slice(0, 60) || undefined,
    urgency: input.urgency,
    contact: input.contact,
    safeTime: input.safeTime?.trim().slice(0, 60) || undefined,
    consent: input.share ? { shared: true, at: now } : { shared: false },
    items: input.services.map((s) => ({
      id: newId(),
      service: s,
      providerId: providerFor(s).id,
      status: "received",
      history: input.share ? [{ status: "received", at: now }] : [],
    })),
  };
  write([r, ...read()]);
  return r;
}

export function findReferral(ref: string, pin: string): Referral | undefined {
  const norm = ref.trim().toUpperCase().replace(/\s+/g, "");
  return read().find((r) => r.ref === norm && r.pin === pin.trim());
}

export function grantConsent(ref: string) {
  const now = Date.now();
  write(
    read().map((r) =>
      r.ref !== ref || r.consent.shared
        ? r
        : {
            ...r,
            updatedAt: now,
            consent: { shared: true, at: now },
            items: r.items.map((i) => ({ ...i, status: "received" as StatusId, history: [{ status: "received" as StatusId, at: now }] })),
          },
    ),
  );
}

export function deleteReferral(ref: string) {
  write(read().filter((r) => r.ref !== ref));
}

// ---------- provider actions ----------
export function updateItemStatus(itemId: string, status: StatusId, note?: string, shareNote = false) {
  const now = Date.now();
  write(
    read().map((r) => {
      if (!r.items.some((i) => i.id === itemId)) return r;
      return {
        ...r,
        updatedAt: now,
        items: r.items.map((i) =>
          i.id !== itemId
            ? i
            : {
                ...i,
                status,
                history: [
                  ...i.history,
                  { status, at: now, note: note?.trim().slice(0, 280) || undefined, shared: shareNote && !!note?.trim() },
                ],
              },
        ),
      };
    }),
  );
}

export function addItemNote(itemId: string, note: string, shareNote: boolean) {
  const r = read().find((x) => x.items.some((i) => i.id === itemId));
  const item = r?.items.find((i) => i.id === itemId);
  if (item && note.trim()) updateItemStatus(itemId, item.status, note, shareNote);
}

// ---------- demo data management ----------
export function resetDemoData() {
  cache = seed();
  localStorage.setItem(SEEDED_REPORTS, "1");
  localStorage.removeItem("sera.warnings.v1");
  localStorage.setItem(KEY, JSON.stringify(cache));
  window.dispatchEvent(new Event(EVT));
}

export function deleteAllDemoData() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith("sera."))
    .forEach((k) => localStorage.removeItem(k));
  sessionStorage.clear();
  cache = [];
  localStorage.setItem(KEY, "[]");
  localStorage.setItem(SEEDED_REPORTS, "1");
  window.dispatchEvent(new Event(EVT));
  // Tell other in-tab stores (alerts, etc.) that storage was wiped.
  window.dispatchEvent(new StorageEvent("storage", { key: null }));
}

/** Synthetic referrals so the dashboard is not empty on first load. */
function seed(): Referral[] {
  const H = 3600_000;
  const now = Date.now();
  const mk = (
    ref: string,
    hoursAgo: number,
    region: string,
    area: string | undefined,
    urgency: Urgency,
    channel: Channel,
    services: [ServiceId, StatusId[]][],
  ): Referral => {
    const created = now - hoursAgo * H;
    return {
      ref,
      pin: "0000",
      createdAt: created,
      updatedAt: created,
      channel,
      lang: "am",
      region,
      area,
      urgency,
      contact: channel === "ussd" ? "safe_call" : "check_ref",
      safeTime: channel === "ussd" ? "Weekday mornings" : undefined,
      consent: { shared: true, at: created },
      synthetic: true,
      items: services.map(([s, path], idx) => ({
        id: `${ref}-${idx}`,
        service: s,
        providerId: providerFor(s).id,
        status: path[path.length - 1],
        history: path.map((st, k) => ({
          status: st,
          at: created + k * 5 * H,
          note: k === 1 ? "Reached safely at agreed time." : undefined,
        })),
      })),
    };
  };
  const R: StatusId = "received", C: StatusId = "contact_attempted", A: StatusId = "support_arranged", D: StatusId = "completed";
  return [
    mk("SR-DEMO-01", 3, "oromia", "Adama area", "now", "ussd", [["health", [R]]]),
    mk("SR-DEMO-02", 9, "amhara", "Bahir Dar area", "soon", "web", [["legal", [R, C]], ["emotional", [R]]]),
    mk("SR-DEMO-03", 20, "sidama", undefined, "now", "ussd", [["shelter", [R, C, A]]]),
    mk("SR-DEMO-04", 30, "addis", "Kolfe Keranio", "soon", "web", [["emotional", [R, C, A]]]),
    mk("SR-DEMO-05", 52, "tigray", "Mekelle area", "info", "web", [["legal", [R, C, A, D]]]),
    mk("SR-DEMO-06", 75, "south", undefined, "now", "ussd", [["health", [R, C, A, D]], ["shelter", [R, C, A]]]),
    mk("SR-DEMO-07", 110, "diredawa", undefined, "soon", "web", [["legal", [R, C, A, D]]]),
    mk("SR-DEMO-08", 140, "oromia", "Jimma area", "now", "ussd", [["emotional", [R, C, A, D]]]),
    ...seedReports(),
  ];
}

/**
 * Synthetic incident reports. Two harassment reports near Adama bus station, so
 * one more report there shows the repeat-incident area notice in the demo.
 */
function seedReports(): Referral[] {
  const H = 3600_000, now = Date.now();
  const mk = (ref: string, hoursAgo: number, region: string, area: string, inc: Incident, to: ServiceId[], path: StatusId[]): Referral => {
    const at = now - hoursAgo * H;
    return {
      kind: "report",
      incident: inc,
      ref,
      pin: "0000",
      createdAt: at,
      updatedAt: at,
      channel: "web",
      lang: "am",
      region,
      area,
      urgency: "soon",
      contact: "check_ref",
      consent: { shared: true, at },
      synthetic: true,
      items: to.map((s, i) => ({
        id: `${ref}-${i}`,
        service: s,
        providerId: providerFor(s).id,
        status: path[path.length - 1],
        history: path.map((st, k) => ({ status: st, at: at + k * 4 * H })),
      })),
    };
  };
  return [
    mk("SR-RPT-01", 30, "oromia", "Adama, near the bus station", { type: "harassment", when: "week", place: "street", by: "stranger", ongoing: true, fix: { lat: 8.5402, lon: 39.2689, accuracy: 20 } }, ["police", "women"], ["received", "contact_attempted"]),
    mk("SR-RPT-02", 96, "oromia", "Adama", { type: "harassment", when: "week", place: "transport", by: "stranger", ongoing: true, fix: { lat: 8.5431, lon: 39.2712, accuracy: 35 } }, ["police"], ["received"]),
    mk("SR-RPT-03", 60, "addis", "Kolfe Keranio", { type: "domestic", when: "month", place: "home", by: "partner", ongoing: true }, ["women"], ["received", "contact_attempted", "support_arranged"]),
  ];
}
