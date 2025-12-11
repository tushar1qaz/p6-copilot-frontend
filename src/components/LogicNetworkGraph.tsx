"use client";

import { GanttRow } from "@/lib/api";

type Props = {
    rows: GanttRow[];
    onActivityClick?: (id: string) => void;
};

export default function LogicNetworkGraph({ rows, onActivityClick }: Props) {
    if (!rows.length) {
        return (
            <div className="bg-white border border-gray-200 rounded p-4 shadow">
                <h2 className="text-lg font-semibold mb-2">Logic Network</h2>
                <p className="text-sm text-gray-500">No activities found.</p>
            </div>
        );
    }

    // Limit to first N to keep it readable
    const limited = rows.slice(0, 40);

    // Very simple layout: sort by start date / id
    const withIndex = limited.map((r, idx) => ({
        ...r,
        idx,
    }));

    const width = 600;
    const height = 400;
    const colCount = 4;
    const rowCount = Math.ceil(withIndex.length / colCount);

    function positionFor(actId: string) {
        const idx = withIndex.findIndex((r) => r.id === actId);
        if (idx === -1) return { x: 0, y: 0 };
        const col = idx % colCount;
        const row = Math.floor(idx / colCount);
        const x = ((col + 0.5) / colCount) * width;
        const y = ((row + 0.5) / rowCount) * height;
        return { x, y };
    }

    return (
        <div className="bg-white border border-gray-200 rounded p-4 shadow">
            <h2 className="text-lg font-semibold mb-3">Logic Network (MVP)</h2>
            <div className="text-xs text-gray-500 mb-2">
                Showing {withIndex.length} of {rows.length} activities
            </div>

            <svg
                viewBox={`0 0 ${width} ${height}`}
                className="w-full h-80 border border-gray-200 rounded bg-gray-50"
            >
                {/* Edges */}
                {withIndex.map((r) =>
                    r.successors.map((succId) => {
                        const from = positionFor(r.id);
                        const to = positionFor(succId);
                        return (
                            <g key={`${r.id}-${succId}`}>
                                <line
                                    x1={from.x}
                                    y1={from.y}
                                    x2={to.x}
                                    y2={to.y}
                                    stroke="#888"
                                    strokeWidth={1}
                                    markerEnd="url(#arrowhead)"
                                />
                            </g>
                        );
                    })
                )}

                <defs>
                    <marker
                        id="arrowhead"
                        markerWidth="6"
                        markerHeight="6"
                        refX="5"
                        refY="3"
                        orient="auto"
                    >
                        <polygon points="0 0, 6 3, 0 6" fill="#888" />
                    </marker>
                </defs>

                {/* Nodes */}
                {withIndex.map((r) => {
                    const { x, y } = positionFor(r.id);
                    return (
                        <g
                            key={r.id}
                            transform={`translate(${x}, ${y})`}
                            onClick={() => onActivityClick?.(r.id)}
                            className="cursor-pointer"
                        >
                            <rect
                                x={-40}
                                y={-12}
                                width={80}
                                height={24}
                                rx={4}
                                fill="#2563eb"
                            />
                            <text
                                x={0}
                                y={4}
                                textAnchor="middle"
                                fontSize={9}
                                fill="#fff"
                            >
                                {r.id}
                            </text>
                        </g>
                    );
                })}
            </svg>
        </div>
    );
}
