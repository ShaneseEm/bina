import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  LogOut, RotateCcw, Trash2, Inbox, Loader, CircleCheckBig, Siren, Search, Smartphone, Globe, ShieldCheck, X, ChevronRight, Lock, Radio, Clock,
} from "lucide-react";
import Logo from "../../components/Logo";
import EmergencyAlerts from "./EmergencyAlerts";
import ServiceIcon, { serviceTint } from "../../components/ServiceIcon";
import StatusTrack, { StatusBadge } from "../../components/StatusTrack";
import { ALL_SERVICES, PROVIDERS, STATUSES, incidentName, providerById, regionName, type ServiceId, type StatusId } from "../../lib/data";
import { mapsLink } from "../../lib/location";
import AreaWarnings from "./AreaWarnings";
import { deleteAllDemoData, resetDemoData, updateItemStatus, addItemNote, useReferrals, type Channel, type Referral, type ReferralItem } from "../../lib/store";

const SESSION = "sera.provider";
const DEMO_CODE = "BINA-DEMO";
const COORD = "coordinator";

const ST_LABEL: Record<StatusId, string> = {
  received: "Received",
  contact_attempted: "Contact attempted",
  support_arranged: "Support arranged",
  completed: "Completed",
};
const SVC_LABEL: Record<ServiceId, string> = {
  legal: "Legal support",
  health: "Healthcare",
  shelter: "Safe accommodation",
  emotional: "Emotional support",
  police: "Police report",
  women: "Women's affairs report",
};
const WHEN = { today: "Today", week: "This week", month: "This month", older: "Longer ago" } as const;
const PLACE = { home: "At home", street: "Street or market", school: "School", work: "Workplace", transport: "Bus or taxi", online: "Phone or online", other: "Somewhere else" } as const;
const BY = { partner: "Husband or partner", family: "Family member", known: "Someone she knows", stranger: "A stranger", unsaid: "Not said" } as const;
const LANG_NAME = { en: "English", am: "Amharic", om: "Afaan Oromoo", ti: "Tigrinya" } as const;
const URG: Record<Referral["urgency"], { label: string; cls: string }> = {
  now: { label: "As soon as possible", cls: "bg-red-50 text-red-800 ring-red-200" },
  soon: { label: "Next few days", cls: "bg-sand-100 text-ink ring-sand-300" },
  info: { label: "Information only", cls: "bg-sand-100 text-muted ring-sand-200" },
};

type Row = { r: Referral; it: ReferralItem };

/** The two separate dashboards. Same component and styles; each only sees its own channel. */
const CHANNELS: Record<Channel, { name: string; short: string; icon: typeof Globe; about: string; path: string }> = {
  web: {
    name: "Web dashboard",
    short: "Web",
    icon: Globe,
    about: "Requests made on the Bina website / app, plus voice emergency alerts.",
    path: "/connect/web",
  },
  ussd: {
    name: "USSD dashboard",
    short: "USSD",
    icon: Smartphone,
    about: "Requests made from basic phones by dialling *2462#. These women have no internet — contact them by a safe call.",
    path: "/connect/ussd",
  },
};

export default function Connect({ channel }: { channel: Channel }) {
  const [org, setOrg] = useState<string | null>(() => sessionStorage.getItem(SESSION));
  if (!org)
    return (
      <SignIn
        channel={channel}
        onIn={(id) => {
          sessionStorage.setItem(SESSION, id);
          setOrg(id);
        }}
      />
    );
  return (
    <Dashboard
      channel={channel}
      org={org}
      onOut={() => {
        sessionStorage.removeItem(SESSION);
        setOrg(null);
      }}
    />
  );
}

