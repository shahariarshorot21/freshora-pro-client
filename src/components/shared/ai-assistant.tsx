"use client";

import { useState } from "react";
import { Bot, Send, X, Sparkles, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";
import { aiService } from "@/services/ai.service";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "model"; text: string };

const quickPrompts = [
  "Suggest a weekly grocery list",
  "Healthy breakfast items",
  "Alternatives to sugar",
  "What does 1 dozen mean?",
];

export function AiAssistant() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { role: "model", text: "Hi! I'm FresHora's grocery assistant. Ask me for product ideas, meal-based grocery lists, or smart alternatives." },
  ]);

  const send = async (text?: string) => {
    const message = (text ?? input).trim();
    if (!message || loading) return;
    if (!user) {
      setMessages((m) => [...m, { role: "user", text: message }, { role: "model", text: "Please log in to use the AI assistant. I can help you after you sign in!" }]);
      setInput("");
      return;
    }
    const next: Msg[] = [...messages, { role: "user", text: message }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await aiService.ask(message, next.filter((m) => m.role === "user" || m.role === "model").slice(-10));
      const answer = (res.data as { answer?: string; message?: string })?.answer || (res.data as { message?: string })?.message || "I couldn't generate a response right now.";
      setMessages((m) => [...m, { role: "model", text: answer }]);
    } catch {
      setMessages((m) => [...m, { role: "model", text: "Sorry, I couldn't reach the assistant right now. Please try again in a moment." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button onClick={() => setOpen((v) => !v)} className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/30 transition hover:scale-105" aria-label="Open AI assistant">
        {open ? <X className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }} className="fixed bottom-24 right-5 z-50 flex h-[520px] w-[min(92vw,380px)] flex-col overflow-hidden rounded-2xl border bg-white shadow-2xl">
            <div className="flex items-center gap-3 bg-primary px-4 py-4 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20"><Bot className="h-5 w-5" /></div>
              <div>
                <p className="font-semibold">FresHora Assistant</p>
                <p className="text-xs text-white/80">Smart grocery help</p>
              </div>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto bg-[#f7fbf7] p-4">
              {messages.map((m, i) => (
                <div key={i} className={cn("max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-6", m.role === "user" ? "ml-auto bg-primary text-white" : "bg-white border text-foreground")}>
                  {m.text}
                </div>
              ))}
              {loading && <div className="flex w-fit items-center gap-2 rounded-2xl border bg-white px-3.5 py-2.5 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Thinking...</div>}
            </div>
            <div className="border-t bg-white p-3">
              <div className="mb-2 flex flex-wrap gap-1.5">
                {quickPrompts.slice(0, 2).map((p) => (
                  <button key={p} onClick={() => send(p)} className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-secondary-foreground hover:bg-accent">{p}</button>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask about groceries..." className="h-10 flex-1 rounded-xl border px-3 text-sm outline-none focus:ring-2 focus:ring-ring/30" />
                <Button size="icon" onClick={() => send()} disabled={loading}><Send className="h-4 w-4" /></Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
