import { Navigate, Route, Routes } from "react-router-dom";

import { GuestRoute, ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { useAuth } from "@/hooks/useAuth";
import { LoadingScreen } from "@/components/ui/Spinner";

import CustomerLayout from "@/components/layout/CustomerLayout";
import AdminLayout from "@/components/layout/AdminLayout";

import Login from "@/pages/customer/Login";
import Register from "@/pages/customer/Register";
import ForgotPassword from "@/pages/customer/ForgotPassword";
import Dashboard from "@/pages/customer/Dashboard";
import Chat from "@/pages/customer/Chat";
import ConversationHistory from "@/pages/customer/ConversationHistory";
import KnowledgeBase from "@/pages/customer/KnowledgeBase";
import Tickets from "@/pages/customer/Tickets";
import Profile from "@/pages/customer/Profile";
import Settings from "@/pages/customer/Settings";

import AdminDashboard from "@/pages/admin/Dashboard";
import AdminUsers from "@/pages/admin/Users";
import AdminKnowledgeBase from "@/pages/admin/KnowledgeBaseManage";
import AdminTickets from "@/pages/admin/Tickets";
import AdminAnalytics from "@/pages/admin/Analytics";
import AdminFeedback from "@/pages/admin/Feedback";
import AdminLiveChats from "@/pages/admin/LiveChats";
import AdminSettings from "@/pages/admin/Settings";

import NotFound from "@/pages/errors/NotFound";
import Unauthorized from "@/pages/errors/Unauthorized";

/**
 * Sends "/" somewhere sensible based on auth state instead of hardcoding a
 * destination:
 *   - not logged in            -> /login
 *   - logged in as customer    -> /dashboard
 *   - logged in as admin       -> /admin
 */
function RootRedirect() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) return <LoadingScreen label="Checking your session…" />;

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return <Navigate to={user?.role === "admin" ? "/admin" : "/dashboard"} replace />;
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Default route — auth-aware instead of a hardcoded redirect */}
      <Route path="/" element={<RootRedirect />} />

      {/* Authentication pages — redirect away if already logged in */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      {/* Customer pages — any authenticated user */}
      <Route element={<ProtectedRoute allowedRoles={["customer", "admin"]} />}>
        <Route element={<CustomerLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/history" element={<ConversationHistory />} />
          <Route path="/knowledge-base" element={<KnowledgeBase />} />
          <Route path="/tickets" element={<Tickets />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      {/* Admin pages — admin role only */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/knowledge-base" element={<AdminKnowledgeBase />} />
          <Route path="/admin/tickets" element={<AdminTickets />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
          <Route path="/admin/feedback" element={<AdminFeedback />} />
          <Route path="/admin/live-chats" element={<AdminLiveChats />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
        </Route>
      </Route>

      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
