import { AlertCircle, Clock, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface CriticalPathNode {
    id: string;
    name: string;
    duration: number;
    start: string | null;
    finish: string | null;
}

interface CriticalPathData {
    title: string;
    narrative: string;
    total_duration: number;
    path: CriticalPathNode[];
}

export default function CriticalPathCard({ data, className }: { data: CriticalPathData, className?: string }) {
    if (!data || !data.path || data.path.length === 0) {
        return (
            <div className={cn("glass-card p-6 border-l-4 border-amber-500 flex items-start gap-4", className)}>
                <AlertCircle className="w-6 h-6 text-amber-500 flex-shrink-0" />
                <div>
                    <h3 className="font-semibold text-slate-900">Critical Path Not Found</h3>
                    <p className="text-slate-500 mt-1">{data?.narrative || "No data available."}</p>
                </div>
            </div>
        );
    }

    return (
        <div className={cn("glass-card flex flex-col overflow-hidden", className)}>
            <div className="p-6 pb-0 flex-shrink-0">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                    <div>
                        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <Clock className="w-5 h-5 text-rose-600" />
                            Critical Path
                        </h3>
                        <p className="text-slate-500 text-sm mt-1 max-w-2xl">{data.narrative}</p>
                    </div>
                    <div className="bg-slate-50 px-4 py-2 rounded-lg border border-slate-200 text-right">
                        <span className="text-xs text-slate-500 uppercase font-semibold tracking-wider">Total Duration</span>
                        <div className="text-2xl font-bold text-rose-600">{data.total_duration}d</div>
                    </div>
                </div>
            </div>

            <div className="relative pl-8 pr-2 space-y-0 before:absolute before:top-2 before:bottom-2 before:left-[11px] before:w-px before:bg-gradient-to-b before:from-rose-500/50 before:to-transparent flex-1 overflow-y-auto custom-scrollbar p-6 pt-0">
                {data.path.map((node, i) => (
                    <div key={node.id} className="relative pb-8 last:pb-0 group">
                        {/* Dot */}
                        <div className="absolute -left-[29px] top-1.5 w-6 h-6 rounded-full bg-white border-2 border-rose-500 flex items-center justify-center group-hover:border-rose-600 group-hover:shadow-[0_0_10px_rgba(244,63,94,0.3)] transition-all">
                            <span className="text-[10px] font-bold text-rose-600">{i + 1}</span>
                        </div>

                        {/* Content */}
                        <div className="bg-white border border-slate-200 rounded-lg p-4 hover:bg-slate-50 transition-colors shadow-sm">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs font-mono text-indigo-600 py-0.5 px-2 rounded bg-indigo-50 border border-indigo-100">
                                            {node.id}
                                        </span>
                                        <span className="text-xs text-slate-500 font-medium">
                                            {node.duration} days
                                        </span>
                                    </div>
                                    <h4 className="font-medium text-slate-900 group-hover:text-indigo-600 transition-colors">
                                        {node.name}
                                    </h4>
                                </div>
                                {(node.start || node.finish) && (
                                    <div className="text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded border border-slate-200 whitespace-nowrap">
                                        {node.start?.split('T')[0]} <span className="mx-1 text-slate-400">→</span> {node.finish?.split('T')[0]}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="pt-4 border-t border-slate-200 text-center">
                <p className="text-sm text-slate-500 italic">
                    Any delay in these activities will impact the project completion date.
                </p>
            </div>
        </div>
    );
}
