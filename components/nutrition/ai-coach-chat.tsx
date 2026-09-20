"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Sparkles, Send, Mic, MicOff, X, RefreshCw } from "lucide-react";

interface Message {
  role: "user" | "model";
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

interface AICoachChatProps {
  coachType?: "nutrition" | "fitness";
  systemContext?: string;
  placeholder?: string;
  onClose?: () => void;
}

export function AICoachChat({
  coachType = "nutrition",
  systemContext,
  placeholder,
  onClose,
}: AICoachChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      content: coachType === "nutrition"
        ? "Hi! I'm your Lifeify Nutrition Coach ?? I can help you with meal planning, macro tracking, food swaps, and personalized nutrition advice. What would you like to know?"
        : "Hi! I'm your Lifeify Fitness Coach ?? I can help you build workout plans, improve form, track progress, and reach your fitness goals. What can I help you with?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const apiEndpoint = coachType === "nutrition" ? "/api/ai/nutrition-chat" : "/api/ai/fitness-chat";

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return;
    setError(null);

    const userMsg: Message = { role: "user", content: text.trim(), timestamp: new Date() };
    const history = messages.map(m => ({ role: m.role, content: m.content }));

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    // Add streaming placeholder
    const streamingId = Date.now();
    setMessages(prev => [
      ...prev,
      { role: "model", content: "", timestamp: new Date(), isStreaming: true },
    ]);

    abortRef.current = new AbortController();

    try {
      const res = await fetch(apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text.trim(), history }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        // If 401 (not logged in), fall back to simulated response
        if (res.status === 401) {
          await simulateResponse(text, coachType);
          return;
        }
        throw new Error(`Server error ${res.status}`);
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          setMessages(prev => {
            const updated = [...prev];
            const lastIdx = updated.length - 1;
            if (updated[lastIdx]?.isStreaming) {
              updated[lastIdx] = { ...updated[lastIdx], content: accumulated };
            }
            return updated;
          });
        }
      }

