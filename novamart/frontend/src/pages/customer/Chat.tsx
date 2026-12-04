import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Eraser, Sparkles } from "lucide-react";
import { ChatMessageBubble } from "@/components/chat/ChatMessageBubble";
import { ChatInput } from "@/components/chat/ChatInput";
import { Button } from "@/components/ui/Button";
import { chatApi } from "@/api/chat";
import { extractErrorMessage } from "@/api/client";
import { useConversations } from "@/hooks/useConversations";
import { useToast } from "@/hooks/useToast";
import type { ChatMessage } from "@/types";

const SUGGESTIONS = [
  "Where's my order?",
  "How do I return an item?",
  "What's your refund policy?",
  "How do I update my shipping address?",
];

export default function Chat() {
  const location = useLocation();
  const { conversations, upsertConversation } = useConversations();
  const { push } = useToast();

  const initialId = (location.state as { conversationId?: string })?.conversationId;
  const [conversationId, setConversationId] = useState(() => initialId ?? crypto.randomUUID());
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const existing = conversations.find((c) => c.id === initialId);
    return existing?.messages ?? [];
  });
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    const text = input.trim();
    if (!text || isSending) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    const pendingId = crypto.randomUUID();
    const pendingMessage: ChatMessage = {
      id: pendingId,
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
      pending: true,
    };

    const nextMessages = [...messages, userMessage, pendingMessage];
    setMessages(nextMessages);
    setInput("");
    setIsSending(true);

    try {
      const res = await chatApi.send({ message: text, conversation_id: conversationId });
      const finalMessages: ChatMessage[] = [
        ...messages,
        userMessage,
        {
          id: pendingId,
          role: "assistant",
          content: res.answer,
          sources: res.sources,
          createdAt: new Date().toISOString(),
        },
      ];
      setMessages(finalMessages);
      upsertConversation(conversationId, finalMessages);
    } catch (err) {
      const errorMessages: ChatMessage[] = [
        ...messages,
        userMessage,
        {
          id: pendingId,
          role: "assistant",
          content: extractErrorMessage(err, "The AI assistant couldn't respond. Please try again."),
          createdAt: new Date().toISOString(),
          error: true,
        },
      ];
      setMessages(errorMessages);
      push("The assistant ran into an issue answering that.", "error");
    } finally {
      setIsSending(false);
    }
  };

  const startNewChat = async () => {
    try {
      await chatApi.clearMemory();
    } catch {
      // Non-fatal — memory clearing is a nice-to-have.
    }
    setConversationId(crypto.randomUUID());
    setMessages([]);
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-neutral-500">
          Answers are grounded in NovaMart's knowledge base via RAG.
        </p>
        <Button variant="ghost" size="sm" onClick={startNewChat}>
          <Eraser className="h-3.5 w-3.5" /> New chat
        </Button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10">
              <Sparkles className="h-7 w-7 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-neutral-100">
                Ask NovaMart AI anything
              </h2>
              <p className="mt-1 text-sm text-neutral-500">
                Try one of these, or type your own question below.
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setInput(s)}
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-left text-sm text-neutral-300 transition-colors hover:border-emerald-500/30 hover:bg-white/[0.06]"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <ChatMessageBubble key={m.id} message={m} />
          ))}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      <div className="mt-4">
        <ChatInput value={input} onChange={setInput} onSend={send} disabled={isSending} />
      </div>
    </div>
  );
}
