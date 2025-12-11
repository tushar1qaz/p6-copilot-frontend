"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { MessageCircle, X, Send, Loader2, Bot } from "lucide-react";
import { askQuestion } from "@/lib/api";
import { clsx } from "clsx";

export default function FloatingChatbot() {
    const params = useParams();
    const projectId = params?.id as string;

    const [isOpen, setIsOpen] = useState(false);
    const [question, setQuestion] = useState("");
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    // Initial greeting & Reset on project change
    useEffect(() => {
        setHistory([
            { role: "assistant", msg: "Hello! I'm your ScheduleIQ AI. Ask me anything about your schedule." }
        ]);
        setQuestion("");
    }, [projectId]);

    async function send() {
        if (!question.trim()) return;

        const currentQuestion = question;
        setQuestion("");
        setHistory(prev => [...prev, { role: "user", msg: currentQuestion }]);
        setLoading(true);

        try {
            if (!projectId) {
                // improved fallback for non-project pages
                setTimeout(() => {
                    setHistory(prev => [...prev, { role: "assistant", msg: "I can currently only answer questions when you are inside a specific project dashboard. Please open a project to start analyzing." }]);
                    setLoading(false);
                }, 500);
                return;
            }

            const res = await askQuestion(projectId, currentQuestion);

            // Parse suggestions
            let answerText = res.answer;
            let suggestions: string[] = [];

            if (answerText.includes("<<SUGGESTIONS>>")) {
                const parts = answerText.split("<<SUGGESTIONS>>");
                answerText = parts[0].trim();
                suggestions = parts[1].trim().split("\n").filter((s: string) => s.trim().length > 0);
            }

            setHistory(prev => [...prev, { role: "assistant", msg: answerText, suggestions }]);
        } catch (err) {
            setHistory(prev => [...prev, { role: "assistant", msg: "Sorry, I encountered an error answering that. Please try again." }]);
        } finally {
            setLoading(false);
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            send();
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            {/* Chat Window */}
            <div
                className={clsx(
                    "bg-white border border-slate-200 shadow-2xl rounded-2xl overflow-hidden transition-all duration-300 origin-bottom-right mb-4 flex flex-col",
                    isOpen ? "w-[380px] h-[500px] opacity-100 scale-100" : "w-0 h-0 opacity-0 scale-95 pointer-events-none"
                )}
            >
                {/* Header */}
                <div className="bg-slate-50 p-4 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-indigo-500/20 rounded-lg">
                            <Bot className="w-5 h-5 text-indigo-400" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 text-sm">ScheduleIQ</h3>
                            <div className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                <span className="text-xs text-slate-400">Online</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white scroll-smooth">
                    {history.map((h, i) => (
                        <div key={i} className={clsx("flex gap-3", h.role === "user" ? "flex-row-reverse" : "flex-row")}>
                            <div className={clsx(
                                "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                                h.role === "user" ? "bg-slate-100" : "bg-blue-50"
                            )}>
                                {h.role === "user" ? <div className="text-xs font-bold text-slate-600">YOU</div> : <Bot className="w-4 h-4 text-primary" />}
                            </div>
                            <div className="flex flex-col gap-2 max-w-[80%]">
                                <div className={clsx(
                                    "px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap",
                                    h.role === "user"
                                        ? "bg-primary text-white rounded-br-none"
                                        : "bg-slate-50 text-slate-800 border border-slate-200 rounded-bl-none"
                                )}>
                                    {h.msg}
                                </div>
                                {/* Suggestions Chips */}
                                {h.suggestions && h.suggestions.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {h.suggestions.map((s: string, idx: number) => (
                                            <button
                                                key={idx}
                                                onClick={() => {
                                                    setQuestion(s);
                                                    // hack: trigger send immediately next tick
                                                    setTimeout(() => {
                                                        const sendBtn = document.getElementById('chat-send-btn');
                                                        sendBtn?.click();
                                                    }, 0);
                                                }}
                                                className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-100 rounded-full text-xs text-primary hover:text-blue-700 transition-colors text-left"
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex gap-3">
                            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                                <Bot className="w-4 h-4 text-primary" />
                            </div>
                            <div className="bg-slate-50 border border-slate-200 px-4 py-3 rounded-2xl rounded-bl-none flex gap-1 items-center">
                                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Input */}
                <div className="p-3 bg-slate-50/50 border-t border-slate-200">
                    <div className="relative flex items-center bg-white border border-slate-200 rounded-xl focus-within:ring-1 focus-within:ring-primary/50 focus-within:border-primary/50 transition-all">
                        <input
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            onKeyDown={handleKeyDown}
                            disabled={loading}
                            className="flex-1 bg-transparent px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:opacity-50"
                            placeholder="Ask ScheduleIQ..."
                        />
                        <button
                            id="chat-send-btn"
                            onClick={send}
                            disabled={!question.trim() || loading}
                            className="p-2 mr-1 text-slate-400 hover:text-indigo-400 disabled:opacity-50 disabled:hover:text-slate-400 transition-colors"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={clsx(
                    "group relative flex items-center justify-center w-14 h-14 rounded-full shadow-lg shadow-blue-500/30 transition-all duration-300 hover:scale-110 active:scale-95",
                    isOpen ? "bg-slate-200 text-slate-600 rotate-90" : "bg-primary text-white hover:bg-blue-600"
                )}
            >
                {isOpen ? (
                    <X className="w-6 h-6" />
                ) : (
                    <>
                        <MessageCircle className="w-7 h-7" />
                        <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-slate-900 animate-pulse"></span>
                    </>
                )}
            </button>
        </div>
    );
}

