import useSWR from 'swr';
import { fetchInsights, fetchHealth, fetchCritical, fetchGantt, fetchWbs, ApiError } from '@/lib/api';

// SWR Fetcher wrapper to handle our specific API functions
const fetcher = (key: string) => {
    // Keys are like "insights/123" -> we need to call fetchInsights("123")
    // But our api functions take ID. 
    // Easier pattern: pass a closure or just use the function directly.
    throw new Error("Generic fetcher not implemented, use specific hooks");
};

export function useWbs(projectId: string) {
    return useSWR(
        projectId ? ['wbs', projectId] : null,
        () => fetchWbs(projectId),
        {
            revalidateOnFocus: false,
            shouldRetryOnError: false
        }
    );
}

export function useInsights(projectId: string) {
    return useSWR(
        projectId ? ['insights', projectId] : null,
        () => fetchInsights(projectId),
        {
            revalidateOnFocus: false, // Don't refetch just because user clicked window
            shouldRetryOnError: false // Let UI handle 404s
        }
    );
}

export function useHealth(projectId: string) {
    return useSWR(
        projectId ? ['health', projectId] : null,
        () => fetchHealth(projectId),
        {
            revalidateOnFocus: false,
            shouldRetryOnError: false
        }
    );
}

export function useCriticalPath(projectId: string) {
    return useSWR(
        projectId ? ['critical', projectId] : null,
        () => fetchCritical(projectId),
        {
            revalidateOnFocus: false,
            shouldRetryOnError: false
        }
    );
}

export function useGantt(projectId: string) {
    return useSWR(
        projectId ? ['gantt', projectId] : null,
        () => fetchGantt(projectId),
        {
            revalidateOnFocus: false,
            shouldRetryOnError: false
        }
    );
}

// Master hook to trigger all fetches
export function usePrefetchProject(projectId: string) {
    useInsights(projectId);
    useHealth(projectId);
    useCriticalPath(projectId);
    useGantt(projectId);
}
// ... existing hooks ...

// ==================== NEW ANALYTICS HOOKS ====================

import {
    fetchEvm, fetchFloat, fetchResources, fetchBaseline,
    fetchLookahead, fetchMilestones, fetchStatusBreakdown, fetchSCurve,
    fetchConstraints
} from '@/lib/api';

export function useEvm(projectId: string) {
    return useSWR(projectId ? ['evm', projectId] : null, () => fetchEvm(projectId));
}

export function useFloat(projectId: string) {
    return useSWR(projectId ? ['float', projectId] : null, () => fetchFloat(projectId));
}

export function useResources(projectId: string) {
    return useSWR(projectId ? ['resources', projectId] : null, () => fetchResources(projectId));
}

export function useBaseline(projectId: string) {
    return useSWR(projectId ? ['baseline', projectId] : null, () => fetchBaseline(projectId));
}

export function useLookahead(projectId: string, days: number = 14) {
    return useSWR(projectId ? ['lookahead', projectId, days] : null, () => fetchLookahead(projectId, days));
}

export function useMilestones(projectId: string) {
    return useSWR(projectId ? ['milestones', projectId] : null, () => fetchMilestones(projectId));
}

export function useStatusBreakdown(projectId: string) {
    return useSWR(projectId ? ['status', projectId] : null, () => fetchStatusBreakdown(projectId));
}

export function useSCurve(projectId: string, type: "cost" | "progress") {
    return useSWR(projectId ? ['scurve', projectId, type] : null, () => fetchSCurve(projectId, type));
}

export function useConstraints(projectId: string) {
    return useSWR(projectId ? ['constraints', projectId] : null, () => fetchConstraints(projectId));
}
