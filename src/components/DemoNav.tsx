import { NavLink } from "react-router-dom";
import { Smartphone, LayoutDashboard, HeartHandshake, Building2, MessageCircleHeart } from "lucide-react";

const links = [
  { to: "/", label: "Web app", icon: HeartHandshake, end: true },
  { to: "/connect/web", label: "Web dashboard", icon: LayoutDashboard },
  { to: "/ussd", label: "USSD phone", icon: Smartphone },
  { to: "/connect/ussd", label: "USSD dashboard", icon: LayoutDashboard },
  { to: "/assistant", label: "Assistant", icon: MessageCircleHeart },
  { to: "/organizations", label: "For organizations", icon: Building2 },
];

/** Judge/demo navigator. Would not exist in a production survivor app. */
export default function DemoNav() {
  return (
    <div className="border-b-2 border-ink bg-ink text-white">
      <div className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-3 py-1.5 text-xs">
        <span className="mr-2 shrink-0 rounded-md border-2 border-white bg-pink px-1.5 py-0.5 font-extrabold uppercase tracking-wide text-ink">Demo</span>
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 font-medium ${isActive ? "bg-pink font-bold text-ink" : "hover:bg-white/15"}`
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
