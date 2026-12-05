import type { Lang } from "./i18n";

type L4 = { en: string; am: string; om?: string; ti?: string };

/** Support services (help requests) plus the two offices a past incident can be reported to. */
export type ServiceId = "legal" | "health" | "shelter" | "emotional" | "police" | "women";
export type StatusId = "received" | "contact_attempted" | "support_arranged" | "completed";

export const STATUSES: StatusId[] = ["received", "contact_attempted", "support_arranged", "completed"];

export const SERVICES: ServiceId[] = ["legal", "health", "shelter", "emotional"];
/** Where a report of something that already happened can be sent. */
export const REPORT_TO: ServiceId[] = ["police", "women"];
export const ALL_SERVICES: ServiceId[] = [...SERVICES, ...REPORT_TO];

export interface Provider {
  id: string;
  name: string;
  nameAm: string;
  service: ServiceId;
  type: string;
  regions: string[];
  hours: string;
}

/** Fictional demo organisations — not real services. */
export const PROVIDERS: Provider[] = [
  {
    id: "p-legal",
    name: "Meskerem Legal Aid Organization",
    nameAm: "መስከረም የሕግ ድጋፍ ድርጅት",
    service: "legal",
    type: "Legal Aid Organization",
    regions: ["all"],
    hours: "Mon–Fri, 8:30–17:00",
  },
  {
    id: "p-health",
    name: "Abay One-Stop Health Centre",
    nameAm: "ዓባይ የአንድ ማዕከል ጤና አገልግሎት",
    service: "health",
    type: "Healthcare / One-Stop Centre",
    regions: ["all"],
    hours: "24 hours",
  },
  {
    id: "p-shelter",
    name: "Tsehay Women's Shelter",
    nameAm: "ፀሐይ የሴቶች መጠለያ",
    service: "shelter",
    type: "Women's Shelter",
    regions: ["all"],
    hours: "24 hours (intake by referral)",
  },
  {
    id: "p-psy",
    name: "Lemlem Psychosocial Support",
    nameAm: "ለምለም የሥነ-ልቦና ድጋፍ",
    service: "emotional",
    type: "Psychosocial Support Organization",
    regions: ["all"],
    hours: "Mon–Sat, 9:00–18:00",
  },
  {
    id: "p-police",
    name: "Women & Children Protection Unit (demo police desk)",
    nameAm: "የሴቶች እና ሕፃናት ጥበቃ ክፍል (የማሳያ ፖሊስ ዴስክ)",
    service: "police",
    type: "Police — Women & Children Protection Unit",
    regions: ["all"],
    hours: "24 hours",
  },
  {
    id: "p-women",
    name: "Women & Social Affairs Office (demo)",
    nameAm: "የሴቶች እና ማኅበራዊ ጉዳይ ጽሕፈት ቤት (ማሳያ)",
    service: "women",
    type: "Women's Affairs Office",
    regions: ["all"],
    hours: "Mon–Fri, 8:30–17:30",
  },
];

export const providerFor = (s: ServiceId) => PROVIDERS.find((p) => p.service === s)!;
export const providerById = (id: string) => PROVIDERS.find((p) => p.id === id);

