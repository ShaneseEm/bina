import { useCallback, useState } from "react";
import { extract, recordClip, type Features } from "../lib/voice";

export type RecordResult = { ok: true; features: Features } | { ok: false; reason: "nospeech" | "mic" };
export type Phase = "idle" | "starting" | "listening";

/** Record one spoken word and turn it into voice features, entirely in the browser. */
export function useVoiceRecorder(maxMs = 5000) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [level, setLevel] = useState(0);
  const record = useCallback(async (): Promise<RecordResult> => {
    setPhase("starting");
    try {
      const { samples, rate } = await recordClip({ maxMs, onLevel: setLevel, onReady: () => setPhase("listening") });
      const features = extract(samples, rate);
      return features ? { ok: true, features } : { ok: false, reason: "nospeech" };
    } catch {
      return { ok: false, reason: "mic" };
    } finally {
      setPhase("idle");
      setLevel(0);
    }
  }, [maxMs]);
  return { record, busy: phase !== "idle", phase, level };
}
