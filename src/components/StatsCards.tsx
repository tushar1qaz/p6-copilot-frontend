import { ProjectStats } from "@/lib/types";

export default function StatsCards({ data, onNavigate }: { data: ProjectStats; onNavigate: (tab: string) => void }) {
    const cards = [
        { label: "Activities", value: data.num_activities, icon: "📋", color: "text-blue-600", action: () => onNavigate("visuals") },

        { label: "Unlinked", value: data.num_unlinked_activities, icon: "🔓", color: "text-amber-500", action: () => onNavigate("health") },

        { label: "Duration", value: `${data.total_duration_days}d`, icon: "⏱️", color: "text-purple-600" },
        { label: "Completion", value: `${data.percent_complete ?? 0}%`, icon: "📈", color: "text-emerald-500", action: () => onNavigate("visuals") },

        { label: "Forecast Finish", value: data.forecast_completion_date || data.scheduled_finish_date || "-", icon: "🔮", color: "text-indigo-600" },
        { label: "Planned Completion Date", value: data.plan_finish_date || data.scheduled_finish_date || "-", icon: "📅", color: "text-blue-500" },

        { label: "Planned Cost", value: `$${data.total_planned_cost?.toLocaleString()}`, icon: "💰", color: "text-emerald-700" },
        { label: "Actual Cost", value: `$${data.total_actual_cost?.toLocaleString()}`, icon: "💸", color: "text-rose-700" },
        { label: "Budget", value: `$${data.total_wbs_budget_cost?.toLocaleString() ?? 0}`, icon: "💼", color: "text-slate-500" },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cards.map((c, idx) => (
                <div
                    key={idx}
                    onClick={c.action}
                    className={`p-6 flex items-start justify-between transition-all duration-200 group bg-white border border-slate-200 shadow-sm rounded-xl ${c.action ? 'cursor-pointer hover:bg-slate-50 hover:shadow-md hover:-translate-y-1 hover:border-blue-200' : ''
                        }`}
                >
                    <div>
                        <p className="text-slate-500 text-sm font-medium mb-1">{c.label}</p>
                        <p className="text-2xl font-bold text-slate-900 tracking-tight group-hover:scale-105 transition-transform origin-left duration-200">
                            {c.value}
                        </p>
                    </div>
                    <div className={`p-3 rounded-xl bg-slate-50 ${c.color} text-xl border border-slate-100 group-hover:bg-white transition-colors shadow-sm`}>
                        {c.icon}
                    </div>
                </div>
            ))}
        </div>
    );
}
