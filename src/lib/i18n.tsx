import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { EXTRA } from "./i18n-extra";

/** Interface languages. */
export type Lang = "en" | "am" | "om" | "ti";
/** Languages the long-form content (articles, help docs, USSD scripts) exists in. */
export type ContentLang = "en" | "am";

export const LANGS: { id: Lang; label: string; short: string }[] = [
  { id: "am", label: "አማርኛ", short: "AM" },
  { id: "om", label: "Afaan Oromoo", short: "OM" },
  { id: "ti", label: "ትግርኛ", short: "TI" },
  { id: "en", label: "English", short: "EN" },
];

/** Pick a label in the interface language, falling back to English. */
export type Labels = { en: string; am: string; om?: string; ti?: string };

/**
 * Survivor-facing interface text. Amharic strings are a first draft and must be
 * reviewed by native-speaking GBV practitioners before any real deployment.
 */
const dict = {
  // shell
  appTagline: { en: "Support & referral, on your terms", am: "ድጋፍ እና ሪፈራል፣ በእርስዎ ፈቃድ" },
  quickExit: { en: "Quick exit", am: "በፍጥነት ውጣ" },
  quickExitHint: { en: "Leaves this site immediately (or press Esc twice)", am: "ይህን ገጽ ወዲያውኑ ይዘጋል (ወይም Esc ሁለት ጊዜ ይጫኑ)" },
  home: { en: "Home", am: "መነሻ" },
  back: { en: "Back", am: "ተመለስ" },
  next: { en: "Continue", am: "ቀጥል" },
  demoBanner: {
    en: "Demonstration only — synthetic data, fictional organisations. Do not enter real personal information.",
    am: "ማሳያ ብቻ — ሰው ሰራሽ መረጃ እና ልብ ወለድ ድርጅቶች። እውነተኛ የግል መረጃ አያስገቡ።",
  },

  // home
  heroTitle: { en: "You are not alone. Help is available.", am: "ብቻዎን አይደሉም። እርዳታ አለ።" },
  heroBody: {
    en: "Find support for legal help, healthcare, a safe place to stay, or someone to talk to. You decide what is shared, and with whom.",
    am: "የሕግ እርዳታ፣ የጤና አገልግሎት፣ ደህንነቱ የተጠበቀ መጠለያ ወይም የሚያወራዎት ሰው ያግኙ። ምን እና ለማን እንደሚጋራ እርስዎ ይወስናሉ።",
  },
  needHelp: { en: "I need help", am: "እርዳታ እፈልጋለሁ" },
  needHelpSub: { en: "Request support in a few simple steps", am: "በጥቂት ቀላል ደረጃዎች ድጋፍ ይጠይቁ" },
  checkStatus: { en: "Check my request", am: "ጥያቄዬን ይመልከቱ" },
  checkStatusSub: { en: "Use your private case reference", am: "የግል የጉዳይ መለያ ቁጥርዎን ይጠቀሙ" },
  inDanger: { en: "In danger right now?", am: "አሁን አደጋ ላይ ነዎት?" },
  inDangerSub: { en: "Emergency numbers and what to do", am: "የአደጋ ጊዜ ቁጥሮች እና ምን ማድረግ እንዳለብዎ" },
  supportTypes: { en: "Types of support", am: "የድጋፍ ዓይነቶች" },
  learnTitle: { en: "Learn about abuse & warning signs", am: "ስለ ጥቃት እና የማስጠንቀቂያ ምልክቶች ይወቁ" },
  learnSub: { en: "Plain-language information", am: "ቀላል በሆነ ቋንቋ የተዘጋጀ መረጃ" },
  assistantTitle: { en: "Talk to the support assistant", am: "ከድጋፍ ረዳቱ ጋር ይነጋገሩ" },
  assistantSub: { en: "Understand your options, privately", am: "አማራጮችዎን በግል ይረዱ" },
  privacyTitle: { en: "Your privacy", am: "የእርስዎ ግላዊነት" },
  privacySub: { en: "What we store and what we never do", am: "ምን እንደምናስቀምጥ እና ፈጽሞ የማናደርገው" },
  basicPhone: { en: "Basic phone access", am: "በመደበኛ ስልክ መጠቀም" },
  basicPhoneSub: { en: "How it works with *USSD menus", am: "በ*USSD ዝርዝር እንዴት እንደሚሰራ" },
  free: { en: "Always free for survivors", am: "ለተጎጂዎች ሁልጊዜ ነፃ ነው" },

  // services
  svc_legal: { en: "Legal support", am: "የሕግ ድጋፍ" },
  svc_legal_d: { en: "Advice and help with legal processes", am: "ምክር እና በሕግ ሂደቶች ላይ እገዛ" },
  svc_health: { en: "Healthcare", am: "የጤና አገልግሎት" },
  svc_health_d: { en: "Medical care, including One-Stop Centres", am: "የሕክምና አገልግሎት፣ የአንድ ማዕከል አገልግሎትን ጨምሮ" },
  svc_shelter: { en: "Safe accommodation", am: "ደህንነቱ የተጠበቀ መጠለያ" },
  svc_shelter_d: { en: "A safe place to stay", am: "ደህንነቱ የተጠበቀ የመቆያ ቦታ" },
  svc_emotional: { en: "Emotional support", am: "ስሜታዊ ድጋፍ" },
  svc_emotional_d: { en: "Someone trained to listen", am: "ለማዳመጥ የሰለጠነ ሰው" },
  svc_police: { en: "Police (women & children unit)", am: "ፖሊስ (የሴቶች እና ሕፃናት ክፍል)" },
  svc_police_d: { en: "Report a crime so it can be investigated", am: "እንዲመረመር ወንጀሉን ያሳውቁ" },
  svc_women: { en: "Women's affairs office", am: "የሴቶች ጉዳይ ጽሕፈት ቤት" },
  svc_women_d: { en: "Follows up your case and protects your rights", am: "ጉዳይዎን ይከታተላል፣ መብትዎን ያስከብራል" },

  // statuses
  st_received: { en: "Received", am: "ደርሷል" },
  st_contact_attempted: { en: "Contact attempted", am: "ለመገናኘት ተሞክሯል" },
  st_support_arranged: { en: "Support arranged", am: "ድጋፍ ተዘጋጅቷል" },
  st_completed: { en: "Completed", am: "ተጠናቋል" },
  st_not_shared: { en: "Not shared yet", am: "ገና አልተጋራም" },
  stx_received: { en: "The organisation has your request.", am: "ድርጅቱ ጥያቄዎን ተቀብሏል።" },
  stx_contact_attempted: {
    en: "They have tried to reach you in the way you chose.",
    am: "በመረጡት መንገድ ሊያገኙዎት ሞክረዋል።",
  },
  stx_support_arranged: { en: "Support has been arranged for you.", am: "ድጋፍ ተዘጋጅቶልዎታል።" },
  stx_completed: { en: "This referral is complete.", am: "ይህ ሪፈራል ተጠናቋል።" },

  // request flow
  step: { en: "Step", am: "ደረጃ" },
  of: { en: "of", am: "ከ" },
  q_services: { en: "What kind of support would help you?", am: "ምን ዓይነት ድጋፍ ይረዳዎታል?" },
  q_services_hint: { en: "Choose one or more. You can change your mind later.", am: "አንድ ወይም ከዚያ በላይ ይምረጡ። በኋላ ሀሳብዎን መቀየር ይችላሉ።" },
  q_details: { en: "A few optional details", am: "ጥቂት አማራጭ ዝርዝሮች" },
  q_details_hint: {
    en: "Only what helps match you to nearby support. No name or address needed.",
    am: "በአቅራቢያዎ ካለ ድጋፍ ጋር ለማገናኘት የሚረዳ ብቻ። ስም ወይም አድራሻ አያስፈልግም።",
  },
  region: { en: "Region", am: "ክልል" },
  area: { en: "General area (optional)", am: "አጠቃላይ አካባቢ (አማራጭ)" },
  areaPh: { en: "e.g. a town or woreda — not your home address", am: "ለምሳሌ ከተማ ወይም ወረዳ — የቤት አድራሻዎ አይደለም" },
  urgency: { en: "How soon do you need support?", am: "ድጋፍ በምን ያህል ፍጥነት ያስፈልግዎታል?" },
  urg_now: { en: "As soon as possible", am: "በተቻለ ፍጥነት" },
  urg_soon: { en: "In the next few days", am: "በሚቀጥሉት ጥቂት ቀናት" },
  urg_info: { en: "I just want information", am: "መረጃ ብቻ እፈልጋለሁ" },
  contact: { en: "How should the organisation reach you?", am: "ድርጅቱ እንዴት ሊያገኝዎት ይገባል?" },
  ct_ref: { en: "I'll check here with my case reference", am: "በጉዳይ መለያ ቁጥሬ እዚህ እመለከታለሁ" },
  ct_safe: { en: "A safe contact at a safe time (simulated)", am: "ደህንነቱ በተጠበቀ ሰዓት ደህንነቱ በተጠበቀ መንገድ (ማሳያ)" },
  safeTime: { en: "Safe time to contact (optional)", am: "ለመገናኘት አመቺ ሰዓት (አማራጭ)" },
  safeTimePh: { en: "e.g. weekday mornings", am: "ለምሳሌ የሥራ ቀናት ጠዋት" },
  noRealData: {
    en: "This is a demo: do not type a real phone number, name or address.",
    am: "ይህ ማሳያ ነው፦ እውነተኛ ስልክ ቁጥር፣ ስም ወይም አድራሻ አይጻፉ።",
  },
  q_consent: { en: "Who can see your request?", am: "ጥያቄዎን ማን ማየት ይችላል?" },
  q_consent_hint: {
    en: "Nothing is shared unless you agree. These are the organisations that would receive it:",
    am: "እርስዎ ካልተስማሙ ምንም አይጋራም። ጥያቄውን የሚቀበሉት ድርጅቶች እነዚህ ናቸው፦",
  },
  willSee: { en: "They will see", am: "የሚያዩት" },
  willSeeList: {
    en: "Your case reference, the support type, region/area (if given), urgency and contact preference.",
    am: "የጉዳይ መለያ ቁጥርዎ፣ የድጋፍ ዓይነት፣ ክልል/አካባቢ (ከሰጡ)፣ አስቸኳይነት እና የመገናኛ ምርጫዎ።",
  },
  willNotSee: { en: "They will not see", am: "የማያዩት" },
  willNotSeeList: { en: "Your name, address, phone, or anything you didn't enter.", am: "ስምዎ፣ አድራሻዎ፣ ስልክዎ ወይም ያላስገቡት ማንኛውም ነገር።" },
  fictional: { en: "Fictional demo organisation", am: "ልብ ወለድ የማሳያ ድርጅት" },
  consentLabel: {
    en: "I agree to share this request with the organisations listed above.",
    am: "ይህን ጥያቄ ከላይ ከተዘረዘሩት ድርጅቶች ጋር ለማጋራት እስማማለሁ።",
  },
  consentWithdraw: { en: "You can withdraw and delete your request at any time.", am: "በማንኛውም ጊዜ ጥያቄዎን መሰረዝ ይችላሉ።" },
  submitShare: { en: "Share my request", am: "ጥያቄዬን አጋራ" },
  submitNoShare: { en: "Save without sharing for now", am: "ለአሁን ሳላጋራ አስቀምጥ" },

  // confirmation
  doneTitle: { en: "Your request is saved", am: "ጥያቄዎ ተቀምጧል" },
  doneShared: { en: "It has been shared with the organisations you chose.", am: "ከመረጧቸው ድርጅቶች ጋር ተጋርቷል።" },
  doneNotShared: { en: "It has not been shared. You can share it later from “Check my request”.", am: "አልተጋራም። በኋላ ከ“ጥያቄዬን ይመልከቱ” ማጋራት ይችላሉ።" },
  yourRef: { en: "Your private case reference", am: "የግል የጉዳይ መለያ ቁጥርዎ" },
  yourPin: { en: "Your 4-digit PIN", am: "ባለ 4 አሃዝ ሚስጥር ቁጥርዎ" },
  keepSafe: {
    en: "Write these down or memorise them somewhere safe. Together they let you check progress. We cannot recover them for you.",
    am: "እነዚህን ደህንነቱ በተጠበቀ ቦታ ይጻፉ ወይም ያስታውሱ። እድገቱን ለማየት ሁለቱም ያስፈልጋሉ። መልሰን ልናገኝልዎ አንችልም።",
  },
  copy: { en: "Copy", am: "ቅዳ" },
  copied: { en: "Copied", am: "ተቀድቷል" },
  viewStatus: { en: "View my request status", am: "የጥያቄዬን ሁኔታ ይመልከቱ" },

  // status
  statusTitle: { en: "Check my request", am: "ጥያቄዬን ይመልከቱ" },
  statusHint: { en: "Enter the case reference and PIN you were given.", am: "የተሰጠዎትን የጉዳይ መለያ ቁጥር እና ሚስጥር ቁጥር ያስገቡ።" },
  refLabel: { en: "Case reference", am: "የጉዳይ መለያ ቁጥር" },
  pinLabel: { en: "PIN", am: "ሚስጥር ቁጥር" },
  lookUp: { en: "Check status", am: "ሁኔታውን ይመልከቱ" },
  notFound: { en: "We couldn't find a request with that reference and PIN.", am: "በዚህ መለያ ቁጥር እና ሚስጥር ቁጥር ጥያቄ አልተገኘም።" },
  submitted: { en: "Submitted", am: "የቀረበበት ጊዜ" },
  lastUpdate: { en: "Last update", am: "የመጨረሻ ለውጥ" },
  messageFromOrg: { en: "Message from the organisation", am: "ከድርጅቱ የተላከ መልዕክት" },
  notSharedBox: {
    en: "This request has not been shared with any organisation yet.",
    am: "ይህ ጥያቄ እስካሁን ከማንኛውም ድርጅት ጋር አልተጋራም።",
  },
  shareNow: { en: "Share it now", am: "አሁን አጋራ" },
  deleteRequest: { en: "Delete this request", am: "ይህን ጥያቄ ሰርዝ" },
  deleteConfirm: {
    en: "Delete this request permanently? Organisations will no longer see it.",
    am: "ይህ ጥያቄ ለዘለቄታው ይሰረዝ? ድርጅቶች ከእንግዲህ አያዩትም።",
  },
  deleted: { en: "Your request has been deleted.", am: "ጥያቄዎ ተሰርዟል።" },
  refresh: { en: "Refresh", am: "አድስ" },
  autoUpdates: { en: "Updates appear here automatically.", am: "ለውጦች እዚህ በራስ-ሰር ይታያሉ።" },
  lockAgain: { en: "Hide details", am: "ዝርዝሩን ደብቅ" },

  // emergency
  emTitle: { en: "If you are in immediate danger", am: "አሁን ከባድ አደጋ ላይ ከሆኑ" },
  emBody: {
    en: "If you can, move to a safer place and call for help. Bina cannot send police or an ambulance.",
    am: "ከቻሉ ወደ ደህንነቱ የተጠበቀ ቦታ ይሂዱ እና እርዳታ ይጥሩ። ቢና ፖሊስ ወይም አምቡላንስ መላክ አይችልም።",
  },
  emCall: { en: "Call", am: "ይደውሉ" },
  emVerify: {
    en: "Numbers shown are widely published national lines. Partners must verify local numbers before real deployment.",
    am: "የሚታዩት ቁጥሮች በስፋት የሚታወቁ ብሔራዊ ቁጥሮች ናቸው። ከትክክለኛ ስራ በፊት አጋሮች የአካባቢ ቁጥሮችን ማረጋገጥ አለባቸው።",
  },
  emTips: { en: "Safety steps you can take", am: "ሊወስዷቸው የሚችሏቸው የደህንነት እርምጃዎች" },
  emTip1: { en: "Go to a neighbour, relative, church, mosque or health post you trust.", am: "ወደሚያምኑት ጎረቤት፣ ዘመድ፣ ቤተ ክርስቲያን፣ መስጊድ ወይም ጤና ኬላ ይሂዱ።" },
  emTip2: { en: "If you are hurt, go to the nearest health facility — care after sexual violence works best within 72 hours.", am: "ከተጎዱ ወደ ቅርብ የጤና ተቋም ይሂዱ — ከወሲባዊ ጥቃት በኋላ የሚሰጥ ሕክምና በ72 ሰዓት ውስጥ ሲሆን የተሻለ ይሰራል።" },
  emTip3: { en: "Agree a code word with someone you trust that means “I need help”.", am: "“እርዳታ እፈልጋለሁ” የሚል ትርጉም ያለው ሚስጥራዊ ቃል ከሚያምኑት ሰው ጋር ይስማሙ።" },
  emTip4: { en: "Keep important documents, some money and a phone somewhere you can reach quickly.", am: "አስፈላጊ ሰነዶችን፣ ጥቂት ገንዘብ እና ስልክ በፍጥነት ሊደርሱበት በሚችሉበት ቦታ ያስቀምጡ።" },

  // voice safety words
  vsTitle: { en: "Voice safety words", am: "የድምፅ የደህንነት ቃላት" },
  vsSub: { en: "Say a secret word to call for help", am: "እርዳታ ለመጥራት ሚስጥራዊ ቃል ይናገሩ" },
  vsIntro: {
    en: "Choose 3 secret words that only you know. Each word means one kind of help. Say a word that would not raise suspicion — for example the name of a fruit or a relative.",
    am: "እርስዎ ብቻ የሚያውቋቸውን 3 ሚስጥራዊ ቃላት ይምረጡ። እያንዳንዱ ቃል አንድ ዓይነት እርዳታ ማለት ነው። ጥርጣሬ የማይፈጥር ቃል ይምረጡ — ለምሳሌ የፍራፍሬ ወይም የዘመድ ስም።",
  },
  vsPrivacy: {
    en: "Your voice never leaves this phone. Only number patterns of your words are saved here — no audio, no words in writing. Works without internet.",
    am: "ድምፅዎ ከዚህ ስልክ አይወጣም። የቃላቶችዎ የቁጥር ቅርፅ ብቻ እዚህ ይቀመጣል — ድምፅም ሆነ የተጻፈ ቃል አይቀመጥም። ያለ ኢንተርኔት ይሰራል።",
  },
  vsWord: { en: "Secret word", am: "ሚስጥራዊ ቃል" },
  vsMeans: { en: "This word means", am: "ይህ ቃል ማለት" },
  vsHint: { en: "Private reminder (optional — don't write the word itself)", am: "የግል ማስታወሻ (አማራጭ — ቃሉን ራሱ አይጻፉ)" },
  vsRecord: { en: "Record", am: "ቅዳ" },
  vsTake: { en: "Say your word", am: "ቃልዎን ይናገሩ" },
  vsTimes: { en: "Say it 3 times, one recording each.", am: "3 ጊዜ ይናገሩት፣ በእያንዳንዱ አንድ ቅጂ።" },
  vsListening: { en: "Speak now — say your word", am: "አሁን ይናገሩ — ቃልዎን ይበሉ" },
  getReady: { en: "Getting ready…", am: "በመዘጋጀት ላይ…" },
  closestWas: { en: "Closest was", am: "በጣም የቀረበው" },
  learned: { en: "Saved this recording so it recognises you better next time.", am: "በሚቀጥለው ጊዜ በተሻለ እንዲያውቅዎት ይህ ቅጂ ተቀምጧል።" },
  vsNoSpeech: { en: "We didn't hear a word. Try again a little louder.", am: "ቃል አልሰማንም። ትንሽ ከፍ አድርገው እንደገና ይሞክሩ።" },
  vsRedo: { en: "Re-record this word", am: "ይህን ቃል እንደገና ቅዳ" },
  vsTooSimilar: {
    en: "Two of your words sound too alike to tell apart. Please choose a more different word and record it again.",
    am: "ሁለቱ ቃላትዎ በጣም ተመሳሳይ ስለሆኑ መለየት አይቻልም። የተለየ ቃል መርጠው እንደገና ይቅዱ።",
  },
  vsSave: { en: "Save my safety words", am: "የደህንነት ቃላቶቼን አስቀምጥ" },
  vsSaved: { en: "Saved on this phone.", am: "በዚህ ስልክ ተቀምጧል።" },
  vsTest: { en: "Test a word", am: "ቃል ይሞክሩ" },
  vsTestOk: { en: "Recognised:", am: "ታውቋል፦" },
  vsTestNo: { en: "Not recognised — that's OK, it will not call anyone. Try again.", am: "አልታወቀም — ችግር የለውም፣ ማንንም አይጠራም። እንደገና ይሞክሩ።" },
  vsDelete: { en: "Delete my voice words", am: "የድምፅ ቃላቶቼን ሰርዝ" },
  vsTrusted: { en: "Trusted person's name (demo — no real phone number)", am: "የሚያምኑት ሰው ስም (ማሳያ — እውነተኛ ስልክ ቁጥር የለም)" },
  vsSetupCta: { en: "Set up voice safety words", am: "የድምፅ የደህንነት ቃላትን ያዘጋጁ" },
  vsManage: { en: "Change my safety words", am: "የደህንነት ቃላቶቼን ቀይር" },
  vsSay: { en: "Tap and say your safety word", am: "ይጫኑ እና የደህንነት ቃልዎን ይናገሩ" },
  vsTryAgain: { en: "Not recognised. Tap to try again, or use the buttons below.", am: "አልታወቀም። እንደገና ለመሞከር ይጫኑ ወይም ከታች ያሉትን ቁልፎች ይጠቀሙ።" },
  vsMicBlocked: {
    en: "Microphone is not available. Allow microphone access, or use the call buttons below.",
    am: "ማይክሮፎን አይገኝም። ማይክሮፎን እንዲጠቀም ይፍቀዱ ወይም ከታች ያሉትን የጥሪ ቁልፎች ይጠቀሙ።",
  },
  vsCalling: { en: "Contacting", am: "በመገናኘት ላይ" },
  vsIn: { en: "in", am: "በ" },
  vsCancel: { en: "Cancel — I'm OK", am: "ሰርዝ — ደህና ነኝ" },
  vsCallNow: { en: "Call now", am: "አሁን ደውል" },
  vsSimulated: {
    en: "Simulation: a real deployment would now contact {who}. No call or message was sent.",
    am: "ማሳያ፦ በትክክለኛ አገልግሎት አሁን {who} ይገናኝ ነበር። ምንም ጥሪ ወይም መልዕክት አልተላከም።",
  },
  vsCancelled: { en: "Cancelled. Nobody was contacted.", am: "ተሰርዟል። ማንም አልተገናኘም።" },
  askBtn: { en: "Ask Bina", am: "ቢናን ይጠይቁ" },
  askTitle: { en: "Ask about Bina", am: "ስለ ቢና ይጠይቁ" },
  askIntro: {
    en: "Hi! Ask me anything about how Bina works — getting help, privacy, voice alerts, the basic-phone menu and more.",
    am: "ሰላም! ቢና እንዴት እንደሚሰራ ማንኛውንም ይጠይቁኝ — እርዳታ ማግኘት፣ ግላዊነት፣ የድምፅ ማንቂያ፣ የመደበኛ ስልክ ዝርዝር እና ሌሎችም።",
  },
  askPh: { en: "Ask a question…", am: "ጥያቄ ይጻፉ…" },
  askAi: { en: "AI answers from Bina docs", am: "AI ከቢና ሰነዶች ይመልሳል" },
  askOffline: { en: "Offline: answers from Bina docs", am: "ከመስመር ውጭ፦ ከቢና ሰነዶች" },
  askSources: { en: "From", am: "ምንጭ" },
  askMaybe: { en: "This may help:", am: "ይህ ሊረዳ ይችላል፦" },
  askNone: {
    en: "I don't have information about that in Bina's guide. I can help with questions about how the app works — for example:",
    am: "ስለዚያ በቢና መመሪያ ውስጥ መረጃ የለኝም። መተግበሪያው እንዴት እንደሚሰራ ማገዝ እችላለሁ — ለምሳሌ፦",
  },
  askRelated: { en: "Related topics:", am: "ተዛማጅ ርዕሶች፦" },
  askQ1: { en: "How do I ask for help?", am: "እርዳታ እንዴት እጠይቃለሁ?" },
  askQ2: { en: "How does the voice alert work?", am: "የድምፅ ማንቂያ እንዴት ይሰራል?" },
  askQ3: { en: "Who can see my request?", am: "ጥያቄዬን ማን ማየት ይችላል?" },
  askQ4: { en: "Is it free?", am: "ነፃ ነው?" },
  askNotChat: { en: "Answers explain the app. They don't contact anyone.", am: "መልሶቹ መተግበሪያውን ያብራራሉ። ማንንም አያገኙም።" },
  homeTryAgain: {
    en: "Not recognised. Tap the microphone to try again, or open “In danger right now?” for emergency numbers.",
    am: "አልታወቀም። እንደገና ለመሞከር ማይክሮፎኑን ይጫኑ ወይም ለአደጋ ጊዜ ቁጥሮች “አሁን አደጋ ላይ ነዎት?”ን ይክፈቱ።",
  },
  dangerMicHint: { en: "Tap the microphone and say your safety word", am: "ማይክሮፎኑን ይጫኑ እና የደህንነት ቃልዎን ይናገሩ" },
  wlTitle: { en: "Welcome to Bina", am: "እንኳን ወደ ቢና በደህና መጡ" },
  wlBody: {
    en: "Sign up once: add up to 6 trusted people and register 3 secret words in your own voice. If you are ever in danger, tap the microphone and say a word — we alert the nearest help and your people, with your location.",
    am: "አንድ ጊዜ ይመዝገቡ፦ እስከ 6 የሚያምኗቸውን ሰዎች ያክሉ እና በራስዎ ድምፅ 3 ሚስጥራዊ ቃላትን ይመዝግቡ። አደጋ ላይ ከሆኑ ማይክሮፎኑን ይጫኑ እና ቃሉን ይናገሩ — በአቅራቢያ ላለው እርዳታ እና ለሰዎችዎ ከቦታዎ ጋር እናሳውቃለን።",
  },
  wlEx1: { en: "Word 1 → Police", am: "ቃል 1 → ፖሊስ" },
  wlEx2: { en: "Word 2 → Ambulance", am: "ቃል 2 → አምቡላንስ" },
  wlEx3: { en: "Word 3 → Emergency", am: "ቃል 3 → ድንገተኛ አደጋ" },
  wlTime: { en: "Takes about 2 minutes. No real name or password needed — you stay signed in on this phone.", am: "2 ደቂቃ ያህል ይወስዳል። እውነተኛ ስም ወይም የይለፍ ቃል አያስፈልግም — በዚህ ስልክ እንደገቡ ይቆያሉ።" },
  wlStart: { en: "Create my account", am: "መለያዬን ፍጠር" },
  wlSkip: { en: "Skip for now", am: "ለአሁን እለፍ" },
  stepAbout: { en: "About you", am: "ስለ እርስዎ" },
  stepWordFor: { en: "Your word for", am: "ቃልዎ ለ" },
  useAnyway: { en: "Use these words anyway", am: "እነዚህን ቃላት ለማንኛውም ተጠቀም" },
  sameWordHint: { en: "Say the same word 2 times.", am: "ተመሳሳዩን ቃል 2 ጊዜ ይናገሩ።" },
  errSimilar: {
    en: "Your word for {b} sounds too much like your word for {a}. Choose a different word for {b} and record it again.",
    am: "የ{b} ቃልዎ ከ{a} ቃልዎ ጋር በጣም ይመሳሰላል። ለ{b} የተለየ ቃል መርጠው እንደገና ይቅዱ።",
  },
  errInconsistent: {
    en: "Your 2 recordings for {a} don't match each other. Record it again in a quiet place and say the same word the same way both times.",
    am: "ለ{a} ያደረጓቸው 2 ቅጂዎች አይመሳሰሉም። ፀጥ ባለ ቦታ ተመሳሳዩን ቃል በተመሳሳይ መንገድ ሁለቱንም ጊዜ በመናገር እንደገና ይቅዱ።",
  },
  sayItN: { en: "Tap and say your word", am: "ይጫኑ እና ቃልዎን ይናገሩ" },
  timesLeft: { en: "more time(s)", am: "ጊዜ ተጨማሪ" },
  change: { en: "Change", am: "ቀይር" },
  more: { en: "More options (optional)", am: "ተጨማሪ አማራጮች (አማራጭ)" },
  allSet: { en: "You're all set", am: "ሁሉም ዝግጁ ነው" },
  allSetBody: {
    en: "In danger? On the home screen, tap the red microphone and say your word.",
    am: "አደጋ ላይ ነዎት? በመነሻ ገጹ ላይ ቀዩን ማይክሮፎን ይጫኑ እና ቃልዎን ይናገሩ።",
  },
  goHome: { en: "Go to home screen", am: "ወደ መነሻ ገጽ ሂድ" },
  regTitle: { en: "Create your account", am: "መለያዎን ይፍጠሩ" },
  regAbout: { en: "1. About you", am: "1. ስለ እርስዎ" },
  regAboutHint: {
    en: "This goes into the alert so responders know who and where. Use a nickname — not your real name.",
    am: "ይህ ምላሽ ሰጪዎች ማን እና የት እንደሆነ እንዲያውቁ በማንቂያው ውስጥ ይካተታል። ቅጽል ስም ይጠቀሙ — እውነተኛ ስምዎን አይደለም።",
  },
  regAlias: { en: "Nickname", am: "ቅጽል ስም" },
  regMsgLang: { en: "Alert message language", am: "የማንቂያ መልዕክት ቋንቋ" },
  regTrustedPhone: { en: "Trusted person's phone (demo — use a fake number)", am: "የሚያምኑት ሰው ስልክ (ማሳያ — ሐሰተኛ ቁጥር ይጠቀሙ)" },
  regWords: { en: "3. Your 3 voice words", am: "3. 3ቱ የድምፅ ቃላትዎ" },
  regPreview: { en: "Alert that will be sent", am: "የሚላከው ማንቂያ" },
  alSent: { en: "Alert sent", am: "ማንቂያ ተልኳል" },
  alTo: { en: "To", am: "ለ" },
  alSmsVoice: { en: "Text message + voice message", am: "የጽሑፍ መልዕክት + የድምፅ መልዕክት" },
  alSimNote: {
    en: "Demo: delivered to the Bina Connect responder screen. Real SMS / calls are sent only when the organisation has connected an SMS gateway.",
    am: "ማሳያ፦ ወደ Bina Connect ምላሽ ሰጪ ገጽ ደርሷል። እውነተኛ የጽሑፍ መልዕክት/ጥሪ የሚላከው ድርጅቱ የመልዕክት መግቢያ ሲያገናኝ ብቻ ነው።",
  },
  alRealSent: { en: "Sent by SMS and phone call.", am: "በጽሑፍ መልዕክት እና በስልክ ጥሪ ተልኳል።" },
  alAck: { en: "A responder has seen your alert.", am: "ምላሽ ሰጪ ማንቂያዎን አይቷል።" },
  alWaiting: { en: "Waiting for a responder to confirm…", am: "ምላሽ ሰጪ እስኪያረጋግጥ በመጠበቅ ላይ…" },
  alSafe: { en: "I'm safe — cancel alert", am: "ደህና ነኝ — ማንቂያውን ሰርዝ" },
  alCancelled: { en: "Marked as safe. A cancellation message was sent.", am: "ደህና እንደሆኑ ተመዝግቧል። የስረዛ መልዕክት ተልኳል።" },
  alAnother: { en: "Say another word", am: "ሌላ ቃል ይናገሩ" },

  // account, trusted people, location
  regContacts: { en: "2. Your trusted people", am: "2. የሚያምኗቸው ሰዎች" },
  regContactsHint: { en: "Add up to 6 relatives or friends. Every alert you raise is also sent to them by text message. At least 1 is needed.", am: "እስከ 6 ዘመድ ወይም ጓደኛ ያክሉ። የሚልኩት እያንዳንዱ ማንቂያ በጽሑፍ መልዕክት ለእነሱም ይላካል። ቢያንስ 1 ያስፈልጋል።" },
  ctName: { en: "Name", am: "ስም" },
  ctRelation: { en: "Relation (e.g. sister)", am: "ዝምድና (ለምሳሌ እህት)" },
  ctPhone: { en: "Phone (demo — use a fake number)", am: "ስልክ (ማሳያ — ሐሰተኛ ቁጥር ይጠቀሙ)" },
  ctAdd: { en: "Add another person", am: "ሌላ ሰው ያክሉ" },
  ctRemove: { en: "Remove", am: "አስወግድ" },
  ctNeedOne: { en: "Add at least 1 person with a name and a phone number.", am: "ቢያንስ 1 ሰው ከስምና ከስልክ ቁጥር ጋር ያክሉ።" },
  ctCount: { en: "{n} of 6 added", am: "ከ6 {n} ተጨምሯል" },
  locTitle: { en: "Share my location in alerts", am: "በማንቂያ ውስጥ ቦታዬን አጋራ" },
  locHint: { en: "When you raise an alert, your phone's position is added so the nearest response desk is alerted. It is read only at that moment.", am: "ማንቂያ ሲልኩ በአቅራቢያዎ ያለው የምላሽ ዴስክ እንዲደርሰው የስልክዎ ቦታ ይጨመራል። የሚነበበው በዚያ ቅጽበት ብቻ ነው።" },
  locAllow: { en: "Allow location", am: "ቦታን ፍቀድ" },
  locOk: { en: "Location allowed", am: "ቦታ ተፈቅዷል" },
  locDenied: { en: "Location is blocked on this phone — alerts will use your region instead.", am: "በዚህ ስልክ ቦታ ታግዷል — ማንቂያዎች በምትኩ ክልልዎን ይጠቀማሉ።" },
  acct: { en: "My account", am: "የእኔ መለያ" },
  signedIn: { en: "Signed in on this phone. You stay signed in until you sign out.", am: "በዚህ ስልክ ገብተዋል። እስኪወጡ ድረስ እንደገቡ ይቆያሉ።" },
  signOut: { en: "Sign out of this phone", am: "ከዚህ ስልክ ውጣ" },
  signOutConfirm: { en: "Sign out of Bina on this phone? Your safety words and trusted people will be removed from this phone. You can sign up again at any time.", am: "ከዚህ ስልክ ከቢና ይውጡ? የደህንነት ቃላትዎ እና የሚያምኗቸው ሰዎች ከዚህ ስልክ ይወገዳሉ። በማንኛውም ጊዜ እንደገና መመዝገብ ይችላሉ።" },
  signedOut: { en: "Signed out. Nothing of your account is left on this phone.", am: "ወጥተዋል። ከመለያዎ ምንም በዚህ ስልክ አልቀረም።" },
  hello: { en: "Hello, {name}", am: "ሰላም፣ {name}" },
  edit: { en: "Edit", am: "አስተካክል" },
  save: { en: "Save", am: "አስቀምጥ" },
  acctWords: { en: "Safety words", am: "የደህንነት ቃላት" },
  alAlsoContacts: { en: "Also sent to", am: "በተጨማሪ የተላከላቸው" },
  alLocating: { en: "Adding your location…", am: "ቦታዎን በመጨመር ላይ…" },
  alLocated: { en: "Your location was sent. Nearest desk:", am: "ቦታዎ ተልኳል። በቅርብ ያለው ዴስክ፦" },
  alNoLoc: { en: "Exact location not available — your registered region was sent.", am: "ትክክለኛ ቦታ አልተገኘም — የተመዘገበው ክልልዎ ተልኳል።" },
  alLive: { en: "Live location is on: if you move, responders and your people get your new position (for 10 minutes).", am: "ቀጥታ ቦታ በርቷል፦ ከተንቀሳቀሱ ምላሽ ሰጪዎች እና ሰዎችዎ አዲሱን ቦታዎን ያገኛሉ (ለ10 ደቂቃ)።" },
  alLiveUpd: { en: "Location updates sent", am: "የተላኩ የቦታ ማሻሻያዎች" },
  alNational: { en: "You seem to be outside the regional desks — the national desk was alerted with your exact position.", am: "ከክልላዊ ዴስኮች ውጭ ያሉ ይመስላል — ብሔራዊ ዴስኩ በትክክለኛ ቦታዎ ተነግሮታል።" },

  // learn
  learnIntro: {
    en: "Gender-based violence (GBV) is harm done to someone because of their gender. It is never your fault.",
    am: "ጾታን መሰረት ያደረገ ጥቃት ማለት በአንድ ሰው ላይ በጾታው ምክንያት የሚደርስ ጉዳት ነው። በፍጹም የእርስዎ ጥፋት አይደለም።",
  },
  formsTitle: { en: "Forms of abuse", am: "የጥቃት ዓይነቶች" },
  signsTitle: { en: "Warning signs", am: "የማስጠንቀቂያ ምልክቶች" },
  rightsTitle: { en: "Things that are true", am: "እውነት የሆኑ ነገሮች" },

  // privacy
  pv1t: { en: "No name or address required", am: "ስም ወይም አድራሻ አያስፈልግም" },
  pv1: { en: "You get a case reference and PIN instead of an account.", am: "ከመለያ ይልቅ የጉዳይ መለያ ቁጥር እና ሚስጥር ቁጥር ያገኛሉ።" },
  pv2t: { en: "Shared only with your consent", am: "በእርስዎ ፈቃድ ብቻ ይጋራል" },
  pv2: { en: "Organisations only see a request after you agree, and only the fields shown to you.", am: "ድርጅቶች ጥያቄውን የሚያዩት እርስዎ ከተስማሙ በኋላ ብቻ ነው፣ የታየዎትን መረጃ ብቻ።" },
  pv3t: { en: "Never sold, never advertised against", am: "ፈጽሞ አይሸጥም፣ ለማስታወቂያ አይውልም" },
  pv3: { en: "Survivor data is never monetised. Organisations pay for tools, not for data.", am: "የተጎጂዎች መረጃ ለገቢ ማስገኛ አይውልም። ድርጅቶች የሚከፍሉት ለመሳሪያዎቹ እንጂ ለመረጃ አይደለም።" },
  pv4t: { en: "Demo limitations", am: "የማሳያው ገደቦች" },
  pv4: {
    en: "In this demo, data is kept only in this browser's local storage and is not encrypted. Anyone using this device could see it. A real deployment needs encrypted servers, audited access and a data-protection review.",
    am: "በዚህ ማሳያ ውስጥ መረጃው በዚህ አሳሽ ውስጥ ብቻ ይቀመጣል፤ አልተመሰጠረም። ይህን መሳሪያ የሚጠቀም ማንኛውም ሰው ሊያየው ይችላል። ትክክለኛ ስራ ላይ ሲውል የተመሰጠረ ሰርቨር፣ ቁጥጥር የሚደረግበት መዳረሻ እና የመረጃ ጥበቃ ግምገማ ያስፈልገዋል።",
  },
  pv5t: { en: "Browser history", am: "የአሳሽ ታሪክ" },
  pv5: {
    en: "If someone may check your phone, use a private/incognito window and use Quick exit. Quick exit does not erase your history.",
    am: "አንድ ሰው ስልክዎን ሊመለከት ከቻለ የግል/ኢንኮግኒቶ መስኮት ይጠቀሙ እና “በፍጥነት ውጣ”ን ይጠቀሙ። “በፍጥነት ውጣ” ታሪክዎን አያጠፋም።",
  },
  deleteDemo: { en: "Delete all demo data on this device", am: "በዚህ መሳሪያ ያለውን ሁሉንም የማሳያ መረጃ ሰርዝ" },
  deleteDemoConfirm: { en: "Delete all Bina demo data stored in this browser?", am: "በዚህ አሳሽ ውስጥ የተቀመጠውን የቢና የማሳያ መረጃ በሙሉ ይሰረዝ?" },
  deletedAll: { en: "All demo data deleted.", am: "ሁሉም የማሳያ መረጃ ተሰርዟል።" },

  // assistant
  asTitle: { en: "Support assistant", am: "የድጋፍ ረዳት" },
  asIntro: {
    en: "Hello. I can explain types of abuse and the support available, and help you think about what you might want. I can't investigate, diagnose or promise protection — and I'm not a counsellor. What would help?",
    am: "ሰላም። ስለ ጥቃት ዓይነቶች እና ስላለው ድጋፍ ማስረዳት፣ እንዲሁም ምን ሊፈልጉ እንደሚችሉ እንዲያስቡ ማገዝ እችላለሁ። ጉዳይ መመርመር፣ ምርመራ መስጠት ወይም ጥበቃ ቃል መግባት አልችልም — አማካሪም አይደለሁም። ምን ይረዳዎታል?",
  },
  asPlaceholder: { en: "Type your question…", am: "ጥያቄዎን ይጻፉ…" },
  asSend: { en: "Send", am: "ላክ" },
  asModeAi: { en: "AI responses (server-side)", am: "የAI ምላሾች (በሰርቨር)" },
  asModeMock: { en: "Offline mode: pre-written responses", am: "ከመስመር ውጭ፦ አስቀድመው የተዘጋጁ ምላሾች" },
  asDisclaimer: {
    en: "Automated information, not counselling. It does not report anything or contact anyone.",
    am: "ራስ-ሰር መረጃ ነው፣ የምክር አገልግሎት አይደለም። ምንም ነገር አያሳውቅም፣ ማንንም አያገኝም።",
  },
  asDanger: { en: "If you are in danger now", am: "አሁን አደጋ ላይ ከሆኑ" },
  asClear: { en: "Clear conversation", am: "ውይይቱን አጥፋ" },
  asThinking: { en: "Writing…", am: "እየጻፈ ነው…" },
} as const;

