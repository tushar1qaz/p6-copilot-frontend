import { HealthIssue } from "@/lib/types";
import { useState, useMemo } from "react";
import { ChevronDown, ChevronRight, AlertTriangle, AlertCircle, Info } from "lucide-react";

export default function HealthTable({ data }: { data: HealthIssue[] }) {
    // Grouping Logic
    const grouped = useMemo(() => {
        const groups: Record<string, HealthIssue[]> = {};
        data.forEach(issue => {
            if (!groups[issue.code]) groups[issue.code] = [];
            groups[issue.code].push(issue);
        });
        // Sort groups by severity of their first item (assuming backend sorts items correctly)
        // Order keys based on: CRITICAL > HIGH > MEDIUM > LOW
        const severityRank: Record<string, number> = { "CRITICAL": 0, "HIGH": 1, "MEDIUM": 2, "LOW": 3 };

        return Object.entries(groups).sort(([_, aList], [__, bList]) => {
            const sevA = aList[0]?.severity || "LOW";
            const sevB = bList[0]?.severity || "LOW";
            return (severityRank[sevA] ?? 3) - (severityRank[sevB] ?? 3);
        });
    }, [data]);

    const [expanded, setExpanded] = useState<Record<string, boolean>>({});

    const toggleGroup = (code: string) => {
        setExpanded(prev => ({ ...prev, [code]: !prev[code] }));
    };

    const getSeverityIcon = (severity: string) => {
        switch (severity) {
            case "CRITICAL": return <AlertTriangle className="w-5 h-5 text-red-500" />;
            case "HIGH": return <AlertTriangle className="w-5 h-5 text-orange-500" />;
            case "MEDIUM": return <AlertCircle className="w-5 h-5 text-yellow-500" />;
            default: return <Info className="w-5 h-5 text-blue-400" />;
        }
    };

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case "CRITICAL": return "text-red-600 bg-red-50 border-red-200";
            case "HIGH": return "text-orange-600 bg-orange-50 border-orange-200";
            case "MEDIUM": return "text-yellow-600 bg-yellow-50 border-yellow-200";
            default: return "text-blue-600 bg-blue-50 border-blue-200";
        }
    };

    return (
        <div className="w-full space-y-4">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                Health Check Report
                <span className="text-sm font-normal text-slate-500 bg-slate-100 px-2 py-1 rounded-full border border-slate-200">
                    {data.length} Issues Found
                </span>
            </h2>

            {data.length === 0 ? (
                <div className="p-8 rounded-xl bg-green-50 border border-green-200 text-green-700 font-medium text-center flex flex-col items-center gap-2">
                    <span className="text-2xl">✔</span>
                    No health issues found. Schedule is compliant.
                </div>
            ) : (
                <div className="space-y-3">
                    {grouped.map(([code, issues]) => {
                        const isOpen = expanded[code];
                        const severity = issues[0]?.severity || "LOW";
                        const count = issues.length;

                        // Human readable title from code? Or just use code + first message hint?
                        // Usually message is "Activity 'X' missing pred". Group title should be generic.
                        // We can infer a generic title from the code, or just show the Code.
                        // Ideally backend sends a nice description, but Code is readable enough: "MISSING_PRED".
                        // Better: Parse a nice title from the first message or hardcode mapping?
                        // Let's use the code for now but format it nicely.
                        const title = code.replace(/_/g, " ");

                        return (
                            <div key={code} className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden transition-all duration-200">
                                {/* Header Row */}
                                <div
                                    onClick={() => toggleGroup(code)}
                                    className={`
                                        flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 transition-colors
                                        ${isOpen ? "bg-slate-50" : ""}
                                    `}
                                >
                                    <div className="flex items-center gap-4">
                                        <button className="p-1 rounded-md hover:bg-slate-200 text-slate-400">
                                            {isOpen ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                                        </button>

                                        <div className={`p-2 rounded-lg border ${getSeverityColor(severity)}`}>
                                            {getSeverityIcon(severity)}
                                        </div>

                                        <div>
                                            <h3 className="font-semibold text-slate-900 text-lg">{title}</h3>
                                            <p className="text-sm text-slate-500 mt-0.5">
                                                {count} {count === 1 ? "activity" : "activities"} affected
                                            </p>
                                        </div>
                                    </div>

                                    <div className={`px-3 py-1 rounded-full text-xs font-bold border uppercase ${getSeverityColor(severity)}`}>
                                        {severity}
                                    </div>
                                </div>

                                {/* Body Rows */}
                                {isOpen && (
                                    <div className="border-t border-slate-200 bg-slate-50">
                                        <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                                            <table className="w-full text-sm text-left">
                                                <thead className="text-xs text-slate-500 uppercase bg-slate-100 sticky top-0 backdrop-blur-sm">
                                                    <tr>
                                                        <th className="px-6 py-3 font-medium">Activity ID</th>
                                                        <th className="px-6 py-3 font-medium">Details</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-200">
                                                    {issues.map((issue, idx) => (
                                                        <tr key={idx} className="hover:bg-slate-100 transition-colors">
                                                            <td className="px-6 py-3 font-mono text-blue-600 w-64 shrink-0">
                                                                <div className="font-bold">{issue.activity_id || "-"}</div>
                                                                {issue.activity_name && (
                                                                    <div className="text-xs text-slate-500 font-sans mt-0.5 truncate max-w-[200px]" title={issue.activity_name}>
                                                                        {issue.activity_name}
                                                                    </div>
                                                                )}
                                                            </td>
                                                            <td className="px-6 py-3 text-slate-600">
                                                                {issue.message}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
