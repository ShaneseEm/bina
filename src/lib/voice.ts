import { useSyncExternalStore } from "react";
/**
 * On-device voice safety words.
 *
 * A survivor records each of her 3 secret words 3 times. We store only numeric
 * voice features (MFCC frames), never audio. To recognise a word we compare a new
 * recording against her own templates with Dynamic Time Warping (DTW), the
 * classic speaker-dependent "voice dialling" technique. It works for any
 * language (including Amharic), needs no internet, and sends nothing anywhere.
 *
 * It is a keyword matcher tuned to her voice, not security-grade voice biometrics.
 */

export const SAMPLE_RATE = 16000;
const FRAME = 400; // 25 ms
const HOP = 160; // 10 ms
const NFFT = 512;
const NMEL = 26;
const NCEP = 13;

export type ActionId = "police" | "ambulance" | "fire" | "trusted";

export const ACTIONS: Record<ActionId, { number?: string; en: string; am: string; om?: string; ti?: string }> = {
  police: { number: "991", en: "Police", am: "ፖሊስ", om: "Poolisii", ti: "ፖሊስ" },
  ambulance: { number: "907", en: "Ambulance", am: "አምቡላንስ", om: "Ambulaansii", ti: "ኣምቡላንስ" },
  fire: { number: "939", en: "Fire & emergency", am: "እሳት እና ድንገተኛ አደጋ", om: "Ibiddaa fi balaa tasaa", ti: "ሓዊን ህጹጽ ሓደጋን" },
  trusted: { en: "My trusted people", am: "የማምናቸው ሰዎች", om: "Namoota ani amanu", ti: "ዝኣምኖም ሰባት" },
};

export type Features = number[][]; // frames × (NCEP-1)

export interface SafetyWord {
  label: string; // a private hint only she sees, e.g. "word 1"
  action: ActionId;
  templates: Features[];
}

/** A relative or friend who is alerted together with the responder. Max 6. */
export interface Contact {
  name: string;
  relation?: string;
  phone: string;
}
export const MAX_CONTACTS = 6;

export interface VoiceProfile {
  words: SafetyWord[];
  /** Up to 6 relatives / friends notified on every alert. */
  contacts?: Contact[];
  /** She allowed location to be attached to alerts. */
  shareLocation?: boolean;
  /** Receive area safety notices (repeat incidents near her). Default on. */
  notices?: boolean;
  /** Optional number for notices by SMS. */
  noticePhone?: string;
  /** Registration details — a nickname, never a legal name. */
  alias?: string;
  region?: string;
  area?: string;
  msgLang?: "en" | "am";
  trustedName?: string;
  trustedPhone?: string;
  /** Distance below which a recording is accepted as one of her words. */
  threshold: number;
  createdAt: number;
}

// ---------------- signal processing ----------------

/** Average-decimate to ~16 kHz (input is already band-limited enough for speech). */
export function resample(input: Float32Array, rate: number): Float32Array {
  if (rate === SAMPLE_RATE) return input;
  const ratio = rate / SAMPLE_RATE;
  const out = new Float32Array(Math.floor(input.length / ratio));
  for (let i = 0; i < out.length; i++) {
    const a = Math.floor(i * ratio);
    const b = Math.min(input.length, Math.floor((i + 1) * ratio));
    let s = 0;
    for (let j = a; j < b; j++) s += input[j];
    out[i] = s / Math.max(1, b - a);
  }
  return out;
}

/** Cut leading/trailing silence using short-time energy. Returns null if nothing was said. */
export function trimSilence(x: Float32Array): Float32Array | null {
  const n = Math.floor((x.length - FRAME) / HOP) + 1;
  if (n < 5) return null;
  const e = new Float64Array(n);
  for (let f = 0; f < n; f++) {
    let s = 0;
    for (let i = 0; i < FRAME; i++) s += x[f * HOP + i] ** 2;
    e[f] = s / FRAME;
  }
  const sorted = Array.from(e).sort((a, b) => a - b);
  const noise = sorted[Math.floor(n * 0.1)];
  const peak = sorted[n - 1];
  if (peak < 1e-6 || peak < noise * 8) return null; // too quiet / no speech
  const thr = Math.max(noise * 4, peak * 0.02);
  let a = 0;
  while (a < n && e[a] < thr) a++;
  let b = n - 1;
  while (b > a && e[b] < thr) b--;
  if (b - a < 15) return null; // < ~150 ms of sound
  a = Math.max(0, a - 5);
  b = Math.min(n - 1, b + 5);
  return x.slice(a * HOP, b * HOP + FRAME);
}

