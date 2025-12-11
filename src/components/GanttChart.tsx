import { useState, useMemo } from "react";
import { GanttRow } from "@/lib/types";
import { cn } from "@/lib/utils";

interface GanttChartProps {
    data: GanttRow[];
    className?: string;
}

type ZoomLevel = "day" | "week" | "month";

export default function GanttChart({ data, className }: GanttChartProps) {
    const [zoom, setZoom] = useState<ZoomLevel>("week");

    // Calculate project boundaries
    const { startDate, endDate, totalDays } = useMemo(() => {
        if (!data.length) return { startDate: new Date(), endDate: new Date(), totalDays: 0 };

        let min = new Date(8640000000000000);
        let max = new Date(-8640000000000000);

        data.forEach(d => {
            if (d.start) {
                const s = new Date(d.start);
                if (s < min) min = s;
            }
            if (d.finish) {
                const f = new Date(d.finish);
                if (f > max) max = f;
            }
        });

        // Add buffer
        min.setDate(min.getDate() - 5);
        max.setDate(max.getDate() + 10);

        const diff = max.getTime() - min.getTime();
        const totalDays = Math.ceil(diff / (1000 * 3600 * 24));

        return { startDate: min, endDate: max, totalDays };
    }, [data]);

    // Configuration based on zoom
    const config = useMemo(() => {
        switch (zoom) {
            case "day": return { colWidth: 40, labelFormat: (d: Date) => d.getDate().toString() };
            case "week": return { colWidth: 20, labelFormat: (d: Date) => d.getDate().toString() };
            case "month": return { colWidth: 5, labelFormat: (d: Date) => "" }; // dense
        }
    }, [zoom]);

    // Computed total width
    const totalWidth = totalDays * config.colWidth;

    // Helper to get position
    const getPos = (dateStr: string | null) => {
        if (!dateStr) return 0;
        const d = new Date(dateStr);
        const diff = d.getTime() - startDate.getTime();
        const days = diff / (1000 * 3600 * 24);
        return days * config.colWidth;
    };

    const getWidth = (duration: number) => {
        return Math.max(duration * config.colWidth, 2); // Min 2px
    };

    return (
        <div className={cn("glass-card flex flex-col overflow-hidden", className || "h-[600px]")}>
            {/* Toolbar */}
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    Gantt Chart
                    <span className="text-xs font-normal text-slate-500 bg-white py-1 px-2 rounded-full border border-slate-200">
                        {data.length} Activities
                    </span>
                </h3>
                <div className="flex gap-2">
                    <button
                        onClick={() => setZoom("day")}
                        className={cn("px-3 py-1 text-xs rounded border transition-colors", zoom === "day" ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-200 text-slate-500 hover:text-slate-900 bg-white")}
                    >
                        Day
                    </button>
                    <button
                        onClick={() => setZoom("week")}
                        className={cn("px-3 py-1 text-xs rounded border transition-colors", zoom === "week" ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-200 text-slate-500 hover:text-slate-900 bg-white")}
                    >
                        Week
                    </button>
                    <button
                        onClick={() => setZoom("month")}
                        className={cn("px-3 py-1 text-xs rounded border transition-colors", zoom === "month" ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-200 text-slate-500 hover:text-slate-900 bg-white")}
                    >
                        Month
                    </button>
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Fixed sidebar for names */}
                <div className="w-64 flex-shrink-0 border-r border-slate-200 bg-slate-50 overflow-y-hidden select-none">
                    <div className="h-10 border-b border-slate-200 bg-slate-100 flex items-center px-4 text-xs font-semibold text-slate-600">
                        Activity Name
                    </div>
                    <div className="overflow-y-hidden">
                        {data.map(row => (
                            <div key={row.id} className="h-10 border-b border-slate-100 flex items-center px-4 text-xs text-slate-600 truncate hover:bg-slate-100 transition-colors" title={row.name}>
                                <span className="text-indigo-600 font-mono mr-2 opacity-70">{row.id}</span>
                                {row.name}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Scrollable Timeline */}
                <div className="flex-1 overflow-auto custom-scrollbar relative">
                    <div style={{ width: totalWidth, minWidth: "100%" }}>
                        {/* Header */}
                        <div className="h-10 bg-slate-50 border-b border-slate-200 sticky top-0 z-10 flex">
                            {Array.from({ length: totalDays }).map((_, i) => {
                                const d = new Date(startDate);
                                d.setDate(startDate.getDate() + i);
                                const isMonthStart = d.getDate() === 1;

                                return (
                                    <div
                                        key={i}
                                        style={{ width: config.colWidth }}
                                        className={cn(
                                            "flex-shrink-0 border-r border-slate-100 flex items-center justify-center text-[10px] text-slate-500 h-full",
                                            isMonthStart ? "border-l border-l-slate-300 bg-slate-100" : ""
                                        )}
                                    >
                                        {zoom !== "month" && d.getDate()}
                                        {isMonthStart && (
                                            <span className="absolute top-0 text-[9px] font-bold text-indigo-600 pl-1">
                                                {d.toLocaleString('default', { month: 'short' })}
                                            </span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div>
                            {data.map(row => {
                                const left = getPos(row.start);
                                const width = getWidth(row.duration_days);

                                return (
                                    <div key={row.id} className="h-10 border-b border-slate-100 relative group hover:bg-slate-50 transition-colors">
                                        {row.start && (
                                            <div
                                                className="absolute top-2.5 h-5 rounded bg-indigo-500 border border-indigo-600/20 shadow-sm group-hover:bg-indigo-600 transition-colors cursor-pointer"
                                                style={{ left, width }}
                                                title={`${row.name} (${row.duration_days}d)`}
                                            />
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
