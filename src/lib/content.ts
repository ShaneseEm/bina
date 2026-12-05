import type { ContentLang as Lang } from "./i18n";

type L = Record<Lang, string>;

export const FORMS: { id: string; title: L; body: L }[] = [
  {
    id: "physical",
    title: { en: "Physical violence", am: "አካላዊ ጥቃት" },
    body: {
      en: "Hitting, slapping, kicking, burning, choking, or using any object to hurt you.",
      am: "መምታት፣ በጥፊ መምታት፣ መራገጥ፣ ማቃጠል፣ ማነቅ ወይም እርስዎን ለመጉዳት ማንኛውንም ዕቃ መጠቀም።",
    },
  },
  {
    id: "sexual",
    title: { en: "Sexual violence", am: "ወሲባዊ ጥቃት" },
    body: {
      en: "Any sexual act without your free agreement — including by a husband or partner. Rape, unwanted touching and being forced or pressured are all abuse.",
      am: "ያለ እርስዎ ነፃ ፈቃድ የሚፈጸም ማንኛውም ወሲባዊ ድርጊት — በባል ወይም በአጋር የሚፈጸመውንም ጨምሮ። አስገድዶ መድፈር፣ ያልተፈለገ መነካካት እና ማስገደድ ሁሉም ጥቃት ናቸው።",
    },
  },
  {
    id: "emotional",
    title: { en: "Emotional & psychological abuse", am: "ስሜታዊ እና ሥነ-ልቦናዊ ጥቃት" },
    body: {
      en: "Insults, threats, humiliation, constant jealousy, isolating you from family and friends, or controlling where you go.",
      am: "ስድብ፣ ዛቻ፣ ማዋረድ፣ የማያቋርጥ ቅናት፣ ከቤተሰብና ከጓደኞች ማግለል ወይም የት እንደሚሄዱ መቆጣጠር።",
    },
  },
  {
    id: "economic",
    title: { en: "Economic abuse", am: "ኢኮኖሚያዊ ጥቃት" },
    body: {
      en: "Taking your money, stopping you from working, or denying you food, land, or inheritance.",
      am: "ገንዘብዎን መውሰድ፣ እንዳይሰሩ መከልከል ወይም ምግብ፣ መሬት ወይም ውርስ መከልከል።",
    },
  },
  {
    id: "harmful",
    title: { en: "Harmful practices", am: "ጎጂ ልማዳዊ ድርጊቶች" },
    body: {
      en: "Child or forced marriage, female genital mutilation (FGM), and marriage by abduction are forms of violence and are prohibited under Ethiopian law.",
      am: "ያለዕድሜ ጋብቻ ወይም የግዳጅ ጋብቻ፣ የሴት ልጅ ግርዛት እና ጠለፋ የጥቃት ዓይነቶች ሲሆኑ በኢትዮጵያ ሕግ የተከለከሉ ናቸው።",
    },
  },
  {
    id: "digital",
    title: { en: "Technology-facilitated abuse", am: "በቴክኖሎጂ የሚፈጸም ጥቃት" },
    body: {
      en: "Checking your phone without permission, tracking you, or sharing or threatening to share private images.",
      am: "ያለፈቃድ ስልክዎን መፈተሽ፣ እርስዎን መከታተል ወይም የግል ምስሎችን ማጋራት ወይም ለማጋራት መዛት።",
    },
  },
];

export const SIGNS: L[] = [
  { en: "You feel afraid of how someone will react.", am: "አንድ ሰው እንዴት እንደሚሆን ይፈራሉ።" },
  { en: "Someone controls your money, phone, or movements.", am: "አንድ ሰው ገንዘብዎን፣ ስልክዎን ወይም እንቅስቃሴዎን ይቆጣጠራል።" },
  { en: "You are kept away from family or friends.", am: "ከቤተሰብ ወይም ከጓደኞች እንዲርቁ ይደረጋል።" },
  { en: "You are blamed, insulted or threatened often.", am: "በተደጋጋሚ ይወቀሳሉ፣ ይሰደባሉ ወይም ይዛትብዎታል።" },
  { en: "Violence is happening more often or getting worse.", am: "ጥቃቱ እየተደጋገመ ወይም እየከፋ ነው።" },
];

