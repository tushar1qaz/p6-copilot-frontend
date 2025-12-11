"use client";

import { useEvm, useFloat, useResources, useBaseline } from "@/hooks/useProjectData";
import { Loader2, TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from "lucide-react";
import { clsx } from "clsx";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    Cell, PieChart, Pie
} from "recharts";

interface AnalyticsTabProps {
    projectId: string;
}

export default function AnalyticsTab({ projectId }: AnalyticsTabProps) {
    const { data: evm, isLoading: evmLoading } = useEvm(projectId);
    const { data: float, isLoading: floatLoading } = useFloat(projectId);
    const { data: resources, isLoading: rsrcLoading } = useResources(projectId);
    const { data: baseline, isLoading: blLoading } = useBaseline(projectId);

    if (evmLoading || floatLoading || rsrcLoading || blLoading) {
        return (
            <div className="flex justify-center items-center h-64 text-slate-400">
                <Loader2 className="w-8 h-8 animate-spin mb-2" />
                <span className="ml-3">Loading analytics data...</span>
            </div>
        );
    }

    if (!evm || !float || !resources || !baseline) return null;

    // --- EVM Helpers ---
    const getCpiColor = (val: number) => val >= 1 ? "text-green-400" : "text-red-400";
    const getSpiColor = (val: number) => val >= 1 ? "text-green-400" : "text-yellow-400";

    return (
        <div className="space-y-6 animate-fade-in">
            {/* 1. EVM Section */}
            <section>
                <h3 className="text-xl font-semibold mb-4 text-slate-900 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    Earned Value Performance
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* SPI Card */}
                    <div className="p-4 rounded-xl bg-white shadow-sm border border-slate-200 hover:border-blue-200 transition-all">
                        <div className="text-sm text-slate-400 mb-1">Schedule Performance Index (SPI)</div>
                        <div className={clsx("text-3xl font-bold", getSpiColor(evm.spi))}>
                            {evm.spi?.toFixed(2)}
                        </div>
                        <div className="text-xs text-slate-500 mt-2">Target: &ge; 1.0</div>
                    </div>

                    {/* CPI Card */}
                    <div className="p-4 rounded-xl bg-white shadow-sm border border-slate-200 hover:border-blue-200 transition-all">
                        <div className="text-sm text-slate-400 mb-1">Cost Performance Index (CPI)</div>
                        <div className={clsx("text-3xl font-bold", getCpiColor(evm.cpi))}>
                            {evm.cpi?.toFixed(2)}
                        </div>
                        <div className="text-xs text-slate-500 mt-2">Target: &ge; 1.0</div>
                    </div>

                    {/* Variance Card */}
                    <div className="p-4 rounded-xl bg-white shadow-sm border border-slate-200 hover:border-blue-200 transition-all">
                        <div className="text-sm text-slate-400 mb-1">Cost Variance (CV)</div>
                        <div className={clsx("text-2xl font-bold", evm.cv >= 0 ? "text-green-400" : "text-red-400")}>
                            ${evm.cv?.toLocaleString()}
                        </div>
                        <div className="text-xs text-slate-500 mt-2">
                            SV: <span className={evm.sv >= 0 ? "text-green-400" : "text-red-400"}>${evm.sv?.toLocaleString()}</span>
                        </div>
                    </div>

                    {/* Forecast Card */}
                    <div className="p-4 rounded-xl bg-white shadow-sm border border-slate-200 hover:border-blue-200 transition-all">
                        <div className="text-sm text-slate-500 mb-1">Estimate at Completion (EAC)</div>
                        <div className="text-2xl font-bold text-slate-900">
                            ${evm.eac?.toLocaleString()}
                        </div>
                        <div className={clsx("text-xs mt-2", evm.vac >= 0 ? "text-green-400" : "text-red-400")}>
                            VAC: ${evm.vac?.toLocaleString()}
                        </div>
                    </div>
                </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 2. Float Analysis */}
                {/* 2. Float Analysis */}
                <section className="p-5 rounded-xl bg-white shadow-sm border border-slate-200 min-h-[400px]">
                    <h3 className="text-lg font-semibold mb-6 text-slate-900 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-yellow-500" />
                        Float Distribution
                    </h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={float.distribution.histogram}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                <XAxis
                                    dataKey="range_start"
                                    stroke="#94a3b8"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(val) => `${val}d`}
                                />
                                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    itemStyle={{ color: '#0f172a' }}
                                    formatter={(value, name, props) => [value, `Activities in range ${props.payload.range_start} - ${props.payload.range_end} days`]}
                                />
                                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                                    {float.distribution.histogram.map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={entry.range_start < 0 ? '#ef4444' : entry.range_end <= 10 ? '#eab308' : '#22c55e'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-4 flex gap-4 justify-center text-xs text-slate-400">
                        <div className="flex items-center gap-1"><div className="w-3 h-3 bg-red-500 rounded-sm"></div>Critical (&lt;0)</div>
                        <div className="flex items-center gap-1"><div className="w-3 h-3 bg-yellow-500 rounded-sm"></div>Near-Critical (0-10)</div>
                        <div className="flex items-center gap-1"><div className="w-3 h-3 bg-green-500 rounded-sm"></div>Healthy (&gt;10)</div>
                    </div>
                </section>

                {/* 3. Resource Analysis */}
                {/* 3. Resource Analysis */}
                <section className="p-5 rounded-xl bg-white shadow-sm border border-slate-200 min-h-[400px]">
                    <h3 className="text-lg font-semibold mb-6 text-slate-900 flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-purple-400" />
                        Resource Utilization
                    </h3>

                    <div className="overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs uppercase bg-slate-50 text-slate-500 sticky top-0 backdrop-blur-md">
                                <tr>
                                    <th className="px-4 py-3 rounded-l-lg">Resource</th>
                                    <th className="px-4 py-3">Peak Units</th>
                                    <th className="px-4 py-3 text-right rounded-r-lg">Utilization</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {resources.utilization.resources.slice(0, 10).map((r: any) => ( // Top 10
                                    <tr key={r.resource_id} className="hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0">
                                        <td className="px-4 py-3 font-medium text-slate-900">{r.resource_name}</td>
                                        <td className="px-4 py-3 text-slate-400">{r.peak_usage} / {r.max_units_per_time}</td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <span className={clsx(r.is_overallocated ? "text-red-400" : "text-slate-300")}>
                                                    {r.utilization_pct.toFixed(1)}%
                                                </span>
                                                <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                    <div
                                                        className={clsx("h-full rounded-full", r.is_overallocated ? "bg-red-500" : "bg-purple-500")}
                                                        style={{ width: `${Math.min(r.utilization_pct, 100)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {resources.utilization.resources.length === 0 && (
                            <div className="text-center text-slate-500 py-8">No resource data available</div>
                        )}
                    </div>
                </section>
            </div>

            {/* 4. Baseline Variance Summary */}
            <section className="p-5 rounded-xl bg-white shadow-sm border border-slate-200">
                <h3 className="text-lg font-semibold mb-4 text-slate-900">Baseline Variance Summary</h3>
                <div className="flex flex-wrap gap-8">
                    <div>
                        <div className="text-slate-400 text-sm mb-1">Project Slippage</div>
                        <div className={clsx("text-2xl font-bold", baseline.project_slippage_days > 0 ? "text-red-400" : "text-green-400")}>
                            {baseline.project_slippage_days} days
                        </div>
                    </div>
                    <div>
                        <div className="text-slate-500 text-sm mb-1">Slipped Activities</div>
                        <div className="text-2xl font-bold text-slate-900">
                            {baseline.activities_delayed} <span className="text-base font-normal text-slate-400">/ {baseline.activities_delayed + baseline.activities_ahead}</span>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
