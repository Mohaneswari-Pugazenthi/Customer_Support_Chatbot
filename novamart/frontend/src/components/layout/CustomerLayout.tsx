import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";

const TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/chat": "AI Chat",
  "/history": "Conversation History",
  "/knowledge-base": "Knowledge Base",
  "/tickets": "Support Tickets",
  "/profile": "Profile",
  "/settings": "Settings",
};

export default function CustomerLayout() {
  const { pathname } = useLocation();
  const title = TITLES[pathname] ?? "NovaMart Support";

  return (
    <div className="flex min-h-screen bg-neutral-950">
      <Sidebar variant="customer" />
      <div className="flex min-h-screen flex-1 flex-col">
        <Navbar variant="customer" title={title} />
        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