export const TRUTHS: L[] = [
  { en: "Abuse is never your fault.", am: "ጥቃት በፍጹም የእርስዎ ጥፋት አይደለም።" },
  { en: "You deserve to be safe and respected.", am: "ደህንነትና ክብር ይገባዎታል።" },
  { en: "You can ask for help and still make your own decisions.", am: "እርዳታ መጠየቅ እና አሁንም የራስዎን ውሳኔ መወሰን ይችላሉ።" },
];

// ---------------- Mock assistant ----------------

export interface Reply {
  text: string;
  options?: { id: string; label: string }[];
  danger?: boolean;
  cta?: { to: string; label: string };
}

const DANGER_WORDS = [
  "kill", "danger", "knife", "gun", "hurting me", "beating me", "bleeding", "emergency", "suicide", "want to die", "locked in", "threaten",
  "ይገድለኛል", "አደጋ", "ቢላ", "ሽጉጥ", "ደም", "ራሴን", "ልሞት", "ተቆልፌ", "ዛቻ", "እየደበደበኝ",
];

// Afaan Oromo + Tigrinya danger phrases (first draft — review with native speakers).
const DANGER_OM_TI = [
  "balaa keessa", "na ajjeesa", "na ajjeesuu", "na reeba", "na reebe", "na miidha", "na gudeed", "gargaarsa ariifachiisaa", "of ajjees",
  "ኣብ ሓደጋ", "ክቐትለኒ", "ይቐትለኒ", "ይወቕዓኒ", "ወቒዑኒ", "ተዓመጽኩ", "ርእሰይ ክቐትል", "ህጹጽ ሓገዝ",
];

export function detectDanger(text: string) {
  const low = text.toLowerCase();
  return DANGER_WORDS.some((w) => low.includes(w)) || DANGER_OM_TI.some((w) => low.includes(w));
}

const opts = (lang: Lang) => ({
  forms: { id: "forms", label: lang === "am" ? "የጥቃት ዓይነቶችን አስረዳኝ" : "Explain types of abuse" },
  services: { id: "services", label: lang === "am" ? "ምን ዓይነት ድጋፍ አለ?" : "What support is available?" },
  choose: { id: "choose", label: lang === "am" ? "የትኛው ድጋፍ እንደሚያስፈልገኝ እርዳኝ" : "Help me choose a service" },
  danger: { id: "danger", label: lang === "am" ? "አሁን አደጋ ላይ ነኝ" : "I'm in danger now" },
  privacy: { id: "privacy", label: lang === "am" ? "መረጃዬ ደህንነቱ የተጠበቀ ነው?" : "Is my information private?" },
  legal: { id: "legal", label: lang === "am" ? "የሕግ ድጋፍ" : "Legal support" },
  health: { id: "health", label: lang === "am" ? "የጤና አገልግሎት" : "Healthcare" },
  shelter: { id: "shelter", label: lang === "am" ? "መጠለያ" : "Safe accommodation" },
  emotional: { id: "emotional", label: lang === "am" ? "ስሜታዊ ድጋፍ" : "Emotional support" },
  q_hurt: { id: "q_hurt", label: lang === "am" ? "ተጎድቻለሁ ወይም ሕክምና ያስፈልገኛል" : "I'm hurt or need medical care" },
  q_home: { id: "q_home", label: lang === "am" ? "ቤት ውስጥ ደህንነት አይሰማኝም" : "I don't feel safe at home" },
  q_rights: { id: "q_rights", label: lang === "am" ? "መብቶቼን ማወቅ እፈልጋለሁ" : "I want to know my rights" },
  q_talk: { id: "q_talk", label: lang === "am" ? "የማወራው ሰው እፈልጋለሁ" : "I need someone to talk to" },
});

export const MAIN_OPTIONS = (lang: Lang) => {
  const o = opts(lang);
  return [o.choose, o.services, o.forms, o.privacy, o.danger];
};

