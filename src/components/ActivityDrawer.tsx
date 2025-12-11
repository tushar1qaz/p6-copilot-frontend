"use client";

import { GanttRow } from "@/lib/api";

type Props = {
    activity: GanttRow | null;
    onClose: () => void;
};

export default function ActivityDrawer({ activity, onClose }: Props) {
    if (!activity) return null;

    return (
        <div className="fixed inset-0 flex items-end justify-center bg-black/30 z-40">
            <div className="bg-white rounded-t-2xl shadow-xl w-full max-w-2xl p-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">
                        Activity Details – {activity.id}
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-800"
                    >
                        ✕
                    </button>
                </div>

                <dl className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <dt className="font-semibold text-gray-600">Name</dt>
                        <dd>{activity.name}</dd>
                    </div>
                    <div>
                        <dt className="font-semibold text-gray-600">WBS</dt>
                        <dd>{activity.wbs || "-"}</dd>
                    </div>
                    <div>
                        <dt className="font-semibold text-gray-600">Start</dt>
                        <dd>{activity.start || "-"}</dd>
                    </div>
                    <div>
                        <dt className="font-semibold text-gray-600">Finish</dt>
                        <dd>{activity.finish || "-"}</dd>
                    </div>
                    <div>
                        <dt className="font-semibold text-gray-600">Duration (days)</dt>
                        <dd>{activity.duration_days.toFixed(1)}</dd>
                    </div>
                    <div>
                        <dt className="font-semibold text-gray-600">Predecessors</dt>
                        <dd>{activity.predecessors.join(", ") || "-"}</dd>
                    </div>
                    <div>
                        <dt className="font-semibold text-gray-600">Successors</dt>
                        <dd>{activity.successors.join(", ") || "-"}</dd>
                    </div>
                </dl>
            </div>
        </div>
    );
}
