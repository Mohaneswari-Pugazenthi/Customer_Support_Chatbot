import { apiClient } from "./client";
import type { KnowledgeArticle } from "@/types";

// Maps to backend/routes/kb_routes.py. list() is an anticipated read
// endpoint alongside the two admin write routes that exist today.
export const knowledgeBaseApi = {
  list: () => apiClient.get<KnowledgeArticle[]>("/knowledge-base").then((r) => r.data),

  upload: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient
      .post("/knowledge-base/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },

  rebuild: () => apiClient.post("/knowledge-base/rebuild").then((r) => r.data),
};