export function mockReply(input: string, lang: Lang): Reply {
  const o = opts(lang);
  const am = lang === "am";
  const low = input.toLowerCase();
  const has = (...w: string[]) => w.some((x) => low.includes(x));
  const id = input.startsWith("#") ? input.slice(1) : "";
  const req = (s: string) => ({ to: `/help?service=${s}`, label: am ? "ይህን ድጋፍ ጠይቅ" : "Request this support" });

  if (id === "danger" || (!id && detectDanger(input)))
    return {
      danger: true,
      text: am
        ? "ስለነገሩኝ አመሰግናለሁ። ደህንነትዎ ከሁሉ ይቀድማል። ከቻሉ ወደ ደህንነቱ የተጠበቀ ቦታ ይሂዱ — ወደሚያምኑት ጎረቤት ወይም ዘመድ። ፖሊስ 991 ወይም አምቡላንስ 907 ይደውሉ፣ ወይም ወደ ቅርብ የጤና ተቋም ይሂዱ። አንድ ሰው እየተመለከተዎት ከሆነ ከላይ ያለውን “በፍጥነት ውጣ” ይጫኑ።"
        : "Thank you for telling me. Your safety comes first. If you can, move to a safer place — a neighbour or relative you trust. Call Police 991 or Ambulance 907, or go to the nearest health facility. If someone may be watching, press “Quick exit” at the top.",
      options: [o.services, o.choose],
    };

  if (id === "forms" || has("type", "form", "what is abuse", "ዓይነት", "ጥቃት ምንድን"))
    return {
      text: am
        ? "ጥቃት በብዙ መልኩ ሊመጣ ይችላል፦ አካላዊ (መምታት)፣ ወሲባዊ (ያለ ፈቃድ የሚፈጸም፣ በባልም ቢሆን)፣ ስሜታዊ (ዛቻ፣ ስድብ፣ ማግለል)፣ ኢኮኖሚያዊ (ገንዘብ ወይም ውርስ መከልከል) እና ጎጂ ልማዶች (ያለዕድሜ ጋብቻ፣ ግርዛት)። ከእነዚህ አንዱ ቢደርስብዎት የእርስዎ ጥፋት አይደለም።"
        : "Abuse can take many forms: physical (being hit), sexual (any act without your agreement — even by a husband), emotional (threats, insults, isolation), economic (money or inheritance withheld) and harmful practices (child marriage, FGM). If any of these is happening to you, it is not your fault.",
      options: [o.services, o.choose],
      cta: { to: "/learn", label: am ? "ተጨማሪ ያንብቡ" : "Read more" },
    };

  if (id === "privacy" || has("private", "secret", "safe to", "ሚስጥር", "ግላዊ"))
    return {
      text: am
        ? "ስምዎን ወይም አድራሻዎን አንጠይቅም። ጥያቄዎ የሚጋራው እርስዎ ሲስማሙ ብቻ ነው፣ እና በማንኛውም ጊዜ ሊሰርዙት ይችላሉ። ይህ ውይይት በማንም አይቀመጥም ወይም አይነበብም። ሌላ ሰው ስልክዎን የሚጠቀም ከሆነ የግል መስኮት ይጠቀሙ።"
        : "We don't ask for your name or address. Your request is only shared if you agree, and you can delete it at any time. This conversation is not reported to anyone. If someone else uses your phone, consider a private/incognito window.",
      options: [o.choose, o.services],
      cta: { to: "/privacy", label: am ? "ስለ ግላዊነት" : "Privacy details" },
    };

  if (id === "services")
    return {
      text: am
        ? "በቢና አራት ዓይነት ድጋፍ መጠየቅ ይችላሉ። ስለ የትኛው ማወቅ ይፈልጋሉ?"
        : "Through Bina you can request four kinds of support. Which would you like to know about?",
      options: [o.legal, o.health, o.shelter, o.emotional],
    };

  if (id === "choose")
    return {
      text: am
        ? "እርስዎ ይወስናሉ፤ እኔ አማራጮችን ብቻ አሳያለሁ። አሁን ለእርስዎ በጣም የሚቀርበው የትኛው ነው?"
        : "You decide — I can only show options. Which feels closest to what you need right now?",
      options: [o.q_hurt, o.q_home, o.q_rights, o.q_talk],
    };

  if (id === "health" || id === "q_hurt" || has("hurt", "injur", "pregnan", "doctor", "hospital", "rape", "ጤና", "ሐኪም", "ተጎዳሁ", "እርግዝና"))
    return {
      text: am
        ? "የጤና አገልግሎት (የአንድ ማዕከል አገልግሎትን ጨምሮ) ሕክምና፣ የእርግዝና እና የኤችአይቪ መከላከያ እንዲሁም የምክር አገልግሎት ሊሰጥ ይችላል። ከወሲባዊ ጥቃት በኋላ በ72 ሰዓት ውስጥ ሕክምና ማግኘት በጣም ይረዳል። ምርመራ ለማድረግ ወይም ሪፖርት ለማድረግ ውሳኔው የእርስዎ ነው።"
        : "Healthcare — including One-Stop Centres — can offer treatment, emergency contraception, HIV prevention and counselling. After sexual violence, care within 72 hours helps most. Whether to have an examination or make a report is your choice.",
      options: [o.shelter, o.emotional, o.choose],
      cta: req("health"),
    };

  if (id === "shelter" || id === "q_home" || has("shelter", "home", "stay", "house", "leave", "መጠለያ", "ቤት"))
    return {
      text: am
        ? "የሴቶች መጠለያ ለተወሰነ ጊዜ ደህንነቱ የተጠበቀ የመቆያ ቦታ፣ ምግብ እና ድጋፍ ሊሰጥ ይችላል፤ አንዳንዶቹ ልጆችንም ይቀበላሉ። ቦታ እንደ አካባቢው ይለያያል፣ ስለዚህ ድርጅቱ ያለውን አማራጭ ያስረዳዎታል።"
        : "A women's shelter can offer a safe place to stay for a period, with food and support — some also accept children. Space differs by area, so the organisation will explain what is possible.",
      options: [o.legal, o.emotional, o.choose],
      cta: req("shelter"),
    };

  if (id === "legal" || id === "q_rights" || has("legal", "law", "court", "divorce", "custody", "right", "ሕግ", "ፍርድ", "መብት", "ፍቺ"))
    return {
      text: am
        ? "የሕግ ድጋፍ ድርጅት መብቶችዎን ሊያስረዳዎ፣ በፍቺ፣ በልጅ አስተዳደግ ወይም በንብረት ጉዳዮች ሊመክርዎ እና ከፈለጉ በፍርድ ቤት ሂደት ሊያግዝዎ ይችላል። ሪፖርት ማድረግ ወይም አለማድረግ የእርስዎ ውሳኔ ነው።"
        : "A legal aid organisation can explain your rights, advise on divorce, child custody or property, and support you through a court process if you want that. Whether to report is your decision.",
      options: [o.shelter, o.emotional, o.choose],
      cta: req("legal"),
    };

  if (id === "emotional" || id === "q_talk" || has("talk", "sad", "alone", "scared", "afraid", "listen", "ማውራት", "ብቻዬን", "እፈራለሁ", "አዝኛለሁ"))
    return {
      text: am
        ? "የሚሰማዎት ነገር ትክክል ነው። የሥነ-ልቦና ድጋፍ ሰጪዎች ሳይፈርዱ ለማዳመጥ የሰለጠኑ ናቸው፣ እና ቀጣይ እርምጃዎችን በራስዎ ፍጥነት እንዲያስቡ ያግዙዎታል። እኔ አማካሪ አይደለሁም፣ ነገር ግን ከአንዱ ጋር እንዲገናኙ መጠየቅ ይችላሉ።"
        : "What you're feeling makes sense. Psychosocial support workers are trained to listen without judgement and help you think through next steps at your own pace. I'm not a counsellor, but you can ask to be connected with one.",
      options: [o.legal, o.shelter, o.choose],
      cta: req("emotional"),
    };

  return {
    text: am
      ? "ስለጻፉልኝ አመሰግናለሁ። በትክክል እንደተረዳሁዎት እርግጠኛ አይደለሁም። ከእነዚህ አንዱ ይረዳዎታል?"
      : "Thank you for writing to me. I'm not sure I fully understood — would one of these help?",
    options: MAIN_OPTIONS(lang),
  };
}
