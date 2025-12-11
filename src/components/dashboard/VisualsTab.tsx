"use client";

import { useGantt, useCriticalPath } from "@/hooks/useProjectData";
import { Loader2, AlertCircle } from "lucide-react";
import SessionExpired from "@/components/SessionExpired";
import CriticalPathCard from "@/components/CriticalPathCard";
import GanttChart from "@/components/GanttChart";
import PathFinder from "@/components/dashboard/PathFinder";
import ConstraintList from "@/components/dashboard/ConstraintList";

export default function VisualsTab({ projectId }: { projectId: string }) {
    const { data: ganttData, error: ganttError, isLoading: ganttLoading } = useGantt(projectId);
    const { data: criticalData, error: criticalError, isLoading: criticalLoading } = useCriticalPath(projectId);

    // Combine loading states
    const isLoading = ganttLoading || criticalLoading;
    const error = ganttError || criticalError;

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-48 animate-pulse-slow">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
            </div>
        );
    }

    if (error) {
        if (error.status === 404) {
            return <SessionExpired />;
        }
        return (
            <div className="flex items-center gap-2 p-4 text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg">
                <AlertCircle className="w-5 h-5" />
                <span>Error loading visualization data</span>
            </div>
        );
    }

    return (
        <div className="animate-slide-up space-y-6">
            <div className="flex flex-col lg:grid lg:grid-cols-3 gap-6 h-[500px]">
                {/* Critical Path Narrative */}
                <div className="lg:col-span-1 h-full overflow-hidden">
                    {criticalData && (
                        <CriticalPathCard data={criticalData} className="h-full" />
                    )}
                </div>

                {/* Gantt Chart */}
                <div className="lg:col-span-2 h-full overflow-hidden">
                    {ganttData && (
                        <GanttChart data={ganttData} className="h-full" />
                    )}
                </div>
            </div>

            {/* Network Analysis Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[450px]">
                <PathFinder projectId={projectId} />
                <ConstraintList projectId={projectId} />
            </div>
        </div>
    );
}
