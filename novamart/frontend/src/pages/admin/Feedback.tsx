import { useQuery } from "@tanstack/react-query";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import { StatCard } from "@/components/shared/StatCard";
import { feedbackApi } from "@/api/feedback";
import { extractErrorMessage } from "@/api/client";
import { formatDate } from "@/lib/utils";

export default function AdminFeedback() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin-feedback"],
    queryFn: feedbackApi.list,
    retry: false,
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-neutral-500">
        <Spinner /> Loading feedback…
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        icon={ThumbsDown}
        title="Couldn't load feedback"
        description={extractErrorMessage(error, "The feedback request failed. Is the backend running?")}
      />
    );
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={ThumbsUp}
        title="No feedback yet"
        description="When customers rate an AI answer with a thumbs up or down in the chat, their feedback will show up here."
      />
    );
  }

  const likes = data.filter((f) => f.rating === "like").length;
  const dislikes = data.length - likes;
  const satisfaction = Math.round((likes / data.length) * 100);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={ThumbsUp} label="Helpful" value={likes.toLocaleString()} />
        <StatCard icon={ThumbsDown} label="Not helpful" value={dislikes.toLocaleString()} tone="amber" />
        <StatCard icon={ThumbsUp} label="Satisfaction" value={`${satisfaction}%`} tone="violet" />
      </div>

      <div className="space-y-3">
        {data.map((f, i) => (
          <Card key={`${f.message_id}-${i}`}>
            <CardContent className="flex items-start justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-medium text-neutral-100">
                  {f.user_name ?? "Unknown user"}
                  {f.user_email && (
                    <span className="ml-2 text-xs font-normal text-neutral-500">{f.user_email}</span>
                  )}
                </p>
                {f.answer ? (
                  <p className="line-clamp-2 text-sm text-neutral-400">{f.answer}</p>
                ) : (
                  <p className="text-sm italic text-neutral-600">Answer text not recorded</p>
                )}
                <p className="text-xs text-neutral-600">{formatDate(f.created_at)}</p>
              </div>
              <Badge tone={f.rating === "like" ? "emerald" : "red"} className="shrink-0">
                {f.rating === "like" ? (
                  <ThumbsUp className="h-3 w-3" />
                ) : (
                  <ThumbsDown className="h-3 w-3" />
                )}
                {f.rating === "like" ? "Helpful" : "Not helpful"}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
