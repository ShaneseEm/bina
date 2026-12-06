/**
 * Phone numbers for SMS. SMS gateways need international (E.164) format, so we
 * accept the ways people write Ethiopian mobiles and convert them:
 *   0911 23 45 67 · 911234567 · 251911234567 · +251 911 234 567  ->  +251911234567
 * (Ethio Telecom 09…, Safaricom Ethiopia 07…). Other countries must start with +.
 */
export function toE164(input: string): string | null {
  const raw = (input ?? "").trim();
  if (!raw) return null;
  const plus = raw.startsWith("+") || raw.startsWith("00");
  let d = raw.replace(/\D/g, "");
  if (raw.startsWith("00")) d = d.slice(2);
  // Ethiopia
  if (d.startsWith("251")) d = d.slice(3);
  else if (plus) return /^[1-9]\d{7,14}$/.test(d) ? `+${d}` : null; // another country
  if (d.startsWith("0")) d = d.slice(1);
  return /^[79]\d{8}$/.test(d) ? `+251${d}` : null;
}

/** Nicely spaced for display: +251 911 234 567 */
export function prettyPhone(e164: string): string {
  const m = /^\+251(\d{3})(\d{3})(\d{3})$/.exec(e164);
  return m ? `+251 ${m[1]} ${m[2]} ${m[3]}` : e164;
}

/** Strict check used by the server before sending (E.164). */
export const isE164 = (s: string) => /^\+[1-9]\d{7,14}$/.test(s);
