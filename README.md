# Bina — Ethiopia GBV Support & Referral Platform (MVP)

Bina is a survivor-centred access and referral platform for women and girls in Ethiopia, including rural women who only have a basic phone. Survivors find support, ask for help with their consent, and follow progress using a private case reference. Partner organisations coordinate referrals in **Bina Connect**, which is the part they pay for.

> **Demonstration only.** All data is synthetic, all organisations are fictional, and the USSD, SMS and calls are simulated. Do not enter real personal information.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:5173. You need Node 18 or later.

**Optional AI.** Copy `.env.example` to `.env`, set `ANTHROPIC_API_KEY`, and restart `npm run dev`. The key is read only by the dev server (`server/llm.ts`) and is never sent to the browser. Without a key, the Support Assistant uses pre-written responses and *Ask Bina* shows the best matching help passage, so the demo works offline.

**Languages.** The survivor app has Amharic, Afaan Oromoo, Tigrinya (ትግርኛ) and English. Use the language button at the top of any page, or the 4 big buttons on the welcome screen. All buttons, forms, voice registration, alerts screens and the Ask Bina chat interface are translated, and Ask Bina answers in all 4 languages, including its offline answers (all 29 help articles are in `src/lib/kb-docs.ts` in 4 languages). Longer Learn articles and the USSD menus are still English/Amharic only, and Oromo/Tigrinya users see them in English. With an API key, the AI answers in the user's language. The Oromo and Tigrinya text (`src/lib/i18n-extra.ts`) is a first draft and must be reviewed by native-speaking GBV practitioners before real use.

**Two separate dashboards.** Bina Connect has a **Web dashboard** (`/connect/web`) for requests from the website/app, which also shows the voice emergency alerts, and a **USSD dashboard** (`/connect/ussd`) for requests from basic phones. Both use the same layout and style and the same sign-in. Switch between them with the Web / USSD toggle at the top of either dashboard, or from the demo bar.

## Demo credentials

| Where | Value |
|---|---|
| Bina Connect access code | `BINA-DEMO` (any organisation in the list, or "Bina Coordinator — all partners") |
| Seeded synthetic referrals | `SR-DEMO-01` … `SR-DEMO-08`, PIN `0000` |
| USSD short code (fictional) | `*2462#` (spells B-I-N-A on a keypad) |

## Judge walkthrough (about 2 minutes)

1. **Survivor portal** (`/`): on first launch a welcome screen offers to register voice safety words. Tap *Skip for now* for this walkthrough. Switch to **አማርኛ** and back, then tap **I need help**.
2. Choose **Legal support** and **Safe accommodation**, then Continue.
3. Pick a region, for example Amhara. The general area is optional and there is no name field. Choose *As soon as possible*, then Continue.
4. Review who will receive the request and which fields they will see. Tick consent, then tap **Share my request**.
5. Note the **case reference** (for example `SR-4M89-66`) and the **PIN**.
6. Open **Web dashboard** from the top demo bar. Sign in as *Meskerem Legal Aid Organization* with `BINA-DEMO`. The new referral is at the top, marked **NEW** and **Urgent**.
7. Open it and click **Mark as "Contact attempted"**. Then add a note, tick *Show this note to the survivor*, and click **Mark as "Support arranged"**.
8. Go back to the **Survivor portal** and open **Check my request**. Enter the reference and PIN. Legal support now shows *Support arranged* with the note. Safe accommodation is still *Received*, because the shelter has not acted yet.

Tip: open the portal and the dashboard in two browser tabs. Status changes appear in the other tab immediately.