      // Mark streaming complete
      setMessages(prev => {
        const updated = [...prev];
        const lastIdx = updated.length - 1;
        if (updated[lastIdx]?.isStreaming) {
          updated[lastIdx] = { ...updated[lastIdx], isStreaming: false };
        }
        return updated;
      });
    } catch (err: any) {
      if (err.name === "AbortError") return;
      // Fallback to simulated response on network error
      await simulateResponse(text, coachType);
    } finally {
      setIsLoading(false);
    }
  }, [messages, isLoading, apiEndpoint, coachType]);

  async function simulateResponse(query: string, type: string) {
    const responses: Record<string, string[]> = {
      nutrition: [
        "Great question! For optimal nutrition, focus on whole foods with balanced macros. Aim for 0.8-1g protein per lb of bodyweight, complex carbs for energy, and healthy fats for hormones. ??",
        "To hit your calorie goals, try meal prepping on Sundays. Cook a large batch of protein (chicken, eggs, legumes) and pair with pre-cut veggies. This makes healthy choices effortless! ??",
        "Your LifeScore will improve when you consistently hit hydration targets. Try drinking 500ml right when you wake up � it kickstarts your metabolism and hydrates your cells! ??",
      ],
      fitness: [
        "For muscle growth, focus on progressive overload � increase weight, reps, or sets each week. Track everything so you can see the trend! ??",
        "Recovery is just as important as training. Aim for 7-9 hours of sleep, adequate protein, and at least one full rest day per week. This is when muscles actually grow! ??",
        "Consistency beats intensity every time. A moderate workout 4x per week will outperform occasional extreme sessions. Build habits, not just motivation! ??",
      ],
    };
    const options = responses[type] || responses.nutrition;
    const response = options[Math.floor(Math.random() * options.length)];

    let displayed = "";
    for (let i = 0; i < response.length; i++) {
      await new Promise(r => setTimeout(r, 15));
      displayed += response[i];
      setMessages(prev => {
        const updated = [...prev];
        const lastIdx = updated.length - 1;
        if (updated[lastIdx]?.isStreaming) {
          updated[lastIdx] = { ...updated[lastIdx], content: displayed };
        }
        return updated;
      });
    }
    setMessages(prev => {
      const updated = [...prev];
      const lastIdx = updated.length - 1;
      if (updated[lastIdx]?.isStreaming) {
        updated[lastIdx] = { ...updated[lastIdx], isStreaming: false };
      }
      return updated;
    });
    setIsLoading(false);
  }

  const suggestedQuestions =
    coachType === "nutrition"
      ? ["How do I hit my protein goals?", "What should I eat post-workout?", "Best foods for fat loss?"]
      : ["Create a 3-day workout plan", "How do I fix my squat form?", "What is progressive overload?"];

  return (
    <div className="flex flex-col h-full bg-[#0a0f1e] rounded-2xl overflow-hidden border border-white/8">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/8 bg-slate-900/60 backdrop-blur-sm shrink-0">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${coachType === "nutrition" ? "bg-emerald-500/20 text-emerald-400" : "bg-cyan-500/20 text-cyan-400"}`}>
          <Sparkles size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-white">{coachType === "nutrition" ? "Nutrition Coach" : "Fitness Coach"} AI</p>
          <p className="text-[10px] text-white/40">Powered by Gemini � Always streaming</p>
        </div>
        <div className="flex items-center gap-1">
          {isLoading && (
            <button
              onClick={() => { abortRef.current?.abort(); setIsLoading(false); }}
              className="p-1.5 rounded-lg text-white/40 hover:text-rose-400 transition-colors"
              title="Stop generating"
            >
              <X size={14} />
            </button>
          )}
          {onClose && (
            <button onClick={onClose} className="p-1.5 rounded-lg text-white/40 hover:text-white transition-colors">
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-slide-up-spring`}>
            {msg.role === "model" && (
              <div className={`w-6 h-6 rounded-lg shrink-0 mr-2 flex items-center justify-center text-[10px] mt-0.5 ${coachType === "nutrition" ? "bg-emerald-500/20 text-emerald-400" : "bg-cyan-500/20 text-cyan-400"}`}>
                ?
              </div>
            )}
            <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
              msg.role === "user"
                ? "bg-cyan-500/20 text-cyan-100 rounded-tr-sm border border-cyan-500/20"
                : "bg-slate-800/60 text-white/90 rounded-tl-sm border border-white/8"
            }`}>
              {msg.content}
              {msg.isStreaming && (
                <span className="inline-flex gap-0.5 ml-1 align-middle">
                  <span className="typing-dot w-1 h-1 rounded-full bg-current inline-block" />
                  <span className="typing-dot w-1 h-1 rounded-full bg-current inline-block" />
                  <span className="typing-dot w-1 h-1 rounded-full bg-current inline-block" />
                </span>
              )}
            </div>
          </div>
        ))}
        {error && (
          <div className="text-center text-xs text-rose-400 bg-rose-900/20 rounded-lg p-2">{error}</div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions */}
      {messages.length <= 2 && !isLoading && (
        <div className="px-4 pb-2 flex gap-2 overflow-x-auto shrink-0">
          {suggestedQuestions.map((q, i) => (
            <button
              key={i}
              onClick={() => sendMessage(q)}
              className="shrink-0 text-[10px] font-semibold px-3 py-1.5 rounded-full bg-slate-800/60 border border-white/10 text-white/60 hover:text-white hover:border-white/20 transition-all"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="px-3 pb-3 pt-2 border-t border-white/8 shrink-0">
        <div className="flex items-center gap-2 bg-slate-800/50 rounded-xl border border-white/10 px-3 py-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage(input)}
            placeholder={placeholder || (coachType === "nutrition" ? "Ask about nutrition�" : "Ask about fitness�")}
            className="flex-1 bg-transparent text-sm text-white placeholder:text-white/30 outline-none min-w-0"
            disabled={isLoading}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isLoading}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
              input.trim() && !isLoading
                ? coachType === "nutrition" ? "bg-emerald-500 text-white" : "bg-cyan-500 text-slate-950"
                : "bg-slate-700/50 text-white/20"
            }`}
          >
            {isLoading ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <Send size={14} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
