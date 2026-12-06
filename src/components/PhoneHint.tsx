import { CheckCircle2, AlertTriangle } from "lucide-react";
import { useLang } from "../lib/i18n";
import { prettyPhone, toE164 } from "../lib/phone";

const T = {
  ok: { en: "Will receive texts at", am: "መልእክት የሚደርሰው በ", om: "Ergaa kan argatu", ti: "መልእኽቲ ዝበጽሖ ኣብ" },
  bad: {
    en: "Check the number, e.g. 0911 234 567 or +251 911 234 567",
    am: "ቁጥሩን አረጋግጪ፣ ለምሳሌ 0911 234 567 ወይም +251 911 234 567",
    om: "Lakkoofsa mirkaneessi, fkn. 0911 234 567 ykn +251 911 234 567",
    ti: "ቁጽሪ ኣረጋግጺ፡ ንኣብነት 0911 234 567 ወይ +251 911 234 567",
  },
};

/** Live feedback under a phone input: shows the number texts will go to, or how to fix it. */
export default function PhoneHint({ value, testId }: { value: string; testId?: string }) {
  const { tr } = useLang();
  if (!value.trim()) return null;
  const e = toE164(value);
  return e ? (
    <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-emerald-700" data-testid={testId} data-ok="1">
      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> {tr(T.ok)} {prettyPhone(e)}
    </p>
  ) : (
    <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-red-700" role="alert" data-testid={testId} data-ok="0">
      <AlertTriangle className="h-3.5 w-3.5" aria-hidden /> {tr(T.bad)}
    </p>
  );
}