function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci;
        const ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
        const nr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = nr;
      }
    }
  }
}

const mel = (f: number) => 2595 * Math.log10(1 + f / 700);
const imel = (m: number) => 700 * (10 ** (m / 2595) - 1);

let FILTERS: Float64Array[] | null = null;
function melFilters() {
  if (FILTERS) return FILTERS;
  const lo = mel(60), hi = mel(SAMPLE_RATE / 2 - 200);
  const pts = Array.from({ length: NMEL + 2 }, (_, i) => Math.floor(((NFFT + 1) * imel(lo + ((hi - lo) * i) / (NMEL + 1))) / SAMPLE_RATE));
  FILTERS = [];
  for (let m = 1; m <= NMEL; m++) {
    const f = new Float64Array(NFFT / 2 + 1);
    for (let k = pts[m - 1]; k < pts[m]; k++) f[k] = (k - pts[m - 1]) / Math.max(1, pts[m] - pts[m - 1]);
    for (let k = pts[m]; k < pts[m + 1]; k++) f[k] = (pts[m + 1] - k) / Math.max(1, pts[m + 1] - pts[m]);
    FILTERS.push(f);
  }
  return FILTERS;
}

const HAMMING = Float64Array.from({ length: FRAME }, (_, i) => 0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (FRAME - 1)));

/** MFCC features (c1..c12) with per-utterance cepstral mean & variance normalisation. */
export function mfcc(x: Float32Array): Features {
  const filters = melFilters();
  const n = Math.floor((x.length - FRAME) / HOP) + 1;
  const out: number[][] = [];
  for (let f = 0; f < n; f++) {
    const re = new Float64Array(NFFT), im = new Float64Array(NFFT);
    for (let i = 0; i < FRAME; i++) {
      const s = x[f * HOP + i] - 0.97 * (f * HOP + i > 0 ? x[f * HOP + i - 1] : 0);
      re[i] = s * HAMMING[i];
    }
    fft(re, im);
    const pow = new Float64Array(NFFT / 2 + 1);
    for (let k = 0; k <= NFFT / 2; k++) pow[k] = (re[k] ** 2 + im[k] ** 2) / NFFT;
    const logm = filters.map((flt) => {
      let s = 0;
      for (let k = 0; k < flt.length; k++) s += flt[k] * pow[k];
      return Math.log(s + 1e-10);
    });
    const c: number[] = [];
    for (let k = 1; k < NCEP; k++) {
      let s = 0;
      for (let m = 0; m < NMEL; m++) s += logm[m] * Math.cos((Math.PI * k * (m + 0.5)) / NMEL);
      c.push(s);
    }
    out.push(c);
  }
  // CMVN
  const d = NCEP - 1;
  for (let k = 0; k < d; k++) {
    let mu = 0;
    for (const fr of out) mu += fr[k];
    mu /= out.length;
    let v = 0;
    for (const fr of out) v += (fr[k] - mu) ** 2;
    const sd = Math.sqrt(v / out.length) || 1;
    for (const fr of out) fr[k] = +((fr[k] - mu) / sd).toFixed(3);
  }
  return out;
}

