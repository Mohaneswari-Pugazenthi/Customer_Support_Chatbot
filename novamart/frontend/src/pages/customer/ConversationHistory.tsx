import { Link } from "react-router-dom";
import { History, MessageSquare, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/Button";
import { useConversations } from "@/hooks/useConversations";
import { formatDate } from "@/lib/utils";

export default function ConversationHistory() {
  const { conversations, deleteConversation } = useConversations();

  if (conversations.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="No conversations yet"
        description="Once you chat with the AI assistant, your conversations will show up here."
        action={
          <Link to="/chat">
            <Button size="sm">Start a chat</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {conversations.map((c) => (
        <Card key={c.id} className="group relative">
          <CardContent className="flex h-full flex-col gap-3">
            <div className="flex items-center gap-2 text-emerald-400">
              <MessageSquare className="h-4 w-4" />
              <span className="text-xs text-neutral-500">{formatDate(c.updatedAt)}</span>
            </div>
            <p className="line-clamp-2 text-sm font-medium text-neutral-100">{c.title}</p>
            <p className="text-xs text-neutral-500">{c.messages.length} messages</p>
            <div className="mt-auto flex items-center gap-2 pt-2">
              <Link to="/chat" state={{ conversationId: c.id }} className="flex-1">
                <Button size="sm" variant="secondary" className="w-full">
                  Resume
                </Button>
              </Link>
              <button
                onClick={() => deleteConversation(c.id)}
                className="rounded-lg p-2 text-neutral-600 hover:bg-red-500/10 hover:text-red-400"
                title="Delete conversation"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
