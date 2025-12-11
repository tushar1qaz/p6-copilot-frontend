const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function getAuthHeaders() {
    const token = localStorage.getItem("access_token");
    return token ? { "Authorization": `Bearer ${token}` } : {};
}

export async function uploadXer(file: File) {
    const formData = new FormData();
    formData.append("file", file);

    // Headers for upload needs to NOT include Content-Type (let browser set boundary)
    // But does need Auth
    const headers = getAuthHeaders();

    const res = await fetch(`${API_URL}/xer/upload`, {
        method: "POST",
        headers: headers as any, // Cast to any to mix with auto-generated headers
        body: formData,
    });

    if (!res.ok) throw new Error("Upload failed");
    return res.json();
}

// ---- AUTH API ----

export async function loginUser(formData: FormData) {
    const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        body: formData, // OAuth2PasswordRequestForm expects form data
    });
    // Don't throw generic error yet, generic handler will swallow status
    if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: "Login failed" }));
        throw new Error(err.detail || "Login failed");
    }
    return res.json();
}

export async function registerUser(data: any) {
    const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Registration failed");
    }
    return res.json();
}

export async function setupMfa() {
    const res = await authFetch(`${API_URL}/auth/mfa/setup`, { method: "POST" });
    return handleResponse(res, "MFA setup failed");
}

export async function verifyMfa(code: string) {
    const res = await authFetch(`${API_URL}/auth/mfa/verify?code=${code}`, { method: "POST" });
    return handleResponse(res, "MFA verification failed");
}

export class ApiError extends Error {
    constructor(public message: string, public status: number) {
        super(message);
    }
}

async function handleResponse(res: Response, errorMsg: string) {
    if (!res.ok) {
        throw new ApiError(errorMsg, res.status);
    }
    return res.json();
}

// Helper to wrap fetch with Headers
async function authFetch(url: string, options: RequestInit = {}) {
    const headers = { ...getAuthHeaders(), ...options.headers };
    return fetch(url, { ...options, headers: headers as any });
}

export async function fetchInsights(id: string) {
    const res = await authFetch(`${API_URL}/analysis/${id}/insights`);
    return handleResponse(res, "Failed to fetch insights");
}

export async function fetchHealth(id: string) {
    const res = await authFetch(`${API_URL}/analysis/${id}/health`);
    return handleResponse(res, "Failed to fetch health");
}

export async function fetchCritical(id: string) {
    const res = await authFetch(`${API_URL}/analysis/${id}/critical-path`);
    return handleResponse(res, "Failed to fetch critical path");
}

export async function askQuestion(id: string, question: string) {
    const res = await authFetch(`${API_URL}/qna/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
    });
    return handleResponse(res, "Failed to ask question");
}

// ---- NEW: Gantt / activity data type + API ----

export type GanttRow = {
    id: string;
    name: string;
    start: string | null;
    finish: string | null;
    duration_days: number;
    wbs: string | null;
    predecessors: string[];
    successors: string[];
};

export async function fetchGantt(id: string): Promise<GanttRow[]> {
    const res = await authFetch(`${API_URL}/analysis/${id}/gantt`);
    return handleResponse(res, "Failed to fetch gantt data");
}
// ... existing exports ...

// ==================== NEW ANALYTICS FETCHER FUNCTIONS ====================

// 1. Core Analytics
export async function fetchEvm(id: string) {
    const res = await authFetch(`${API_URL}/api/projects/${id}/analytics/evm`);
    return handleResponse(res, "Failed to fetch EVM metrics");
}

export async function fetchFloat(id: string) {
    const res = await authFetch(`${API_URL}/api/projects/${id}/analytics/float`);
    return handleResponse(res, "Failed to fetch float analysis");
}

export async function fetchResources(id: string) {
    const res = await authFetch(`${API_URL}/api/projects/${id}/analytics/resources`);
    return handleResponse(res, "Failed to fetch resource analytics");
}

export async function fetchBaseline(id: string) {
    const res = await authFetch(`${API_URL}/api/projects/${id}/analytics/baseline-variance`);
    return handleResponse(res, "Failed to fetch baseline variance");
}

// 2. Report Fetchers
export async function fetchWbs(id: string) {
    const res = await authFetch(`${API_URL}/api/projects/${id}/reports/wbs`);
    return handleResponse(res, "Failed to fetch WBS breakdown");
}

export async function fetchLookahead(id: string, days: number = 14) {
    const res = await authFetch(`${API_URL}/api/projects/${id}/reports/lookahead?days=${days}`);
    return handleResponse(res, "Failed to fetch lookahead report");
}

export async function fetchMilestones(id: string) {
    const res = await authFetch(`${API_URL}/api/projects/${id}/reports/milestones`);
    return handleResponse(res, "Failed to fetch milestones");
}

export async function fetchStatusBreakdown(id: string) {
    const res = await authFetch(`${API_URL}/api/projects/${id}/reports/status-breakdown`);
    return handleResponse(res, "Failed to fetch status breakdown");
}

export async function fetchSCurve(id: string, type: "cost" | "progress" = "cost") {
    const res = await authFetch(`${API_URL}/api/projects/${id}/reports/scurve?curve_type=${type}`);
    return handleResponse(res, "Failed to fetch S-curve data");
}

// 3. Network & Scenarios
export async function fetchPath(id: string, fromId: string, toId: string) {
    const res = await authFetch(`${API_URL}/api/projects/${id}/network/path?from_id=${fromId}&to_id=${toId}`);
    return handleResponse(res, "Failed to calculate path");
}

export async function fetchConstraints(id: string) {
    const res = await authFetch(`${API_URL}/api/projects/${id}/network/constraints`);
    return handleResponse(res, "Failed to fetch constraint analysis");
}

export async function simulateDelay(id: string, activityId: string, days: number) {
    const res = await authFetch(`${API_URL}/api/projects/${id}/scenario/simulate-delay?activity_id=${activityId}&delay_days=${days}`, {
        method: "POST"
    });
    return handleResponse(res, "Failed to simulate delay");
}