/** Length-normalised DTW distance between two feature sequences. */
export function dtw(a: Features, b: Features): number {
  const n = a.length, m = b.length;
  const band = Math.max(Math.abs(n - m) + 10, Math.floor(Math.max(n, m) * 0.35));
  const INF = 1e18;
  let prev = new Float64Array(m + 1).fill(INF);
  let cur = new Float64Array(m + 1).fill(INF);
  prev[0] = 0;
  for (let i = 1; i <= n; i++) {
    cur.fill(INF);
    const jc = Math.round((i * m) / n);
    for (let j = Math.max(1, jc - band); j <= Math.min(m, jc + band); j++) {
      let s = 0;
      const x = a[i - 1], y = b[j - 1];
      for (let k = 0; k < x.length; k++) s += (x[k] - y[k]) ** 2;
      cur[j] = Math.sqrt(s) + Math.min(prev[j], cur[j - 1], prev[j - 1]);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[m] / (n + m);
}

/** Process raw mono audio into features; null if no speech found. */
export function extract(samples: Float32Array, rate: number): Features | null {
  const trimmed = trimSilence(resample(samples, rate));
  return trimmed ? mfcc(trimmed) : null;
}

// ---------------- enrolment & matching ----------------

function wordScore(f: Features, w: SafetyWord) {
  // mean of the 2 closest templates — robust to one bad enrolment take
  const d = w.templates.map((t) => dtw(f, t)).sort((x, y) => x - y);
  return d.length > 1 ? (d[0] + d[1]) / 2 : d[0];
}

/** What is wrong with a set of recorded words, if anything — specific enough to tell her what to fix. */
export type WordProblem =
  | { kind: "inconsistent"; word: number } // her takes of this word don't match each other
  | { kind: "similar"; a: number; b: number }; // word b sounds too much like word a

export interface Calibration {
  threshold: number;
  problem?: WordProblem;
}

const avgDist = (xs: Features[], ys: Features[]) => {
  let s = 0, c = 0;
  for (const x of xs) for (const y of ys) (s += dtw(x, y)), c++;
  return c ? s / c : Infinity;
};

const spread = (w: SafetyWord) => {
  let s = 0, c = 0;
  for (let i = 0; i < w.templates.length; i++)
    for (let j = i + 1; j < w.templates.length; j++) (s += dtw(w.templates[i], w.templates[j])), c++;
  return c ? s / c : 0;
};

export function calibrate(words: SafetyWord[]): Calibration {
  const intra = words.map(spread);
  const inter = words.map(() => words.map(() => Infinity));
  for (let a = 0; a < words.length; a++)
    for (let b = a + 1; b < words.length; b++) inter[a][b] = inter[b][a] = avgDist(words[a].templates, words[b].templates);

  let problem: WordProblem | undefined;
  // 1) Her 2 takes of one word are far apart compared with how steady her other words
  //    are (background noise, or two different words recorded for the same slot).
  const sorted = [...intra].sort((x, y) => x - y);
  const typical = sorted[Math.floor(sorted.length / 2)] || 1e-6;
  for (let w = 0; w < words.length && !problem; w++) if (intra[w] > typical * 2.2) problem = { kind: "inconsistent", word: w };

  // 2) Would the app actually confuse two words? Test each take the way listening works:
  //    leave it out, then check whether it is still closest to its own word.
  let worst = 0;
  if (!problem)
    for (let w = 0; w < words.length; w++)
      words[w].templates.forEach((take, ti) => {
        const own = words[w].templates.filter((_, k) => k !== ti);
        if (!own.length) return;
        const dOwn = Math.min(...own.map((x) => dtw(take, x)));
        for (let o = 0; o < words.length; o++) {
          if (o === w) continue;
          const dOther = Math.min(...words[o].templates.map((x) => dtw(take, x)));
          const severity = dOwn / dOther; // > 1: closer to the other word than to itself
          if (severity > 1 && severity > worst) {
            worst = severity;
            problem = { kind: "similar", a: Math.min(w, o), b: Math.max(w, o) };
          }
        }
      });

  // Acceptance distance. Her 2 registration takes are usually said back-to-back and
  // nearly identical, so their spread badly underestimates how differently she will
  // say the word later. Scale by how far apart her *different* words are instead.
  const maxIntra = Math.max(...intra);
  const minInter = Math.min(...inter.flat());
  const threshold = Math.min(Math.max(maxIntra * 1.8, minInter * 0.7), minInter * 0.9);
  return { threshold, problem };
}

export interface Match {
  index: number | null;
  distance: number;
  scores: number[];
}

export function match(f: Features, p: VoiceProfile): Match {
  const scores = p.words.map((w) => wordScore(f, w));
  const order = scores.map((s, i) => [s, i]).sort((a, b) => a[0] - b[0]);
  const [best, bi] = order[0];
  const second = order[1]?.[0] ?? Infinity;
  // Must be close to one of her words AND clearly closer to it than to the others.
  const ok = best <= p.threshold && best < second * 0.88;
  return { index: ok ? bi : null, distance: best, scores };
}

// ---------------- storage (features only, never audio) ----------------

const KEY = "sera.voice.v1";
const PROFILE_EVT = "sera:profile";
let rawCache: string | null | undefined;
let profileCache: VoiceProfile | null = null;

/** The account on this device. Older profiles with a single trusted person are upgraded to the contacts list. */
export const loadProfile = (): VoiceProfile | null => {
  const raw = localStorage.getItem(KEY);
  if (raw === rawCache) return profileCache;
  rawCache = raw;
  try {
    const p: VoiceProfile | null = JSON.parse(raw || "null");
    if (p && !p.contacts) p.contacts = p.trustedName ? [{ name: p.trustedName, phone: p.trustedPhone ?? "" }] : [];
    profileCache = p;
  } catch {
    profileCache = null;
  }
  return profileCache;
};
export const saveProfile = (p: VoiceProfile) => {
  localStorage.setItem(KEY, JSON.stringify(p));
  window.dispatchEvent(new Event(PROFILE_EVT));
};
export const deleteProfile = () => {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(PROFILE_EVT));
};
const subscribeProfile = (cb: () => void) => {
  const onStorage = (e: StorageEvent) => (e.key === KEY || e.key === null) && cb();
  window.addEventListener(PROFILE_EVT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(PROFILE_EVT, cb);
    window.removeEventListener("storage", onStorage);
  };
};
/** Live account state: she stays signed in on this device until she signs out. */
export const useProfile = () => useSyncExternalStore(subscribeProfile, loadProfile, loadProfile);

// ---------------- microphone capture ----------------

export interface RecordOptions {
  /** Give up if nothing is said within this time. */
  maxMs?: number;
  onLevel?: (v: number) => void;
  /** Called once the microphone is actually open — only then tell her to speak. */
  onReady?: () => void;
}

/**
 * Record one spoken word. Starts as soon as the mic is open, waits for speech, and
 * stops ~0.7 s after she stops talking (so a late start or a slow word is not cut off).
 */
export async function recordClip({ maxMs = 5000, onLevel, onReady }: RecordOptions = {}): Promise<{ samples: Float32Array; rate: number }> {
  const stream = await navigator.mediaDevices.getUserMedia({
    // AGC off: it pumps up background noise between words and makes takes inconsistent.
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false, channelCount: 1 },
  });
  const ctx = new AudioContext();
  if (ctx.state === "suspended") await ctx.resume().catch(() => {});
  const src = ctx.createMediaStreamSource(stream);
  const proc = ctx.createScriptProcessor(2048, 1, 1);
  const chunks: Float32Array[] = [];
  const chunkMs = (2048 / ctx.sampleRate) * 1000;
  const levels: number[] = [];
  let speechMs = 0, silenceMs = 0, started = false;

  const done = new Promise<void>((resolve) => {
    const stopAt = setTimeout(resolve, maxMs);
    proc.onaudioprocess = (e) => {
      const d = e.inputBuffer.getChannelData(0);
      chunks.push(new Float32Array(d));
      let sq = 0;
      for (let i = 0; i < d.length; i++) sq += d[i] * d[i];
      const rms = Math.sqrt(sq / d.length);
      onLevel?.(Math.min(1, rms * 8));
      levels.push(rms);
      // Noise floor from the quietest recent chunks.
      const floor = [...levels].sort((a, b) => a - b)[Math.floor(levels.length * 0.2)] ?? rms;
      const loud = rms > Math.max(floor * 3.5, 0.004);
      if (loud) {
        speechMs += chunkMs;
        silenceMs = 0;
        if (speechMs > 120) started = true;
      } else if (started) {
        silenceMs += chunkMs;
        if (silenceMs > 700) {
          clearTimeout(stopAt);
          resolve();
        }
      }
    };
  });

  const mute = ctx.createGain();
  mute.gain.value = 0;
  src.connect(proc);
  proc.connect(mute);
  mute.connect(ctx.destination);
  onReady?.();
  await done;
  proc.disconnect();
  src.disconnect();
  stream.getTracks().forEach((t) => t.stop());
  const rate = ctx.sampleRate;
  await ctx.close();
  const len = chunks.reduce((a, c) => a + c.length, 0);
  const samples = new Float32Array(len);
  let o = 0;
  for (const c of chunks) {
    samples.set(c, o);
    o += c.length;
  }
  onLevel?.(0);
  return { samples, rate };
}

/** After a confirmed recognition, keep that recording too so matching adapts to how she really speaks. */
export function learnFrom(p: VoiceProfile, wordIndex: number, f: Features, maxTemplates = 4): VoiceProfile {
  const words = p.words.map((w, i) => (i === wordIndex ? { ...w, templates: [...w.templates, f].slice(-maxTemplates) } : w));
  const { threshold } = calibrate(words);
  return { ...p, words, threshold };
}
