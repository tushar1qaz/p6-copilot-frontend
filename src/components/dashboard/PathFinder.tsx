"use client";

import { useState } from "react";
import { fetchPath } from "@/lib/api";
import { NetworkPath } from "@/lib/types";
import { Search, ArrowRight, Loader2, Route } from "lucide-react";
import { clsx } from "clsx";

interface PathFinderProps {
    projectId: string;
}

export default function PathFinder({ projectId }: PathFinderProps) {
    const [fromId, setFromId] = useState("");
    const [toId, setToId] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<NetworkPath | null>(null);
    const [error, setError] = useState("");

    async function handleSearch() {
        if (!fromId || !toId) return;
        setLoading(true);
        setError("");
        setResult(null);
        try {
            const data = await fetchPath(projectId, fromId.trim(), toId.trim());
            setResult(data);
        } catch (err) {
            setError("Failed to find path. Check activity IDs.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="p-5 rounded-xl bg-white shadow-sm border border-slate-200 h-full">
            <h3 className="text-lg font-semibold mb-4 text-slate-900 flex items-center gap-2">
                <Route className="w-5 h-5 text-blue-600" />
                Logic Path Finder
            </h3>

            <div className="flex gap-2 mb-6">
                <input
                    type="text"
                    placeholder="From Activity ID"
                    value={fromId}
                    onChange={(e) => setFromId(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                />
                <ArrowRight className="w-5 h-5 text-slate-400 self-center" />
                <input
                    type="text"
                    placeholder="To Activity ID"
                    value={toId}
                    onChange={(e) => setToId(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
                />
                <button
                    onClick={handleSearch}
                    disabled={loading || !fromId || !toId}
                    className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg px-4 py-2 flex items-center gap-2 transition-colors"
                >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                    Find
                </button>
            </div>

            {error && (
                <div className="p-3 bg-red-500/10 text-red-400 text-sm rounded-lg border border-red-500/20 mb-4">
                    {error}
                </div>
            )}

            {result && (
                <div className="space-y-4 animate-fade-in">
                    <div className="flex gap-4 text-sm">
                        <div className="px-3 py-2 bg-slate-50 rounded-lg border border-slate-200">
                            <span className="text-slate-500 mr-2">Total Paths:</span>
                            <span className="font-bold text-slate-900">{result.total_paths}</span>
                        </div>
                        {result.longest_path.path.length > 0 && (
                            <div className="px-3 py-2 bg-slate-50 rounded-lg border border-slate-200">
                                <span className="text-slate-500 mr-2">Longest Duration:</span>
                                <span className="font-bold text-yellow-600">{result.longest_path.total_duration_days} days</span>
                            </div>
                        )}
                    </div>

                    {result.longest_path.path.length > 0 ? (
                        <div className="bg-slate-50 rounded-lg border border-slate-200 p-3 max-h-[300px] overflow-y-auto custom-scrollbar">
                            <div className="text-xs uppercase text-slate-500 font-bold mb-2 sticky top-0 bg-slate-50/95 backdrop-blur-sm py-1">Longest Path Sequence</div>
                            <div className="space-y-2">
                                {result.longest_path.path.map((actId, idx) => (
                                    <div key={idx} className="flex items-center gap-3 text-sm">
                                        <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs flex-shrink-0">
                                            {idx + 1}
                                        </div>
                                        <div className="font-mono text-blue-600">{actId}</div>
                                        {idx < result.longest_path.path.length - 1 && (
                                            <div className="h-4 w-px bg-slate-300 mx-auto" />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="text-slate-500 text-center py-4">No logic path found between these activities.</div>
                    )}
                </div>
            )}

            {!result && !loading && !error && (
                <div className="text-slate-500 text-sm text-center py-8 opacity-60">
                    Enter activity IDs to trace logic flow
                </div>
            )}
        </div>
    );
}
