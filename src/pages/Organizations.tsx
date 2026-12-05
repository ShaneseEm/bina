import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2, HandCoins, GraduationCap, Landmark, BriefcaseBusiness, HeartHandshake, ShieldBan, Check, LayoutDashboard, ArrowRight, Smartphone, Lock,
} from "lucide-react";
import Logo from "../components/Logo";

const TIERS = [
  { id: "small", name: "Small organization", price: 3000, who: "Community groups, single-site shelters", features: ["Up to 5 staff accounts", "Referral inbox & status updates", "Basic monthly reports"] },
  { id: "medium", name: "Medium organization", price: 8000, who: "Regional NGOs, legal aid networks", features: ["Up to 25 staff accounts", "Multi-site referral routing", "Outcome & response-time reports", "Onboarding session"], featured: true },
  { id: "large", name: "Large organization", price: 15000, who: "National NGOs, hospital One-Stop Centre networks", features: ["Unlimited staff accounts", "Regional coordination view", "Data-protection & audit tools", "Priority support"] },
] as const;

const STREAMS = [
  { icon: LayoutDashboard, title: "Provider dashboard subscriptions", body: "Monthly Bina Connect subscriptions for NGOs, shelters, legal aid and health partners." },
  { icon: Landmark, title: "Institutional deployment & maintenance", body: "Contracts with government bureaus or UN agencies to deploy and maintain Bina for a region." },
  { icon: HandCoins, title: "Donor-sponsored access programmes", body: "Donors fund subscriptions for small community organisations who cannot pay, and USSD zero-rating." },
  { icon: GraduationCap, title: "Training & onboarding", body: "Survivor-centred referral practice, data protection and platform training for partner staff." },
  { icon: BriefcaseBusiness, title: "Corporate-sponsored support", body: "Employers and CSR programmes sponsor regional access — never with access to survivor data." },
];

const fmt = (n: number) => `ETB ${Math.round(n).toLocaleString("en-US")}`;

