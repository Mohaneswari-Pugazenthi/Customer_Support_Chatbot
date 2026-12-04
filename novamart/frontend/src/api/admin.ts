import { apiClient } from "./client";
import type { AdminConversation, AnalyticsSummary, Ticket, User } from "@/types";

// Maps 1:1 to backend/routes/admin_routes.py.
export const adminApi = {
  listUsers: () => apiClient.get<User[]>("/admin/users").then((r) => r.data),

  listConversations: () =>
    apiClient.get<AdminConversation[]>("/admin/conversations").then((r) => r.data),

  getAnalytics: () =>
    apiClient.get<AnalyticsSummary>("/admin/analytics").then((r) => r.data),

  // Anticipated once admin_routes.py grows beyond the current three routes.
  listTickets: () => apiClient.get<Ticket[]>("/admin/tickets").then((r) => r.data),

  updateUserRole: (id: string, role: User["role"]) =>
    apiClient.patch<User>(`/admin/users/${id}`, { role }).then((r) => r.data),
};
