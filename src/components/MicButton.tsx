import { Mic } from "lucide-react";

/** Big round microphone button with a live input-level ring. */
export default function MicButton({
  onClick, busy, level, label, size = "lg", tone = "plum", testId,
}: {
  onClick: () => void;
  busy: boolean;
  level: number;
  label: string;
  size?: "lg" | "sm";
  tone?: "plum" | "red";
  testId?: string;
}) {
  const dim = size === "lg" ? "h-28 w-28" : "h-14 w-14";
  const bg = tone === "red" ? (busy ? "bg-red-500 text-white" : "bg-red-600 text-white hover:bg-red-700") : busy ? "bg-pink-strong text-ink" : "bg-pink text-ink hover:bg-pink-strong";
  return (
    <button
      onClick={onClick}
      disabled={busy}
      aria-label={label}
      data-testid={testId}
      className={`relative flex ${dim} shrink-0 items-center justify-center rounded-full border-2 border-ink shadow-[0_5px_0_0_#1c1719] transition-[transform,box-shadow,background-color] duration-75 active:translate-y-[5px] active:shadow-none ${bg}`}
    >
      {busy && (
        <span
          className={`absolute inset-0 rounded-full ${tone === "red" ? "bg-red-400" : "bg-pink-strong"} opacity-40`}
          style={{ transform: `scale(${1 + level * 0.6})`, transition: "transform 80ms linear" }}
          aria-hidden
        />
      )}
      <Mic className={`relative ${size === "lg" ? "h-12 w-12" : "h-6 w-6"} ${busy ? "animate-pulse" : ""}`} aria-hidden />
    </button>
  );
}
