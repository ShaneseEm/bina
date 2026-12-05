import { Scale, Stethoscope, Home, HeartHandshake, Shield, Landmark, type LucideProps } from "lucide-react";
import type { ServiceId } from "../lib/data";

const map = { legal: Scale, health: Stethoscope, shelter: Home, emotional: HeartHandshake, police: Shield, women: Landmark } as const;
export const serviceTint: Record<ServiceId, string> = {
  legal: "bg-pink text-ink",
  health: "bg-pink text-ink",
  shelter: "bg-pink text-ink",
  emotional: "bg-pink text-ink",
  police: "bg-pink text-ink",
  women: "bg-pink text-ink",
};

export default function ServiceIcon({ service, ...p }: { service: ServiceId } & LucideProps) {
  const Icon = map[service];
  return <Icon aria-hidden {...p} />;
}
