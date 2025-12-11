"use client";

import { useState } from "react";
import { simulateDelay } from "@/lib/api";
import { ScenarioResult } from "@/lib/types";
import { Loader2, Zap, ArrowRight, AlertTriangle, Clock, CheckCircle2 } from "lucide-react";
import { clsx } from "clsx";

interface ScenariosTabProps {
    projectId: string;
}

export default function ScenariosTab({ projectId }: ScenariosTabProps) {
    const [activityId, setActivityId] = useState("");
    const [delayDays, setDelayDays] = useState(10);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<ScenarioResult | null>(null);
    const [error, setError] = useState("");

    async function handleSimulate() {
        if (!activityId) return;
        setLoading(true);
        setError("");
        setResult(null);
        try {
            const data = await simulateDelay(projectId, activityId.trim(), delayDays);

            // Check for backend error (200 OK but with error field)
            if (data.error) {
                setError(data.error);
                return;
            }

            // Validate expected structure
            if (!data.affected_activities || !Array.isArray(data.affected_activities)) {
                setError("Received invalid data from simulation.");
                return;
            }

            setResult(data);
        } catch (err: any) {
            setError(err.message || "Simulation failed. Check activity ID.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
            {/* Input Section */}
            <section className="p-6 rounded-xl bg-white border border-slate-200 shadow-md">
                <h2 className="text-xl font-bold mb-6 text-slate-900 flex items-center gap-2">
                    <Zap className="w-6 h-6 text-yellow-400" />
                    What-If Simulator
                </h2>

                <div className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-1 w-full">
                        <label className="block text-sm text-slate-600 mb-2">Activity ID to Delay</label>
                        <input
                            type="text"
                            placeholder="e.g. A1010"
                            value={activityId}
                            onChange={(e) => setActivityId(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-all font-mono"
                        />
                    </div>

                    <div className="w-full md:w-48">
                        <label className="block text-sm text-slate-600 mb-2">Delay Days</label>
                        <input
                            type="number"
                            min="1"
                            max="365"
                            value={delayDays}
                            onChange={(e) => setDelayDays(parseInt(e.target.value) || 0)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-900 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400 transition-all font-mono"
                        />
                    </div>

                    <button
                        onClick={handleSimulate}
                        disabled={loading || !activityId}
                        className="w-full md:w-auto bg-yellow-500 hover:bg-yellow-400 disabled:bg-slate-200 disabled:text-slate-400 text-black font-bold rounded-lg px-8 py-3 flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-md shadow-yellow-500/20"
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5 fill-current" />}
                        Run Simulation
                    </button>
                </div>

                {error && (
                    <div className="mt-4 p-3 bg-red-500/10 text-red-400 text-sm rounded-lg border border-red-500/20 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        {error}
                    </div>
                )}
            </section>

            {/* Results Section */}
            {result && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-slide-up">
                    {/* Impact Summary */}
                    <div className="lg:col-span-1 space-y-4">
                        <div className="p-6 rounded-xl bg-white shadow-sm border border-slate-200 h-full">
                            <h3 className="text-lg font-semibold mb-4 text-slate-900">Project Impact</h3>

                            <div className="space-y-6">
                                <div>
                                    <div className="text-sm text-slate-500 mb-1">Total Project Delay</div>
                                    <div className={clsx("text-4xl font-bold", result.project_impact_days > 0 ? "text-red-500" : "text-green-600")}>
                                        +{result.project_impact_days} <span className="text-lg text-slate-400 font-normal">days</span>
                                    </div>
                                </div>

                                <div className="p-4 rounded-lg bg-slate-50 space-y-3">
                                    <div>
                                        <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Current Finish</div>
                                        <div className="text-lg text-slate-700 font-mono">{result.original_finish || "N/A"}</div>
                                    </div>
                                    <div className="w-px h-full bg-slate-200 hidden" />
                                    <div>
                                        <div className="text-xs text-slate-500 uppercase tracking-wider font-semibold">New Finish</div>
                                        <div className={clsx("text-lg font-mono font-bold", result.project_impact_days > 0 ? "text-red-500" : "text-slate-700")}>
                                            {result.new_finish || "N/A"}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 text-sm text-slate-500 bg-slate-50 p-3 rounded-lg">
                                    <Clock className="w-4 h-4 text-blue-500" />
                                    <span>Affected Activities: <strong className="text-slate-900">{result.affected_count}</strong></span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Affected Activities List */}
                    <div className="lg:col-span-2">
                        <div className="p-6 rounded-xl bg-white shadow-sm border border-slate-200 h-full max-h-[500px] flex flex-col">
                            <h3 className="text-lg font-semibold mb-4 text-slate-900 flex items-center justify-between">
                                <span>Cascade Effect</span>
                                <span className="text-xs font-normal text-slate-500">How the delay propagates downstream</span>
                            </h3>

                            <div className="overflow-y-auto custom-scrollbar flex-1 pr-2">
                                {result.affected_activities.length > 0 ? (
                                    <table className="w-full text-sm text-left">
                                        <thead className="text-xs uppercase bg-slate-50 text-slate-500 sticky top-0 backdrop-blur-md">
                                            <tr>
                                                <th className="px-4 py-3 rounded-l-lg">Activity</th>
                                                <th className="px-4 py-3 text-right rounded-r-lg">Push (Days)</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {result.affected_activities.map((act) => (
                                                <tr key={act.id} className="hover:bg-slate-50 transition-colors">
                                                    <td className="px-4 py-3">
                                                        <div className="font-medium text-slate-900">{act.name}</div>
                                                        <div className="text-xs text-slate-500 font-mono">{act.id}</div>
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        <span className="bg-red-500/10 text-red-400 px-2 py-1 rounded font-bold text-xs border border-red-500/20">
                                                            +{act.delay_days}d
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-48 text-slate-500">
                                        <CheckCircle2 className="w-10 h-10 mb-3 text-green-500/50" />
                                        <p>No downstream impact detected.</p>
                                        <p className="text-xs mt-1">Activity may have float absorbing the delay.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {!result && !loading && (
                <div className="text-center py-12">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 border border-dashed border-slate-300 mb-4">
                        <Zap className="w-8 h-8 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-600">Ready to Simulate</h3>
                    <p className="text-slate-500 max-w-md mx-auto mt-2">
                        Enter an activity ID and delay duration to see how it ripples through the schedule logic and calculates project slippage.
                    </p>
                </div>
            )}
        </div>
    );
}
