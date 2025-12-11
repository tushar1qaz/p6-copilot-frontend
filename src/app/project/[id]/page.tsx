"use client";
// Force rebuild

import { use, useState, useEffect } from "react";
import { LayoutDashboard, Activity, Network, MessageSquare, BarChart3, FileChartColumn, Zap, FolderTree, Loader2 } from "lucide-react";
import { Tabs } from "@/components/ui/Tabs";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { usePrefetchProject, useInsights } from "@/hooks/useProjectData";

// Lazy loaded tab contents
import OverviewTab from "@/components/dashboard/OverviewTab";
import HealthTab from "@/components/dashboard/HealthTab";
import VisualsTab from "@/components/dashboard/VisualsTab";
import AnalyticsTab from "@/components/dashboard/AnalyticsTab";
import ReportsTab from "@/components/dashboard/ReportsTab";
import ScenariosTab from "@/components/dashboard/ScenariosTab";
import WbsTab from "@/components/dashboard/WbsTab";

const TABS = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "analytics", label: "Analytics", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "health", label: "Health", icon: <Activity className="w-4 h-4" /> },
    { id: "wbs", label: "WBS", icon: <FolderTree className="w-4 h-4" /> },
    { id: "visuals", label: "Network", icon: <Network className="w-4 h-4" /> },
    { id: "scenarios", label: "What-If", icon: <Zap className="w-4 h-4" /> },
    { id: "reports", label: "Reports", icon: <FileChartColumn className="w-4 h-4" /> },
];

export default function ProjectDashboard({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);

    // Eagerly fetch all project data so it's ready when user switches tabs
    usePrefetchProject(id);
    const { data: insights, isLoading: loadingName } = useInsights(id);

    const searchParams = useSearchParams();
    const router = useRouter();
    const pathname = usePathname();

    const currentTab = searchParams.get("tab") || "overview";
    const [activeTab, setActiveTab] = useState(currentTab);

    // Sync state if URL changes (e.g. back button or sidebar click)
    useEffect(() => {
        setActiveTab(currentTab);
    }, [currentTab]);

    // Update URL when tab changes
    function handleTabChange(newTab: string) {
        setActiveTab(newTab);
        router.push(`${pathname}?tab=${newTab}`, { scroll: false });
    }

    return (
        <div className="space-y-8 pb-12">
            <header className="flex flex-col gap-4 border-b border-white/10 pb-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-extrabold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent tracking-tight">
                            Project Dashboard
                        </h1>
                        <span className="px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 text-xs font-bold uppercase tracking-wider border border-green-500/20">
                            Active
                        </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                        <span>Project:</span>
                        <span className="font-semibold text-white bg-white/5 px-3 py-1.5 rounded border border-white/10 flex items-center gap-2">
                            {loadingName ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                                insights?.project_name || "Unknown Project"
                            )}
                        </span>
                    </div>
                </div>

                <Tabs
                    tabs={TABS}
                    activeTab={activeTab}
                    onChange={handleTabChange}
                    className="mt-2"
                />
            </header>

            <main className="min-h-[500px]">
                {activeTab === "overview" && (
                    <OverviewTab
                        projectId={id}
                        onNavigate={(tab) => handleTabChange(tab)}
                    />
                )}
                {activeTab === "analytics" && <AnalyticsTab projectId={id} />}
                {activeTab === "health" && <HealthTab projectId={id} />}
                {activeTab === "wbs" && <WbsTab projectId={id} />}
                {activeTab === "visuals" && <VisualsTab projectId={id} />}
                {activeTab === "scenarios" && <ScenariosTab projectId={id} />}
                {activeTab === "reports" && <ReportsTab projectId={id} />}
            </main>
        </div>
    );
}

