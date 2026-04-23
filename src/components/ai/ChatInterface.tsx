import { useState } from "react";
import { Copy, Share2, Sparkles, UserCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type ChatInterfaceProps = {
  messages: ChatMessage[];
  onSend: (message: string) => void;
  isLoading: boolean;
  disabled?: boolean;
};

const quickTopics = ["Love", "Peace", "Faith", "Prayer", "Forgiveness", "Hope"];

export function ChatInterface({ messages, onSend, isLoading, disabled }: ChatInterfaceProps) {
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim() || disabled) return;
    onSend(input.trim());
    setInput("");
  };

  const handleCopy = async (content: string) => {
    await navigator.clipboard.writeText(content);
    toast.success("Copied to clipboard");
  };

  const handleShare = async (content: string) => {
    if (navigator.share) {
      await navigator.share({ text: content });
    } else {
      await navigator.clipboard.writeText(content);
      toast.success("Copied to clipboard");
    }
  };

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex-1 space-y-4 overflow-y-auto rounded-3xl border border-border/60 bg-background/80 p-4 shadow-sm backdrop-blur">
        {messages.length === 0 ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-dashed border-border/70 bg-muted/30 p-6 text-center">
              <Sparkles className="mx-auto mb-3 h-8 w-8 text-orange-500" />
              <p className="text-sm text-muted-foreground">
                Ask anything about the sacred text or choose a quick topic.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {quickTopics.map((topic) => (
                <Button
                  key={topic}
                  variant="secondary"
                  size="sm"
                  disabled={disabled}
                  onClick={() => onSend(topic)}
                >
                  {topic}
                </Button>
              ))}
            </div>
          </div>
        ) : null}

        {messages.map((message, index) => {
          const isUser = message.role === "user";
          return (
            <div
              key={`${message.role}-${index}`}
              className={cn("flex", isUser ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "group max-w-[80%] rounded-2xl px-4 py-3 text-sm shadow-sm",
                  isUser
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground",
                )}
              >
                <div className="flex items-center gap-2">
                  {isUser ? <UserCircle2 className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                  <p className="whitespace-pre-wrap">{message.content}</p>
                </div>
                <div className="mt-2 hidden items-center gap-2 text-xs opacity-80 group-hover:flex">
                  <button
                    type="button"
                    className="inline-flex items-center gap-1"
                    onClick={() => void handleCopy(message.content)}
                  >
                    <Copy className="h-3 w-3" /> Copy
                  </button>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1"
                    onClick={() => void handleShare(message.content)}
                  >
                    <Share2 className="h-3 w-3" /> Share
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {isLoading ? (
          <div className="flex justify-start">
            <div className="max-w-[70%] rounded-2xl bg-muted px-4 py-3 text-sm text-foreground">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                <span className="animate-pulse">Thinking...</span>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={disabled ? "Limit reached" : "Ask a question..."}
          disabled={disabled}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              handleSend();
            }
          }}
        />
        <Button onClick={handleSend} disabled={disabled || isLoading}>
          Send
        </Button>
      </div>
    </div>
  );
}
