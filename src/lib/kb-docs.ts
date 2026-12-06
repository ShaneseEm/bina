/**
 * Bina help articles in 4 languages — the knowledge base "Ask Bina" retrieves from.
 * Afaan Oromoo (om) and Tigrinya (ti) are a FIRST DRAFT and must be reviewed by
 * native-speaking GBV practitioners before real use.
 */

export type DocLang = "en" | "am" | "om" | "ti";
export type T4 = Record<DocLang, string>;

export interface Doc {
  id: string;
  title: T4;
  text: T4;
  /** Extra search words (synonyms, common phrasings). */
  keywords: string;
  link?: { to: string; label: T4 };
}

export const DOCS: Doc[] = [
  {
    id: "what",
    title: { en: "What is Bina?", am: "ቢና ምንድን ነው?", om: "Bina maali?", ti: "ቢና እንታይ እዩ?" },
    text: {
      en: "Bina helps women and girls in Ethiopia who face gender-based violence find support — legal help, healthcare, a safe place to stay, or emotional support — and ask for it with their consent. Organisations use Bina Connect to receive and follow up those requests. It works on the web, on a basic phone (USSD), and has a voice emergency alert.",
      am: "ቢና በኢትዮጵያ ጾታን መሰረት ያደረገ ጥቃት የሚደርስባቸው ሴቶችና ልጃገረዶች ድጋፍ እንዲያገኙ ይረዳል — የሕግ እርዳታ፣ የጤና አገልግሎት፣ መጠለያ ወይም ስሜታዊ ድጋፍ — በፈቃዳቸውም እንዲጠይቁ ያስችላል። ድርጅቶች ጥያቄዎቹን በBina Connect ይቀበላሉ። በድረ-ገጽ፣ በመደበኛ ስልክ (USSD) ይሰራል፤ የድምፅ የአደጋ ማንቂያም አለው።",
      om: "Bina dubartootaa fi shamarran Itoophiyaa jeequmsa saala irratti hundaa'e mudataniif deeggarsa — gargaarsa seeraa, tajaajila fayyaa, iddoo nagaa ykn deeggarsa miiraa — akka argatan, hayyama isaaniitiin akka gaafatan gargaara. Dhaabbileen gaaffiiwwan kana Bina Connect irratti fudhatu. Marsariitii irratti, bilbila salphaa (USSD) irratti hojjeta; akeekkachiisa balaa sagaleetiis qaba.",
      ti: "ቢና ንደቂ ኣንስትዮን ኣዋልድን ኢትዮጵያ ጾታዊ ዓመጽ ዘጋጥመን ደገፍ — ሕጋዊ ሓገዝ፡ ኣገልግሎት ጥዕና፡ ውሑስ መዕቈቢ ወይ ስምዒታዊ ደገፍ — ክረኽባን ብፍቓደን ክሓታን ይሕግዝ። ትካላት ነዚ ሕቶታት ብBina Connect ይቕበልዎ። ኣብ መርበብ ሓበሬታ፡ ብንቡር ስልኪ (USSD) ይሰርሕ፤ ናይ ድምጺ መጠንቀቕታ ሓደጋ'ውን ኣለዎ።",
    },
    keywords: "about purpose overview what app application used for bina system platform features explain introduction ስለ ዓላማ መተግበሪያ waa'ee appii ibsa ብዛዕባ ኣፕ",
  },
  {
    id: "free",
    title: { en: "Is it free?", am: "ነፃ ነው?", om: "Bilisaa?", ti: "ብናጻ ድዩ?" },
    text: {
      en: "Yes. Everything survivors use is always free: the app, the basic-phone menu, voice alerts and the assistant. Organisations pay a subscription for the Bina Connect dashboard. Survivor data is never sold or used for advertising.",
      am: "አዎ። ተጎጂዎች የሚጠቀሙበት ሁሉ ሁልጊዜ ነፃ ነው፦ መተግበሪያው፣ የመደበኛ ስልክ ዝርዝሩ፣ የድምፅ ማንቂያ እና ረዳቱ። ድርጅቶች ለBina Connect ዳሽቦርድ ይከፍላሉ። የተጎጂዎች መረጃ ፈጽሞ አይሸጥም፣ ለማስታወቂያም አይውልም።",
      om: "Eeyyee. Wanti miidhamtoonni fayyadaman hundi yeroo hunda bilisa: appiin, tarreeffamni bilbila salphaa, akeekkachiisni sagalee fi gargaaraan. Dhaabbileen dashboordii Bina Connect'iif kaffalu. Odeeffannoon miidhamtootaa gonkumaa hin gurguramu, beeksisaafis hin oolu.",
      ti: "እወ። ግዳያት ዝጥቀምሉ ኩሉ ኩሉ ግዜ ብናጻ እዩ፦ እቲ ኣፕ፡ ዝርዝር ንቡር ስልኪ፡ ናይ ድምጺ መጠንቀቕታን ሓጋዚን። ትካላት ንዳሽቦርድ Bina Connect ይኸፍሉ። ሓበሬታ ግዳያት ፈጺሙ ኣይሽየጥን፡ ንመወዓውዒ'ውን ኣይውዕልን።",
    },
    keywords: "cost price pay money charge fee free ዋጋ ክፍያ ገንዘብ ነፃ bilisa bilisaa kaffaltii gatii maallaqa ብናጻ ናጻ ክፍሊት ገንዘብ",
  },
  {
    id: "request",
    title: { en: "How do I ask for help?", am: "እርዳታ እንዴት እጠይቃለሁ?", om: "Akkamittan gargaarsa gaafadha?", ti: "ሓገዝ ብኸመይ እሓትት?" },
    text: {
      en: "On the home screen tap “I need help”. 1) Choose the support you want — you can pick more than one. 2) Optionally choose your region and general area, how urgent it is, and how to be reached. No name or address is needed. 3) See exactly which organisation will receive it and what they will see, then agree to share. You get a private case reference and PIN.",
      am: "በመነሻ ገጹ ላይ “እርዳታ እፈልጋለሁ”ን ይጫኑ። 1) የሚፈልጉትን ድጋፍ ይምረጡ — ከአንድ በላይ መምረጥ ይችላሉ። 2) ከፈለጉ ክልልዎን፣ አጠቃላይ አካባቢዎን፣ አስቸኳይነቱን እና እንዴት እንደሚገኙ ይምረጡ። ስም ወይም አድራሻ አያስፈልግም። 3) የትኛው ድርጅት እንደሚቀበለው እና ምን እንደሚያይ አይተው ለማጋራት ይስማሙ። የግል የጉዳይ መለያ ቁጥር እና ሚስጥር ቁጥር ያገኛሉ።",
      om: "Fuula jalqabaa irratti “Gargaarsan barbaada” tuqaa. 1) Deeggarsa barbaaddan filadhaa — tokkoo ol filachuu dandeessu. 2) Yoo barbaaddan naannoo, iddoo waliigalaa, ariifachiisummaa fi akkaataa isin quunnamuu filadhaa. Maqaan ykn teessoon hin barbaachisu. 3) Dhaabbata kam akka fudhatu fi maal akka argu ilaalaatii qooduuf waliigalaa. Lakkoofsa dhimmaa dhuunfaa fi PIN ni argattu.",
      ti: "ኣብ መበገሲ ገጽ “ሓገዝ የድልየኒ” ጠውቑ። 1) እትደልይዎ ደገፍ ምረጹ — ልዕሊ ሓደ ክትመርጹ ትኽእሉ። 2) እንተደሊኹም ክልልኩም፡ ሓፈሻዊ ከባቢ፡ ህጹጽነትን ብኸመይ ክትርከቡ ከም እትደልዩን ምረጹ። ስም ወይ ኣድራሻ ኣየድልን። 3) ኣየናይ ትካል ከም ዝቕበሎን እንታይ ከም ዝርእን ርኣዩ፡ ክተካፍሉ ድማ ተሰማምዑ። ውልቃዊ ቍጽሪ ጉዳይን PIN ትረኽቡ።",
    },
    keywords: "request help submit apply need support start how steps form እርዳታ መጠየቅ ጥያቄ ማቅረብ ደረጃዎች gargaarsa gaafachuu gaafadha ሓገዝ ምሕታት እሓትት",
    link: { to: "/help", label: { en: "Ask for help", am: "እርዳታ ጠይቅ", om: "Gargaarsa gaafadhu", ti: "ሓገዝ ሕተት" } },
  },
  {
    id: "reference",
    title: { en: "Case reference and PIN", am: "የጉዳይ መለያ ቁጥር እና ሚስጥር ቁጥር", om: "Lakkoofsa dhimmaa fi PIN", ti: "ቍጽሪ ጉዳይን PIN" },
    text: {
      en: "Each help request gets a private case reference (like SR-AB12-34) and a 4-digit PIN. You need both to check its progress. Write them down somewhere safe — they cannot be recovered if lost.",
      am: "እያንዳንዱ የእርዳታ ጥያቄ የግል የጉዳይ መለያ ቁጥር (ለምሳሌ SR-AB12-34) እና ባለ 4 አሃዝ ሚስጥር ቁጥር ያገኛል። እድገቱን ለማየት ሁለቱም ያስፈልጋሉ። ደህንነቱ በተጠበቀ ቦታ ይጻፉ — ከጠፉ መልሶ ማግኘት አይቻልም።",
      om: "Gaaffiin gargaarsaa tokkoon tokkoon lakkoofsa dhimmaa dhuunfaa (fkn. SR-AB12-34) fi PIN lakkoofsa 4 qaba. Adeemsa ilaaluuf lamaanuu barbaachisu. Iddoo nagaatti barreessaa — yoo bade deebisanii argachuun hin danda'amu.",
      ti: "ነፍሲ ወከፍ ሕቶ ሓገዝ ውልቃዊ ቍጽሪ ጉዳይ (ንኣብነት SR-AB12-34) ከምኡ'ውን 4 ኣሃዝ ዘለዎ PIN ይረክብ። ምዕባለ ንምርኣይ ክልቲኦም የድልዩ። ኣብ ውሑስ ቦታ ጽሓፍዎም — እንተጠፊኦም ክምለሱ ኣይኽእሉን።",
    },
    keywords: "reference number pin code lost forgot ማለፊያ መለያ ቁጥር ጠፋ lakkoofsa dhimmaa pin irraanfadhe ቍጽሪ ጉዳይ ረሲዐ",
  },
  {
    id: "status",
    title: { en: "Checking my request and what the statuses mean", am: "ጥያቄዬን መከታተል እና የሁኔታዎቹ ትርጉም", om: "Gaaffii koo ilaaluu fi hiika haalawwanii", ti: "ሕቶይ ምክትታልን ትርጉም ኩነታትን" },
    text: {
      en: "Tap “Check my request” and enter your case reference and PIN. Each service shows one of four stages: Received (the organisation has it) → Contact attempted (they tried to reach you the way you chose) → Support arranged → Completed. Updates appear automatically, and the organisation may add a message for you.",
      am: "“ጥያቄዬን ይመልከቱ”ን ይጫኑ እና የጉዳይ መለያ ቁጥርዎን እና ሚስጥር ቁጥርዎን ያስገቡ። እያንዳንዱ አገልግሎት ከአራቱ ደረጃዎች አንዱን ያሳያል፦ ደርሷል → ለመገናኘት ተሞክሯል → ድጋፍ ተዘጋጅቷል → ተጠናቋል። ለውጦች በራስ-ሰር ይታያሉ፤ ድርጅቱም መልዕክት ሊተውልዎ ይችላል።",
      om: "“Gaaffii koo ilaali” tuqaatii lakkoofsa dhimmaa fi PIN galchaa. Tajaajilli tokkoon tokkoon sadarkaa afur keessaa tokko agarsiisa: Ga'eera → Quunnamuuf yaalameera → Deeggarsi qophaa'eera → Xumurameera. Jijjiiramni ofumaan mul'ata; dhaabbatichis ergaa isiniif dhiisuu danda'a.",
      ti: "“ሕቶይ ርአ” ጠውቑ፡ ቍጽሪ ጉዳይኩምን PIN ኣእትዉ። ነፍሲ ወከፍ ኣገልግሎት ሓደ ካብ ኣርባዕተ ደረጃታት የርኢ፦ በጺሑ → ንምርኻብ ተፈቲኑ → ደገፍ ተዳልዩ → ተዛዚሙ። ለውጥታት ባዕሎም ይረኣዩ፤ እቲ ትካል መልእኽቲ ክገድፈልኩም ይኽእል።",
    },
    keywords: "status track progress check update after submit next what happens then received contact attempted arranged completed ሁኔታ መከታተል ቀጥሎ ደርሷል ተጠናቋል haala gaaffii ilaaluu adeemsa ኩነታት ምርኣይ",
    link: { to: "/status", label: { en: "Check my request", am: "ጥያቄዬን ይመልከቱ", om: "Gaaffii koo ilaali", ti: "ሕቶይ ርአ" } },
  },
  {
    id: "consent",
    title: { en: "Who can see my request?", am: "ጥያቄዬን ማን ማየት ይችላል?", om: "Gaaffii koo eenyutu arguu danda'a?", ti: "ሕቶይ መን ክርእዮ ይኽእል?" },
    text: {
      en: "Nothing is shared unless you agree. If you agree, only the organisation for each service you chose sees your case reference, the support type, region/area if given, urgency and contact preference — never a name, address or phone. You can save without sharing, share later, or delete your request at any time.",
      am: "እርስዎ ካልተስማሙ ምንም አይጋራም። ከተስማሙ ለመረጡት አገልግሎት ብቻ የሚመለከተው ድርጅት የጉዳይ መለያ ቁጥርዎን፣ የድጋፍ ዓይነቱን፣ ክልል/አካባቢ (ከሰጡ)፣ አስቸኳይነቱን እና የመገናኛ ምርጫዎን ያያል — ስም፣ አድራሻ ወይም ስልክ ፈጽሞ አይታይም። ሳያጋሩ ማስቀመጥ፣ በኋላ ማጋራት ወይም በማንኛውም ጊዜ መሰረዝ ይችላሉ።",
      om: "Yoo isin hin waliigalle homtuu hin qoodamu. Yoo waliigaltan, dhaabbata tajaajila filattaniif qofatu lakkoofsa dhimmaa, gosa deeggarsaa, naannoo (yoo kennitan), ariifachiisummaa fi filannoo quunnamtii arga — maqaa, teessoo ykn bilbila gonkumaa hin argu. Osoo hin qoodin olkaa'uu, booda qooduu ykn yeroo kamiyyuu haquu dandeessu.",
      ti: "እንተዘይተሰማማዕኩም ዋላ ሓንቲ ኣይትካፈልን። እንተተሰማማዕኩም፡ እቲ ናይ ዝመረጽኩምዎ ኣገልግሎት ትካል ጥራይ ቍጽሪ ጉዳይ፡ ዓይነት ደገፍ፡ ክልል/ከባቢ (እንተሂብኩም)፡ ህጹጽነትን ምርጫ ርክብን ይርኢ — ስም፡ ኣድራሻ ወይ ስልኪ ፈጺሙ ኣይርእን። ከየካፈልኩም ክተቐምጡ፡ ጸኒሕኩም ከተካፍሉ ወይ ኣብ ዝኾነ ግዜ ክትድምስሱ ትኽእሉ።",
    },
    keywords: "consent share who see visible organisation provider police family confidential ፈቃድ ማጋራት ማን ያያል eenyutu arguu hayyama qooduu argan መን ክርእዮ ፍቓድ ምክፋል ዝርእዩ",
  },
  {
    id: "privacy",
    title: { en: "Privacy and data", am: "ግላዊነት እና መረጃ", om: "Iccitii fi odeeffannoo", ti: "ብሕትውናን ሓበሬታን" },
    text: {
      en: "No real name, address or password is needed. In this demo your account stays only in this phone's browser and is not encrypted, so anyone using the phone could see it. Voice words are stored as number patterns, never as audio. Your location is read only at the moment you raise an alert and is sent only inside that alert. A real deployment needs encrypted servers and a data-protection review.",
      am: "እውነተኛ ስም፣ አድራሻ ወይም የይለፍ ቃል አያስፈልግም። በዚህ ማሳያ መለያዎ በዚህ ስልክ አሳሽ ውስጥ ብቻ ይቀመጣል፤ አልተመሰጠረም፤ ስለዚህ ስልኩን የሚጠቀም ሰው ሊያየው ይችላል። የድምፅ ቃላት እንደ ቁጥር ቅርፅ እንጂ እንደ ድምፅ አይቀመጡም። ቦታዎ የሚነበበው ማንቂያ በሚልኩበት ቅጽበት ብቻ ሲሆን የሚላከውም በዚያው ማንቂያ ውስጥ ብቻ ነው። ትክክለኛ ስራ የተመሰጠረ ሰርቨር እና የመረጃ ጥበቃ ግምገማ ያስፈልገዋል።",
      om: "Maqaan dhugaa, teessoon ykn jechi darbii hin barbaachisu. Agarsiisa kana keessatti akkaawuntiin keessan brawuzarii bilbila kanaa keessa qofa jira; hin iccitoofne, kanaaf namni bilbila fayyadamu arguu danda'a. Jechoonni sagalee boca lakkoofsaatiin kuufamu, gonkumaa sagaleedhaan miti. Bakki keessan yeroo akeekkachiisa ergitan qofa dubbifama, akeekkachiisa sana keessa qofa ergama. Hojiin dhugaa sarvarii iccitoofame fi gamaaggama eegumsa odeeffannoo barbaada.",
      ti: "ሓቀኛ ስም፡ ኣድራሻ ወይ ቃል ምስጢር ኣየድልን። ኣብዚ መርኣያ ሕሳብኩም ኣብ ብራውዘር እዚ ስልኪ ጥራይ ይጸንሕ፤ ኣይተመስጠረን፡ ስለዚ ነቲ ስልኪ ዝጥቀም ሰብ ክርእዮ ይኽእል። ናይ ድምጺ ቃላት ከም ቍጽራዊ ቅርጺ እምበር ከም ድምጺ ኣይዕቀቡን። ቦታኹም ዝንበብ መጠንቀቕታ ኣብ እትሰድዉላ ህሞት ጥራይ እዩ፡ ዝለኣኽ'ውን ኣብቲ መጠንቀቕታ ጥራይ። ሓቀኛ ስራሕ ዝተመስጠረ ሰርቨርን ገምጋም ምሕላው ሓበሬታን የድልዮ።",
    },
    keywords: "privacy data safe secure stored encrypted secret record recording audio location tracking gps ግላዊነት መረጃ ሚስጥር ደህንነት iccitii nageenya odeeffannoo dhuunfaa ብሕትውና ውሕስነት ሓበሬታ",
    link: { to: "/privacy", label: { en: "Privacy details", am: "ስለ ግላዊነት", om: "Bal'ina iccitii", ti: "ዝርዝር ብሕትውና" } },
  },
  {
    id: "signout",
    title: { en: "Account, staying signed in and signing out", am: "መለያ፣ እንደገቡ መቆየት እና መውጣት", om: "Akkaawuntii, seenanii turuu fi bahuu", ti: "ሕሳብ፡ ኣቲኻ ምጽናሕን ምውጻእን" },
    text: {
      en: "You sign up once on your phone — a nickname, up to 6 trusted people and 3 voice words. No password is needed and you stay signed in on that phone, like a mail app. To sign out, tap the round letter button at the top → My account → “Sign out of this phone”. Signing out removes your words and trusted people from the phone. To leave the screen fast, use the red Quick exit button. Organisations sign out of Bina Connect with its Sign out button.",
      am: "በስልክዎ አንድ ጊዜ ይመዘገባሉ — ቅጽል ስም፣ እስከ 6 የሚያምኗቸው ሰዎች እና 3 የድምፅ ቃላት። የይለፍ ቃል አያስፈልግም፤ እንደ ኢሜይል መተግበሪያ በዚያ ስልክ እንደገቡ ይቆያሉ። ለመውጣት ከላይ ያለውን ክብ የፊደል ቁልፍ ይጫኑ → የእኔ መለያ → “ከዚህ ስልክ ውጣ”። መውጣት ቃላትዎን እና የሚያምኗቸውን ሰዎች ከስልኩ ያጠፋል። ከገጹ በፍጥነት ለመውጣት ቀዩን “በፍጥነት ውጣ” ቁልፍ ይጠቀሙ። ድርጅቶች ከBina Connect በመውጫ ቁልፉ ይወጣሉ።",
      om: "Bilbila keessan irratti al tokko galmooftu — maqaa masoo, hanga namoota isin amantan 6 fi jechoota sagalee 3. Jechi darbii hin barbaachisu; akkuma appii imeelii bilbila sana irratti seentanii turtu. Bahuuf, qabduu qubee geengoo gubbaa jiru tuqaa → Akkaawuntii koo → “Bilbila kana irraa bahi”. Bahuun jechoota fi namoota isin amantan bilbila irraa haqa. Fuula irraa dafanii bahuuf qabduu diimaa “Ariitiin bahi” fayyadamaa. Dhaabbileen Bina Connect irraa qabduu Bahi'tiin bahu.",
      ti: "ኣብ ስልክኹም ሓንሳብ ትምዝገቡ — ሳጓ፡ ክሳብ 6 እትኣምንዎም ሰባትን 3 ናይ ድምጺ ቃላትን። ቃል ምስጢር ኣየድልን፤ ከም ኣፕ ኢመይል ኣብቲ ስልኪ ኣቲኹም ትጸንሑ። ንምውጻእ ኣብ ላዕሊ ዘሎ ክቢ ናይ ፊደል መጠወቒ ጠውቑ → ሕሳበይ → “ካብዚ ስልኪ ውጻእ”። ምውጻእ ቃላትኩምን እትኣምንዎም ሰባትን ካብቲ ስልኪ የልግስ። ካብቲ ገጽ ቀልጢፍኩም ንምውጻእ ነቲ ቀይሕ “ቀልጢፍኩም ውጽኡ” ተጠቐሙ። ትካላት ካብ Bina Connect ብመውጽኢ መጠወቒ ይወጹ።",
    },
    keywords: "sign out signout logout log out sign up signup create account stay signed in remember device gmail exit leave app account login register password profile delete remove ውጣ መውጫ መውጣት መለያ ምዝገባ ሰርዝ bahuu seenuu akkaawuntii galmaa'uu ምውጻእ ምእታው ሕሳብ ምዝገባ",
  },
  {
    id: "quickexit",
    title: { en: "Quick exit", am: "በፍጥነት ውጣ", om: "Ariitiin bahi", ti: "ቀልጢፍኩም ውጽኡ" },
    text: {
      en: "The red Quick exit button at the top of every survivor page leaves the site immediately and opens a weather search. Pressing Esc twice does the same. It does not erase your browser history, so use a private/incognito window if someone may check your phone.",
      am: "በእያንዳንዱ ገጽ ላይ ያለው ቀዩ “በፍጥነት ውጣ” ቁልፍ ወዲያውኑ ከገጹ ያወጣል፤ የአየር ሁኔታ ፍለጋ ይከፍታል። Esc ሁለት ጊዜ መጫንም ተመሳሳይ ነው። የአሳሽ ታሪክዎን አያጠፋም፤ ስለዚህ አንድ ሰው ስልክዎን ሊመለከት ከቻለ የግል መስኮት ይጠቀሙ።",
      om: "Qabduun diimaan “Ariitiin bahi” fuula hunda gubbaa jiru battalumatti marsariitii irraa baasa, barbaacha haala qilleensaa bana. Esc al lama tuquunis akkasuma. Seenaa brawuzarii hin haqu; kanaaf yoo namni bilbila keessan ilaaluu danda'e foddaa dhuunfaa fayyadamaa.",
      ti: "እቲ ኣብ ላዕሊ ነፍሲ ወከፍ ገጽ ዘሎ ቀይሕ “ቀልጢፍኩም ውጽኡ” ብቕጽበት ካብቲ ገጽ የውጽእ፡ ምድላይ ኩነታት ኣየር ይኸፍት። Esc ክልተ ግዜ ምጥዋቕ'ውን ከምኡ እዩ። ታሪኽ ብራውዘር ኣይድምስስን፤ ስለዚ ሓደ ሰብ ስልክኹም ክርኢ እንተኽኢሉ ብሕታዊ መስኮት ተጠቐሙ።",
    },
    keywords: "quick exit leave hide escape someone watching abuser husband partner find out see phone history incognito ውጣ መደበቅ ታሪክ ባሌ ariitiin bahi dhoksuu ilaala ቀልጢፍኩም ውጽኡ ምሕባእ",
  },
  {
    id: "voice-register",
    title: { en: "Signing up: trusted people and voice words", am: "መመዝገብ፦ የሚያምኗቸው ሰዎች እና የድምፅ ቃላት", om: "Galmaa'uu: namoota amantan fi jechoota sagalee", ti: "ምምዝጋብ፦ እትኣምንዎም ሰባትን ናይ ድምጺ ቃላትን" },
    text: {
      en: "Sign up once: 1) a nickname and region, 2) up to 6 trusted people (relatives or friends, at least 1) and permission to add your location to alerts, 3) record 3 secret words — say the same word 2 times for each. Word 1 means Police, word 2 Ambulance, word 3 Emergency (you can change these, or choose “My trusted people”). Pick ordinary words that sound different from each other. Then test a word. You can edit your trusted people later in My account.",
      am: "አንድ ጊዜ ይመዝገቡ፦ 1) ቅጽል ስም እና ክልል፣ 2) እስከ 6 የሚያምኗቸው ሰዎች (ዘመድ ወይም ጓደኛ፣ ቢያንስ 1) እና ቦታዎን በማንቂያ ውስጥ ለማካተት ፈቃድ፣ 3) 3 ሚስጥራዊ ቃላትን ይቅዱ — ለእያንዳንዱ ተመሳሳዩን ቃል 2 ጊዜ ይናገሩ። ቃል 1 ፖሊስ፣ ቃል 2 አምቡላንስ፣ ቃል 3 ድንገተኛ አደጋ ማለት ነው (መቀየር ወይም “የማምናቸው ሰዎች”ን መምረጥ ይችላሉ)። እርስ በርስ የሚለያዩ ቃላትን ይምረጡ። ከዚያ ቃል ይሞክሩ። የሚያምኗቸውን ሰዎች በኋላ በ“የእኔ መለያ” ማስተካከል ይችላሉ።",
      om: "Al tokko galmaa'aa: 1) maqaa masoo fi naannoo, 2) hanga namoota isin amantan 6 (fira ykn hiriyaa, yoo xiqqaate 1) fi hayyama bakka keessan akeekkachiisa keessatti dabaluu, 3) jechoota iccitii 3 waraabaa — tokkoon tokkoon jecha tokkicha al 2 jedhaa. Jechi 1 Poolisii, jechi 2 Ambulaansii, jechi 3 Balaa tasaa jechuu dha (jijjiiruu ykn “Namoota ani amanu” filachuu dandeessu). Jechoota wal hin fakkaanne filadhaa. Achiis jecha yaalaa. Namoota amantan booda “Akkaawuntii koo” keessatti gulaaluu dandeessu.",
      ti: "ሓንሳብ ተመዝገቡ፦ 1) ሳጓን ክልልን፡ 2) ክሳብ 6 እትኣምንዎም ሰባት (ዘመድ ወይ ዓርኪ፡ እንተወሓደ 1) ከምኡ'ውን ቦታኹም ኣብ መጠንቀቕታ ንምውሳኽ ፍቓድ፡ 3) 3 ምስጢራዊ ቃላት ቅረጹ — ነፍሲ ወከፍ ሓደ ዓይነት ቃል 2 ግዜ በሉ። ቃል 1 ፖሊስ፡ ቃል 2 ኣምቡላንስ፡ ቃል 3 ህጹጽ ሓደጋ ማለት እዩ (ክትቅይሩ ወይ “ዝኣምኖም ሰባት” ክትመርጹ ትኽእሉ)። ዘይመሳሰሉ ቃላት ምረጹ። ድሕሪኡ ቃል ፈትኑ። እትኣምንዎም ሰባት ጸኒሕኩም ኣብ “ሕሳበይ” ከተዐርዩ ትኽእሉ።",
    },
    keywords: "register registration sign up signup trusted people contacts relatives friends family six 6 voice words record setup secret word three 3 times enroll ምዝገባ ድምፅ ቃል መቅዳት ዘመድ ጓደኛ sagalee jecha galmeessuu waraabuu jechoota fira hiriyaa ድምጺ ቃል ምምዝጋብ ምቕራጽ ቃላት ዘመድ ዓርኪ",
    link: { to: "/voice-setup", label: { en: "Sign up / voice words", am: "ይመዝገቡ / የድምፅ ቃላት", om: "Galmaa'i / jechoota sagalee", ti: "ተመዝገብ / ናይ ድምጺ ቃላት" } },
  },
  {
    id: "voice-alert",
    title: { en: "How the voice emergency alert works", am: "የድምፅ የአደጋ ማንቂያ እንዴት ይሰራል", om: "Akeekkachiisni balaa sagalee akkamitti hojjeta", ti: "ናይ ድምጺ መጠንቀቕታ ሓደጋ ብኸመይ ይሰርሕ" },
    text: {
      en: "On the home screen tap the red microphone on “In danger right now?” and say one of your words. The app recognises it on your phone and immediately sends an alert — a text message and a spoken voice message — to the response desk nearest to where you are, and a text message to all your trusted people. It says who (your nickname), what help, where (your GPS position with a map link, or your region if location is off), when and a reference. When a responder acknowledges it you will see “A responder has seen your alert”.",
      am: "በመነሻ ገጹ ላይ “አሁን አደጋ ላይ ነዎት?” በሚለው ላይ ያለውን ቀይ ማይክሮፎን ይጫኑ እና ከቃላትዎ አንዱን ይናገሩ። መተግበሪያው በስልክዎ ላይ ያውቀውና ወዲያውኑ ማንቂያ — የጽሑፍ እና የድምፅ መልዕክት — በአቅራቢያዎ ላለው የምላሽ ዴስክ፣ የጽሑፍ መልዕክትም ለሚያምኗቸው ሰዎች ሁሉ ይልካል። ማን (ቅጽል ስምዎ)፣ ምን እርዳታ፣ የት (የGPS ቦታዎ ከካርታ ሊንክ ጋር፣ ወይም ቦታ ከጠፋ ክልልዎ)፣ መቼ እና መለያ ቁጥር ይገልፃል። ምላሽ ሰጪው ሲያረጋግጥ “ምላሽ ሰጪ ማንቂያዎን አይቷል” ያያሉ።",
      om: "Fuula jalqabaa irratti maaykiraafoonii diimaa “Amma balaa keessa jirtuu?” irra jiru tuqaatii jecha keessan tokko jedhaa. Appiin bilbila keessan irratti beekee battalumatti akeekkachiisa — ergaa barreeffamaa fi ergaa sagalee — gara deskii deebii bakka isin jirtanitti dhihootti, ergaa barreeffamaas namoota isin amantan hundaaf erga. Eenyu (maqaa masoo), gargaarsa maalii, eessa (bakka GPS keessan link kaartaa waliin, ykn yoo bakki cufame naannoo keessan), yoom fi lakkoofsa ibsa. Yeroo deebii kennaan mirkaneessu “Deebii kennaan tokko akeekkachiisa keessan argeera” ni argitu.",
      ti: "ኣብ መበገሲ ገጽ ነቲ ኣብ “ሕጂ ኣብ ሓደጋ ዲኹም?” ዘሎ ቀይሕ ማይክሮፎን ጠውቑ፡ ሓደ ካብ ቃላትኩም በሉ። እቲ ኣፕ ኣብ ስልክኹም ፈሊጡ ብቕጽበት መጠንቀቕታ — ጽሑፍን ናይ ድምጺ መልእኽትን — ናብቲ ኣብ ጥቓኹም ዘሎ ደስክ መልሲ፡ ጽሑፍ መልእኽቲ'ውን ናብ ኩሎም እትኣምንዎም ሰባት ይሰድድ። መን (ሳጓኹም)፡ እንታይ ሓገዝ፡ ኣበይ (ቦታ GPS ምስ ሊንክ ካርታ፡ ወይ ቦታ እንተተዓጽዩ ክልልኩም)፡ መዓስን ቍጽሪ መወከሲን ይገልጽ። መልሲ ሂቡ ምስ ኣረጋገጸ “ሓደ መልሲ ሂቡ መጠንቀቕታኹም ርእዩዎ” ትርእዩ።",
    },
    keywords: "voice alert danger microphone mic say word sms message police ambulance send emergency alarm panic location gps where map nearest contacts family ማንቂያ ድምፅ ማይክሮፎን መልዕክት አደጋ ቦታ akeekkachiisa akeekkachiisni sagalee hojjeta balaa bakka መጠንቀቕታ ድምጺ ይሰርሕ ሓደጋ ቦታ",
  },
  {
    id: "report",
    title: { en: "Reporting something that already happened", am: "የደረሰን ነገር ሪፖርት ማድረግ", om: "Waan duraan raawwatame gabaasuu", ti: "ዘጋጠመ ነገር ምሕባር" },
    text: {
      en: "If it already happened, tap “Report what happened” on the home screen (or dial *2462# and choose 7 on a basic phone). Choose what happened, when and where, and who should get the report: the police women & children protection unit, the women's affairs office, or both. You can also ask for health, legal, shelter or emotional support at the same time, and add your exact GPS location if you are at the place. Nothing is sent until you agree. You get a reference and PIN to follow the report under “Check my request”.",
      am: "ድርጊቱ አስቀድሞ ተፈጽሞ ከሆነ በመነሻ ገጹ ላይ “የደረሰብዎን ሪፖርት ያድርጉ”ን ይጫኑ (በመደበኛ ስልክ *2462# ደውለው 7 ይምረጡ)። ምን፣ መቼ እና የት እንደደረሰ፣ እና ሪፖርቱ ለማን እንደሚሄድ ይምረጡ፦ ለፖሊስ የሴቶች እና ሕፃናት ጥበቃ ክፍል፣ ለሴቶች ጉዳይ ጽ/ቤት ወይም ለሁለቱም። በተመሳሳይ ጊዜ የጤና፣ የሕግ፣ የመጠለያ ወይም ስሜታዊ ድጋፍ መጠየቅ እና በቦታው ካሉ ትክክለኛ የGPS ቦታዎን መጨመር ይችላሉ። እርስዎ እስኪስማሙ ምንም አይላክም። ሪፖርቱን በ“ጥያቄዬን ይመልከቱ” ለመከታተል መለያ ቁጥር እና ሚስጥር ቁጥር ያገኛሉ።",
      om: "Yoo duraan raawwatame, fuula jalqabaa irratti “Waan isin mudate gabaasaa” tuqaa (bilbila salphaan *2462# bilbilaatii 7 filadhaa). Maaltu, yoom fi eessatti akka raawwate, akkasumas gabaasni eenyuuf akka ergamu filadhaa: kutaa eegumsa dubartootaa fi daa'immanii poolisii, waajjira dhimma dubartootaa, ykn lachuu. Yeroodhuma kana deeggarsa fayyaa, seeraa, iddoo nagaa ykn miiraa gaafachuu, bakka sana yoo jirtan bakka GPS sirrii dabaluu dandeessu. Hamma walii galtanitti homtuu hin ergamu. Gabaasa “Gaaffii koo ilaali” jalatti hordofuuf lakkoofsaa fi PIN ni argattu.",
      ti: "ድሮ እንተኣጋጢሙ፡ ኣብ መበገሲ ገጽ “ዘጋጠመኪ ሓብሪ” ጠውቑ (ብንቡር ስልኪ *2462# ደዊልኩም 7 ምረጹ)። እንታይ፡ መዓስን ኣበይን ከም ዘጋጠመ፡ ጸብጻብ ናብ መን ከም ዝኸይድ ምረጹ፦ ክፍሊ ሓለዋ ደቂ ኣንስትዮን ህጻናትን ፖሊስ፡ ቤት ጽሕፈት ጉዳይ ደቂ ኣንስትዮ፡ ወይ ክልቲኦም። ብተመሳሳሊ ግዜ ደገፍ ጥዕና፡ ሕጊ፡ መዕቈቢ ወይ ስምዒት ክትሓቱን ኣብቲ ቦታ እንተሃሊኹም ልክዕ ቦታ GPS ክትውስኹን ትኽእሉ። ክሳብ እትሰማምዑ ዋላ ሓንቲ ኣይለኣኽን። ጸብጻብ ኣብ “ሕቶይ ርአ” ንምክትታል ቍጽሪ መወከሲን PINን ትረኽቡ።",
    },
    keywords: "report police crime happened already past incident women affairs office complaint investigate file case attacked raped harassed ሪፖርት ፖሊስ ወንጀል የሴቶች ጉዳይ ክስ ተደፍሬ ተደብድቤ gabaasa gabaasuu poolisii yakka waajjira dhimma dubartootaa himannaa ጸብጻብ ምሕባር ይሕበር ክሕበር ኣሕብር ሓብሪ ፖሊስ ገበን ጉዳይ ደቂ ኣንስትዮ ክሲ",
    link: { to: "/report", label: { en: "Report what happened", am: "ሪፖርት ያድርጉ", om: "Gabaasaa", ti: "ሓብሪ" } },
  },
  {
    id: "area-notices",
    title: { en: "Safety notices for your area", am: "ለአካባቢዎ የደህንነት ማሳሰቢያዎች", om: "Beeksisa nageenyaa naannoo keessaniif", ti: "መዘኻኸሪ ድሕንነት ንከባቢኹም" },
    text: {
      en: "When the same kind of incident is reported 3 or more times in one place within 30 days, Bina sends an anonymous safety notice to the women registered in that region: a text message starting “Bina safety notice” and a card on the home screen. It only says what kind of incident, the town, how many reports and where to get help, never anything about who reported. Turn notices on or off, and add a number for SMS, in My account.",
      am: "ተመሳሳይ ዓይነት ጥቃት በአንድ ቦታ በ30 ቀናት ውስጥ 3 ጊዜ ወይም ከዚያ በላይ ሪፖርት ሲደረግ ቢና በዚያ ክልል ለተመዘገቡ ሴቶች ስም-አልባ የደህንነት ማሳሰቢያ ይልካል፦ “የቢና የደህንነት ማሳሰቢያ” ብሎ የሚጀምር የጽሑፍ መልዕክት እና በመነሻ ገጹ ላይ ካርድ። የጥቃቱን ዓይነት፣ ከተማውን፣ የሪፖርቶቹን ብዛት እና እርዳታ የት እንደሚገኝ ብቻ ይገልፃል፤ ሪፖርት ያደረገችውን ፈጽሞ አይጠቅስም። ማሳሰቢያዎችን ማብራት ወይም ማጥፋት እና ለSMS ቁጥር መጨመር በ“የእኔ መለያ” ይችላሉ።",
      om: "Gosti miidhaa tokko bakka tokkotti guyyoota 30 keessatti si'a 3 ykn isaa ol yoo gabaafame, Binaan dubartoota naannoo sanatti galmaa'aniif beeksisa nageenyaa maqaa malee erga: ergaa barreeffamaa “Beeksisa nageenyaa Bina” jedhee jalqabu fi kaardii fuula jalqabaa irratti. Gosa miidhaa, magaalaa, baay'ina gabaasaa fi bakka gargaarsi itti argamu qofa hima; waa'ee nama gabaase gonkumaa hin himu. Beeksisa banuu ykn cufuu, lakkoofsa SMS dabaluu “Akkaawuntii koo” keessatti dandeessu.",
      ti: "ሓደ ዓይነት ፍጻመ ኣብ ሓደ ቦታ ኣብ ውሽጢ 30 መዓልቲ 3 ግዜ ወይ ልዕሊኡ ምስ ዝሕበር፡ ቢና ነተን ኣብቲ ክልል ዝተመዝገባ ደቂ ኣንስትዮ ስም ዘይብሉ መዘኻኸሪ ድሕንነት ይሰድድ፦ “ናይ ቢና መዘኻኸሪ ድሕንነት” ኢሉ ዝጅምር ጽሑፍ መልእኽትን ኣብ መበገሲ ገጽ ካርድን። ዓይነት ፍጻመ፡ ከተማ፡ ብዝሒ ጸብጻባትን ሓገዝ ኣበይ ከም ዝርከብን ጥራይ ይገልጽ፤ ብዛዕባ እታ ዝሓበረት ፈጺሙ ኣይገልጽን። መዘኻኸሪታት ምውላዕ ወይ ምጥፋእን ንSMS ቍጽሪ ምውሳኽን ኣብ “ሕሳበይ” ትኽእሉ።",
    },
    keywords: "notice warning alert area neighbourhood repeated same problem many times hotspot women registered text sms community danger near me ማሳሰቢያ ማስጠንቀቂያ አካባቢ ተደጋጋሚ ብዙ ጊዜ beeksisa akeekkachiisa naannoo irra deddeebi'ee si'a hedduu መዘኻኸሪ መጠንቀቕታ ከባቢ ብተደጋጋሚ",
    link: { to: "/account", label: { en: "My account", am: "የእኔ መለያ", om: "Akkaawuntii koo", ti: "ሕሳበይ" } },
  },
  {
    id: "live-location",
    title: { en: "Exact and live location in alerts", am: "በማንቂያ ውስጥ ትክክለኛ እና ቀጥታ ቦታ", om: "Bakka sirrii fi kallattii akeekkachiisa keessatti", ti: "ልክዕን ቀጥታን ቦታ ኣብ መጠንቀቕታ" },
    text: {
      en: "When your safety word sends an alert, Bina reads your phone's GPS and sends your exact position (coordinates, accuracy in metres and a map link) to the nearest response desk and your trusted people. For 10 minutes after, while the alert is open, it keeps checking: if the position becomes much more exact or you move more than 100 metres, it sends a location update. It stops when you tap “I'm safe”. Location is only read during an alert and only if “Share my location in alerts” is on.",
      am: "የደህንነት ቃልዎ ማንቂያ ሲልክ ቢና የስልክዎን GPS አንብቦ ትክክለኛ ቦታዎን (መጋጠሚያዎች፣ በሜትር ትክክለኛነት እና የካርታ ሊንክ) ለቅርብ የምላሽ ዴስክ እና ለሚያምኗቸው ሰዎች ይልካል። ከዚያ በኋላ ለ10 ደቂቃ ማንቂያው ክፍት እስከሆነ ድረስ መፈተሹን ይቀጥላል፦ ቦታው በጣም ትክክለኛ ከሆነ ወይም ከ100 ሜትር በላይ ከተንቀሳቀሱ የቦታ ማሻሻያ ይልካል። “ደህና ነኝ” ሲጫኑ ይቆማል። ቦታ የሚነበበው በማንቂያ ጊዜ ብቻ እና “ቦታዬን በማንቂያ አጋራ” ከበራ ብቻ ነው።",
      om: "Yeroo jechi nageenyaa keessan akeekkachiisa ergu, Binaan GPS bilbila keessanii dubbisee bakka keessan sirrii (koordineetii, sirrummaa meetiraan fi link kaartaa) deskii deebii dhihootii fi namoota isin amantaniif erga. Sana booda daqiiqaa 10f, hamma akeekkachiisni banaa ta'etti ni sakatta'a: bakki baay'ee sirrii yoo ta'e ykn meetira 100 ol yoo sochootan, haaromsa bakkaa erga. “Nagaadha” yoo tuqxan ni dhaabata. Bakki yeroo akeekkachiisaa qofa, “Akeekkachiisa keessatti bakka koo qoodi” yoo banaa ta'e qofa dubbifama.",
      ti: "ቃል ድሕንነትኩም መጠንቀቕታ ምስ ሰደደ፡ ቢና GPS ስልክኹም ኣንቢቡ ልክዕ ቦታኹም (መወከሲ ነጥብታት፡ ልክዕነት ብሜትሮን ሊንክ ካርታን) ናብቲ ዝቐረበ ደስክ መልሲን እትኣምንዎም ሰባትን ይሰድድ። ድሕሪኡ ን10 ደቒቕ፡ መጠንቀቕታ ክፉት ክሳብ ዝኾነ ምፍታሽ ይቕጽል፦ ቦታ ኣዝዩ ልክዕ እንተኾይኑ ወይ ልዕሊ 100 ሜትሮ እንተተንቀሳቒስኩም ምሕዳስ ቦታ ይሰድድ። “ደሓን እየ” ምስ ጠወቕኩም ይጠፍእ። ቦታ ኣብ ግዜ መጠንቀቕታ ጥራይን “ቦታይ ኣብ መጠንቀቕታ ኣካፍል” እንተተወሊዑ ጥራይን ይንበብ።",
    },
    keywords: "exact location live tracking gps coordinates map follow move moving update where am i accurate precise find me ትክክለኛ ቦታ ቀጥታ ካርታ መከታተል bakka sirrii kallattii hordofuu kaartaa socho'uu ልክዕ ቦታ ቀጥታ ካርታ ምክትታል",
  },
  {
    id: "voice-cancel",
    title: { en: "False alarm — cancelling an alert", am: "የተሳሳተ ማንቂያ — መሰረዝ", om: "Akeekkachiisa dogoggoraa — dhiisuu", ti: "ጌጋ መጠንቀቕታ — ምስራዝ" },
    text: {
      en: "If an alert was sent by mistake, tap “I'm safe — cancel alert”. A cancellation message is sent to the same responder and your trusted people, and the dashboard marks it “Survivor marked safe”.",
      am: "ማንቂያ በስህተት ከተላከ “ደህና ነኝ — ማንቂያውን ሰርዝ”ን ይጫኑ። የስረዛ መልዕክት ለዚያው ምላሽ ሰጪ እና ለሚያምኗቸው ሰዎች ይላካል፤ ዳሽቦርዱ “ደህና መሆኗን አሳውቃለች” ብሎ ያሳያል።",
      om: "Yoo akeekkachiisni dogoggoraan ergame, “Nagaadha — akeekkachiisa dhiisi” tuqaa. Ergaan haquu deebii kennaa sanaa fi namoota isin amantaniif ni ergama; dashboordiinis “Nagaa akka taate beeksifteetti” jedhee mallatteessa.",
      ti: "መጠንቀቕታ ብጌጋ እንተተላኢኹ፡ “ደሓን እየ — መጠንቀቕታ ሰርዝ” ጠውቑ። መልእኽቲ ምስራዝ ናብቲ ሓደ መልሲ ሂቡን እትኣምንዎም ሰባትን ይለኣኽ፤ እቲ ዳሽቦርድ “ደሓን ምዃና ኣፍሊጣ” ኢሉ ይምልክቶ።",
    },
    keywords: "cancel mistake false alarm wrong accidentally stop undo safe ሰርዝ ስህተት ደህና ነኝ dhiisuu haquu dogoggoraan nagaadha ምስራዝ ብጌጋ ደሓን",
  },
  {
    id: "voice-trouble",
    title: { en: "My voice word is not recognised", am: "የድምፅ ቃሌ አልታወቀም", om: "Jechi sagalee koo hin beekamne", ti: "ናይ ድምጺ ቃለይ ኣይተፈልጠን" },
    text: {
      en: "Tap the microphone and wait until it says “Speak now”, then say your word clearly within a few seconds, close to the phone. A quiet place helps. Use “Test a word” after signing up — every time a word is recognised there, the app keeps that recording and learns how you really speak. If two words keep getting mixed up, choose more different words. Unknown words never send anything.",
      am: "ማይክሮፎኑን ይጫኑ እና “አሁን ይናገሩ” እስኪል ይጠብቁ፤ ከዚያ ቃልዎን በጥቂት ሰከንዶች ውስጥ በግልፅ፣ ለስልኩ ቀርበው ይናገሩ። ፀጥ ያለ ቦታ ይረዳል። ከተመዘገቡ በኋላ “ቃል ይሞክሩ”ን ይጠቀሙ — ቃሉ በታወቀ ቁጥር መተግበሪያው ቅጂውን ይይዛል፤ አነጋገርዎንም ይማራል። ሁለት ቃላት ከተምታቱ የተለያዩ ቃላትን ይምረጡ። ያልታወቀ ቃል ምንም አይልክም።",
      om: "Maaykiraafoonii tuqaatii hamma “Amma dubbadhaa” jedhutti eegaa; achiis sekondii muraasa keessatti jecha keessan ifatti, bilbilatti dhihaattanii jedhaa. Iddoon callisaa ni gargaara. Erga galmooftanii booda “Jecha yaali” fayyadamaa — yeroo jechi achitti beekamu hunda appiin waraabbii sana qabatee akkaataa isin dubbattan baratan. Yoo jechoonni lama wal makan, jechoota garaagaraa filadhaa. Jechi hin beekamne homaa hin ergu.",
      ti: "ማይክሮፎን ጠውቑ፡ “ሕጂ ተዛረቡ” ክሳብ ዝብል ተጸበዩ፡ ድሕሪኡ ኣብ ውሽጢ ሒደት ካልኢታት ቃልኩም ብንጹር፡ ናብ ስልኪ ቀሪብኩም በሉ። ህድእ ዝበለ ቦታ ይሕግዝ። ድሕሪ ምምዝጋብ “ቃል ፈትን” ተጠቐሙ — ቃል ኣብኡ ብዝፍለጠሉ ግዜ እቲ ኣፕ ነቲ ቅዳሕ ሒዙ ኣዘራርባኹም ይመሃር። ክልተ ቃላት እንተተደናጊሮም ዝተፈላለዩ ቃላት ምረጹ። ዘይተፈልጠ ቃል ዋላ ሓንቲ ኣይሰድድን።",
    },
    keywords: "not recognised recognized not working fail error try again microphone problem too alike similar doesn't work ai broken አልታወቀም አይሰራም ችግር ስህተት hin beekamne hin hojjetu rakkoo maaykiraafoonii ኣይተፈልጠን ኣይሰርሕን ጸገም ማይክሮፎን",
  },
  {
    id: "voice-delivery",
    title: { en: "Where do voice alerts go?", am: "የድምፅ ማንቂያዎች ወዴት ይሄዳሉ?", om: "Akeekkachiisni sagalee eessa deema?", ti: "ናይ ድምጺ መጠንቀቕታታት ናበይ ይኸዱ?" },
    text: {
      en: "Alerts appear instantly in the Emergency alerts panel of the Admin dashboard. The response desk is chosen from your GPS position — the nearest regional desk; if you are outside the covered area, the national desk gets your exact position. Your trusted people receive the same text message. Real SMS and calls are sent only when an SMS/voice gateway is connected. Bina never texts 991 directly, because emergency lines do not accept SMS, and Bina cannot send police or an ambulance itself.",
      am: "ማንቂያዎች ወዲያውኑ በድረ-ገጽ ዳሽቦርዱ የአደጋ ማንቂያዎች ክፍል ይታያሉ። የምላሽ ዴስኩ ከGPS ቦታዎ ይመረጣል — በቅርብ ያለው ክልላዊ ዴስክ፤ ከሽፋን ውጭ ከሆኑ ብሔራዊ ዴስኩ ትክክለኛ ቦታዎን ይቀበላል። የሚያምኗቸው ሰዎች ተመሳሳይ የጽሑፍ መልዕክት ይደርሳቸዋል። እውነተኛ መልዕክት እና ጥሪ የሚላከው የመልዕክት/የድምፅ መግቢያ ሲገናኝ ብቻ ነው። ቢና ለ991 በቀጥታ መልዕክት አይልክም፤ ቢና ራሱ ፖሊስ ወይም አምቡላንስ መላክ አይችልም።",
      om: "Akeekkachiisni battalumatti kutaa akeekkachiisa balaa dashboordii Marsariitii irratti mul'ata. Deskiin deebii bakka GPS keessan irraa filatama — deskii naannoo dhihoo; yoo daangaa tajaajilaa ala jiraattan, deskiin biyyoolessaa bakka keessan sirrii argata. Namoonni isin amantan ergaa barreeffamaa tokkicha argatu. SMS fi bilbilli dhugaa kan ergamu yeroo karaan SMS/sagalee walqabate qofa. Bina gara 991 kallattiin SMS hin ergu, Binas ofii isaatii poolisii ykn ambulaansii erguu hin danda'u.",
      ti: "መጠንቀቕታታት ብቕጽበት ኣብ ክፍሊ መጠንቀቕታ ሓደጋ ናይ ዳሽቦርድ መርበብ ይረኣዩ። ደስክ መልሲ ካብ ቦታ GPS ይምረጽ — እቲ ቀረባ ክልላዊ ደስክ፤ ካብ ሽፋን ወጻኢ እንተሊኹም ሃገራዊ ደስክ ልክዕ ቦታኹም ይረክብ። እትኣምንዎም ሰባት ሓደ ዓይነት ጽሑፍ መልእኽቲ ይበጽሖም። ሓቀኛ SMSን ጻውዒትን ዝለኣኽ መእተዊ SMS/ድምጺ ምስ ዝራኸብ ጥራይ እዩ። ቢና ናብ 991 ብቐጥታ SMS ኣይሰድድን፡ ቢና ባዕሉ ፖሊስ ወይ ኣምቡላንስ ክሰድድ ኣይክእልን።",
    },
    keywords: "who receives alert sms real call responder dispatch police come arrive will come send police 991 gateway twilio delivered nearest desk location ማን ይቀበላል ፖሊስ ይመጣል bilbila ergaa argata deskii dhihoo ጻውዒት መልእኽቲ ይረክብ ቀረባ ደስክ",
  },
  {
    id: "emergency",
    title: { en: "Emergency numbers", am: "የአደጋ ጊዜ ቁጥሮች", om: "Lakkoofsota yeroo balaa", ti: "ቍጽርታት ህጹጽ እዋን" },
    text: {
      en: "If you are in immediate danger, move to a safer place if you can and call Police 991, Ambulance 907 or Fire & emergency 939, or go to the nearest health facility. These are widely published national numbers; partners verify local numbers before real deployment.",
      am: "አሁን ከባድ አደጋ ላይ ከሆኑ ከቻሉ ወደ ደህንነቱ የተጠበቀ ቦታ ይሂዱ እና ፖሊስ 991፣ አምቡላንስ 907 ወይም እሳት እና ድንገተኛ አደጋ 939 ይደውሉ፣ ወይም ወደ ቅርብ የጤና ተቋም ይሂዱ።",
      om: "Yoo amma balaa hamaa keessa jiraattan, yoo dandeessan iddoo nagaa qabutti deemaatii Poolisii 991, Ambulaansii 907 ykn Ibiddaa fi balaa tasaa 939 bilbilaa, ykn gara dhaabbata fayyaa dhihootti deemaa. Kunniin lakkoofsota biyyoolessaa beekamoo dha; michoonni hojii dhugaa dura lakkoofsota naannoo mirkaneessu.",
      ti: "ሕጂ ኣብ ከቢድ ሓደጋ እንተሊኹም፡ እንተኺኢልኩም ናብ ውሑስ ቦታ ኪዱ፡ ፖሊስ 991፡ ኣምቡላንስ 907 ወይ ሓዊን ህጹጽ ሓደጋን 939 ደውሉ፡ ወይ ናብ ቀረባ ትካል ጥዕና ኪዱ። እዚኣቶም ብሰፊሑ ዝፍለጡ ሃገራዊ ቍጽርታት እዮም፤ መሻርኽቲ ቅድሚ ሓቀኛ ስራሕ ናይ ከባቢ ቍጽርታት የረጋግጹ።",
    },
    keywords: "emergency number phone call police ambulance fire 991 907 939 hotline danger now ቁጥር ፖሊስ አምቡላንስ ስልክ poolisii ambulaansii balaa tasaa lakkoofsa bilbiluu ፖሊስ ኣምቡላንስ ህጹጽ ቍጽሪ ምድዋል",
    link: { to: "/emergency", label: { en: "Emergency page", am: "የአደጋ ጊዜ ገጽ", om: "Fuula balaa", ti: "ገጽ ህጹጽ እዋን" } },
  },
  {
    id: "ussd",
    title: { en: "Using a basic phone (USSD)", am: "በመደበኛ ስልክ መጠቀም (USSD)", om: "Bilbila salphaa fayyadamuu (USSD)", ti: "ንቡር ስልኪ ምጥቃም (USSD)" },
    text: {
      en: "Women without a smartphone or internet can dial a short code (*2462# in this simulation) and use numbered menus: 1 Request help, 2 Legal support, 3 Healthcare, 4 Safe accommodation, 5 Learn, 6 Check my request. To ask for several services type the numbers together, e.g. 13. These requests go to the separate USSD admin dashboard. In this demo the USSD is simulated.",
      am: "ስማርት ስልክ ወይም ኢንተርኔት የሌላቸው ሴቶች አጭር ቁጥር (በዚህ ማሳያ *2462#) ደውለው የቁጥር ዝርዝር መጠቀም ይችላሉ፦ 1 እርዳታ ጠይቅ፣ 2 የሕግ ድጋፍ፣ 3 ጤና፣ 4 መጠለያ፣ 5 ስለ አገልግሎቶች፣ 6 የጥያቄ ሁኔታ። ብዙ አገልግሎት ለመጠየቅ ቁጥሮቹን አብረው ይጻፉ፣ ለምሳሌ 13። እነዚህ ጥያቄዎች ወደ የተለየው የUSSD ዳሽቦርድ ይሄዳሉ።",
      om: "Dubartoonni bilbila ismaartii ykn interneetii hin qabne lakkoofsa gabaabaa (agarsiisa kana keessatti *2462#) bilbilanii tarreeffama lakkoofsaa fayyadamuu danda'u: 1 Gargaarsa gaafadhu, 2 Deeggarsa seeraa, 3 Fayyaa, 4 Iddoo nagaa, 5 Baradhu, 6 Gaaffii koo ilaali. Tajaajila hedduu gaafachuuf lakkoofsota walitti barreessaa, fkn. 13. Gaaffiiwwan kun gara dashboordii USSD adda ta'eetti deemu.",
      ti: "ስማርት ስልኪ ወይ ኢንተርነት ዘይብለን ደቂ ኣንስትዮ ሓጺር ቍጽሪ (ኣብዚ መርኣያ *2462#) ደዊለን ዝርዝር ቍጽሪ ክጥቀማ ይኽእላ፦ 1 ሓገዝ ሕተት፡ 2 ሕጋዊ ደገፍ፡ 3 ጥዕና፡ 4 ውሑስ መዕቈቢ፡ 5 ተማሃር፡ 6 ሕቶይ ርአ። ብዙሕ ኣገልግሎት ንምሕታት ቍጽርታት ብሓባር ጽሓፋ፡ ንኣብነት 13። እዚ ሕቶታት ናብቲ ፍሉይ ዳሽቦርድ USSD ይኸዱ።",
    },
    keywords: "ussd dashboard basic phone short code dial no internet no smartphone rural feature phone 2462 መደበኛ ስልክ ኢንተርኔት የለም ገጠር bilbila salphaa interneetii malee ንቡር ስልኪ ብዘይ ኢንተርነት",
    link: { to: "/ussd", label: { en: "Basic phone demo", am: "የመደበኛ ስልክ ማሳያ", om: "Agarsiisa bilbila salphaa", ti: "መርኣያ ንቡር ስልኪ" } },
  },
  {
    id: "offline",
    title: { en: "Without a connection", am: "ያለ ኔትወርክ", om: "Quunnamtii malee", ti: "ብዘይ መስመር" },
    text: {
      en: "Without a network, new requests and alerts cannot be sent and status cannot be checked. Information saved earlier — safety tips, emergency numbers and the service list — can still be shown. Voice word recognition itself works offline.",
      am: "ኔትወርክ ከሌለ አዲስ ጥያቄ እና ማንቂያ መላክ ወይም ሁኔታ ማየት አይቻልም። ቀደም ብሎ የተቀመጠ መረጃ — የደህንነት ምክሮች፣ የአደጋ ቁጥሮች እና የአገልግሎት ዝርዝር — አሁንም ይታያል። የድምፅ ቃል ማወቅ ራሱ ያለ ኢንተርኔት ይሰራል።",
      om: "Neetworkii malee gaaffiiwwan haaraa fi akeekkachiisni erguu ykn haala ilaaluun hin danda'amu. Odeeffannoon dursee kuufame — gorsa nageenyaa, lakkoofsota balaa fi tarreeffama tajaajilaa — ammas ni mul'ata. Jecha sagalee beekuun mataan isaa interneetii malee hojjeta.",
      ti: "ብዘይ ኔትዎርክ ሓድሽ ሕቶን መጠንቀቕታን ክለኣኽ ወይ ኩነታት ክርአ ኣይክእልን። ቀደም ዝተዓቀበ ሓበሬታ — ምኽርታት ድሕንነት፡ ቍጽርታት ህጹጽ እዋንን ዝርዝር ኣገልግሎትን — ሕጂ'ውን ይረአ። ምፍላጥ ናይ ድምጺ ቃል ባዕሉ ብዘይ ኢንተርነት ይሰርሕ።",
    },
    keywords: "offline no network no internet connection signal ኔትወርክ የለም ኢንተርኔት interneetii malee sarara ኢንተርነት መስመር",
  },
  {
    id: "legal",
    title: { en: "Legal support", am: "የሕግ ድጋፍ", om: "Deeggarsa seeraa", ti: "ሕጋዊ ደገፍ" },
    text: {
      en: "A legal aid organisation can explain your rights and help with divorce, child custody, property or inheritance, and court processes if you want that. Whether to report is your decision.",
      am: "የሕግ ድጋፍ ድርጅት መብቶችዎን ያስረዳል፤ በፍቺ፣ በልጅ አስተዳደግ፣ በንብረት ወይም በውርስ እና ከፈለጉ በፍርድ ቤት ሂደት ያግዛል። ሪፖርት ማድረግ ወይም አለማድረግ የእርስዎ ውሳኔ ነው።",
      om: "Dhaabbanni gargaarsa seeraa mirga keessan isinitti ibsa, hiikkaa gaa'elaa, guddisa daa'immanii, qabeenya ykn dhaala, akkasumas yoo barbaaddan adeemsa mana murtii irratti isin gargaara. Gabaasuu fi dhiisuun murtee keessan.",
      ti: "ትካል ሕጋዊ ሓገዝ መሰላትኩም የብርሃልኩም፡ ኣብ ፍትሕ፡ ምዕባይ ቆልዑ፡ ንብረት ወይ ውርሻ፡ እንተደሊኹም'ውን ኣብ መስርሕ ቤት ፍርዲ ይሕግዘኩም። ምሕባር ወይ ዘይምሕባር ናትኩም ውሳነ እዩ።",
    },
    keywords: "legal lawyer law court divorce custody rights property inheritance report case ሕግ ሕጋዊ ጠበቃ ፍርድ ቤት ፍቺ መብት seera seeraa gorsaa abukaatoo mana murtii mirga ሕጊ ሕጋዊ ጠበቓ ቤት ፍርዲ መሰል",
  },
  {
    id: "health",
    title: { en: "Healthcare and One-Stop Centres", am: "የጤና አገልግሎት እና የአንድ ማዕከል አገልግሎት", om: "Tajaajila fayyaa fi Giddugala Tajaajila Tokkoo", ti: "ኣገልግሎት ጥዕናን ማእከላት ሓደ-ቦታን" },
    text: {
      en: "Health services, including One-Stop Centres, can provide treatment, emergency contraception, HIV prevention and counselling. After sexual violence, care within 72 hours helps most. Whether to have an examination or make a report is your choice.",
      am: "የጤና አገልግሎቶች፣ የአንድ ማዕከል አገልግሎትን ጨምሮ፣ ሕክምና፣ የድንገተኛ የእርግዝና መከላከያ፣ የኤችአይቪ መከላከያ እና ምክር ይሰጣሉ። ከወሲባዊ ጥቃት በኋላ በ72 ሰዓት ውስጥ ሕክምና ማግኘት በጣም ይረዳል። ምርመራ ማድረግ ወይም ሪፖርት ማድረግ የእርስዎ ምርጫ ነው።",
      om: "Tajaajilli fayyaa, Giddugala Tajaajila Tokkoo dabalatee, yaala, ittisa ulfaa yeroo balaa, ittisa HIV fi gorsa kennuu danda'a. Miidhaa saalaa booda, yaalli sa'aatii 72 keessatti caalaatti gargaara. Qorannoo gochuu ykn gabaasuun filannoo keessan.",
      ti: "ኣገልግሎታት ጥዕና፡ ማእከላት ሓደ-ቦታ ሓዊሱ፡ ሕክምና፡ ህጹጽ መከላኸሊ ጥንሲ፡ መከላኸሊ HIVን ምኽርን ክህቡ ይኽእሉ። ድሕሪ ጾታዊ ዓመጽ ኣብ ውሽጢ 72 ሰዓት ዝወሃብ ሕክምና ኣዝዩ ይሕግዝ። ምርመራ ምግባር ወይ ምሕባር ናትኩም ምርጫ እዩ።",
    },
    keywords: "health hospital doctor clinic injury hurt rape pregnancy hiv one-stop centre medical 72 hours ጤና ሆስፒታል ሐኪም ሕክምና fayyaa yaala hospitaala miidhame gudeeddii ጥዕና ሕክምና ሆስፒታል ተጎዲአ",
  },
  {
    id: "shelter",
    title: { en: "Safe accommodation (shelter)", am: "ደህንነቱ የተጠበቀ መጠለያ", om: "Iddoo jireenyaa nagaa", ti: "ውሑስ መዕቈቢ" },
    text: {
      en: "A women's shelter can offer a safe place to stay for a period, with food and support; some accept children. Space depends on the area, and the organisation will explain what is possible.",
      am: "የሴቶች መጠለያ ለተወሰነ ጊዜ ደህንነቱ የተጠበቀ ቦታ፣ ምግብ እና ድጋፍ ሊሰጥ ይችላል፤ አንዳንዶቹ ልጆችን ይቀበላሉ። ቦታ እንደ አካባቢው ይለያያል፤ ድርጅቱ የሚቻለውን ያስረዳል።",
      om: "Buufanni dubartootaa yeroo murtaa'eef iddoo nagaa, nyaataa fi deeggarsa kennuu danda'a; tokko tokko daa'imman ni fudhatu. Bakki akka naannootti garaagarummaa qaba; dhaabbatichi waan danda'amu ni ibsa.",
      ti: "መዕቈቢ ደቂ ኣንስትዮ ንግዜኡ ውሑስ ቦታ፡ መግብን ደገፍን ክህብ ይኽእል፤ ገሊኦም ቆልዑ ይቕበሉ። ቦታ ከም ከባቢኡ ይፈላለ፤ እቲ ትካል ዝከኣል ነገር የብርህ።",
    },
    keywords: "shelter safe house place to stay accommodation leave home children sleep tonight መጠለያ ቤት መቆያ ማደሪያ iddoo jireenyaa nagaa bakka buufata መዕቈቢ ውሑስ ቦታ",
  },
  {
    id: "emotional",
    title: { en: "Emotional support", am: "ስሜታዊ ድጋፍ", om: "Deeggarsa miiraa", ti: "ስምዒታዊ ደገፍ" },
    text: {
      en: "Psychosocial support workers are trained to listen without judgement and help you think through next steps at your own pace. The assistant in this app is not a counsellor, but you can request to be connected with one.",
      am: "የሥነ-ልቦና ድጋፍ ሰጪዎች ሳይፈርዱ ለማዳመጥ የሰለጠኑ ናቸው፤ ቀጣይ እርምጃዎችን በራስዎ ፍጥነት እንዲያስቡ ያግዛሉ። በዚህ መተግበሪያ ያለው ረዳት አማካሪ አይደለም፤ ነገር ግን ከአማካሪ ጋር እንዲገናኙ መጠየቅ ይችላሉ።",
      om: "Hojjettoonni deeggarsa xin-sammuu osoo hin murteessin dhaggeeffachuuf leenji'aniiru; tarkaanfii itti aanu saffisa keessaniin akka yaaddan isin gargaaru. Gargaaraan appii kanaa gorsaa miti, garuu gorsaa waliin akka walitti isin fidan gaafachuu dandeessu.",
      ti: "ሰራሕተኛታት ስነ-ኣእምሮኣዊ ደገፍ ከይፈረዱ ንምስማዕ ዝሰልጠኑ እዮም፤ ዝቕጽል ስጉምቲ ብናትኩም ቅልጣፈ ክትሓስቡ ይሕግዙኹም። እቲ ኣብዚ ኣፕ ዘሎ ሓጋዚ ኣማኻሪ ኣይኮነን፡ ግን ምስ ኣማኻሪ ክትራኸቡ ክትሓቱ ትኽእሉ።",
    },
    keywords: "emotional counselling counselor talk listen sad scared alone mental psychosocial ስሜት ምክር ማውራት ብቻዬን miira miiraa dhaggeeffachuu gadda yaaddoo ስምዒት ስምዒታዊ ምስማዕ ጓሂ ጭንቀት",
  },
  {
    id: "abuse",
    title: { en: "What counts as abuse?", am: "ምን እንደ ጥቃት ይቆጠራል?", om: "Maaltu akka miidhaatti lakkaa'ama?", ti: "እንታይ ከም ዓመጽ ይቑጸር?" },
    text: {
      en: "Gender-based violence can be physical (being hit), sexual (any sexual act without your free agreement, even by a husband), emotional (threats, insults, isolation), economic (money, land or inheritance withheld), harmful practices (child marriage, FGM, abduction) and technology-facilitated abuse. It is never your fault.",
      am: "ጾታን መሰረት ያደረገ ጥቃት አካላዊ (መምታት)፣ ወሲባዊ (ያለ ነፃ ፈቃድ፣ በባልም ቢሆን)፣ ስሜታዊ (ዛቻ፣ ስድብ፣ ማግለል)፣ ኢኮኖሚያዊ (ገንዘብ፣ መሬት ወይም ውርስ መከልከል)፣ ጎጂ ልማዶች (ያለዕድሜ ጋብቻ፣ ግርዛት፣ ጠለፋ) እና በቴክኖሎጂ የሚፈጸም ሊሆን ይችላል። በፍጹም የእርስዎ ጥፋት አይደለም።",
      om: "Jeequmsi saala irratti hundaa'e qaamaa (rukutamuu), saalaa (gocha saalaa fedhii bilisaa keessan malee, abbaa manaatiinillee), miiraa (doorsisa, arrabsoo, adda baasuu), dinagdee (maallaqa, lafa ykn dhaala dhorkuu), aadaa miidhaa qabu (heeruma daa'imummaa, dhagna qabaa, butii) fi miidhaa teknooloojiin raawwatamu ta'uu danda'a. Gonkumaa dogoggora keessan miti.",
      ti: "ጾታዊ ዓመጽ ኣካላዊ (ምውቃዕ)፡ ጾታዊ (ብዘይ ናጻ ፍቓድኩም ዝኾነ ጾታዊ ተግባር፡ ብሰብኣይ'ውን ይኹን)፡ ስምዒታዊ (ምፍርራሕ፡ ጸርፊ፡ ምንጻል)፡ ቁጠባዊ (ገንዘብ፡ መሬት ወይ ውርሻ ምኽልካል)፡ ጎዳኢ ልምድታት (መርዓ ቆልዑ፡ ምግዛር ኣዋልድ፡ ምጥላፍ) ከምኡ'ውን ብቴክኖሎጂ ዝፍጸም ክኸውን ይኽእል። ፈጺሙ ናትኩም ጌጋ ኣይኮነን።",
    },
    keywords: "abuse violence gbv types forms physical sexual emotional economic marriage fgm husband warning signs ጥቃት ዓይነቶች ባል ጋብቻ ግርዛት miidhaa jeequmsa reebuu fuudha daa'imman ዓመጽ ምውቃዕ ጾታዊ መርዓ ቆልዑ",
    link: { to: "/learn", label: { en: "Learn more", am: "ተጨማሪ ይወቁ", om: "Dabalata baradhu", ti: "ተወሳኺ ተማሃር" } },
  },
  {
    id: "connect",
    title: { en: "Bina Connect for organisations", am: "Bina Connect ለድርጅቶች", om: "Bina Connect dhaabbileef", ti: "Bina Connect ንትካላት" },
    text: {
      en: "Bina Connect is the dashboard partner organisations use. They see only referrals shared with consent for their service, update each one through Received → Contact attempted → Support arranged → Completed, add notes (shown to the survivor only if they choose), and see emergency voice alerts. There are two separate dashboards: the Admin dashboard (requests from the website/app, plus voice emergency alerts) and the USSD admin dashboard (requests from basic phones). Demo access code: BINA-DEMO.",
      am: "Bina Connect አጋር ድርጅቶች የሚጠቀሙበት ዳሽቦርድ ነው። በፈቃድ የተጋሩ ለአገልግሎታቸው የሚመለከቱ ሪፈራሎችን ብቻ ያያሉ፤ በደረጃዎቹ ያሻሽላሉ፣ ማስታወሻ ይጨምራሉ እንዲሁም የድምፅ ማንቂያዎችን ያያሉ። ሁለት የተለያዩ ዳሽቦርዶች አሉ፦ የድረ-ገጽ ዳሽቦርድ (ከድረ-ገጹ/መተግበሪያው የመጡ ጥያቄዎች እና የድምፅ ማንቂያዎች) እና የUSSD ዳሽቦርድ (ከመደበኛ ስልክ የመጡ ጥያቄዎች)። የማሳያ ኮድ፦ BINA-DEMO።",
      om: "Bina Connect dashboordii dhaabbileen michootaa fayyadamani. Riferaalota hayyamaan tajaajila isaaniif qoodaman qofa argu, tokkoon tokkoon Ga'eera → Quunnamuuf yaalameera → Deeggarsi qophaa'eera → Xumurameera jedhanii haaromsu, yaadannoo dabalu, akeekkachiisa sagalees argu. Dashboordiin adda addaa lama jiru: dashboordii Marsariitii (gaaffiiwwan marsariitii/appii irraa fi akeekkachiisa sagalee) fi dashboordii USSD (gaaffiiwwan bilbila salphaa irraa). Koodii agarsiisaa: BINA-DEMO.",
      ti: "Bina Connect መሻርኽቲ ትካላት ዝጥቀምሉ ዳሽቦርድ እዩ። ብፍቓድ ንኣገልግሎቶም ዝተኻፈሉ ሪፈራላት ጥራይ ይርእዩ፡ ነፍሲ ወከፍ በጺሑ → ንምርኻብ ተፈቲኑ → ደገፍ ተዳልዩ → ተዛዚሙ እናበሉ የሐድሱ፡ መዘኻኸሪ ይውስኹ፡ ናይ ድምጺ መጠንቀቕታታት'ውን ይርእዩ። ክልተ ፍሉያት ዳሽቦርድ ኣለዉ፦ ዳሽቦርድ መርበብ (ካብ መርበብ/ኣፕ ዝመጹ ሕቶታትን ናይ ድምጺ መጠንቀቕታታትን) ከምኡ'ውን ዳሽቦርድ USSD (ካብ ንቡር ስልኪ ዝመጹ ሕቶታት)። ኮድ መርኣያ፦ BINA-DEMO።",
    },
    keywords: "organisation organization ngo provider dashboard connect partner staff login access code caseworker web ussd ድርጅት ዳሽቦርድ አጋር dhaabbata dashboordii michoota ትካል ዳሽቦርድ መሻርኽቲ",
    link: { to: "/connect/web", label: { en: "Open Bina Connect", am: "Bina Connect ክፈት", om: "Bina Connect bani", ti: "Bina Connect ክፈት" } },
  },
  {
    id: "pricing",
    title: { en: "How Bina earns money", am: "ቢና ገቢ የሚያገኘው እንዴት ነው", om: "Bina akkamitti galii argata", ti: "ቢና ብኸመይ እቶት ይረክብ" },
    text: {
      en: "Organisations subscribe to Bina Connect (illustrative prices: ETB 3,000, 8,000 or 15,000 per month by size). Other income: institutional deployment contracts, donor-sponsored access, training, and corporate-sponsored programmes. Survivor services stay free and survivor data is never monetised.",
      am: "ድርጅቶች ለBina Connect ይመዘገባሉ (ማሳያ ዋጋ፦ በወር ብር 3,000፣ 8,000 ወይም 15,000)። ሌሎች ገቢዎች፦ የተቋማት ውል፣ በለጋሾች የሚደገፍ ተደራሽነት፣ ስልጠና እና የኩባንያ ድጋፍ። ለተጎጂዎች አገልግሎቱ ነፃ ነው፤ መረጃቸውም ለገቢ አይውልም።",
      om: "Dhaabbileen Bina Connect'iif galmaa'u (gatii fakkeenyaa: ji'aan ETB 3,000, 8,000 ykn 15,000 akka guddina isaaniitti). Galii biroo: waliigaltee hojii dhaabbilee, deeggarsa kennitoota, leenjii fi sagantaalee dhaabbilee daldalaa. Tajaajilli miidhamtootaa bilisa ta'ee hafa; odeeffannoon isaanii gonkumaa galiif hin oolu.",
      ti: "ትካላት ን Bina Connect ይምዝገቡ (ኣብነታዊ ዋጋ፦ ብወርሒ ብር 3,000፡ 8,000 ወይ 15,000 ከም ዓቐኖም)። ካልእ እቶት፦ ውዕላት ትካላት፡ ብለገስቲ ዝድገፍ ተበጻሕነት፡ ስልጠናን ብኩባንያታት ዝድገፉ መደባትን። ኣገልግሎት ግዳያት ብናጻ ይቕጽል፤ ሓበሬታኦም ፈጺሙ ንእቶት ኣይውዕልን።",
    },
    keywords: "business model revenue subscription pricing price cost how much ngo organisation organization pay plan etb birr sustainable ገቢ ዋጋ ብር ድርጅት galii dhaabbilee እቶት ትካላት",
    link: { to: "/organizations", label: { en: "For organisations", am: "ለድርጅቶች", om: "Dhaabbileef", ti: "ንትካላት" } },
  },
  {
    id: "language",
    title: { en: "Languages", am: "ቋንቋዎች", om: "Afaanota", ti: "ቋንቋታት" },
    text: {
      en: "Bina works in Amharic, Afaan Oromo, Tigrinya and English — tap the language button at the top of any page. Ask Bina answers in all four. Voice safety words work in any language because they match your own voice. Somali is planned.",
      am: "ቢና በአማርኛ፣ በአፋን ኦሮሞ፣ በትግርኛ እና በእንግሊዝኛ ይሰራል — በማንኛውም ገጽ አናት ላይ ያለውን የቋንቋ ቁልፍ ይጫኑ። “ቢናን ይጠይቁ” በአራቱም ይመልሳል። የድምፅ ቃላት የራስዎን ድምፅ ስለሚያዛምዱ በማንኛውም ቋንቋ ይሰራሉ። ሶማሊኛ ታቅዷል።",
      om: "Bina Afaan Amaaraa, Afaan Oromoo, Afaan Tigiraay fi Afaan Ingiliziitiin hojjeta — qabduu afaanii fuula kamiyyuu gubbaa jiru tuqaa. “Bina gaafadhaa” afaanota afranuun deebisa. Jechoonni nageenyaa sagalee keessan waliin waan wal simsiisaniif afaan kamiinuu hojjetu. Afaan Somaalee karoorfameera.",
      ti: "ቢና ብኣምሓርኛ፡ ብኦሮምኛ፡ ብትግርኛን ብእንግሊዝኛን ይሰርሕ — ኣብ ላዕሊ ዝኾነ ገጽ ዘሎ መጠወቒ ቋንቋ ጠውቑ። “ንቢና ሕተቱ” ብኣርባዕቲኦም ይምልስ። ናይ ድምጺ ቃላት ድሕንነት ምስ ድምጽኹም ስለ ዘሰማምዑ ብዝኾነ ቋንቋ ይሰርሑ። ሶማልኛ ተሓሲቡ ኣሎ።",
    },
    keywords: "language amharic english oromo tigrinya translate switch ቋንቋ አማርኛ እንግሊዝኛ afaan oromoo tigriffaa amaariffaa jijjiiruu ቋንቋ ትግርኛ ኦሮምኛ ምቕያር",
  },
  {
    id: "demo",
    title: { en: "What is simulated in this demo?", am: "በዚህ ማሳያ ምን ተመስሏል?", om: "Agarsiisa kana keessatti maaltu fakkeeffame?", ti: "ኣብዚ መርኣያ እንታይ ተመሲሉ?" },
    text: {
      en: "This is a hackathon demonstration: all data is synthetic and all organisations are fictional. The USSD menu, SMS and calls are simulated unless a gateway is configured, and the regional desks are demo hubs. Nobody is dispatched. Do not enter real personal information.",
      am: "ይህ የሃካቶን ማሳያ ነው፦ ሁሉም መረጃ ሰው ሰራሽ፣ ሁሉም ድርጅቶች ልብ ወለድ ናቸው። USSD፣ መልዕክት እና ጥሪ የተመሰሉ ናቸው፤ ክልላዊ ዴስኮቹም ማሳያ ናቸው። ማንም አይላክም። እውነተኛ የግል መረጃ አያስገቡ።",
      om: "Kun agarsiisa hakaatonii ti: odeeffannoon hundi kan namni hojjete, dhaabbileen hundi haasawaa dha. Tarreeffamni USSD, SMS fi bilbilli fakkeeffaman, deskiiwwan naannoos agarsiisa. Namni tokkollee hin ergamu. Odeeffannoo dhuunfaa dhugaa hin galchinaa.",
      ti: "እዚ መርኣያ ሃካቶን እዩ፦ ኩሉ ሓበሬታ ሰብ ዝሰርሖ፡ ኩሎም ትካላት ዘይሓቀኛ እዮም። ዝርዝር USSD፡ SMSን ጻውዒትን ተመሲሎም፡ ክልላዊ ደስክታት'ውን መርኣያ እዮም። ዋላ ሓደ ሰብ ኣይለኣኽን። ሓቀኛ ውልቃዊ ሓበሬታ ኣየእትዉ።",
    },
    keywords: "demo simulated fake real fictional test hackathon is this real ማሳያ እውነት ልብ ወለድ agarsiisa dhugaa sobaa መርኣያ ሓቂ ሓሶት",
  },
];
