import { apiClient } from "./client";
import type { Ticket, TicketCreatePayload, TicketStatus } from "@/types";

// Maps 1:1 to backend/routes/ticket_routes.py.
export const ticketsApi = {
  create: (payload: TicketCreatePayload) =>
    apiClient.post<Ticket>("/tickets/", payload).then((r) => r.data),

  list: () => apiClient.get<Ticket[]>("/tickets/").then((r) => r.data),

  // Anticipated endpoints for the ticket detail / admin workflows once
  // ticket_routes.py grows past the current two-route stub. Backend team
  // can wire these up without any frontend changes.
  get: (id: string) => apiClient.get<Ticket>(`/tickets/${id}`).then((r) => r.data),

  updateStatus: (id: string, status: TicketStatus) =>
    apiClient.patch<Ticket>(`/tickets/${id}`, { status }).then((r) => r.data),
};
