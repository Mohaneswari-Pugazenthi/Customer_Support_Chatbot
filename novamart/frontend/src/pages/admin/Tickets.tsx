import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ticket as TicketIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { TicketStatusBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import { adminApi } from "@/api/admin";
import { ticketsApi } from "@/api/tickets";
import { extractErrorMessage } from "@/api/client";
import { useToast } from "@/hooks/useToast";
import { formatDate } from "@/lib/utils";
import type { TicketStatus } from "@/types";

const STATUSES: TicketStatus[] = ["open", "in_progress", "resolved", "closed"];
const FILTERS: Array<TicketStatus | "all"> = ["all", ...STATUSES];

export default function AdminTickets() {
  const [filter, setFilter] = useState<TicketStatus | "all">("all");
  const queryClient = useQueryClient();
  const { push } = useToast();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-tickets"],
    queryFn: adminApi.listTickets,
    retry: false,
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TicketStatus }) =>
      ticketsApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-tickets"] });
      push("Ticket status updated.", "success");
    },
    onError: (err) => push(extractErrorMessage(err, "Could not update ticket status."), "error"),
  });

  const filtered = useMemo(() => {
    if (!data) return [];
    return filter === "all" ? data : data.filter((t) => t.status === filter);
  }, [data, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
              filter === f
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                : "border-white/10 text-neutral-400 hover:bg-white/5"
            }`}
          >
            {f.replace("_", " ")}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 text-sm text-neutral-500">
          <Spinner /> Loading tickets…
        </div>
      )}

      {isError && (
        <EmptyState
          icon={TicketIcon}
          title="Ticket queue isn't available yet"
          description="GET /admin/tickets hasn't been added to admin_routes.py yet — only /admin/users, /admin/conversations, and /admin/analytics exist as stubs today."
        />
      )}

      {!isLoading && !isError && filtered.length === 0 && (
        <EmptyState icon={TicketIcon} title="No tickets in this view" />
      )}

      <div className="space-y-3">
        {filtered.map((t) => (
          <Card key={t.id} className="p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-100">{t.subject}</p>
                <p className="mt-1 line-clamp-1 text-xs text-neutral-500">{t.description}</p>
                <p className="mt-1 text-xs text-neutral-600">
                  Submitted {formatDate(t.created_at)} · User {t.user_id}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <TicketStatusBadge status={t.status} />
                <select
                  value={t.status}
                  onChange={(e) =>
                    updateStatus.mutate({ id: t.id, status: e.target.value as TicketStatus })
                  }
                  className="rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-xs text-neutral-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s} className="bg-neutral-900">
                      {s.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