**Voice safety words and emergency alerts** (`/voice-setup`, also linked from *In danger right now?*):
1. **Create an account** (*Create my account* on the first screen). Step 1: a nickname (not a real name), region, general area and alert language. Step 2: **1 to 6 trusted people** (relatives or friends: name, relation, phone) and *Share my location in alerts*. Steps 3–5: record 3 secret words, 2 times each, and choose what each means: Police 991, Ambulance 907, Fire & emergency 939, or My trusted people.
2. **Stays signed in.** Like a mail app, she signs up once per phone. After that the header shows her initial; tap it to open **My account** (`/account`), where she can edit her trusted people, turn location on or off, change her words, or **Sign out of this phone** (which deletes the account from the device).
3. **In danger.** On the home screen, tap the red **microphone** on the *In danger right now?* card. When she says a safety word, an alert is sent **immediately**: a text plus a spoken voice message saying who, what help, where, when, and a reference. Bina then reads her GPS position, picks the **nearest regional response desk** (19 fictional demo desks, for example Adama, Bahir Dar, Mekelle; the national desk if she is out of range or location is off), and adds the area, exact coordinates (±metres) and a map link. All her trusted people get the same text. **Live location:** for 10 minutes while the alert is open, if her GPS gets much more exact or she moves more than 100 m, a location update goes to the desk and her people (at most every 30 s); the dashboard shows a *Live location* badge. It stops when she taps *I'm safe*. Words it doesn't recognise send nothing.
4. **Responder.** The alert appears live in Bina Connect under **Emergency alerts**. The Coordinator sees all alerts; the One-Stop Centre sees ambulance alerts. The responder can play the voice message and click **Acknowledge**, and the survivor's screen then shows "A responder has seen your alert".
5. **False alarm.** *I'm safe — cancel alert* sends a cancellation follow-up (to the desk and her trusted people) and marks the alert in the dashboard.

Recognition runs on the device: only voice features are stored, never audio, so it works in Amharic and without internet. Real SMS and voice calls are sent only if you configure Twilio in `.env` (see `.env.example`). Responder numbers come from the server config, so the app never texts 991, 907 or 939 directly. Texts to trusted people are sent for real only if `ALERT_ALLOW_TRUSTED=1` is also set; otherwise they are simulated. Location is read only at the moment of an alert, and browsers allow it only on HTTPS or localhost.

If *Test a word* says "Not recognised", it shows the closest word it heard. Speak after "Speak now" appears, at a normal volume, the same way you registered. Each successful test is added as an extra sample, so recognition improves with use.

**Ask Bina (RAG help chatbot)**: on the home page, tap the **Ask Bina** button in the bottom-right corner and ask anything about the app, in English, Amharic, Afaan Oromoo or Tigrinya. It answers in the language chosen at the top. Examples: "How do the voice safety words work?", "Is it free?", "Where is sign out?", "ፖሊስ ቁጥር ስንት ነው?".
- **Retrieve:** a BM25 search over Bina's own 4-language knowledge base (`src/lib/kb-docs.ts`, 29 short documents; search in `src/lib/kb.ts`). It handles Amharic word parts and short follow-ups such as "and how do I cancel it?".
- **Generate:** when an API key is set, `/api/ask` gives Claude only the retrieved passages. Claude answers in 2–5 sentences and cites its sources, which appear as tappable chips. Without a key, the matching passage is shown directly.
- **Off-topic:** questions the documentation doesn't cover get "I don't have information about that"; it never invents an answer. If the message sounds like danger, a red 991 / 907 banner comes first.

**Report what happened** (`/report`, the second big button on the home screen). For something that already happened, in 4 short steps: what happened (8 kinds, for example harassment, sexual violence, violence at home, forced marriage), whether it is still happening (if yes, a red link to the voice alert), when and where (region and area prefilled from her account; optional **exact GPS location**), and who gets it: the fictional **Women & Children Protection Unit (police)** and/or **Women & Social Affairs Office**, plus optional health, legal, shelter or emotional support. Nothing is sent without consent. She gets a reference and PIN, and the report appears in the Web dashboard for the offices she chose, with the incident details and a map link. On a basic phone: `*2462#` then `7`.

