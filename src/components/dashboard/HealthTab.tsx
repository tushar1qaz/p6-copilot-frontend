"use client";

import HealthTable from "@/components/HealthTable";
import SessionExpired from "@/components/SessionExpired";
import { useHealth } from "@/hooks/useProjectData";
import { Loader2 } from "lucide-react";
import { HealthData } from "@/lib/types";

export default function HealthTab({ projectId }: { projectId: string }) {
    const { data, error, isLoading } = useHealth(projectId);
    // Cast or ensure data is HealthData in api.ts later. For now let's trust it match.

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
        return <div className="text-red-400 p-4 border border-red-500/20 bg-red-500/10 rounded-lg">Error loading health checks</div>;
    }

    if (!data) return null;

    return (
        <div className="animate-slide-up">
            <HealthTable data={data.issues || []} />
        </div>
    );
}
