"use client";

import { useWbs } from "@/hooks/useProjectData";
import { FolderTree, ChevronRight, ChevronDown, User, DollarSign, Clock } from "lucide-react";
import { useState } from "react";
import { Skeleton } from "@/components/ui/Skeleton";

interface WbsNode {
    wbs_id: string;
    code: string;
    name: string;
    manager: string | null;
    seq_num: number;
    cost: number;
    duration: number;
    activities: number;
    percent_complete: number;
    children: WbsNode[];
}

function WbsRow({ node, level }: { node: WbsNode; level: number }) {
    const [expanded, setExpanded] = useState(true);
    const hasChildren = node.children && node.children.length > 0;

    return (
        <>
            <tr className="hover:bg-slate-50 transition-colors border-b border-slate-100 group">
                <td className="p-3 pl-4">
                    <div style={{ paddingLeft: `${level * 24}px` }} className="flex items-center gap-2">
                        {hasChildren ? (
                            <button
                                onClick={() => setExpanded(!expanded)}
                                className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                            </button>
                        ) : (
                            <span className="w-6" />
                        )}
                        <FolderTree className={`w-4 h-4 ${level === 0 ? "text-blue-400" : "text-slate-500"}`} />
                        <span className="font-mono text-sm text-slate-300">{node.code}</span>
                    </div>
                </td>
                <td className="p-3 font-medium text-slate-900">
                    {node.name || <span className="text-slate-400 italic">Unnamed Node</span>}
                </td>
                <td className="p-3 text-slate-400 text-sm">
                    {node.manager ? (
                        <div className="flex items-center gap-1.5">
                            <User className="w-3 h-3" />
                            {node.manager}
                        </div>
                    ) : "-"}
                </td>
                <td className="p-3 text-right font-mono text-slate-600">
                    {node.cost > 0 ? `$${node.cost.toLocaleString()}` : "-"}
                </td>
                <td className="p-3 text-right font-mono text-slate-600">
                    {node.duration.toFixed(0)}d
                </td>
                <td className="p-3">
                    <div className="flex items-center gap-2 justify-end">
                        <span className="text-sm font-mono text-slate-500">{(node.percent_complete * 100).toFixed(1)}%</span>
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-blue-500 rounded-full"
                                style={{ width: `${node.percent_complete * 100}%` }}
                            />
                        </div>
                    </div>
                </td>
            </tr>
            {expanded && hasChildren && node.children.map((child) => (
                <WbsRow key={child.wbs_id} node={child} level={level + 1} />
            ))}
        </>
    );
}

export default function WbsTab({ projectId }: { projectId: string }) {
    const { data, error, isLoading } = useWbs(projectId);

    if (isLoading) {
        return (
            <div className="space-y-4 animate-pulse">
                <div className="h-8 w-48 bg-white/5 rounded" />
                <div className="border border-white/10 rounded-xl overflow-hidden">
                    <div className="bg-slate-900/50 h-10 border-b border-white/10" />
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="h-12 border-b border-white/5 bg-transparent" />
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 border border-red-500/20 bg-red-500/5 rounded-xl text-red-400">
                Failed to load WBS structure. Please try again.
            </div>
        );
    }

    if (!data || !data.wbs || data.wbs.length === 0) {
        return (
            <div className="p-12 text-center border border-white/10 bg-slate-900/50 rounded-xl">
                <FolderTree className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-300">No WBS Structure Found</h3>
                <p className="text-slate-500 mt-2">This project does not contain a hierarchical breakdown.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                        <FolderTree className="w-5 h-5 text-blue-400" />
                        WBS Breakdown
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">
                        Hierarchical view of project deliverables and packages
                    </p>
                </div>
                <div className="flex gap-4">
                    <div className="px-4 py-2 bg-white rounded-lg border border-slate-200 flex flex-col items-end shadow-sm">
                        <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Total Nodes</span>
                        <span className="font-mono text-lg font-bold text-slate-900">
                            {/* Simple recursive count or just estimate from payload size? */}
                            {/* Since it's nested, we'd need a recursive counts. Just omit for now or keep simple.*/}
                            -
                        </span>
                    </div>
                </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 uppercase tracking-wider text-xs">
                            <th className="p-4 font-semibold w-[400px]">WBS Code</th>
                            <th className="p-4 font-semibold">Name</th>
                            <th className="p-4 font-semibold">Manager</th>
                            <th className="p-4 font-semibold text-right">Cost</th>
                            <th className="p-4 font-semibold text-right">Duration</th>
                            <th className="p-4 font-semibold text-right">Progress</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {data.wbs.map((root: WbsNode) => (
                            <WbsRow key={root.wbs_id} node={root} level={0} />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
