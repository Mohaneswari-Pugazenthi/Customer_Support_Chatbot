import { useState } from "react";
import { Server, Bot, KeyRound } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";

export default function AdminSettings() {
  const { user } = useAuth();
  const { push } = useToast();
  const [corsOrigin, setCorsOrigin] = useState("http://localhost:5173");

  return (
    <div className="max-w-2xl space-y-6">
      <Card>
        <CardContent className="space-y-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-neutral-100">
            <Bot className="h-4 w-4 text-emerald-400" /> AI configuration
          </h3>
          <p className="text-sm text-neutral-500">
            Model, chunk size, and retrieval settings are configured server-side in
            <code className="mx-1 rounded bg-white/5 px-1.5 py-0.5">backend/config.py</code>
            (currently <code className="rounded bg-white/5 px-1.5 py-0.5">gemini-3.5-flash-lite</code>,
            top-k 3). Editing them from here isn't wired up — that config file is intentionally
            left to the backend team.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-neutral-100">
            <Server className="h-4 w-4 text-emerald-400" /> Allowed origins (CORS)
          </h3>
          <p className="text-sm text-neutral-500">
            Shown for reference — the actual CORS allow-list lives in{" "}
            <code className="rounded bg-white/5 px-1.5 py-0.5">backend/main.py</code>.
          </p>
          <div className="flex gap-2">
            <Input value={corsOrigin} onChange={(e) => setCorsOrigin(e.target.value)} className="flex-1" />
            <Button
              variant="secondary"
              onClick={() => push("This is a display-only reference — update backend/main.py directly.", "info")}
            >
              Save
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-neutral-100">
            <KeyRound className="h-4 w-4 text-emerald-400" /> Signed in as
          </h3>
          <p className="text-sm text-neutral-300">{user?.email}</p>
          <p className="text-xs text-neutral-500">Role: {user?.role}</p>
        </CardContent>
      </Card>
    </div>
  );
}