**Area safety notices (repeat incidents).** When 3 or more reports of the same kind come from the same place within 30 days, Bina raises an anonymous notice ("Bina safety notice: 3 women have reported harassment around Adama…, avoid going there alone…, Police 991"). It goes to the women registered in that region who keep notices on (a card on their home screen, and SMS if they gave a number in *My account*). The notice never contains anything about who reported. The place is the nearest town from the GPS if given, otherwise the first word of the area she typed, otherwise the whole region. In the Web dashboard, the Coordinator, police unit and women's affairs office see an **Area safety notices** panel with the repeat reports and every notice sent. Notices are sent automatically by default; untick *Send automatically* to approve each one. Demo: two synthetic harassment reports near Adama are seeded, so one more report there (try it with location near Adama, or area "Adama", region Oromia) triggers a notice. Recipient counts are synthetic; real SMS needs Twilio plus `WARN_SEND=1` and `WARN_TO` in `.env`.

**Basic phone** (`/ussd`): dial `*2462#`, then enter `1`, then `13` (legal + shelter), then a region, an urgency, and `1` to consent. You get a reference and PIN, and the request appears in the **USSD dashboard** (not the Web dashboard). Switch the network to **Offline** to see the offline information screen.

## Project structure

```
sera-link/
├── index.html
├── vite.config.ts           # Vite + React + Tailwind v4; mounts the server APIs
├── server/
│   ├── llm.ts               # Shared Claude call (server-side key) + JSON helpers
│   ├── assistant.ts         # Server-side /api/assistant (AI if key set, else mock signal)
│   ├── ask.ts               # Server-side /api/ask — Ask Bina RAG (retrieve → Claude answers from docs)
│   └── alert.ts             # Server-side /api/alert (Twilio SMS + voice call if configured)
├── src/
│   ├── main.tsx, App.tsx    # Router + language provider
│   ├── index.css            # Theme: light pink + ink, glass panels, neo-brutalist borders, chunky buttons
│   ├── lib/
│   │   ├── data.ts          # Services, statuses, fictional providers, regions, emergency numbers
│   │   ├── store.ts         # Referral "backend": localStorage + live cross-tab sync
│   │   ├── i18n.tsx         # English / Amharic survivor-facing strings + language switching
│   │   ├── i18n-extra.ts    # Afaan Oromoo + Tigrinya strings (first draft, needs review)
│   │   ├── alerts.ts        # Emergency alerts: message composer, live store, delivery, live location
│   │   ├── location.ts      # GPS fix / watch, nearest of 19 fictional regional desks
│   │   ├── warnings.ts      # Repeat-incident detection + anonymous area safety notices
│   │   ├── report-text.ts   # "Report what happened" + notices text in 4 languages
│   │   ├── voice.ts         # On-device voice safety words (MFCC + DTW matching)
│   │   ├── kb.ts            # Ask Bina knowledge base + BM25 retrieval (EN/AM/OM/TI; articles in kb-docs.ts)
│   │   └── content.ts       # Learn content + offline assistant response engine
│   ├── components/          # AskSera (chatbot), DangerCard, VoiceSOS, DemoNav, QuickExit, …
│   └── pages/
│       ├── Home.tsx, RequestHelp.tsx, Status.tsx      # Survivor portal core flow
│       ├── Emergency.tsx, Learn.tsx, Privacy.tsx      # Info, safety, privacy + delete data
│       ├── VoiceSetup.tsx                             # Record & map 3 secret words
│       ├── Report.tsx, Account.tsx                    # Report a past incident; My account (contacts, notices, sign out)
│       ├── Assistant.tsx                              # Support assistant
│       ├── Ussd.tsx                                   # Basic-phone USSD simulation + offline mode
│       ├── Organizations.tsx                          # Business model, pricing, calculator
│       └── connect/Connect.tsx                        # Bina Connect provider dashboard
└── .env.example
```

## Safety and privacy in the MVP

