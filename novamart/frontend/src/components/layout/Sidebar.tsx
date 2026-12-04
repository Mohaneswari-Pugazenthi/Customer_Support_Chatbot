import { NavLink } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  MessageSquare,
  History,
  BookOpen,
  Ticket,
  User,
  Settings,
  Users,
  BarChart3,
  ThumbsUp,
  Radio,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

const CUSTOMER_NAV: NavItem[] = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "AI Chat", to: "/chat", icon: MessageSquare },
  { label: "History", to: "/history", icon: History },
  { label: "Knowledge Base", to: "/knowledge-base", icon: BookOpen },
  { label: "Tickets", to: "/tickets", icon: Ticket },
  { label: "Profile", to: "/profile", icon: User },
  { label: "Settings", to: "/settings", icon: Settings },
];

const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard", to: "/admin", icon: LayoutDashboard },
  { label: "Users", to: "/admin/users", icon: Users },
  { label: "Knowledge Base", to: "/admin/knowledge-base", icon: BookOpen },
  { label: "Tickets", to: "/admin/tickets", icon: Ticket },
  { label: "Analytics", to: "/admin/analytics", icon: BarChart3 },
  { label: "Feedback", to: "/admin/feedback", icon: ThumbsUp },
  { label: "Live Chats", to: "/admin/live-chats", icon: Radio },
  { label: "Settings", to: "/admin/settings", icon: Settings },
];

export function Sidebar({ variant }: { variant: "customer" | "admin" }) {
  const items = variant === "customer" ? CUSTOMER_NAV : ADMIN_NAV;

  return (
    <aside className="hidden lg:flex h-screen w-64 shrink-0 flex-col border-r border-white/5 bg-neutral-950/60 backdrop-blur-xl">
      <div className="flex items-center gap-2 px-6 py-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600">
          <Sparkles className="h-4 w-4 text-neutral-950" />
        </div>
        <span className="text-sm font-semibold tracking-wide text-neutral-100">
          NovaMart {variant === "admin" && <span className="text-emerald-400">Admin</span>}
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {items.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/dashboard" || to === "/admin"}
            className={({ isActive }) =>
              cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-emerald-500/10 text-emerald-400"
                  : "text-neutral-400 hover:bg-white/5 hover:text-neutral-100"
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-5 text-xs text-neutral-600">
        NovaMart Support &copy; {new Date().getFullYear()}
      </div>
    </aside>
  );
}

export { CUSTOMER_NAV, ADMIN_NAV };