export default function Organizations() {
  const [small, setSmall] = useState(20);
  const [medium, setMedium] = useState(10);
  const [large, setLarge] = useState(4);
  const [other, setOther] = useState(60000);
  const [cost, setCost] = useState(250000);

  const subs = small * 3000 + medium * 8000 + large * 15000;
  const total = subs + other;
  const coverage = cost ? (total / cost) * 100 : 0;
  const gap = Math.max(0, cost - total);
  const mediumEq = Math.ceil(gap / 8000);

  return (
    <div className="min-h-[calc(100vh-34px)] bg-sand-50">
      <header className="border-b border-sand-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Logo />
          <Link to="/connect" className="btn-primary py-2 text-sm">
            Partner sign-in <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-12 px-4 py-10">
        <section className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <p className="chip bg-plum-100 text-plum-800">
              <Building2 className="h-3.5 w-3.5" aria-hidden /> For organizations
            </p>
            <h1 className="mt-3 text-3xl font-bold leading-tight text-plum-950 sm:text-4xl">Coordinate GBV referrals. Keep survivor services free.</h1>
            <p className="mt-3 text-lg text-muted">
              Bina connects women — including those with only a basic phone — to legal, health, shelter and psychosocial support. Organizations pay for the tools that
              coordinate that support. Survivors never pay.
            </p>
          </div>
          <div className="rounded-3xl bg-plum-900 p-6 text-white">
            <p className="flex items-center gap-2 font-bold text-gold-300">
              <ShieldBan className="h-5 w-5" aria-hidden /> Our non-negotiables
            </p>
            <ul className="mt-3 space-y-2.5 text-plum-50">
              {[
                "Essential survivor-facing services are always free — web, USSD and assistant.",
                "Survivor data is never sold, monetised, or used for advertising.",
                "Referrals are shared only with explicit survivor consent.",
                "Sponsors and funders never see individual case data.",
              ].map((x) => (
                <li key={x} className="flex gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" aria-hidden /> {x}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-plum-950">How Bina earns revenue</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {STREAMS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="card p-4">
                <Icon className="h-6 w-6 text-plum-600" aria-hidden />
                <h3 className="mt-2 font-bold leading-snug text-ink">{title}</h3>
                <p className="mt-1 text-sm text-muted">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-2xl font-bold text-plum-950">Bina Connect pricing</h2>
            <span className="chip bg-amber-100 text-amber-900 ring-1 ring-amber-300">Illustrative prices — not market rates</span>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {TIERS.map((t) => (
              <div key={t.id} className={`card flex flex-col p-5 ${"featured" in t ? "border-2 border-plum-500" : ""}`}>
                {"featured" in t && <span className="chip mb-2 self-start bg-plum-700 text-white">Most common</span>}
                <h3 className="text-lg font-bold text-ink">{t.name}</h3>
                <p className="text-sm text-muted">{t.who}</p>
                <p className="mt-3">
                  <span className="text-3xl font-bold tabular-nums text-plum-950">{fmt(t.price)}</span>
                  <span className="text-muted"> / month</span>
                </p>
                <ul className="mt-4 space-y-2 text-sm">
                  {t.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-plum-600" aria-hidden /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-3 flex items-center gap-2 text-sm text-muted">
            <HeartHandshake className="h-4 w-4" aria-hidden /> Donor-sponsored seats are available for community organisations that cannot pay.
          </p>
        </section>

        <section className="card grid gap-6 p-6 lg:grid-cols-[1fr_360px]">
          <div>
            <h2 className="text-2xl font-bold text-plum-950">Revenue calculator</h2>
            <p className="mt-1 text-sm text-muted">How many institutional subscribers fund operations? All figures illustrative.</p>
            <div className="mt-5 space-y-5">
              <Slider label="Small organizations" sub="ETB 3,000 / mo" value={small} max={100} onChange={setSmall} />
              <Slider label="Medium organizations" sub="ETB 8,000 / mo" value={medium} max={60} onChange={setMedium} />
              <Slider label="Large organizations" sub="ETB 15,000 / mo" value={large} max={30} onChange={setLarge} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Money label="Other contracts / month" sub="deployment, training, sponsorship" value={other} onChange={setOther} />
                <Money label="Monthly operating cost" sub="team, hosting, USSD fees, support" value={cost} onChange={setCost} />
              </div>
            </div>
          </div>
          <div className="space-y-3 rounded-2xl bg-plum-50 p-5">
            <Out label="Subscription revenue / month" value={fmt(subs)} />
            <Out label="Total revenue / month" value={fmt(total)} big />
            <Out label="Annual revenue" value={fmt(total * 12)} />
            <div>
              <div className="flex justify-between text-sm">
                <span className="font-semibold text-ink">Operating cost covered</span>
                <span className="font-bold tabular-nums text-plum-900">{coverage.toFixed(0)}%</span>
              </div>
              <div className="mt-1.5 h-3 rounded-full bg-white">
                <div className={`h-full rounded-full ${coverage >= 100 ? "bg-emerald-600" : "bg-plum-600"}`} style={{ width: `${Math.min(100, coverage)}%` }} />
              </div>
            </div>
            <p className="rounded-xl bg-white p-3 text-sm text-ink">
              {gap > 0 ? (
                <>
                  Gap of <strong>{fmt(gap)}</strong>/month — about <strong>{mediumEq}</strong> more medium-sized subscribers to break even.
                </>
              ) : (
                <>
                  Operations are fully funded, with a surplus of <strong>{fmt(total - cost)}</strong>/month to reinvest in free survivor services.
                </>
              )}
            </p>
            <p className="text-xs text-muted">{small + medium + large} subscribing organizations</p>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: Smartphone, t: "Reaches rural women", b: "USSD access works on any basic phone, with offline safety information." },
            { icon: Lock, t: "Privacy by design", b: "No names or addresses. Case reference + PIN. Consent before sharing." },
            { icon: LayoutDashboard, t: "Measurable outcomes", b: "Partners see response times and referral completion — for funders, without case details." },
          ].map(({ icon: Icon, t, b }) => (
            <div key={t} className="flex gap-3 rounded-2xl bg-white p-4 ring-1 ring-sand-200">
              <Icon className="h-6 w-6 shrink-0 text-plum-600" aria-hidden />
              <div>
                <p className="font-bold text-ink">{t}</p>
                <p className="text-sm text-muted">{b}</p>
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

function Slider({ label, sub, value, max, onChange }: { label: string; sub: string; value: number; max: number; onChange: (n: number) => void }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between">
        <span className="font-semibold text-ink">
          {label} <span className="text-xs font-normal text-muted">{sub}</span>
        </span>
        <span className="text-lg font-bold tabular-nums text-plum-900">{value}</span>
      </span>
      <input type="range" min={0} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 w-full accent-plum-700" />
    </label>
  );
}

function Money({ label, sub, value, onChange }: { label: string; sub: string; value: number; onChange: (n: number) => void }) {
  return (
    <label className="block">
      <span className="label mb-0">{label}</span>
      <span className="mb-1 block text-xs text-muted">{sub}</span>
      <span className="relative block">
        <span className="pointer-events-none absolute left-3 top-3 text-sm text-muted">ETB</span>
        <input type="number" min={0} step={5000} value={value} onChange={(e) => onChange(Math.max(0, Number(e.target.value)))} className="input pl-12 tabular-nums" />
      </span>
    </label>
  );
}

function Out({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="text-sm text-muted">{label}</span>
      <span className={`font-bold tabular-nums text-plum-950 ${big ? "text-2xl" : "text-base"}`}>{value}</span>
    </div>
  );
}