- No name, phone or address fields. Each request gets a random case reference and a 4-digit PIN.
- Consent is required before sharing. A request saved without consent never appears in Bina Connect, and the survivor can share it later or delete it at any time.
- Providers see only the fields the survivor was shown. Notes are internal unless a provider explicitly shares them.
- Quick exit is a red button on every survivor page, and pressing Esc twice does the same. It uses `location.replace` so Back does not return to the site.
- Assistant conversations are kept only in memory. The server never logs message content.
- **Delete demo data** is on the Privacy page and in the dashboard header. **Reset demo** reloads the synthetic referrals.
- No analytics and no third-party fonts or scripts. Pages are served with `noindex` and `no-referrer`.

## What is simulated, and what needs real-world partnerships

| Area | In this MVP | Needed for real deployment |
|---|---|---|
| Data storage | Browser localStorage, unencrypted, single device | Encrypted hosted backend, access control, audit logs, retention policy, review against Ethiopia's Personal Data Protection Proclamation |
| Provider accounts | One shared demo code | Individual accounts, 2FA, role-based access, partner onboarding and vetting |
| Providers | 4 fictional organisations | MoUs with vetted legal aid, One-Stop Centres, shelters and psychosocial partners, plus a service directory per region |
| USSD | On-screen phone simulation, fictional `*2462#` | Short code licence through a mobile network operator or aggregator, zero-rating, session-timeout design |
| SMS / calls | None. "Safe contact" is only a recorded preference | SMS gateway and safe-call protocols designed with GBV case workers |
| Emergency numbers | Widely published national lines (991, 907, 939) | Verification with local partners and regional hotlines |
| Voice safety words / alerts | On-device matching of her own recordings. Instant alert to the Bina Connect screen; real SMS and voice calls only with a configured Twilio account | Field testing with real voices and noisy environments, a false-alarm policy and a 24/7 responder desk agreed with police and health partners, a local SMS or voice provider, Amharic voice messages (Twilio's speech is English), GPS location with consent, and a native Android build so it can listen from the lock screen |
| Police / dispatch | None, and none is claimed | Only through survivor-led, partner-agreed pathways |
| AI assistant | Pre-written responses, or Claude through a server-side key | Safety evaluation, Amharic quality review, escalation design, monitoring |
| Amharic | First-draft translation | Review by native-speaking GBV practitioners; Afaan Oromo, Tigrinya and Somali next |

## 3-minute pitch script

**0:00 – The problem (25s).** "In Ethiopia, many women facing violence don't know what help exists, or can't reach it safely. Many live in rural areas with a basic phone and no internet. Services that do exist (legal aid, One-Stop Centres, shelters, counsellors) often can't see or follow up on referrals. Bina connects the two sides."

**0:25 – The survivor (60s).** *(Phone-sized portal.)* "She opens Bina in Amharic. There's a quick-exit button on every page. She taps *I need help* and chooses legal support and a safe place to stay. We ask only for a region; there's no name and no address. Before anything is shared, she sees exactly which organisations will receive her request and what they will see. She consents. She gets a private case reference and PIN instead of an account."

**1:25 – The provider (40s).** *(Switch to Bina Connect.)* "This is Bina Connect, used by the legal aid organisation. Her request has just arrived: urgent, Amhara region, consent recorded. The caseworker marks *Contact attempted*, then *Support arranged*, and adds a note the survivor can read."

**2:05 – Closing the loop (20s).** *(Back to the portal, Check my request.)* "She enters her reference and sees *Support arranged* with the message. The shelter request is still *Received*, so she knows where each referral stands."

**2:25 – Reach and model (30s).** *(USSD screen, then the Organizations page.)* "No smartphone? The same flow runs on a basic-phone USSD menu, and offline mode still shows safety information. The service stays free for survivors. Revenue comes from NGOs, shelters and institutions that subscribe to Bina Connect, from ETB 3,000 a month (illustrative), and from deployment, training and donor-sponsored seats. We never sell or advertise against survivor data. Survivors control who sees their request, and providers get a referral queue they can track."

**2:55 – Ask.** "We're looking for pilot partners in one region."
