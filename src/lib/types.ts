export interface WbsNode {
    wbs_id: string;
    wbs_name: string;
    parent_wbs_id: string | null;
    num_activities: number;
    total_planned_cost_from_tasks?: number;
    total_actual_cost_from_tasks?: number;
    total_duration_days: number;
    wbs_budget_cost?: number;
}

export interface ProjectStats {
    num_activities: number;
    num_linked_activities: number;
    num_unlinked_activities: number;

    total_duration_days: number;
    avg_activity_duration_days?: number;

    total_planned_cost: number;
    total_actual_cost: number;
    total_wbs_budget_cost?: number;

    plan_start_date?: string;
    plan_finish_date?: string;
    scheduled_finish_date?: string;
    forecast_completion_date?: string;
    data_date?: string;

    earliest_target_start?: string;
    latest_target_finish?: string;

    percent_complete?: number;
}

export interface InsightsResponse extends ProjectStats {
    project_id: string;
    project_name: string;
    wbs_breakdown: WbsNode[];
}

export interface HealthIssue {
    code: string;
    severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
    activity_id?: string;
    activity_name?: string;
    message: string;
}

export interface HealthData {
    score: number;
    issues: HealthIssue[];
}

export interface GanttRow {
    id: string;
    name: string;
    start: string | null;
    finish: string | null;
    duration_days: number;
    wbs: string | null;
    predecessors: string[];
    successors: string[];
}
// ... existing interfaces ...

// ==================== A. ANALYTICS INTERFACES ====================

export interface EvmMetrics {
    spi: number;
    cpi: number;
    cv: number;
    sv: number;
    eac: number;
    etc: number;
    vac: number;
    tcpi_bac: number;
    tcpi_eac: number;
    status: string;
    description: string;
}

export interface FloatHistogramBin {
    range_start: number;
    range_end: number;
    count: number;
}

export interface FloatStats {
    min: number;
    max: number;
    mean: number;
    median: number;
    total_activities: number;
}

export interface FloatDistribution {
    histogram: FloatHistogramBin[];
    stats: FloatStats;
}

export interface FloatAnalysis {
    total_activities: number;
    critical_path_count: number;
    near_critical_count: number;
    critical_percent: number;
    near_critical_percentage: number;
    distribution: FloatDistribution;
    near_critical_list: any[]; // Using any for simplicity or define specific type
    critical_path_activities: any[];
}

export interface ResourceUtilization {
    resource_id: string;
    resource_name: string;
    total_assignments: number;
    max_units_per_time: number;
    peak_usage: number;
    utilization_pct: number;
    is_overallocated: boolean;
}

export interface ResourceUtilizationSummary {
    resources: ResourceUtilization[];
    average_utilization: number;
    total_resources: number;
}

export interface ResourceAnalytics {
    utilization: ResourceUtilizationSummary;
    overallocation: {
        count: number;
        resources: string[];
    };
    critical_resources: {
        count: number;
        resources: string[];
    };
}

export interface BaselineVariance {
    project_slippage_days: number;
    activities_delayed: number;
    activities_ahead: number;
    total_variance_days: number;
    slipped_activities: Array<{
        id: string;
        name: string;
        variance_days: number;
        baseline_finish: string;
        current_finish: string;
    }>;
}

// ==================== B. REPORT INTERFACES ====================

export interface LookaheadActivity {
    id: string;
    name: string;
    start_date: string;
    finish_date: string;
    duration_days: number;
    days_until_start: number;
    wbs_id: string;
    percent_complete: number;
    total_float_days: number;
    is_critical: boolean;
}

export interface Milestone {
    id: string;
    name: string;
    date: string | null;
    baseline_date: string | null;
    variance_days: number;
    status: "Not Started" | "In Progress" | "Complete";
    is_behind: boolean;
    is_critical: boolean;
}

export interface MilestoneReport {
    milestones: Milestone[];
    statistics: {
        total_milestones: number;
        complete: number;
        on_track: number;
        at_risk: number;
        completion_percentage: number;
    };
}

export interface StatusBreakdown {
    overall: {
        not_started: number;
        in_progress: number;
        completed: number;
        not_started_pct: number;
        in_progress_pct: number;
        completed_pct: number;
    };
    by_wbs: Array<{
        wbs_id: string;
        total_activities: number;
        completed_activities: number;
        completion_percentage: number;
    }>;
}

export interface SCurvePoint {
    date: string;
    cumulative_planned?: number;
    cumulative_actual?: number;
    cumulative_activities?: number;
    completion_percentage?: number;
}

export interface SCurveData {
    data_points: SCurvePoint[];
    total_planned?: number;
    total_actual?: number;
    start_date: string;
    end_date: string;
}

// ==================== C. NETWORK INTERFACES ====================

export interface NetworkPath {
    from_activity: string;
    to_activity: string;
    total_paths: number;
    longest_path: {
        path: string[];
        total_duration_days: number;
        activity_count: number;
    };
}

export interface ConstraintAnalysis {
    total_constrained: number;
    constrained_percentage: number;
    by_type: Record<string, number>;
    constrained_activities: Array<{
        id: string;
        name: string;
        constraint_type: string;
        constraint_date: string;
    }>;
}

// ==================== D. SCENARIO INTERFACES ====================

export interface ScenarioResult {
    delayed_activity: {
        id: string;
        name: string;
        delay_days: number;
    };
    affected_count: number;
    project_impact_days: number;
    original_finish: string;
    new_finish: string;
    affected_activities: Array<{
        id: string;
        name: string;
        delay_days: number;
    }>;
}