function SignIn({ channel, onIn }: { channel: Channel; onIn: (id: string) => void }) {
  const [org, setOrg] = useState(COORD);
  const [code, setCode] = useState("");
  const [err, setErr] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (code.trim().toUpperCase() === DEMO_CODE) onIn(org);
    else setErr(true);
  };
  return (
    <div className="flex min-h-[calc(100vh-34px)] items-center justify-center bg-plum-950 px-4 py-10">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
        <Logo sub="Connect" />
        <ChannelSwitch channel={channel} />
        <h1 className="mt-5 text-xl font-bold text-ink">Provider sign-in · {CHANNELS[channel].name}</h1>
        <p className="mt-1 text-sm text-muted">Referral coordination for partner organisations. Survivor data is visible only to signed-in partners, and only with consent.</p>
        <div className="mt-5 space-y-4">
          <div>
            <label className="label" htmlFor="org">
              Organisation
            </label>
            <select id="org" className="input" value={org} onChange={(e) => setOrg(e.target.value)}>
              <option value={COORD}>Bina Coordinator — all partners</option>
              {PROVIDERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.type})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="code">
              Access code
            </label>
            <input id="code" className="input font-mono uppercase" value={code} onChange={(e) => { setCode(e.target.value); setErr(false); }} placeholder="Demo code" autoComplete="off" />
            {err && <p className="mt-1.5 text-sm font-medium text-red-700">Incorrect code.</p>}
          </div>
          <button className="btn-primary w-full">
            <Lock className="h-4 w-4" aria-hidden /> Sign in
          </button>
        </div>
        <div className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-950">
          <strong>Demo access code:</strong> <span className="font-mono font-bold">{DEMO_CODE}</span>
          <br />
          All organisations are fictional. A real deployment would use individual accounts, 2-factor authentication and audit logs.
        </div>
        <Link to="/" className="mt-4 block text-center text-sm font-semibold text-plum-700 hover:underline">
          Back to survivor portal
        </Link>
      </form>
    </div>
  );
}

