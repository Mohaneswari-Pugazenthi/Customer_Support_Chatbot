import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Radio, MessageSquare, ChevronDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/shared/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import { Avatar } from "@/components/ui/Avatar";
import { adminApi } from "@/api/admin";
import { extractErrorMessage } from "@/api/client";
import { formatDate, cn } from "@/lib/utils";

// A conversation counts as "live" if it had activity in the last 5 minutes.
const LIVE_WINDOW_MS = 5 * 60 * 1000;

export default function AdminLiveChats() {
  const [openId, setOpenId] = useState<string | null>(null);
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin-conversations"],
    queryFn: adminApi.listConversations,
    retry: false,
    refetchInterval: 15000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-neutral-500">
        <Spinner /> Loading conversations…
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        icon={Radio}
        title="Couldn't load conversations"
        description={extractErrorMessage(error, "The conversations request failed. Is the backend running?")}
      />
    );
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={Radio}
        title="No conversations yet"
        description="Customer chats with the AI assistant appear here as they happen. This view refreshes every 15 seconds."
      />
    );
  }

  return (
    <div className="space-y-3">
      {data.map((c) => {
        const isLive = Date.now() - new Date(c.updatedAt).getTime() < LIVE_WINDOW_MS;
        const isOpen = openId === c.id;
        const lastMessage = c.messages[c.messages.length - 1];
        const who = c.user_name ?? "Unknown user";

        return (
          <Card key={c.id}>
            <CardContent className="space-y-3">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : c.id)}
                className="flex w-full items-center gap-3 text-left"
              >
                <Avatar name={who} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-neutral-100">{c.title}</p>
                  <p className="text-xs text-neutral-500">
                    {who} · {formatDate(c.updatedAt)}
                  </p>
                </div>
                <span className="flex items-center gap-1.5 text-xs text-neutral-500">
                  <MessageSquare className="h-3.5 w-3.5" /> {c.messages.length}
                </span>
                {isLive && (
                  <span
                    title="Active in the last 5 minutes"
                    className="flex h-2 w-2 animate-pulse rounded-full bg-emerald-400"
                  />
                )}
                <ChevronDown
                  className={cn("h-4 w-4 text-neutral-500 transition-transform", isOpen && "rotate-180")}
                />
              </button>

              {!isOpen && lastMessage && (
                <p className="line-clamp-1 pl-11 text-sm text-neutral-500">{lastMessage.content}</p>
              )}

              {isOpen && (
                <div className="space-y-2 border-t border-white/10 pt-3">
                  {c.messages.map((m) => (
                    <div
                      key={m.id}
                      className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}
                    >
                      <div
                        className={cn(
                          "max-w-[80%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-sm",
                          m.role === "user"
                            ? "rounded-tr-sm bg-emerald-500/90 text-neutral-950"
                            : "rounded-tl-sm border border-white/10 bg-white/[0.04] text-neutral-200"
                        )}
                      >
                        {m.content}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