export type Key = keyof typeof dict;

type Ctx = {
  /** Content language (en | am) — for long-form content that is not yet in Afaan Oromo / Tigrinya. */
  lang: ContentLang;
  /** Interface language chosen by the user. */
  uiLang: Lang;
  setLang: (l: Lang) => void;
  t: (k: Key) => string;
  /** Pick from a {en, am, om?, ti?} label set. */
  tr: (l: Labels) => string;
};
const fallback: Ctx = { lang: "en", uiLang: "en", setLang: () => {}, t: (k) => dict[k].en, tr: (l) => l.en };
const LangCtx = createContext<Ctx>(fallback);

const isLang = (v: unknown): v is Lang => v === "en" || v === "am" || v === "om" || v === "ti";

export function LangProvider({ children }: { children: ReactNode }) {
  const [uiLang, setLang] = useState<Lang>(() => {
    const v = localStorage.getItem("sera.lang");
    return isLang(v) ? v : "en";
  });
  useEffect(() => {
    localStorage.setItem("sera.lang", uiLang);
    document.documentElement.lang = uiLang;
  }, [uiLang]);
  const lang: ContentLang = uiLang === "am" ? "am" : "en";
  const t = (k: Key) => (uiLang === "om" || uiLang === "ti" ? EXTRA[uiLang][k] ?? dict[k].en : dict[k][uiLang]);
  const tr = (l: Labels) => l[uiLang] ?? (uiLang === "am" ? l.am : l.en);
  return <LangCtx.Provider value={{ lang, uiLang, setLang, t, tr }}>{children}</LangCtx.Provider>;
}

export const useLang = () => useContext(LangCtx);