function Dashboard({ channel, org, onOut }: { channel: Channel; org: string; onOut: () => void }) {
  const all = useReferrals();
  const [tab, setTab] = useState<"pending" | "completed" | "all">("pending");
  const [q, setQ] = useState("");
  const [svc, setSvc] = useState<ServiceId | "all">("all");
  const [sel, setSel] = useState<string | null>(null);
  const provider = providerById(org);

  // Only referrals the survivor consented to share, and only this org's items.
  const rows: Row[] = useMemo(
    () =>
      all
        .filter((r) => r.consent.shared && r.channel === channel)
        .flatMap((r) => r.items.map((it) => ({ r, it })))
        .filter(({ it }) => org === COORD || it.providerId === org)
        .sort((a, b) => lastAt(b) - lastAt(a)),
    [all, org, channel],
  );

  const shown = rows.filter(({ r, it }) => {
    if (tab === "pending" && it.status === "completed") return false;
    if (tab === "completed" && it.status !== "completed") return false;
    if (svc !== "all" && it.service !== svc) return false;
    if (q && !r.ref.includes(q.trim().toUpperCase())) return false;
    return true;
  });

  const count = (s: StatusId) => rows.filter((x) => x.it.status === s).length;
  const urgentOpen = rows.filter((x) => x.r.urgency === "now" && x.it.status === "received").length;
  const selected = rows.find((x) => x.it.id === sel);

  return (
    <div className="min-h-[calc(100vh-34px)]">
      <header className="bg-plum-900 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-4">
            <Logo light sub="Connect" />
            <span className="hidden h-6 w-px bg-plum-700 sm:block" />
            <span className="text-sm">
              <span className="block font-semibold">{provider ? provider.name : "Bina Coordinator"}</span>
              <span className="block text-xs text-plum-200">{provider ? `${provider.type} · fictional` : "All partner organisations · fictional"}</span>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-plum-800 px-2.5 py-1 text-xs font-semibold text-emerald-300">
              <Radio className="h-3.5 w-3.5 animate-pulse" aria-hidden /> Live
            </span>
            <button onClick={() => confirm("Reset to the original synthetic demo referrals? Requests you created will be removed.") && resetDemoData()} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 hover:bg-plum-800">
              <RotateCcw className="h-4 w-4" aria-hidden /> Reset demo
            </button>
            <button onClick={() => confirm("Delete ALL Bina demo data in this browser?") && (deleteAllDemoData(), onOut())} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 hover:bg-plum-800">
              <Trash2 className="h-4 w-4" aria-hidden /> Delete demo data
            </button>
            <button onClick={onOut} className="inline-flex items-center gap-1.5 rounded-lg bg-plum-700 px-3 py-1.5 font-semibold hover:bg-plum-600">
              <LogOut className="h-4 w-4" aria-hidden /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold text-ink" data-testid="dash-title">
              {(() => {
                const Icon = CHANNELS[channel].icon;
                return <Icon className="h-6 w-6" aria-hidden />;
              })()}
              {CHANNELS[channel].name}
            </h1>
            <p className="text-sm text-muted">{CHANNELS[channel].about}</p>
          </div>
          <ChannelSwitch channel={channel} />
        </div>

        <p className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-950 ring-1 ring-amber-200">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden /> Synthetic data only. Only referrals shared with survivor consent appear here. No names, phone numbers or addresses are collected.
        </p>

        {channel === "web" && <EmergencyAlerts org={org} />}
        {channel === "web" && (org === COORD || org === "p-police" || org === "p-women") && <AreaWarnings />}

        {/* Stat tiles */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat icon={Inbox} label="New (received)" value={count("received")} tone="text-sky-700 bg-sky-50" />
          <Stat icon={Loader} label="In progress" value={count("contact_attempted") + count("support_arranged")} tone="text-amber-700 bg-amber-50" />
          <Stat icon={CircleCheckBig} label="Completed" value={count("completed")} tone="text-emerald-700 bg-emerald-50" />
          <Stat icon={Siren} label="Urgent, not yet contacted" value={urgentOpen} tone="text-red-700 bg-red-50" />
        </section>

        {/* Charts */}
        <section className="grid gap-3 lg:grid-cols-3">
          <div className="card p-4 lg:col-span-1">
            <h2 className="text-sm font-bold text-ink">Referrals by stage</h2>
            <p className="text-xs text-muted">All consented referrals for this view</p>
            <BarList data={STATUSES.map((s) => ({ label: ST_LABEL[s], value: count(s) }))} />
          </div>
          <div className="card p-4 lg:col-span-1">
            <h2 className="text-sm font-bold text-ink">Requests by service</h2>
            <p className="text-xs text-muted">Each service requested counts once</p>
            <BarList data={ALL_SERVICES.map((s) => ({ label: SVC_LABEL[s], value: rows.filter((x) => x.it.service === s).length }))} />
          </div>
          <div className="card p-4">
            <h2 className="text-sm font-bold text-ink">New requests, last 7 days</h2>
            <p className="text-xs text-muted">By day received</p>
            <Columns rows={rows} />
            <ContactSplit rows={rows} />
          </div>
        </section>

        {/* Referral queue */}
        <section className="grid gap-4 lg:grid-cols-[1fr_420px]">
          <div className="card overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 border-b border-sand-200 p-3">
              <div role="tablist" className="inline-flex rounded-xl bg-sand-100 p-1 text-sm font-semibold">
                {(
                  [
                    ["pending", "Pending", rows.filter((x) => x.it.status !== "completed").length],
                    ["completed", "Completed", count("completed")],
                    ["all", "All", rows.length],
                  ] as const
                ).map(([id, label, n]) => (
                  <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`rounded-lg px-3 py-1.5 ${tab === id ? "bg-white text-plum-900 shadow-sm" : "text-muted hover:text-ink"}`}>
                    {label} <span className="ml-1 text-xs text-muted">{n}</span>
                  </button>
                ))}
              </div>
              {org === COORD && (
                <select className="rounded-lg border border-sand-300 bg-white px-2 py-1.5 text-sm" value={svc} onChange={(e) => setSvc(e.target.value as ServiceId | "all")} aria-label="Filter by service">
                  <option value="all">All services</option>
                  {Object.entries(SVC_LABEL).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              )}
              <label className="relative ml-auto">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-4 w-4 text-muted" aria-hidden />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search case ref" className="w-44 rounded-lg border border-sand-300 bg-white py-1.5 pl-8 pr-2 text-sm" />
              </label>
            </div>
            {shown.length === 0 ? (
              <p className="p-8 text-center text-sm text-muted">No referrals in this view.</p>
            ) : (
              <ul className="divide-y divide-sand-200">
                {shown.map(({ r, it }) => {
                  const isNew = Date.now() - r.createdAt < 15 * 60_000;
                  return (
                    <li key={it.id}>
                      <button onClick={() => setSel(it.id)} className={`flex w-full items-center gap-3 px-3 py-3 text-left hover:bg-plum-50/60 ${sel === it.id ? "bg-plum-50" : ""}`}>
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${serviceTint[it.service]}`}>
                          <ServiceIcon service={it.service} className="h-5 w-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-bold text-ink">{r.ref}</span>
                            {isNew && <span className="chip bg-gold-300 text-plum-950">NEW</span>}
                            {r.urgency === "now" && <span className={`chip ring-1 ${URG.now.cls}`}>Urgent</span>}
                            {r.kind === "report" && r.incident && (
                              <span className="chip border-2 border-ink bg-white" data-testid="row-report">
                                Report · {incidentName(r.incident.type)}
                              </span>
                            )}
                          </span>
                          <span className="block truncate text-sm text-muted">
                            {SVC_LABEL[it.service]} · {regionName(r.region)}
                            {r.area ? `, ${r.area}` : ""}
                          </span>
                        </span>
                        <span className="hidden flex-col items-end gap-1 sm:flex">
                          <StatusBadge status={it.status} label={ST_LABEL[it.status]} />
                          <span className="text-xs text-muted">{ago(lastAt({ r, it }))}</span>
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="lg:sticky lg:top-4 lg:self-start">
            {selected ? <Detail row={selected} onClose={() => setSel(null)} /> : (
              <div className="card flex flex-col items-center justify-center gap-2 p-10 text-center text-sm text-muted">
                <Inbox className="h-8 w-8 text-plum-300" aria-hidden />
                Select a referral to view details and update its status.
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

function Detail({ row, onClose }: { row: Row; onClose: () => void }) {
  const { r, it } = row;
  const [note, setNote] = useState("");
  const [share, setShare] = useState(false);
  const idx = STATUSES.indexOf(it.status);
  const next = STATUSES[idx + 1] as StatusId | undefined;
  const p = providerById(it.providerId);

  const apply = (status: StatusId) => {
    updateItemStatus(it.id, status, note, share);
    setNote("");
    setShare(false);
  };

  return (
    <article className="card overflow-hidden" aria-label={`Referral ${r.ref}`}>
      <header className="flex items-start justify-between gap-2 border-b border-sand-200 bg-plum-50 p-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-plum-700">Private case reference</p>
          <p className="font-mono text-2xl font-bold text-plum-950" data-testid="detail-ref">{r.ref}</p>
          <p className="mt-0.5 text-sm text-muted">
            {SVC_LABEL[it.service]} → {p?.name}
          </p>
        </div>
        <button onClick={onClose} className="rounded-lg p-1.5 text-muted hover:bg-white" aria-label="Close">
          <X className="h-5 w-5" aria-hidden />
        </button>
      </header>
      <div className="space-y-4 p-4">
        <StatusTrack status={it.status} label={(s) => ST_LABEL[s]} />

        {r.kind === "report" && r.incident && (
          <div className="space-y-2 rounded-xl border-2 border-ink bg-white/70 p-3" data-testid="detail-incident">
            <p className="text-sm font-extrabold">Incident report · {incidentName(r.incident.type)}</p>
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
              <Field k="When" v={WHEN[r.incident.when]} />
              <Field k="Where" v={PLACE[r.incident.place]} />
              <Field k="Who did it" v={BY[r.incident.by]} />
              <Field k="Still happening / may happen again" v={r.incident.ongoing ? "Yes" : "No"} />
              {r.incident.fix && (
                <Field
                  k="Exact location (shared by her)"
                  v={
                    <a href={mapsLink(r.incident.fix)} target="_blank" rel="noreferrer" className="font-mono font-bold underline">
                      {r.incident.fix.lat.toFixed(5)}, {r.incident.fix.lon.toFixed(5)} (±{r.incident.fix.accuracy} m) — open map
                    </a>
                  }
                />
              )}
            </dl>
            {r.incident.details && <p className="rounded-lg bg-sand-100 px-2 py-1.5 text-sm">“{r.incident.details}”</p>}
          </div>
        )}

        <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-sm">
          <Field k="Region" v={regionName(r.region)} />
          <Field k="General area" v={r.area ?? "Not provided"} />
          <Field k="Urgency" v={<span className={`chip ring-1 ${URG[r.urgency].cls}`}>{URG[r.urgency].label}</span>} />
          <Field k="Channel" v={<span className="inline-flex items-center gap-1">{r.channel === "ussd" ? <Smartphone className="h-3.5 w-3.5" aria-hidden /> : <Globe className="h-3.5 w-3.5" aria-hidden />}{r.channel === "ussd" ? "Basic phone (USSD)" : "Web portal"}</span>} />
          <Field k="Contact preference" v={r.contact === "safe_call" ? `Safe contact${r.safeTime ? ` — ${r.safeTime}` : ""} (simulated)` : "Survivor checks status with reference"} />
          <Field k="Interface language" v={LANG_NAME[r.lang] ?? r.lang} />
          <Field
            k="Consent"
            v={
              <span className="chip bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Given {r.consent.at ? new Date(r.consent.at).toLocaleDateString("en-GB") : ""}
              </span>
            }
          />
          <Field k="Other services requested" v={r.items.filter((x) => x.id !== it.id).map((x) => SVC_LABEL[x.service]).join(", ") || "None"} />
        </dl>

        {next ? (
          <div className="space-y-2 rounded-xl border border-sand-200 p-3">
            <label className="label" htmlFor="note">
              Follow-up note <span className="font-normal text-muted">(optional, max 280)</span>
            </label>
            <textarea id="note" rows={2} maxLength={280} value={note} onChange={(e) => setNote(e.target.value)} className="input text-sm" placeholder="e.g. Reached at agreed time; intake booked Thursday." />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} className="h-4 w-4 accent-plum-700" />
              Show this note to the survivor on their status page
            </label>
            <p className="text-xs text-muted">Never include identifying details in notes.</p>
            <button className="btn-primary w-full" onClick={() => apply(next)} data-testid="advance">
              Mark as “{ST_LABEL[next]}” <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <select
                aria-label="Set status"
                className="rounded-lg border border-sand-300 bg-white px-2 py-1.5 text-sm"
                value=""
                onChange={(e) => e.target.value && apply(e.target.value as StatusId)}
              >
                <option value="">Set another status…</option>
                {STATUSES.filter((s) => s !== it.status).map((s) => (
                  <option key={s} value={s}>
                    {ST_LABEL[s]}
                  </option>
                ))}
              </select>
              <button className="text-sm font-semibold text-plum-700 hover:underline disabled:opacity-40" disabled={!note.trim()} onClick={() => { addItemNote(it.id, note, share); setNote(""); setShare(false); }}>
                Add note only
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
            <span className="flex items-center gap-1.5 font-semibold">
              <CircleCheckBig className="h-4 w-4" aria-hidden /> Referral completed
            </span>
            <button className="font-semibold underline" onClick={() => apply("support_arranged")}>
              Reopen
            </button>
          </div>
        )}

        <div>
          <h3 className="mb-2 text-sm font-bold text-ink">Timeline</h3>
          <ol className="space-y-2 border-l-2 border-plum-100 pl-4">
            {[...it.history].reverse().map((h, i) => (
              <li key={i} className="relative text-sm">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-plum-500" />
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{ST_LABEL[h.status]}</span>
                  <span className="text-xs text-muted">
                    <Clock className="mr-0.5 inline h-3 w-3" aria-hidden />
                    {new Date(h.at).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })}
                  </span>
                </span>
                {h.note && (
                  <p className="mt-0.5 rounded-lg bg-sand-100 px-2 py-1 text-muted">
                    {h.note} <span className="text-xs font-semibold">{h.shared ? "· shared with survivor" : "· internal"}</span>
                  </p>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </article>
  );
}

function Field({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-muted">{k}</dt>
      <dd className="text-ink">{v}</dd>
    </div>
  );
}

function Stat({ icon: Icon, label, value, tone }: { icon: typeof Inbox; label: string; value: number; tone: string }) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}>
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <span>
        <span className="block text-2xl font-bold tabular-nums text-ink">{value}</span>
        <span className="block text-xs font-medium text-muted">{label}</span>
      </span>
    </div>
  );
}

/** Single-series horizontal bars, one hue, direct value labels. */
function BarList({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="mt-3 space-y-2.5">
      {data.map((d) => (
        <li key={d.label} title={`${d.label}: ${d.value}`} className="group">
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-ink">{d.label}</span>
            <span className="font-semibold tabular-nums text-ink">{d.value}</span>
          </div>
          <div className="h-2.5 rounded-full bg-sand-100">
            <div className="h-full rounded-full bg-plum-600 transition-all group-hover:bg-plum-700" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function Columns({ rows }: { rows: Row[] }) {
  const days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - i));
    return d;
  });
  const vals = days.map((d) => {
    const end = d.getTime() + 86_400_000;
    return rows.filter((x) => x.r.createdAt >= d.getTime() && x.r.createdAt < end).length;
  });
  const max = Math.max(1, ...vals);
  return (
    <div className="mt-3 flex h-24 items-end gap-1.5 border-b border-sand-200" role="img" aria-label={`New requests per day: ${vals.join(", ")}`}>
      {vals.map((v, i) => (
        <div key={i} className="group relative flex h-full flex-1 flex-col items-center justify-end" title={`${days[i].toLocaleDateString("en-GB", { weekday: "short", day: "numeric" })}: ${v}`}>
          <span className="mb-0.5 text-[10px] font-semibold tabular-nums text-ink">{v || ""}</span>
          <div className="w-full rounded-t-[4px] bg-plum-600 group-hover:bg-plum-700" style={{ height: `${(v / max) * 70}%`, minHeight: v ? 4 : 0 }} />
          <span className="absolute -bottom-4 text-[10px] text-muted">{days[i].toLocaleDateString("en-GB", { weekday: "narrow" })}</span>
        </div>
      ))}
    </div>
  );
}

/** How survivors on this channel asked to be reached (counted per request). */
function ContactSplit({ rows }: { rows: Row[] }) {
  const refs = new Map(rows.map((x) => [x.r.ref, x.r.contact]));
  const call = [...refs.values()].filter((c) => c === "safe_call").length;
  return (
    <p className="mt-6 flex flex-wrap items-center gap-3 text-xs text-muted">
      <span className="inline-flex items-center gap-1">
        <Smartphone className="h-3.5 w-3.5" aria-hidden /> Safe call {call}
      </span>
      <span className="inline-flex items-center gap-1">
        <Search className="h-3.5 w-3.5" aria-hidden /> Checks by reference {refs.size - call}
      </span>
    </p>
  );
}

/** Switch between the Web and USSD dashboards (same sign-in). */
function ChannelSwitch({ channel }: { channel: Channel }) {
  const all = useReferrals();
  return (
    <nav aria-label="Dashboards" className="mt-4 inline-flex gap-1 rounded-2xl border-2 border-ink bg-white/70 p-1 backdrop-blur">
      {(Object.keys(CHANNELS) as Channel[]).map((c) => {
        const { short, icon: Icon, path } = CHANNELS[c];
        const n = all.filter((r) => r.consent.shared && r.channel === c).length;
        return (
          <NavLink
            key={c}
            to={path}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-extrabold ${c === channel ? "border-2 border-ink bg-pink text-ink" : "text-ink hover:bg-white"}`}
            data-testid={`switch-${c}`}
          >
            <Icon className="h-4 w-4" aria-hidden /> {short}
            <span className="rounded-full bg-ink px-1.5 text-[11px] text-white">{n}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

function lastAt({ r, it }: Row) {
  return it.history.at(-1)?.at ?? r.createdAt;
}

function ago(ms: number) {
  const m = Math.round((Date.now() - ms) / 60_000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} d ago`;
}
