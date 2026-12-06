import { NavLink } from "react-router-dom";
import { Smartphone, HeartHandshake, UserCog, Building2, MessageCircleHeart } from "lucide-react";

const links = [
  { to: "/", label: "Web app", icon: HeartHandshake, end: true },
  { to: "/connect", label: "Admin dashboard", icon: UserCog },
  { to: "/ussd", label: "USSD phone", icon: Smartphone },
  { to: "/assistant", label: "Assistant", icon: MessageCircleHeart },
  { to: "/organizations", label: "For organizations", icon: Building2 },
];

/** Judge/demo navigator. Would not exist in a production survivor app. */
export default function DemoNav() {
  return (
    <div className="border-b border-white/10 bg-[#1c1719]/80 text-white backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-4 py-1.5 text-xs lg:max-w-[1440px] lg:px-10">
        <span className="mr-2 shrink-0 rounded-md bg-pink px-1.5 py-0.5 font-bold uppercase tracking-wide text-ink">Demo</span>
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 font-medium ${isActive ? "bg-white/15 font-semibold text-white" : "text-white/75 hover:bg-white/10 hover:text-white"}`
            }
          >
            <Icon className="h-3.5 w-3.5" aria-hidden />
            {label}
          </NavLink>
        ))}
      </div>
    </div>
  );
}
