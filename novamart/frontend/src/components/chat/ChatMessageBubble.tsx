import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { BookOpen, Sparkles, ThumbsDown, ThumbsUp, User as UserIcon } from "lucide-react";
import { useState } from "react";
import type { ChatMessage } from "@/types";
import { cn } from "@/lib/utils";
import { feedbackApi } from "@/api/feedback";
import { useToast } from "@/hooks/useToast";

export function ChatMessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  const [rated, setRated] = useState<"like" | "dislike" | null>(null);
  const { push } = useToast();

  const rate = async (rating: "like" | "dislike") => {
    const previous = rated;
    setRated(rating);
    try {
      await feedbackApi.submit({
        message_id: message.id,
        rating,
        answer: message.content.slice(0, 500),
      });
      push("Thanks for your feedback!", "success");
    } catch {
      setRated(previous);
      push("Couldn't save your feedback. Please try again.", "error");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex gap-3", isUser && "flex-row-reverse")}
    >
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          isUser ? "bg-white/10" : "bg-gradient-to-br from-emerald-400 to-emerald-600"
        )}
      >
        {isUser ? (
          <UserIcon className="h-4 w-4 text-neutral-300" />
        ) : (
          <Sparkles className="h-4 w-4 text-neutral-950" />
        )}
      </div>

      <div className={cn("flex max-w-[80%] flex-col gap-2", isUser && "items-end")}>
        <div
          className={cn(
            "rounded-2xl px-4 py-3 text-sm leading-relaxed",
            isUser
              ? "bg-emerald-500 text-neutral-950 rounded-tr-sm"
              : "border border-white/10 bg-white/[0.04] text-neutral-100 rounded-tl-sm backdrop-blur-xl",
            message.error && "border-red-500/30 bg-red-500/5 text-red-300"
          )}
        >
          {message.pending ? (
            <span className="flex gap-1 py-1">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.3s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current [animation-delay:-0.15s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" />
            </span>
          ) : isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none prose-p:my-1.5 prose-pre:bg-neutral-950">
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
          )}
        </div>

        {!isUser && message.sources && message.sources.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {message.sources.map((s, i) => (
              <div
                key={i}
                title={s.content}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-neutral-400"
              >
                <BookOpen className="h-3 w-3 text-emerald-400" />
                {s.title}
              </div>
            ))}
          </div>
        )}

        {!isUser && !message.pending && !message.error && (
          <div className="flex items-center gap-1 px-1">
            <button
              onClick={() => rate("like")}
              className={cn(
                "rounded-lg p-1 text-neutral-600 hover:text-emerald-400",
                rated === "like" && "text-emerald-400"
              )}
            >
              <ThumbsUp className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => rate("dislike")}
              className={cn(
                "rounded-lg p-1 text-neutral-600 hover:text-red-400",
                rated === "dislike" && "text-red-400"
              )}
            >
              <ThumbsDown className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
