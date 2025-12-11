"use client";

import { useState } from "react";
import { useLookahead, useMilestones, useStatusBreakdown, useSCurve } from "@/hooks/useProjectData";
import { Loader2, Calendar, Flag, PieChart, TrendingUp, AlertCircle, CheckCircle2 } from "lucide-react";
import { clsx } from "clsx";
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    Legend, ComposedChart, Line
} from "recharts";

interface ReportsTabProps {
    projectId: string;
}

export default function ReportsTab({ projectId }: ReportsTabProps) {
    const [curveType, setCurveType] = useState<"cost" | "progress">("cost");

    // Fetch data
    const { data: lookahead, isLoading: laLoading } = useLookahead(projectId);
    const { data: milestones, isLoading: msLoading } = useMilestones(projectId);
    const { data: status, isLoading: statusLoading } = useStatusBreakdown(projectId);
    const { data: scurve, isLoading: scLoading } = useSCurve(projectId, curveType);

    if (laLoading || msLoading || statusLoading || scLoading) {
        return (
            <div className="flex justify-center items-center h-64 text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin mb-2" />
                <span className="ml-3">Generating reports...</span>
            </div>
        );
    }

    if (!lookahead || !milestones || !status || !scurve) return null;

    return (
        <div className="space-y-6 animate-fade-in">
            {/* 1. S-Curve Chart */}
            <section className="p-5 rounded-xl bg-white shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-blue-600" />
                        Project Performance Curve
                    </h3>
                    <div className="flex gap-2 bg-slate-100 p-1 rounded-lg">
                        <button
                            onClick={() => setCurveType("cost")}
                            className={clsx(
                                "px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
                                curveType === "cost" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
                            )}
                        >
                            Cost
                        </button>
                        <button
                            onClick={() => setCurveType("progress")}
                            className={clsx(
                                "px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
                                curveType === "progress" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
                            )}
                        >
                            Progress
                        </button>
                    </div>
                </div>

                <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={scurve.data_points}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                            <XAxis
                                dataKey="date"
                                stroke="#94a3b8"
                                fontSize={12}
                                tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            />
                            <YAxis stroke="#94a3b8" fontSize={12} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                itemStyle={{ color: '#0f172a' }}
                                labelStyle={{ color: '#64748b' }}
                                labelFormatter={(label) => new Date(label).toLocaleDateString()}
                            />
                            <Legend wrapperStyle={{ paddingTop: '10px' }} />

                            {curveType === "cost" ? (
                                <>
                                    <Area
                                        type="monotone"
                                        dataKey="cumulative_actual"
                                        name="Actual Cost"
                                        stroke="#3b82f6"
                                        fill="#3b82f6"
                                        fillOpacity={0.2}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="cumulative_planned"
                                        name="Planned Cost"
                                        stroke="#94a3b8"
                                        strokeDasharray="5 5"
                                        dot={false}
                                    />
                                </>
                            ) : (
                                <>
                                    <Area
                                        type="monotone"
                                        dataKey="completion_percentage"
                                        name="% Complete"
                                        stroke="#10b981"
                                        fill="#10b981"
                                        fillOpacity={0.2}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="cumulative_activities"
                                        name="Completed Activities"
                                        stroke="#94a3b8"
                                        strokeDasharray="5 5"
                                        yAxisId={0}
                                    />
                                </>
                            )}
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 2. Lookahead Report */}
                <section className="p-5 rounded-xl bg-white shadow-sm border border-slate-200 min-h-[400px]">
                    <h3 className="text-lg font-semibold mb-4 text-slate-900 flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-purple-600" />
                        Next 14 Days Lookahead
                    </h3>

                    <div className="overflow-y-auto max-h-[350px] pr-2 custom-scrollbar">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs uppercase bg-slate-50 text-slate-500 sticky top-0 backdrop-blur-md">
                                <tr>
                                    <th className="px-3 py-2 rounded-l-lg">Activity</th>
                                    <th className="px-3 py-2">Start Date</th>
                                    <th className="px-3 py-2 text-right rounded-r-lg">Float</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {lookahead.activities.map((act: any) => (
                                    <tr key={act.id} className="hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0">
                                        <td className="px-3 py-2">
                                            <div className="font-medium text-slate-900 truncate max-w-[180px]" title={act.name}>
                                                {act.name}
                                            </div>
                                            <div className="text-xs text-slate-500 font-mono">{act.id}</div>
                                        </td>
                                        <td className="px-3 py-2 text-slate-400">
                                            {act.start_date}
                                        </td>
                                        <td className={clsx("px-3 py-2 text-right font-medium", act.total_float_days <= 0 ? "text-red-400" : "text-green-400")}>
                                            {act.total_float_days}d
                                        </td>
                                    </tr>
                                ))}
                                {lookahead.activities.length === 0 && (
                                    <tr><td colSpan={3} className="px-4 py-8 text-center text-slate-500">No upcoming activities found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* 3. Milestone Tracker */}
                <section className="p-5 rounded-xl bg-white shadow-sm border border-slate-200 min-h-[400px]">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                            <Flag className="w-5 h-5 text-yellow-500" />
                            Milestones
                        </h3>
                        <div className="text-xs flex gap-2">
                            <span className="text-green-400">{milestones.statistics.complete} Done</span>
                            <span className="text-red-400">{milestones.statistics.at_risk} At Risk</span>
                        </div>
                    </div>

                    <div className="overflow-y-auto max-h-[350px] pr-2 custom-scrollbar space-y-3">
                        {milestones.milestones.map((m: any) => (
                            <div key={m.id} className="p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors border-l-2"
                                style={{ borderLeftColor: m.status === 'Complete' ? '#22c55e' : m.is_behind ? '#ef4444' : '#eab308' }}>
                                <div className="flex justify-between items-start mb-1">
                                    <div className="font-medium text-slate-900">{m.name}</div>
                                    <div className="text-xs font-mono text-slate-500">{m.id}</div>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <div className="text-slate-500">{m.date || "No Date"}</div>
                                    {m.variance_days !== 0 && (
                                        <div className={clsx("text-xs font-bold", m.variance_days > 0 ? "text-red-400" : "text-green-400")}>
                                            {m.variance_days > 0 ? `+${m.variance_days}d` : `${m.variance_days}d`}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* 4. Status Breakdown */}
            <section className="p-5 rounded-xl bg-white shadow-sm border border-slate-200">
                <h3 className="text-lg font-semibold mb-4 text-slate-900 flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-purple-400" />
                    Status Breakdown
                </h3>
                <div className="flex flex-wrap gap-4 justify-around text-center">
                    <div className="p-4 rounded-lg bg-slate-50 min-w-[150px]">
                        <div className="text-3xl font-bold text-slate-900">{status.overall.not_started}</div>
                        <div className="text-sm text-slate-500 mt-1">Not Started</div>
                    </div>
                    <div className="p-4 rounded-lg bg-slate-50 min-w-[150px]">
                        <div className="text-3xl font-bold text-blue-600">{status.overall.in_progress}</div>
                        <div className="text-sm text-slate-500 mt-1">In Progress</div>
                    </div>
                    <div className="p-4 rounded-lg bg-slate-50 min-w-[150px]">
                        <div className="text-3xl font-bold text-green-600">{status.overall.completed}</div>
                        <div className="text-sm text-slate-500 mt-1">Completed</div>
                    </div>
                    <div className="p-4 rounded-lg bg-slate-50 min-w-[150px]">
                        <div className="text-3xl font-bold text-slate-900">{status.overall.completed_pct}%</div>
                        <div className="text-sm text-slate-500 mt-1">Overall Progress</div>
                    </div>
                </div>
            </section>
        </div>
    );
}
