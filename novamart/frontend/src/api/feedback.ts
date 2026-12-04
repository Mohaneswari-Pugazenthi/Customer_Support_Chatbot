import { apiClient } from "./client";
import type { FeedbackPayload, FeedbackRecord } from "@/types";

// Maps 1:1 to backend/routes/feedback_routes.py.
export const feedbackApi = {
  submit: (payload: FeedbackPayload) =>
    apiClient.post("/feedback/", payload).then((r) => r.data),

  // Anticipated admin read endpoint for the Feedback admin page.
  list: () => apiClient.get<FeedbackRecord[]>("/admin/feedback").then((r) => r.data),
};
