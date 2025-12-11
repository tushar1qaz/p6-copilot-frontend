"use client";

import { useState } from "react";
import { askQuestion } from "@/lib/api";

export default function ChatPanel({ projectId }: { projectId: string }) {
    const [question, setQuestion] = useState("");
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    async function send() {
        if (!question) return;
        setLoading(true);

        const res = await askQuestion(projectId, question);

        setHistory([
            ...history,
            { role: "user", msg: question },
            { role: "assistant", msg: res.answer },
        ]);

        setQuestion("");
        setLoading(false);
    }

    return (
        <div className="bg-white shadow rounded p-6 border border-gray-200">
            <h2 className="text-xl font-bold mb-4">Ask the Copilot 🤖</h2>

            <div className="mb-4 max-h-64 overflow-auto border p-3 rounded bg-gray-50">
                {history.map((h, i) => (
                    <div key={i} className="mb-3">
                        <p className={h.role === "user" ? "font-bold" : "text-blue-700"}>
                            {h.role === "user" ? "You:" : "Copilot:"}
                        </p>
                        <p>{h.msg}</p>
                    </div>
                ))}
            </div>

            <div className="flex gap-2">
                <input
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    className="flex-1 p-2 border rounded"
                    placeholder="Ask anything about your schedule..."
                />

                <button
                    onClick={send}
                    className="bg-black text-white px-4 py-2 rounded"
                >
                    {loading ? "..." : "Send"}
                </button>
            </div>
        </div>
    );
}
