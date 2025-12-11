"use client";

import StatsCards from "@/components/StatsCards";
import SessionExpired from "@/components/SessionExpired";
import { useInsights } from "@/hooks/useProjectData";
import { Skeleton } from "@/components/ui/Skeleton";

export default function OverviewTab({ projectId, onNavigate }: { projectId: string; onNavigate: (tab: string) => void }) {
    const { data, error, isLoading } = useInsights(projectId);

    if (isLoading) {
        return (
            <div className="space-y-8">
                {/* Stats Cards Skeleton */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => (
                        <Skeleton key={i} className="h-32 glass-card" />
                    ))}
                </div>
                {/* Table Skeleton */}
                <div className="space-y-4">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-[400px] w-full rounded-xl" />
                </div>
            </div>
        );
    }

    if (error) {
        if (error.status === 404) {
            return <SessionExpired />;
        }
        return <div className="text-red-400 p-4 border border-red-500/20 bg-red-500/10 rounded-lg">Error loading insights</div>;
    }

    if (!data) return null;

    return (
        <div className="space-y-8 animate-slide-up">
            <StatsCards data={data} onNavigate={onNavigate} />
        </div>
    );
}
