import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MessageSquare, BookOpen, Ticket, History, ArrowRight, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { useAuth } from "@/hooks/useAuth";
import { useConversations } from "@/hooks/useConversations";

const QUICK_LINKS = [
  {
    to: "/chat",
    icon: MessageSquare,
    title: "Start an AI chat",
    description: "Get instant, grounded answers from NovaMart's assistant.",
  },
  {
    to: "/tickets",
    icon: Ticket,
    title: "Raise a ticket",
    description: "Need a human? Open a support ticket in seconds.",
  },
  {
    to: "/knowledge-base",
    icon: BookOpen,
    title: "Browse the knowledge base",
    description: "Self-serve answers to the most common questions.",
  },
  {
    to: "/history",
    icon: History,
    title: "Revisit past conversations",
    description: "Pick up right where you left off.",
  },
];

export default function Dashboard() {
  const { user } = useAuth();
  const { conversations } = useConversations();

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-emerald-500/10 via-white/[0.02] to-transparent p-6 lg:p-8"
      >
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="relative flex items-center gap-2 text-emerald-400">
          <Sparkles className="h-4 w-4" />
          <span className="text-xs font-medium uppercase tracking-wider">Welcome back</span>
        </div>
        <h2 className="relative mt-2 text-2xl font-semibold text-white lg:text-3xl">
          Hi {user?.name?.split(" ")[0] ?? "there"}, how can we help today?
        </h2>
        <p className="relative mt-2 max-w-xl text-sm text-neutral-400">
          Ask the AI assistant anything, dig through the knowledge base, or open a ticket if you
          need a hand from our team.
        </p>
        <Link
          to="/chat"
          className="relative mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-medium text-neutral-950 transition-colors hover:bg-emerald-400"
        >
          Start chatting <ArrowRight className="h-4 w-4" />
        </Link>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {QUICK_LINKS.map(({ to, icon: Icon, title, description }, i) => (
          <motion.div
            key={to}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link to={to}>
              <Card className="group h-full transition-colors hover:border-emerald-500/30 hover:bg-white/[0.05]">
                <CardContent className="flex h-full flex-col gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-100">{title}</h3>
                    <p className="mt-1 text-xs text-neutral-500">{description}</p>
                  </div>
                  <ArrowRight className="mt-auto h-4 w-4 text-neutral-600 transition-transform group-hover:translate-x-1 group-hover:text-emerald-400" />
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>

      <Card>
        <CardContent>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-neutral-100">Recent conversations</h3>
            <Link to="/history" className="text-xs text-emerald-400 hover:text-emerald-300">
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-2">
            {conversations.length === 0 && (
              <p className="text-sm text-neutral-500">
                No conversations yet — start one from the AI Chat page.
              </p>
            )}
            {conversations.slice(0, 4).map((c) => (
              <Link
                key={c.id}
                to="/chat"
                state={{ conversationId: c.id }}
                className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 text-sm transition-colors hover:bg-white/[0.05]"
              >
                <span className="truncate text-neutral-300">{c.title}</span>
                <span className="shrink-0 text-xs text-neutral-600">
                  {new Date(c.updatedAt).toLocaleDateString()}
                </span>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
