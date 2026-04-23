import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAction, useConvexAuth, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { ChatInterface, type ChatMessage } from "@/components/ai/ChatInterface";
import { UsageBanner } from "@/components/ai/UsageBanner";
import { PaywallCard } from "@/components/ai/PaywallCard";
import { useAiUsage } from "@/hooks/use-ai-usage";
import { useAppContext } from "@/contexts/AppContext";

export function AIChatPage() {
  const location = useLocation();
  const seed = (location.state as { seed?: string } | null)?.seed;
  const { language } = useAppContext();
  const { isAuthenticated } = useConvexAuth();
  const usage = useAiUsage("chat");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [threadId, setThreadId] = useState<Id<"chatThreads"> | undefined>(undefined);

  const threads = useQuery(api.chat.listChatThreads, isAuthenticated ? {} : "skip");
  const initialThreadId = threadId ?? threads?.[0]?._id;
  const chatMessages = useQuery(
    api.chat.listChatMessages,
    initialThreadId ? { threadId: initialThreadId } : "skip",
  );

  const sendChatMessage = useAction(api.aiFeatures.sendChatMessage);

  useEffect(() => {
    if (chatMessages && chatMessages.length > 0 && messages.length === 0) {
      setMessages(chatMessages.map((msg) => ({ role: msg.role, content: msg.content })));
    }
  }, [chatMessages, messages.length]);

  const limitReached = usage.limit !== null && usage.count >= usage.limit;

  const handleSend = useCallback(
    async (message: string) => {
    setMessages((prev) => [...prev, { role: "user", content: message }]);
    setIsLoading(true);
    try {
      const response = await sendChatMessage({
        message,
        language,
        threadId: initialThreadId,
        anonymousId: usage.anonymousId,
      });
      if (response.threadId) {
        setThreadId(response.threadId);
      }
      setMessages((prev) => [...prev, { role: "assistant", content: response.reply }]);
    } catch (error) {
      setMessages((prev) => [...prev, { role: "assistant", content: "AI response failed." }]);
    } finally {
      setIsLoading(false);
    }
    },
    [initialThreadId, language, sendChatMessage, usage.anonymousId],
  );

  useEffect(() => {
    if (seed && messages.length === 0 && !limitReached) {
      void handleSend(seed);
    }
  }, [seed, messages.length, handleSend, limitReached]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pb-10 pt-8 sm:px-6 lg:px-8">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">AI Coach</p>
        <h1 className="text-2xl font-display font-bold text-foreground">Ask a spiritual guide</h1>
        <p className="text-sm text-muted-foreground">
          Get thoughtful explanations and guidance grounded in the sacred text.
        </p>
      </header>

      <UsageBanner count={usage.count} limit={usage.limit} label="messages" />

      {limitReached ? (
        <PaywallCard
          title="You&apos;ve reached your free chat limit"
          description="Upgrade to unlimited AI guidance and deeper study tools."
        />
      ) : null}

      <ChatInterface messages={messages} onSend={handleSend} isLoading={isLoading} disabled={limitReached} />
    </div>
  );
}
