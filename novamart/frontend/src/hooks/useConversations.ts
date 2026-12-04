import { useCallback, useEffect, useState } from "react";
import type { ChatMessage, Conversation } from "@/types";
import { useAuth } from "@/hooks/useAuth";

// The backend doesn't yet expose a per-user conversation history endpoint
// (admin_routes.py only has a global /admin/conversations route for staff).
// Conversations are persisted client-side per user so History/AI Chat work
// today; swap this for real API calls the moment a customer-facing
// conversations route ships.
function storageKey(userId: string) {
  return `novamart_conversations_${userId}`;
}

function loadConversations(userId: string): Conversation[] {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    return raw ? (JSON.parse(raw) as Conversation[]) : [];
  } catch {
    return [];
  }
}

function saveConversations(userId: string, conversations: Conversation[]) {
  localStorage.setItem(storageKey(userId), JSON.stringify(conversations));
}

export function useConversations() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    if (user) setConversations(loadConversations(user.id));
  }, [user]);

  const persist = useCallback(
    (next: Conversation[]) => {
      if (!user) return;
      setConversations(next);
      saveConversations(user.id, next);
    },
    [user]
  );

  const upsertConversation = useCallback(
    (id: string, messages: ChatMessage[], title?: string) => {
      if (!user) return;
      const existingIndex = conversations.findIndex((c) => c.id === id);
      const derivedTitle =
        title ??
        messages.find((m) => m.role === "user")?.content.slice(0, 48) ??
        "New conversation";

      const updated: Conversation = {
        id,
        title: derivedTitle,
        updatedAt: new Date().toISOString(),
        messages,
      };

      const next =
        existingIndex >= 0
          ? conversations.map((c, i) => (i === existingIndex ? updated : c))
          : [updated, ...conversations];

      persist(next);
    },
    [conversations, persist, user]
  );

  const deleteConversation = useCallback(
    (id: string) => {
      persist(conversations.filter((c) => c.id !== id));
    },
    [conversations, persist]
  );

  return { conversations, upsertConversation, deleteConversation };
}
