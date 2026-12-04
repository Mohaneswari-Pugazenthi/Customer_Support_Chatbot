import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeTone = "neutral" | "emerald" | "amber" | "red" | "sky" | "violet";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-white/5 text-neutral-300 border-white/10",
  emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  red: "bg-red-500/10 text-red-400 border-red-500/20",
  sky: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  violet: "bg-violet-500/10 text-violet-400 border-violet-500/20",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize",
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    />
  );
}

const TICKET_STATUS_TONE: Record<string, BadgeTone> = {
  open: "sky",
  in_progress: "amber",
  resolved: "emerald",
  closed: "neutral",
};

export function TicketStatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={TICKET_STATUS_TONE[status] ?? "neutral"}>
      {status.replace("_", " ")}
    </Badge>
  );
}
