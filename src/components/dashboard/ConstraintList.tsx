"use client";

import { useConstraints } from "@/hooks/useProjectData";
import { Link2, Unlink } from "lucide-react";
import { clsx } from "clsx";

interface ConstraintListProps {
    projectId: string;
}

export default function ConstraintList({ projectId }: ConstraintListProps) {
    const { data: constraints, isLoading } = useConstraints(projectId);

    if (isLoading) return <div className="animate-pulse h-32 bg-white/5 rounded-xl"></div>;
    if (!constraints) return null;

    return (
        <div className="p-5 rounded-xl bg-white shadow-sm border border-slate-200 h-full">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                    <Link2 className="w-5 h-5 text-purple-600" />
                    Constraints
                </h3>
                <span className={clsx("text-xs px-2 py-1 rounded-full", constraints.total_constrained > 0 ? "bg-purple-100 text-purple-700" : "bg-slate-100 text-slate-500")}>
                    {constraints.total_constrained} Active
                </span>
            </div>

            <div className="overflow-y-auto max-h-[300px] custom-scrollbar">
                {constraints.constrained_activities.length > 0 ? (
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs uppercase bg-slate-50 text-slate-500 sticky top-0 backdrop-blur-md">
                            <tr>
                                <th className="px-3 py-2 rounded-l-lg">Activity</th>
                                <th className="px-3 py-2">Type</th>
                                <th className="px-3 py-2 rounded-r-lg">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {constraints.constrained_activities.map((c: any) => (
                                <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-3 py-2">
                                        <div className="font-medium text-slate-900 truncate max-w-[150px]" title={c.name}>{c.name}</div>
                                        <div className="text-xs text-slate-500 font-mono">{c.id}</div>
                                    </td>
                                    <td className="px-3 py-2 text-purple-600 text-xs font-bold">
                                        {c.constraint_type}
                                    </td>
                                    <td className="px-3 py-2 text-slate-500 font-mono text-xs">
                                        {c.constraint_date}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="flex flex-col items-center justify-center h-48 text-slate-500">
                        <Unlink className="w-8 h-8 mb-2 opacity-50" />
                        <p>No constraints detected</p>
                    </div>
                )}
            </div>
        </div>
    );
}
