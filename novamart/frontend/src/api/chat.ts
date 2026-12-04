import { apiClient } from "./client";
import type { ChatRequest, ChatResponse } from "@/types";

// Maps 1:1 to backend/routes/chat.py — the one route that's fully live today.
export const chatApi = {
  send: (payload: ChatRequest) =>
    apiClient.post<ChatResponse>("/chat", payload).then((r) => r.data),

  clearMemory: () => apiClient.post("/clear-memory").then((r) => r.data),
};
