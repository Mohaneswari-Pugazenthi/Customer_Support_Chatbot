import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";

const TITLES: Record<string, string> = {
  "/admin": "Admin Dashboard",
  "/admin/users": "User Management",
  "/admin/knowledge-base": "Knowledge Base Management",
  "/admin/tickets": "Ticket Management",
  "/admin/analytics": "Analytics",
  "/admin/feedback": "Feedback",
  "/admin/live-chats": "Live Chats",
  "/admin/settings": "Settings",
};

export default function AdminLayout() {
  const { pathname } = useLocation();
  const title = TITLES[pathname] ?? "NovaMart Admin";

  return (
    <div className="flex min-h-screen bg-neutral-950">
      <Sidebar variant="admin" />
      <div className="flex min-h-screen flex-1 flex-col">
        <Navbar variant="admin" title={title} />
        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
