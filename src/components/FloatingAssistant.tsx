import { AnimatePresence, motion } from "framer-motion";
import { Loader2, MessageSquare, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AssistantMessage, ScriptProject } from "../types";

interface FloatingAssistantProps {
  project: ScriptProject;
  open: boolean;
  onToggle: (open: boolean) => void;
  queuedPrompt: string | null;
  onClearQueuedPrompt: () => void;
  onJumpToScene: (sceneNumber: number) => void;
}

const STARTER_QUESTIONS = [
  "Does Elena behave consistently throughout the story?",
  "Find all scenes where the timeline contradicts itself.",
  "Compare Scene 4 with Scene 12.",
  "Are there any plot holes or prop errors in this screenplay?",
];

export function FloatingAssistant({
  project,
  open,
  onToggle,
  queuedPrompt,
  onClearQueuedPrompt,
  onJumpToScene,
}: FloatingAssistantProps) {
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Ask me about ${project.title}. I retrieve relevant scenes from the screenplay index and cite exact scene references with supporting evidence.`,
      timestamp: new Date().toISOString(),
      followUpQuestions: STARTER_QUESTIONS.slice(0, 3),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMessages([
      {
        id: `welcome-${project.id}`,
        role: "assistant",
        content: `Ask me about ${project.title}. I retrieve relevant scenes from the screenplay index and cite exact scene references with supporting evidence.`,
        timestamp: new Date().toISOString(),
        followUpQuestions: STARTER_QUESTIONS.slice(0, 3),
      },
    ]);
  }, [project.id, project.title]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  const askQuestion = async (rawQuestion: string) => {
    const q = rawQuestion.trim();
    if (!q || loading) return;

    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: q,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/rag/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          scriptTitle: project.title,
          scenes: project.scenes,
          issues: project.analysis.issues,
          history: messages.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not reach Gemini RAG assistant.");
      }

      const assistantMsg: AssistantMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.answer || "No answer returned.",
        timestamp: new Date().toISOString(),
        source: "gemini-live",
        retrievalMethod: data.retrievalMethod,
        citedScenes: Array.isArray(data.citedScenes) ? data.citedScenes : [],
        evidence: Array.isArray(data.evidence) ? data.evidence : [],
        followUpQuestions: Array.isArray(data.followUpQuestions) ? data.followUpQuestions : [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Assistant request failed.";
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: msg,
          timestamp: new Date().toISOString(),
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (queuedPrompt && open) {
      onClearQueuedPrompt();
      void askQuestion(queuedPrompt);
    }
  }, [queuedPrompt, open]);

  return (
    <>
      {/* Floating action button */}
      {!open && (
        <button
          type="button"
          onClick={() => onToggle(true)}
          className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold shadow-xl shadow-violet-950/50 border border-violet-400/30 transition-transform hover:scale-[1.03] cursor-pointer"
          aria-label="Open AI Continuity Assistant"
        >
          <MessageSquare className="w-4 h-4" />
          <span className="hidden sm:inline">Ask Continuum</span>
        </button>
      )}

      {/* Slide-over drawer */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-0 right-0 sm:bottom-5 sm:right-5 z-50 w-full sm:w-[420px] h-[82vh] sm:h-[620px] max-h-[calc(100vh-2rem)] glass-surface-strong sm:rounded-2xl shadow-2xl shadow-black/60 flex flex-col overflow-hidden"
            aria-label="AI Continuity Assistant"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-white">Continuity Assistant</h2>
                <p className="text-xs text-slate-400 truncate max-w-[290px]">
                  RAG grounded in {project.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggle(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/[0.06] cursor-pointer"
                aria-label="Close assistant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`rounded-xl px-4 py-3 text-sm leading-relaxed max-w-[92%] ${
                      msg.role === "user"
                        ? "bg-violet-600 text-white"
                        : msg.error
                          ? "bg-red-500/10 border border-red-500/30 text-red-200"
                          : "bg-[#121722] border border-white/[0.08] text-slate-200"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>

                    {msg.source === "gemini-live" && (
                      <p className="mt-2 text-[11px] text-slate-500 font-mono">
                        Gemini RAG · {msg.retrievalMethod}
                      </p>
                    )}

                    {msg.citedScenes && msg.citedScenes.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {msg.citedScenes.map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => onJumpToScene(num)}
                            className="px-2 py-0.5 text-[11px] font-mono text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/25 rounded cursor-pointer"
                          >
                            Scene {num}
                          </button>
                        ))}
                      </div>
                    )}

                    {msg.evidence && msg.evidence.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-white/[0.07] space-y-2">
                        {msg.evidence.slice(0, 2).map((ev, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => onJumpToScene(ev.sceneNumber)}
                            className="w-full text-left p-2 rounded-lg bg-[#0B0D12] border border-white/[0.06] hover:border-cyan-400/35 transition-colors cursor-pointer"
                          >
                            <p className="text-[11px] font-mono text-cyan-400">
                              Scene {ev.sceneNumber} · {ev.heading}
                            </p>
                            <p className="text-[11px] font-mono text-slate-300 mt-1 line-clamp-2">
                              &ldquo;{ev.quote}&rdquo;
                            </p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
                    <div className="mt-2.5 flex flex-col gap-1.5 w-full">
                      {msg.followUpQuestions.map((fq) => (
                        <button
                          key={fq}
                          type="button"
                          onClick={() => void askQuestion(fq)}
                          className="text-left text-xs text-slate-300 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] rounded-lg px-3 py-2 transition-colors cursor-pointer"
                        >
                          {fq}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Loader2 className="w-4 h-4 text-violet-400 animate-spin" />
                  <span>Retrieving scenes &amp; querying Gemini...</span>
                </div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void askQuestion(input);
              }}
              className="p-3.5 border-t border-white/[0.08] flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about timeline, props, or characters..."
                className="flex-1 bg-[#0B0D12] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white transition-colors cursor-pointer shrink-0"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
