import { Coach, type Step } from "./Tour";

/**
 * Arrow guides for registration: one short guide per screen, each shown once
 * per device. Wording is plain and reassuring (no real name needed, nothing is
 * sent until she chooses).
 */
const GUIDES: Record<"welcome" | "about" | "people" | "word" | "done", Step[]> = {
  welcome: [
    {
      sel: ['[data-tour="langs"]'],
      title: { en: "Choose your language", am: "ቋንቋሽን ምረጪ", om: "Afaan kee filadhu", ti: "ቋንቋኺ ምረጺ" },
      body: {
        en: "Tap the language you are most comfortable with. You can change it later.",
        am: "በቀላሉ የምትረጂውን ቋንቋ ተጫኚ። በኋላ መቀየር ትችያለሽ።",
        om: "Afaan siif tolu tuqi. Booda jijjiiruu dandeessa.",
        ti: "ዝቐለለኪ ቋንቋ ጠውቒ። ደሓር ክትቅይርዮ ትኽእሊ ኢኺ።",
      },
    },
    {
      sel: ['[data-testid="welcome-register"]'],
      title: { en: "Sign up in 2 minutes", am: "በ2 ደቂቃ ተመዝገቢ", om: "Daqiiqaa 2 keessatti galmaa'i", ti: "ብ2 ደቒቕ ተመዝገቢ" },
      body: {
        en: "Tap here to add your trusted people and record your secret words. No real name or password needed.",
        am: "የምታምኛቸውን ሰዎች ለመጨመር እና ሚስጥራዊ ቃላትሽን ለመቅዳት እዚህ ተጫኚ። እውነተኛ ስም ወይም የይለፍ ቃል አያስፈልግም።",
        om: "Namoota amanattu dabaluu fi jechoota kee iccitii waraabuuf as tuqi. Maqaan dhugaa ykn jecha icciitii hin barbaachisu.",
        ti: "ንእተኣምንዮም ሰባት ንምውሳኽን ምስጢራዊ ቃላትኪ ንምቕዳሕን ኣብዚ ጠውቒ። ናይ ሓቂ ስም ወይ ፓስዎርድ ኣየድልን።",
      },
    },
    {
      sel: ['[data-testid="welcome-skip"]'],
      title: { en: "Or look around first", am: "ወይም መጀመሪያ ተመልከቺ", om: "Ykn dura ilaali", ti: "ወይ ቅድም ርኣዪ" },
      body: {
        en: "Not ready? Skip for now. You can still ask for help and sign up later.",
        am: "ዝግጁ አይደለሽም? ለአሁን ዝለዪው። አሁንም እርዳታ መጠየቅ እና በኋላ መመዝገብ ትችያለሽ።",
        om: "Qophii miti? Amma irra darbi. Ammas gargaarsa gaafachuu fi booda galmaa'uu dandeessa.",
        ti: "ድሉው ኣይኮንክን? ሕጂ ሕለፍዮ። ሕጂ'ውን ሓገዝ ክትሓቲ ደሓር ድማ ክትምዝገቢ ትኽእሊ ኢኺ።",
      },
    },
  ],
  about: [
    {
      sel: ['[data-testid="reg-alias"]'],
      title: { en: "A nickname is enough", am: "ቅጽል ስም በቂ ነው", om: "Maqaan masoo gahaadha", ti: "ሳጓ ይኣኽል" },
      body: {
        en: "Type any name you like. Your trusted people will see it in the alert, so pick one they know.",
        am: "የምትፈልጊውን ማንኛውንም ስም ጻፊ። የምታምኛቸው ሰዎች በማንቂያው ላይ ያዩታል፣ ስለዚህ የሚያውቁትን ምረጪ።",
        om: "Maqaa barbaadde kamiyyuu barreessi. Namoonni ati amantu akeekkachiisa keessatti ni argu, kanaaf kan isaan beekan filadhu.",
        ti: "ዝደለኽዮ ስም ጽሓፊ። እቶም እትኣምንዮም ሰባት ኣብ መጠንቀቕታ ክርእይዎ እዮም፡ ስለዚ ዝፈልጥዎ ምረጺ።",
      },
    },
    {
      sel: ['[data-testid="reg-region"]'],
      title: { en: "Your region", am: "ክልልሽ", om: "Naannoo kee", ti: "ክልልኪ" },
      body: {
        en: "This helps Bina find the nearest help desk if you don't share your exact location.",
        am: "ትክክለኛ አካባቢሽን ካላጋራሽ ቢና ቅርብ የሆነውን የእርዳታ ቢሮ እንዲያገኝ ይረዳል።",
        om: "Yoo bakka kee sirrii hin qoodne, Bina iddoo gargaarsaa dhihoo akka argatu gargaara.",
        ti: "ልክዕ ቦታኺ እንተ ዘይኣካፈልኪ ቢና ዝቐረበ ቤት ጽሕፈት ሓገዝ ንኽረክብ ይሕግዝ።",
      },
    },
    {
      sel: ['[data-testid="next"]'],
      title: { en: "Then continue", am: "ከዚያ ቀጥዪ", om: "Itti fufi", ti: "ድሕሪኡ ቀጽሊ" },
      body: {
        en: "Tap here to go to the next step: your trusted people.",
        am: "ወደ ቀጣዩ ደረጃ ለመሄድ እዚህ ተጫኚ፦ የምታምኛቸው ሰዎች።",
        om: "Gara tarkaanfii itti aanuutti deemuuf as tuqi: namoota ati amantu.",
        ti: "ናብ ዝቕጽል ደረጃ ንምኻድ ኣብዚ ጠውቒ፦ እትኣምንዮም ሰባት።",
      },
    },
  ],
  people: [
    {
      sel: ['[data-testid="ct-name-0"]'],
      title: { en: "Add someone you trust", am: "የምታምኚውን ሰው ጨምሪ", om: "Nama amantu dabali", ti: "እትኣምንዮ ሰብ ወስኺ" },
      body: {
        en: "Write their name and phone number. If you are in danger, they get an SMS with your location.",
        am: "ስማቸውን እና ስልክ ቁጥራቸውን ጻፊ። አደጋ ላይ ከሆንሽ አካባቢሽን የያዘ ኤስኤምኤስ ይደርሳቸዋል።",
        om: "Maqaa fi lakkoofsa bilbilaa isaanii barreessi. Yoo balaa keessa jirte, bakka kee kan qabu SMS ni argatu.",
        ti: "ስሞምን ቁጽሪ ስልኮምን ጽሓፊ። ኣብ ሓደጋ እንተ ሃሊኺ ቦታኺ ዝሓዘ ኤስኤምኤስ ይበጽሖም።",
      },
    },
    {
      sel: ['[data-testid="ct-add"]'],
      title: { en: "Up to 6 people", am: "እስከ 6 ሰዎች", om: "Hanga nama 6", ti: "ክሳብ 6 ሰባት" },
      body: {
        en: "Tap here to add more people: a sister, a friend, a neighbour.",
        am: "ተጨማሪ ሰዎችን ለመጨመር እዚህ ተጫኚ፦ እህት፣ ጓደኛ፣ ጎረቤት።",
        om: "Namoota dabalataa dabaluuf as tuqi: obboleettii, hiriyaa, ollaa.",
        ti: "ተወሰኽቲ ሰባት ንምውሳኽ ኣብዚ ጠውቒ፦ ሓፍቲ፡ ዓርኪ፡ ጎረቤት።",
      },
    },
    {
      sel: ['[data-testid="loc-allow"]'],
      title: { en: "Allow your location", am: "አካባቢሽን ፍቀጂ", om: "Bakka kee eeyyami", ti: "ቦታኺ ፍቐዲ" },
      body: {
        en: "So help can find you fast. Your location is only sent when you raise an alert.",
        am: "እርዳታ በፍጥነት እንዲያገኝሽ። አካባቢሽ የሚላከው ማንቂያ ስትልኪ ብቻ ነው።",
        om: "Gargaarsi dafee akka si argatuuf. Bakki kee kan ergamu yeroo akeekkachiisa ergitu qofa.",
        ti: "ሓገዝ ቀልጢፉ ንኽረኽበኪ። ቦታኺ ዝለኣኽ መጠንቀቕታ ምስ እትልእኺ ጥራይ እዩ።",
      },
    },
  ],
  word: [
    {
      sel: ['[data-testid="word-target"]'],
      title: { en: "Your secret word", am: "ሚስጥራዊ ቃልሽ", om: "Jecha kee iccitii", ti: "ምስጢራዊ ቃልኪ" },
      body: {
        en: "Pick a short word only you would say, for example a name or a fruit. Each word calls a different kind of help.",
        am: "አንቺ ብቻ የምትይውን አጭር ቃል ምረጪ፣ ለምሳሌ ስም ወይም የፍራፍሬ ስም። እያንዳንዱ ቃል የተለየ እርዳታ ይጠራል።",
        om: "Jecha gabaabaa ati qofti jettu filadhu, fakkeenyaaf maqaa ykn muduraa. Jechi tokkoon tokkoon gargaarsa adda addaa waama.",
        ti: "ንስኺ ጥራይ እትብልዮ ሓጺር ቃል ምረጺ፡ ንኣብነት ስም ወይ ፍረ። ነፍሲ ወከፍ ቃል ዝተፈልየ ሓገዝ ይጽውዕ።",
      },
    },
    {
      sel: ['[data-testid="rec-word"]'],
      title: { en: "Tap and say it 2 times", am: "ተጫኚና 2 ጊዜ ተናገሪ", om: "Tuqiitii al 2 dubbadhu", ti: "ጠውቂ እሞ 2 ግዜ በሊ" },
      body: {
        en: "Tap the microphone, say your word clearly, then do it once more. Bina learns your voice on this phone.",
        am: "ማይክሮፎኑን ተጫኚ፣ ቃልሽን በግልጽ ተናገሪ፣ ከዚያ አንድ ጊዜ ድገሚ። ቢና ድምፅሽን በዚህ ስልክ ላይ ይማራል።",
        om: "Maayikiroofoonii tuqi, jecha kee ifatti dubbadhu, achiis al tokko irra deebi'i. Bina sagalee kee bilbila kana irratti barata.",
        ti: "ነቲ ማይክሮፎን ጠውቒ፡ ቃልኪ ብንጹር ተዛረቢ፡ ድሕሪኡ ሓንሳብ ድገሚ። ቢና ድምጽኺ ኣብዚ ስልኪ ይመሃር።",
      },
    },
  ],
  done: [
    {
      sel: ['[data-testid="test-voice"]'],
      title: { en: "Try it safely", am: "በደህና ሞክሪ", om: "Nagaan yaali", ti: "ብውሑስ ፈትኒ" },
      body: {
        en: "Tap and say one of your words. This is only a test: nothing is sent to anyone.",
        am: "ተጫኚና ከቃላትሽ አንዱን ተናገሪ። ይህ ሙከራ ብቻ ነው፤ ለማንም ምንም አይላክም።",
        om: "Tuqiitii jechoota kee keessaa tokko dubbadhu. Kun yaalii qofa: eenyuufuu homtuu hin ergamu.",
        ti: "ጠውቂ እሞ ሓደ ካብ ቃላትኪ ተዛረቢ። እዚ ፈተነ ጥራይ እዩ፤ ንማንም ዋላ ሓንቲ ኣይለኣኽን።",
      },
    },
    {
      sel: ['[data-testid="go-home"]'],
      title: { en: "You are ready", am: "ዝግጁ ነሽ", om: "Qophiidha", ti: "ድልውቲ ኢኺ" },
      body: {
        en: "Go to the home screen. The red microphone there is your alert button.",
        am: "ወደ መነሻ ገጹ ሂጂ። እዚያ ያለው ቀዩ ማይክሮፎን የማንቂያ ቁልፍሽ ነው።",
        om: "Gara fuula jalqabaa deemi. Maayikiroofoonin diimaan achi jiru qabduu akeekkachiisa keeti.",
        ti: "ናብ መበገሲ ገጽ ኪዲ። እቲ ኣብኡ ዘሎ ቀይሕ ማይክሮፎን መጠወቒ መጠንቀቕታኺ እዩ።",
      },
    },
  ],
};

/** Arrow guide for one registration screen, shown once per device. */
export default function RegGuide({ screen }: { screen: keyof typeof GUIDES }) {
  return <Coach key={screen} storageKey={`sera.tour.reg.${screen}`} steps={GUIDES[screen]} />;
}
