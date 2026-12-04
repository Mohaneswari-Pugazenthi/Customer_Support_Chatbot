import { useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Ticket as TicketIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/shared/EmptyState";
import { TicketStatusBadge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import { ticketsApi } from "@/api/tickets";
import { extractErrorMessage } from "@/api/client";
import { useToast } from "@/hooks/useToast";
import { formatDate } from "@/lib/utils";
import type { TicketCreatePayload } from "@/types";

export default function Tickets() {
  const [modalOpen, setModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const { push } = useToast();

  const {
    data: tickets,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["tickets"],
    queryFn: ticketsApi.list,
    retry: false,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TicketCreatePayload>();

  const createMutation = useMutation({
    mutationFn: ticketsApi.create,
    onSuccess: () => {
      push("Ticket submitted — our team will follow up soon.", "success");
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      reset();
      setModalOpen(false);
    },
    onError: (err) => push(extractErrorMessage(err, "Could not create the ticket."), "error"),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-neutral-500">
          Track requests you've escalated to the NovaMart support team.
        </p>
        <Button size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" /> New ticket
        </Button>
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 text-sm text-neutral-500">
          <Spinner /> Loading tickets…
        </div>
      )}

      {isError && (
        <EmptyState
          icon={TicketIcon}
          title="Tickets aren't loading right now"
          description="The ticket listing endpoint isn't finished on the backend yet (ticket_routes.py is still a stub). You can still submit a new ticket below once that route is live."
        />
      )}

      {!isLoading && !isError && (!tickets || tickets.length === 0) && (
        <EmptyState
          icon={TicketIcon}
          title="No tickets yet"
          description="Open a ticket any time you need a human from the NovaMart team."
          action={
            <Button size="sm" onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" /> New ticket
            </Button>
          }
        />
      )}

      <div className="space-y-3">
        {tickets?.map((t) => (
          <Card key={t.id}>
            <CardContent className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-100">{t.subject}</p>
                <p className="mt-1 line-clamp-1 text-xs text-neutral-500">{t.description}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-neutral-600">{formatDate(t.created_at)}</span>
                <TicketStatusBadge status={t.status} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New support ticket">
        <form
          onSubmit={handleSubmit((data) => createMutation.mutate(data))}
          className="space-y-4"
        >
          <Input
            label="Subject"
            placeholder="Brief summary of your issue"
            error={errors.subject?.message}
            {...register("subject", { required: "Subject is required" })}
          />
          <Textarea
            label="Description"
            rows={5}
            placeholder="Give us the details — order number, what happened, what you expected."
            error={errors.description?.message}
            {...register("description", { required: "Description is required" })}
          />
          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Submit ticket
          </Button>
        </form>
      </Modal>
    </div>
  );
}
