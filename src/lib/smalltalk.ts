import type { Lang } from "./i18n";

/**
 * Small talk for Ask Bina: greetings, thanks, "how are you", "who are you", goodbye.
 * Runs before retrieval so "hey" gets a friendly reply instead of "no information".
 * Only fires when the WHOLE message is small talk; "hi, how do I ask for help?"
 * still goes to the knowledge base (with the greeting stripped).
 */

export type Talk = "greet" | "how" | "thanks" | "bye" | "who";

const WORDS: Record<Talk, string[]> = {
  greet: [
    "hi", "hey", "hello", "helo", "hallo", "hii", "heyy", "yo", "sup", "hiya", "howdy", "greetings",
    "good morning", "good afternoon", "good evening", "morning", "evening", "selam", "salam",
    // Amharic
    "ሰላም", "ሰላም ነው", "ሰላም ነሽ", "ሰላም ነህ", "ጤና ይስጥልኝ", "ጤና ይስጥሽ", "እንደምን ነሽ", "እንደምን ነህ", "እንደምን አደርሽ", "እንደምን አደርክ", "እንደምን ዋልሽ", "ታዲያስ", "ሃይ", "ሄሎ", "ሀሎ",
    // Afaan Oromo
    "akkam", "nagaa", "akkam bulte", "akkam bultan", "akkam oolte", "asham", "fayyaa",
    // Tigrinya
    "ሰላም ኣለኺ", "ሰላም ኣለኻ", "ከመይ", "ከመይ ሓዲርኪ", "ከመይ ውዒልኪ", "ሃለው",
  ],
  how: [
    "how are you", "how r u", "how are u", "how is it going", "how's it going", "hows it going", "how you doing", "what's up", "whats up", "wassup",
    "እንዴት ነሽ", "እንዴት ነህ", "እንዴት ነው", "እንዴት ናችሁ", "akkam jirta", "akkam jirtu", "attam jirta", "ከመይ ኣለኺ", "ከመይ ኣለኻ", "ከመይ ኣለኹም",
  ],
  thanks: [
    "thanks", "thank you", "thank u", "thx", "ty", "thanks a lot", "thank you so much", "many thanks", "ok thanks", "okay thanks", "great thanks",
    "አመሰግናለሁ", "አመሰግናለው", "እናመሰግናለን", "በጣም አመሰግናለሁ", "galatoomi", "galatoomaa", "galata", "baay'ee galatoomi", "የቐንየለይ", "የቐንየልና", "የቐንየለይ ብዙሕ",
  ],
  bye: [
    "bye", "goodbye", "good bye", "bye bye", "see you", "see ya", "later", "good night", "goodnight",
    "ቻው", "ደህና ሁኚ", "ደህና ሁን", "ደህና ሁኑ", "በሰላም", "nagaatti", "nagaan turi", "nagaan", "ደሓን ኩኒ", "ደሓን ኩን", "ደሓን",
  ],
  who: [
    "who are you", "what are you", "what is this", "what can you do", "what do you do", "are you a bot", "are you human", "are you real", "who is this", "what is bina", "help",
    "ማን ነሽ", "ማን ነህ", "ምንድን ነሽ", "ምን ታደርጊያለሽ", "ምን ማድረግ ትችያለሽ", "ቢና ምንድን ነው",
    "eenyu", "ati eenyu", "maal gochuu dandeessa", "bina maali",
    "መን ኢኺ", "መን ኢኻ", "እንታይ ትገብሪ", "ቢና እንታይ እዩ",
  ],
};