export const REGIONS: ({ id: string } & L4)[] = [
  { id: "addis", en: "Addis Ababa", am: "አዲስ አበባ", om: "Finfinnee (Addis Ababa)", ti: "ኣዲስ ኣበባ" },
  { id: "afar", en: "Afar", am: "አፋር", om: "Afaar", ti: "ዓፋር" },
  { id: "amhara", en: "Amhara", am: "አማራ", om: "Amaaraa", ti: "ኣምሓራ" },
  { id: "benishangul", en: "Benishangul-Gumuz", am: "ቤኒሻንጉል ጉሙዝ", om: "Benishaangul-Gumuz", ti: "ቤንሻንጉል ጉሙዝ" },
  { id: "central", en: "Central Ethiopia", am: "ማዕከላዊ ኢትዮጵያ", om: "Itoophiyaa Giddugaleessaa", ti: "ማእከላይ ኢትዮጵያ" },
  { id: "diredawa", en: "Dire Dawa", am: "ድሬዳዋ", om: "Dirree Dawaa", ti: "ድሬዳዋ" },
  { id: "gambela", en: "Gambela", am: "ጋምቤላ", om: "Gaambeellaa", ti: "ጋምቤላ" },
  { id: "harari", en: "Harari", am: "ሐረሪ", om: "Harar", ti: "ሓረሪ" },
  { id: "oromia", en: "Oromia", am: "ኦሮሚያ", om: "Oromiyaa", ti: "ኦሮምያ" },
  { id: "sidama", en: "Sidama", am: "ሲዳማ", om: "Sidaamaa", ti: "ሲዳማ" },
  { id: "somali", en: "Somali", am: "ሶማሌ", om: "Somaalee", ti: "ሶማሊ" },
  { id: "south", en: "South Ethiopia", am: "ደቡብ ኢትዮጵያ", om: "Itoophiyaa Kibbaa", ti: "ደቡብ ኢትዮጵያ" },
  { id: "southwest", en: "South West Ethiopia", am: "ደቡብ ምዕራብ ኢትዮጵያ", om: "Itoophiyaa Kibba Lixaa", ti: "ደቡብ ምዕራብ ኢትዮጵያ" },
  { id: "tigray", en: "Tigray", am: "ትግራይ", om: "Tigraay", ti: "ትግራይ" },
  { id: "unspecified", en: "Prefer not to say", am: "መግለጽ አልፈልግም", om: "Himuu hin barbaadu", ti: "ክገልጽ ኣይደልን" },
];

export const regionName = (id: string, lang: Lang = "en") => {
  const r = REGIONS.find((x) => x.id === id);
  return r ? r[lang] ?? r.en : id;
};

/**
 * Emergency numbers widely published for Ethiopia. Must be re-verified with
 * local partners before any real deployment.
 */
export const EMERGENCY: { label: L4; number: string }[] = [
  { label: { en: "Police", am: "ፖሊስ", om: "Poolisii", ti: "ፖሊስ" }, number: "991" },
  { label: { en: "Ambulance", am: "አምቡላንስ", om: "Ambulaansii", ti: "ኣምቡላንስ" }, number: "907" },
  { label: { en: "Fire & emergency", am: "እሳት እና ድንገተኛ አደጋ", om: "Ibiddaa fi balaa tasaa", ti: "ሓዊን ህጹጽ ሓደጋን" }, number: "939" },
];

/** Kinds of incident a survivor can report after it happened. */
export type IncidentType = "physical" | "sexual" | "harassment" | "domestic" | "forced_marriage" | "harmful_practice" | "abduction" | "other";
export const INCIDENTS: ({ id: IncidentType } & L4)[] = [
  { id: "physical", en: "Physical attack", am: "አካላዊ ጥቃት", om: "Miidhaa qaamaa", ti: "ኣካላዊ መጥቃዕቲ" },
  { id: "sexual", en: "Sexual violence", am: "ጾታዊ ጥቃት", om: "Miidhaa saalaa", ti: "ጾታዊ ዓመጽ" },
  { id: "harassment", en: "Harassment or following", am: "ትንኮሳ ወይም መከታተል", om: "Dararaa ykn duukaa bu'uu", ti: "ምትንኻፍ ወይ ምስዓብ" },
  { id: "domestic", en: "Violence at home", am: "በቤት ውስጥ ጥቃት", om: "Miidhaa mana keessaa", ti: "ኣብ ገዛ ዓመጽ" },
  { id: "forced_marriage", en: "Forced or child marriage", am: "የግዳጅ ወይም ያለዕድሜ ጋብቻ", om: "Fuudha dirqiisaa ykn daa'immanii", ti: "ብግዲ ወይ ናይ ቆልዑ መርዓ" },
  { id: "harmful_practice", en: "FGM or other harmful practice", am: "የሴት ልጅ ግርዛት ወይም ሌላ ጎጂ ልማድ", om: "Dhaqna qabaa ykn aadaa miidhaa qabu", ti: "ምግዛር ኣዋልድ ወይ ካልእ ጎዳኢ ልምዲ" },
  { id: "abduction", en: "Abduction", am: "ጠለፋ", om: "Butii", ti: "ምጥላፍ" },
  { id: "other", en: "Something else", am: "ሌላ", om: "Kan biraa", ti: "ካልእ" },
];
export const incidentName = (id: string, lang: Lang = "en") => {
  const x = INCIDENTS.find((i) => i.id === id);
  return x ? x[lang] ?? x.en : id;
};
