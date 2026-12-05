import { Check, Inbox, PhoneCall, CalendarCheck, CircleCheckBig } from "lucide-react";
import { STATUSES, type StatusId } from "../lib/data";

export const statusIcon = { received: Inbox, contact_attempted: PhoneCall, support_arranged: CalendarCheck, completed: CircleCheckBig } as const;
export const statusStyle: Record<StatusId, string> = {
  received: "bg-white text-ink ring-transparent",
  contact_attempted: "bg-plum-100 text-ink ring-transparent",
  support_arranged: "bg-pink text-ink ring-transparent",
  completed: "bg-emerald-100 text-emerald-900 ring-transparent",
};

export function StatusBadge({ status, label }: { status: StatusId; label: string }) {
  const Icon = statusIcon[status];
  return (
    <span className={`chip ring-1 ${statusStyle[status]}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {label}
    </span>
  );
}

/** Horizontal 4-step tracker: Received → Contact attempted → Support arranged → Completed */
export default function StatusTrack({ status, label }: { status: StatusId; label: (s: StatusId) => string }) {
  const cur = STATUSES.indexOf(status);
  return (
    <ol className="grid grid-cols-4 gap-1" aria-label="Referral progress">
      {STATUSES.map((s, i) => {
        const done = i <= cur;
        return (
          <li key={s} className="flex flex-col items-center text-center" aria-current={i === cur ? "step" : undefined}>
            <div className="flex w-full items-center">
              <span className={`h-1 flex-1 ${i === 0 ? "opacity-0" : done ? "bg-ink" : "bg-sand-200"}`} />
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink text-xs font-extrabold ${
                  done ? "bg-pink-strong text-ink" : "bg-white text-muted"
                }`}
              >
                {done ? <Check className="h-4 w-4" aria-hidden /> : i + 1}
              </span>
              <span className={`h-1 flex-1 ${i === 3 ? "opacity-0" : i < cur ? "bg-ink" : "bg-sand-200"}`} />
            </div>
            <span className={`mt-1.5 text-[11px] leading-tight sm:text-xs ${i === cur ? "font-bold text-plum-900" : done ? "text-plum-800" : "text-muted"}`}>
              {label(s)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
