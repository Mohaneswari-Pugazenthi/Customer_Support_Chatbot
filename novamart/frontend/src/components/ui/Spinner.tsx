import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("h-5 w-5 animate-spin text-emerald-400", className)} />;
}

export function LoadingScreen({ label = "Loading NovaMart Support…" }: { label?: string }) {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-4 bg-neutral-950 text-neutral-400">
      <div className="relative">
        <div className="h-14 w-14 rounded-full border-2 border-emerald-500/20" />
        <div className="absolute inset-0 h-14 w-14 animate-spin rounded-full border-2 border-transparent border-t-emerald-400" />
      </div>
      <p className="text-sm tracking-wide">{label}</p>
    </div>
  );
}
