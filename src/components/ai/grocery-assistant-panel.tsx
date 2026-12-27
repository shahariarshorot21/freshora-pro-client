"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, CheckCircle2, Minus, Plus, RotateCcw } from "lucide-react";
import { aiService } from "@/services/ai.service";
import { getErrorMessage } from "@/lib/utils";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  bullets?: string[];
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "welcome",
    sender: "bot",
    text: "Hello! Welcome to FresHora. How can I help you today?",
    bullets: [
      "Product Recommendations",
      "Shopping Tips",
      "Meal-wise Suggestions",
      "Alternative Products",
      "Weekly Shopping List",
    ],
  },
];

export function GroceryAssistantPanel({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [serviceStatus, setServiceStatus] = useState<"unknown" | "connected" | "unavailable">("unknown");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = scrollRef.current;
    if (container) container.scrollTop = container.scrollHeight;
  }, [messages, sending, minimized]);

  const sendPrompt = async (text: string) => {
    const prompt = text.trim();
    if (!prompt || sending) return;

    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: prompt,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setSending(true);

    try {
      const conversation = nextMessages
        .filter((m) => m.id !== "welcome")
        .slice(-10)
        .map((m) => ({
          role: m.sender === "user" ? ("user" as const) : ("model" as const),
          text: m.text,
        }));

      const res = await aiService.ask(prompt, conversation);
      const replyText = res?.data?.answer;
      if (!replyText) {
        throw new Error("The AI assistant did not return an answer. Please try again.");
      }

      setServiceStatus("connected");
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: "bot",
          text: replyText,
          bullets: res?.data?.suggestions,
        },
      ]);
    } catch (error) {
      const message = getErrorMessage(
        error,
        "AI service is busy right now. Please sign in and try again.",
      );
      if (/not configured|unavailable|api key/i.test(message)) {
        setServiceStatus("unavailable");
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          sender: "bot",
          text: message,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-emerald-900/15 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between bg-[#0c5c32] px-4 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
            <Bot className="h-5 w-5" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold">FresHora AI Assistant</p>
              <span
                className={`inline-flex items-center gap-1 text-[11px] ${
                  serviceStatus === "unavailable"
                    ? "text-amber-200"
                    : "text-emerald-200"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    serviceStatus === "unavailable"
                      ? "bg-amber-300"
                      : serviceStatus === "connected"
                        ? "bg-emerald-300"
                        : "bg-emerald-200/60"
                  }`}
                />
                {serviceStatus === "connected"
                  ? "Connected"
                  : serviceStatus === "unavailable"
                    ? "Unavailable"
                    : "Gemini"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setMessages(INITIAL_MESSAGES);
              setServiceStatus("unknown");
            }}
            aria-label="Clear conversation"
            title="Clear conversation"
            className="rounded-lg p-1.5 text-white/85 hover:bg-white/10"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMinimized((v) => !v)}
            aria-label="Toggle assistant"
            aria-expanded={!minimized}
            className="rounded-lg p-1.5 text-white/85 hover:bg-white/10"
          >
            {minimized ? <Plus className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {!minimized && (
        <>
          <div
            ref={scrollRef}
            className={`flex-1 space-y-3.5 overflow-y-auto bg-[#f7faf8] p-4 ${
              compact ? "max-h-[540px]" : "max-h-[430px]"
            }`}
          >
            {messages.map((m) =>
              m.sender === "user" ? (
                <div key={m.id} className="flex justify-end">
                  <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-[#dff3e6] px-3.5 py-2 text-xs font-medium text-[#0c4a28]">
                    {m.text}
                  </div>
                </div>
              ) : (
                <div key={m.id} className="flex items-start gap-2.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-700">
                    <Bot className="h-4 w-4" />
                  </div>

                  <div className="max-w-[86%] rounded-2xl rounded-tl-sm border bg-white p-3 text-xs text-slate-700 shadow-sm">
                    <p className="whitespace-pre-line leading-relaxed">{m.text}</p>

                    {m.bullets && m.bullets.length > 0 && (
                      <ul className="mt-2 space-y-1.5">
                        {m.bullets.map((b) => (
                          <li key={b} className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                  </div>
                </div>
              ),
            )}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Bot className="h-4 w-4" />
                Thinking...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendPrompt(input);
            }}
            className="flex items-center gap-2 border-t bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about groceries..."
              disabled={sending}
              className="h-10 flex-1 rounded-full border border-border/80 bg-[#f7faf8] px-4 text-xs outline-none transition focus:border-primary focus:bg-white disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white transition hover:bg-[#15803d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </>
      )}
    </div>
  );
}