// Words that may surround small talk without changing it ("hi there bina", "ok thanks dear").
const FILLER = new Set(["there", "bina", "dear", "friend", "ok", "okay", "oh", "so", "and", "again", "please", "pls", "very", "much", "so much", "lot", "a", "you", "u", "too", "all", "everyone", "ቢና", "እሺ", "ok", "eeyyee", "ሕራይ"]);

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[!?.,;:()"፡-፨¡¿]+/g, " ") // Latin + Ethiopic punctuation (። ፣ ፤ …)
    .replace(/([a-z])\1{2,}/g, "$1$1") // heyyyy -> heyy, hiiii -> hii
    .replace(/\s+/g, " ")
    .trim();

// Phrases sorted longest-first so "how are you" wins over "how".
const PHRASES = (Object.entries(WORDS) as [Talk, string[]][])
  .flatMap(([k, ws]) => ws.map((w) => ({ k, w: norm(w) })))
  .sort((a, b) => b.w.length - a.w.length);

/** Strips small-talk phrases; returns what they were and the leftover text. */
function split(text: string): { found: Talk[]; rest: string } {
  let s = ` ${norm(text)} `;
  const found: Talk[] = [];
  for (const { k, w } of PHRASES) {
    const at = s.indexOf(` ${w} `);
    if (at >= 0) {
      found.push(k);
      s = `${s.slice(0, at)} ${s.slice(at + w.length + 2)} `;
      if (s.indexOf(` ${w} `) >= 0) s = s.split(` ${w} `).join(" ");
    }
  }
  const rest = s
    .split(" ")
    .filter((x) => x && !FILLER.has(x))
    .join(" ");
  return { found, rest };
}

/** The small-talk kind if the whole message is small talk, else null. */
export function smallTalk(text: string): Talk | null {
  if (text.length > 80) return null;
  const { found, rest } = split(text);
  if (!found.length || rest) return null;
  // Most specific intent wins: "hi, who are you?" is a "who" question.
  for (const k of ["who", "how", "thanks", "bye", "greet"] as Talk[]) if (found.includes(k)) return k;
  return null;
}

/** "hi, how do I request help?" -> "how do I request help" (so retrieval sees the real question). */
export function stripGreeting(text: string): string {
  let s = norm(text);
  for (let again = true; again; ) {
    again = false;
    for (const { k, w } of PHRASES) {
      if ((k === "greet" || k === "thanks") && (s === w || s.startsWith(`${w} `))) {
        s = s.slice(w.length).trim();
        while (s.split(" ")[0] && FILLER.has(s.split(" ")[0])) s = s.split(" ").slice(1).join(" ");
        again = true;
        break;
      }
    }
  }
  return s ? s : text;
}

export const TALK: Record<Talk, Record<Lang, string>> = {
  greet: {
    en: "Hello! I'm Ask Bina. I can explain how Bina works: asking for help, reporting what happened, the secret voice word, privacy and more. What would you like to know?",
    am: "ሰላም! እኔ «ቢናን ጠይቂ» ነኝ። ቢና እንዴት እንደሚሠራ ማስረዳት እችላለሁ፦ እርዳታ መጠየቅ፣ የደረሰብሽን ሪፖርት ማድረግ፣ ሚስጥራዊ የድምፅ ቃል፣ ግላዊነት እና ሌሎችም። ምን ማወቅ ትፈልጊያለሽ?",
    om: "Akkam! Ani \"Bina Gaafadhu\" dha. Akkaataa Bina itti hojjetu isiniif ibsuu nan danda'a: gargaarsa gaafachuu, waan isin irra gahe gabaasuu, jecha sagalee iccitii, iccitii fi kkf. Maal beekuu barbaaddu?",
    ti: "ሰላም! ኣነ «ንቢና ሕተቲ» እየ። ቢና ብኸመይ ከም ዝሰርሕ ክገልጸልኪ እኽእል እየ፦ ሓገዝ ምሕታት፡ ዘጋጠመኪ ምሕባር፡ ምስጢራዊ ናይ ድምጺ ቃል፡ ብሕትውናን ካልእን። እንታይ ክትፈልጢ ትደልዪ?",
  },
  how: {
    en: "I'm here and ready to help, thank you for asking. How are you doing? If you want, ask me anything about how Bina works.",
    am: "ደህና ነኝ፣ ስለጠየቅሽኝ አመሰግናለሁ። አንቺስ እንዴት ነሽ? ስለ ቢና አሠራር የፈለግሽውን ጠይቂኝ።",
    om: "Nagaa dha, waan gaafatteef galatoomi. Atis akkam jirta? Waa'ee akkaataa Bina itti hojjetu waan barbaadde na gaafadhu.",
    ti: "ደሓን እየ፡ ስለ ዝሐተትክኒ የቐንየለይ። ንስኺኸ ከመይ ኣለኺ? ብዛዕባ ኣሰራርሓ ቢና ዝደለኽዮ ሕተትኒ።",
  },
  thanks: {
    en: "You're welcome. I'm glad I could help. If you have another question, just ask. You are not alone.",
    am: "ምንም አይደለም፣ በመርዳቴ ደስ ብሎኛል። ሌላ ጥያቄ ካለሽ ጠይቂኝ። ብቻሽን አይደለሽም።",
    om: "Homaa miti, gargaaruu kootti gammadeera. Gaaffii biraa yoo qabaatte na gaafadhu. Ati kophaa kee miti.",
    ti: "ጸገም የብሉን፡ ብምሕጋዘይ ተሓጒሰ። ካልእ ሕቶ እንተሃልዩኪ ሕተትኒ። በይንኺ ኣይኮንኪን።",
  },
  bye: {
    en: "Take care. Bina is here whenever you need it. If you are ever in danger, call Police 991 or use the red microphone on the home screen.",
    am: "ራስሽን ጠብቂ። ቢና በፈለግሽው ጊዜ እዚህ ነው። አደጋ ላይ ከሆንሽ ፖሊስ 991 ደውዪ ወይም በመነሻ ገጹ ላይ ያለውን ቀዩን ማይክሮፎን ተጠቀሚ።",
    om: "Of eegi. Bina yeroo barbaadde hundatti asuma jira. Balaa keessa yoo jiraatte, Poolisii 991 bilbili ykn maayikiroofoonii diimaa fuula jalqabaa irra jiru fayyadami.",
    ti: "ተጠንቀቒ። ቢና ኣብ ዝደለኽዮ ግዜ ኣብዚ ኣሎ። ኣብ ሓደጋ እንተሃሊኺ ፖሊስ 991 ደውሊ ወይ ኣብ መበገሲ ገጽ ዘሎ ቀይሕ ማይክሮፎን ተጠቐሚ።",
  },
  who: {
    en: "I'm Ask Bina, the help assistant for this app. I answer questions about how Bina works, using only Bina's own verified guidance, and I show you where each answer comes from. I can't contact anyone for you, but I can show you how to ask for help.",
    am: "እኔ «ቢናን ጠይቂ» ነኝ፣ የዚህ መተግበሪያ የእርዳታ ረዳት። ስለ ቢና አሠራር ጥያቄዎችን የምመልሰው ከቢና የተረጋገጠ መመሪያ ብቻ ነው፣ እና መልሱ ከየት እንደመጣ አሳይሻለሁ። ለአንቺ ማንንም ማግኘት አልችልም፣ ግን እርዳታ እንዴት እንደምትጠይቂ ማሳየት እችላለሁ።",
    om: "Ani \"Bina Gaafadhu\", gargaaraa appii kanaa dha. Gaaffii waa'ee akkaataa Bina itti hojjetu qajeelfama mirkanaa'e Bina qofa irraa nan deebisa, deebiin eessaa akka dhufe sitti nan agarsiisa. Siif nama tokkollee quunnamuu hin danda'u, garuu akkamitti gargaarsa gaafachuu akka dandeessu sitti agarsiisuu nan danda'a.",
    ti: "ኣነ «ንቢና ሕተቲ»፡ ሓጋዚ ናይዚ ኣፕ እየ። ብዛዕባ ኣሰራርሓ ቢና ዝቐርቡ ሕቶታት ካብ ዝተረጋገጸ መምርሒ ቢና ጥራይ እምልስ፡ መልሲ ካበይ ከም ዝመጸ ድማ የርእየኪ። ንዓኺ ንማንም ክረክብ ኣይክእልን፡ ግን ብኸመይ ሓገዝ ከም ትሓቲ ከርእየኪ እኽእል እየ።",
  },
};
