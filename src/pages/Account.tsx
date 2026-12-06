import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Check, LogOut, MapPin, Megaphone, Mic, Plus, Settings2, UserRound, Users, X } from "lucide-react";
import { RT } from "../lib/report-text";
import { useLang } from "../lib/i18n";
import { regionName } from "../lib/data";
import { ACTIONS, MAX_CONTACTS, deleteProfile, saveProfile, useProfile, type Contact } from "../lib/voice";
import BackLink from "../components/BackLink";
import PhoneHint from "../components/PhoneHint";
import { toE164 } from "../lib/phone";
import { ACTION_ICON } from "./VoiceSetup";

/**
 * "My account" — like a mail app: she signs up once and stays signed in on this
 * phone. Here she can edit her trusted people and location setting, change her
 * words, or sign out (which removes everything of the account from this phone).
 */
export default function Account() {
  const { t, tr, uiLang } = useLang();
  const profile = useProfile();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [noticeDraft, setNoticeDraft] = useState<string | null>(null);
  const [draft, setDraft] = useState<Contact[]>([]);
  if (!profile) return <Navigate to="/" replace state={{ signedOut: true }} />;
  const contacts = profile.contacts ?? [];

  const startEdit = () => {
    setDraft(contacts.length ? contacts.map((c) => ({ ...c })) : [{ name: "", phone: "" }]);
    setEditing(true);
  };
  const saveEdit = () => {
    const clean = draft
      .filter((c) => c.name.trim() && toE164(c.phone))
      .map((c) => ({ name: c.name.trim(), relation: c.relation?.trim() || undefined, phone: toE164(c.phone)! }));
    if (!clean.length) return;
    saveProfile({ ...profile, contacts: clean });
    setEditing(false);
  };
  const signOut = () => {
    if (!confirm(t("signOutConfirm"))) return;
    deleteProfile();
    localStorage.removeItem("sera.welcomed");
    navigate("/", { state: { signedOut: true } });
  };

  return (
    <div className="space-y-5" data-testid="account">
      <BackLink />
      <section className="card flex items-center gap-4 p-5">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-line bg-pink text-2xl font-bold">
          {(profile.alias || "?").slice(0, 1).toUpperCase()}
        </span>
        <div>
          <h1 className="text-2xl font-bold">{t("hello").replace("{name}", profile.alias || "—")}</h1>
          <p className="text-sm font-semibold text-muted">{t("signedIn")}</p>
          <p className="mt-1 inline-flex items-center gap-1 text-sm">
            <MapPin className="h-4 w-4" aria-hidden /> {regionName(profile.region ?? "unspecified", uiLang)}
            {profile.area ? `, ${profile.area}` : ""}
          </p>
        </div>
      </section>

      <section className="card space-y-3 p-4" data-testid="account-contacts">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Users className="h-5 w-5" aria-hidden /> {t("regContacts").replace(/^\d\.\s*/, "")}
          </h2>
          {!editing && (
            <button className="btn-secondary py-1.5 text-sm" onClick={startEdit} data-testid="contacts-edit">
              {t("edit")}
            </button>
          )}
        </div>
        {!editing ? (
          <ul className="grid gap-2 sm:grid-cols-2">
            {contacts.map((c, i) => (
              <li key={i} className="flex items-center gap-3 rounded-2xl border border-line bg-paper/70 p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-pink font-bold">{c.name.slice(0, 1).toUpperCase()}</span>
                <span className="min-w-0">
                  <span className="block truncate font-bold">
                    {c.name}
                    {c.relation ? <span className="font-semibold text-muted"> · {c.relation}</span> : null}
                  </span>
                  <span className="block font-mono text-sm text-muted">{c.phone}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="space-y-2">
            {draft.map((c, i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
                <input className="input py-2" placeholder={t("ctName")} aria-label={t("ctName")} value={c.name} maxLength={30} onChange={(e) => setDraft((d) => d.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))} />
                <input className="input py-2" placeholder={t("ctRelation")} aria-label={t("ctRelation")} value={c.relation ?? ""} maxLength={24} onChange={(e) => setDraft((d) => d.map((x, k) => (k === i ? { ...x, relation: e.target.value } : x)))} />
                <div>
                  <input className="input py-2" placeholder="0911 234 567" aria-label={t("ctPhone")} inputMode="tel" value={c.phone} maxLength={20} onChange={(e) => setDraft((d) => d.map((x, k) => (k === i ? { ...x, phone: e.target.value } : x)))} data-testid={`acc-phone-${i}`} />
                  <PhoneHint value={c.phone} testId={`acc-phone-hint-${i}`} />
                </div>
                <button className="btn-ghost px-2 py-2 text-red-800" aria-label={t("ctRemove")} disabled={draft.length === 1} onClick={() => setDraft((d) => d.filter((_, k) => k !== i))}>
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>
            ))}
            <div className="flex flex-wrap gap-2">
              {draft.length < MAX_CONTACTS && (
                <button className="btn-secondary py-2 text-sm" onClick={() => setDraft((d) => [...d, { name: "", phone: "" }])}>
                  <Plus className="h-4 w-4" aria-hidden /> {t("ctAdd")}
                </button>
              )}
              <button className="btn-primary py-2 text-sm" onClick={saveEdit}>
                <Check className="h-4 w-4" aria-hidden /> {t("save")}
              </button>
            </div>
            <p className="text-xs text-muted">{t("ctPhone")}</p>
          </div>
        )}
      </section>

      <section className="card p-4">
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 h-5 w-5 accent-ink"
            checked={profile.shareLocation !== false}
            onChange={(e) => saveProfile({ ...profile, shareLocation: e.target.checked })}
            data-testid="account-location"
          />
          <span>
            <span className="flex items-center gap-1.5 font-bold">
              <MapPin className="h-4 w-4" aria-hidden /> {t("locTitle")}
            </span>
            <span className="block text-sm text-muted">{t("locHint")}</span>
          </span>
        </label>
      </section>

      <section className="card space-y-3 p-4">
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 h-5 w-5 accent-ink"
            checked={profile.notices !== false}
            onChange={(e) => saveProfile({ ...profile, notices: e.target.checked })}
            data-testid="account-notices"
          />
          <span>
            <span className="flex items-center gap-1.5 font-bold">
              <Megaphone className="h-4 w-4" aria-hidden /> {tr(RT.noticesOpt)}
            </span>
            <span className="block text-sm text-muted">{tr(RT.noticesHint)}</span>
          </span>
        </label>
        {profile.notices !== false && (
          <div className="pl-8">
            <label className="label" htmlFor="notice-phone">
              {tr(RT.noticePhone)}
            </label>
            <input
              id="notice-phone"
              className="input py-2"
              inputMode="tel"
              maxLength={20}
              placeholder="0911 234 567"
              defaultValue={profile.noticePhone ?? ""}
              onChange={(e) => setNoticeDraft(e.target.value)}
              onBlur={(e) => {
                const v = toE164(e.target.value) ?? undefined;
                if (v !== profile.noticePhone) saveProfile({ ...profile, noticePhone: v });
              }}
            />
            <PhoneHint value={noticeDraft ?? profile.noticePhone ?? ""} testId="notice-phone-hint" />
          </div>
        )}
      </section>

      <section className="card space-y-2 p-4">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Mic className="h-5 w-5" aria-hidden /> {t("acctWords")}
        </h2>
        <ul className="space-y-1.5">
          {profile.words.map((w, i) => {
            const Icon = ACTION_ICON[w.action];
            return (
              <li key={i} className="flex items-center gap-2 font-semibold">
                <Icon className="h-4 w-4" aria-hidden /> {t("vsWord")} {i + 1} → {tr(ACTIONS[w.action])}
              </li>
            );
          })}
        </ul>
        <Link to="/voice-setup" className="btn-secondary mt-2 py-2 text-sm">
          <Settings2 className="h-4 w-4" aria-hidden /> {t("vsManage")}
        </Link>
      </section>

      <button className="btn w-full bg-paper/70 py-3.5 text-red-800 hover:bg-paper" onClick={signOut} data-testid="sign-out">
        <LogOut className="h-5 w-5" aria-hidden /> {t("signOut")}
      </button>
      <p className="flex items-center justify-center gap-1.5 text-xs text-muted">
        <UserRound className="h-3.5 w-3.5" aria-hidden /> {t("signedIn")}
      </p>
    </div>
  );
}
