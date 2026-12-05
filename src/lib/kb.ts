/**
 * Bina knowledge base + retriever (the "R" in RAG).
 *
 * Pure TypeScript with no browser APIs, so the same index runs in the browser
 * (offline answers) and on the server (context for the AI model).
 */

import { DOCS, type Doc, type DocLang } from "./kb-docs";

export { DOCS };
export type { Doc, DocLang };
export type Lang = DocLang;

// ---------------- retrieval: BM25 with Ethiopic sub-word grams ----------------

const STOP = new Set(
  ("a an the is are was were be to of in on for and or i me my you your it this that do does how what can with at by from as if so not no yes there their they we our will would should could about any " +
    // Afaan Oromo function words
    "akkamitti akkamittan maal maaliif eenyu eessa yoom kan fi ykn yoo ani koo kiyya isin keessan na naaf jira dha hin moo akka irratti keessa danda danda'a barbaada barbaadu").split(" "),
);
const ETHIOPIC = /[ሀ-፿]/;
// Very common Amharic words that carry no topic (I need, is, how, what, who, and, my…).
const STOP_AM = new Set(
  ("እፈልጋለሁ እፈልጋለው ፈልጌ ነው ናቸው ነኝ ነሽ እንዴት ምን ምንድን ማን ስንት የት መቼ እና ወይም ግን ይህ ያ እኔ እኔን የእኔ አለ አለኝ የለም ውስጥ ላይ ጋር ለ ከ ወደ በ ይችላል እችላለሁ ብዬ " +
    // Tigrinya function words
    "የድልየኒ ብኸመይ ከመይ እንታይ ኣበይ መዓስ እዩ እያ እየ ኣሎ ኣለዉ ናይ ኣብ ካብ ምስ ድዩ ዲዩ እንተ ከም ይኽእል").split(" "),
);

export function tokenize(s: string): string[] {
  const out: string[] = [];
  for (const raw of s.toLowerCase().split(/[^\p{L}\p{N}]+/u)) {
    if (!raw) continue;
    if (ETHIOPIC.test(raw)) {
      if (STOP_AM.has(raw)) continue;
      // Amharic attaches prefixes/suffixes to words — index 2- and 3-character pieces too.
      out.push(raw);
      for (const n of [2, 3]) for (let i = 0; i + n <= raw.length; i++) out.push(`#${raw.slice(i, i + n)}`);
    } else {
      if (STOP.has(raw) || raw.length < 2) continue;
      // Keep the word itself and a light stem, so "raped" matches "rape" and "words" matches "word".
      out.push(raw);
      const stem = raw.length > 4 ? raw.replace(/(ing|ed|es|s)$/, "") : raw;
      if (stem !== raw && stem.length > 2) out.push(stem);
      if (raw.endsWith("ed") && raw.length > 4) out.push(raw.slice(0, -1)); // raped -> rape, used -> use
    }
  }
  return out;
}

interface Indexed {
  doc: Doc;
  tf: Map<string, number>;
  len: number;
}

const INDEX: Indexed[] = DOCS.map((doc) => {
  // Titles and keywords count double.
  const toks = [
    ...tokenize(Object.values(doc.title).join(" ") + " " + doc.keywords),
    ...tokenize(Object.values(doc.title).join(" ") + " " + doc.keywords),
    ...tokenize(Object.values(doc.text).join(" ")),
  ];
  const tf = new Map<string, number>();
  for (const t of toks) tf.set(t, (tf.get(t) ?? 0) + 1);
  return { doc, tf, len: toks.length };
});
const AVG = INDEX.reduce((a, d) => a + d.len, 0) / INDEX.length;
const DF = new Map<string, number>();
for (const d of INDEX) for (const t of d.tf.keys()) DF.set(t, (DF.get(t) ?? 0) + 1);

export interface Hit {
  doc: Doc;
  score: number;
}

export function search(query: string, k = 3): Hit[] {
  const q = [...new Set(tokenize(query))];
  const N = INDEX.length, k1 = 1.4, b = 0.7;
  return INDEX.map((d) => {
    let score = 0;
    for (const t of q) {
      const f = d.tf.get(t);
      if (!f) continue;
      const idf = Math.log(1 + (N - DF.get(t)! + 0.5) / (DF.get(t)! + 0.5));
      // Sub-word Amharic pieces are weaker evidence than whole words.
      const w = t.startsWith("#") ? 0.35 : 1;
      score += w * idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.len) / AVG)));
    }
    return { doc: d.doc, score };
  })
    .filter((h) => h.score > 0)
    .sort((x, y) => y.score - x.score)
    .slice(0, k);
}

/** Below this, we treat the question as not covered by Bina's documentation. */
export const MIN_SCORE = 2.2;

export function contextFor(hits: Hit[], lang: Lang) {
  return hits.map((h) => `[${h.doc.id}] ${h.doc.title[lang]}\n${h.doc.text[lang]}`).join("\n\n");
}

const FOLLOW_UP = /\b(it|that|this|those|them|there|then|also|and|what about|how about)\b|^(ያ|ይህ|እሱ|እሷ|እሱን|ደግሞ|እና)/i;

/**
 * Search, using the previous question only for genuine follow-ups
 * ("and how do I cancel it?") — never to rescue an unrelated question.
 */
export function searchWithContext(q: string, prev: string, k = 3): Hit[] {
  const hits = search(q, k);
  if (hits.length && hits[0].score >= MIN_SCORE) return hits;
  const short = tokenize(q).filter((t) => !t.startsWith("#")).length <= 5;
  if (prev && short && FOLLOW_UP.test(q.trim())) return search(`${q} ${prev}`, k);
  return hits;
}
