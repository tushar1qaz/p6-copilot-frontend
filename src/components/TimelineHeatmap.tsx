"use client";

import { GanttRow } from "@/lib/api";

type Props = {
    rows: GanttRow[];
};

export default function TimelineHeatmap({ rows }: Props) {
    const dated = rows.filter((r) => r.start || r.finish);
    if (!dated.length) {
        return (
            <div className="bg-white border border-gray-200 rounded p-4 shadow">
                <h2 className="text-lg font-semibold mb-2">Timeline Heatmap</h2>
                <p className="text-sm text-gray-500">No dated activities.</p>
            </div>
        );
    }

    // Group by YYYY-MM based on start date
    const buckets: Record<string, number> = {};
    for (const r of dated) {
        const d = r.start || r.finish;
        if (!d) continue;
        const dt = new Date(d);
        const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(
            2,
            "0"
        )}`;
        buckets[key] = (buckets[key] || 0) + 1;
    }

    const entries = Object.entries(buckets).sort(([a], [b]) =>
        a.localeCompare(b)
    );
    const maxCount = Math.max(...entries.map(([, v]) => v));

    function colorFor(count: number) {
        const ratio = count / maxCount;
        if (ratio > 0.8) return "bg-red-600";
        if (ratio > 0.6) return "bg-orange-500";
        if (ratio > 0.4) return "bg-yellow-400";
        if (ratio > 0.2) return "bg-green-400";
        return "bg-gray-200";
    }

    return (
        <div className="bg-white border border-gray-200 rounded p-4 shadow">
            <h2 className="text-lg font-semibold mb-3">Timeline Heatmap</h2>
            <div className="grid grid-cols-6 gap-3 text-xs">
                {entries.map(([month, count]) => (
                    <div key={month} className="flex flex-col items-center gap-1">
                        <div
                            className={`w-10 h-10 rounded ${colorFor(
                                count
                            )} flex items-center justify-center text-[10px]`}
                        >
                            {count}
                        </div>
                        <span className="text-gray-600">{month}</span>
                    </div>
                ))}
            </div>
            <p className="mt-3 text-xs text-gray-500">
                Each cell = number of activities in that month (by start/finish date).
            </p>
        </div>
    );
}
