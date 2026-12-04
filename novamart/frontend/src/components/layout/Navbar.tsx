import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Menu, Sparkles, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Avatar } from "@/components/ui/Avatar";
import { ADMIN_NAV, CUSTOMER_NAV } from "@/components/layout/Sidebar";
import { cn } from "@/lib/utils";

export function Navbar({ variant, title }: { variant: "customer" | "admin"; title: string }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const items = variant === "customer" ? CUSTOMER_NAV : ADMIN_NAV;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-white/5 bg-neutral-950/70 px-4 backdrop-blur-xl lg:px-8">
      <button
        className="lg:hidden text-neutral-400 hover:text-white"
        onClick={() => setMobileOpen(true)}
      >
        <Menu className="h-5 w-5" />
      </button>

      <h1 className="text-sm font-semibold text-neutral-100 lg:text-base">{title}</h1>

      <div className="ml-auto flex items-center gap-3">
        {user && (
          <div className="hidden sm:flex items-center gap-2 text-sm">
            <Avatar name={user.name} />
            <div className="leading-tight">
              <p className="font-medium text-neutral-100">{user.name}</p>
              <p className="text-xs capitalize text-neutral-500">{user.role}</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-white/5 hover:text-red-400"
          title="Log out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", bounce: 0, duration: 0.3 }}
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-neutral-950 p-4 lg:hidden"
            >
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600">
                    <Sparkles className="h-4 w-4 text-neutral-950" />
                  </div>
                  <span className="text-sm font-semibold text-neutral-100">NovaMart</span>
                </div>
                <button onClick={() => setMobileOpen(false)} className="text-neutral-400">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-1">
                {items.map(({ label, to, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === "/dashboard" || to === "/admin"}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
                        isActive
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "text-neutral-400 hover:bg-white/5 hover:text-neutral-100"
                      )
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </NavLink>
                ))}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
