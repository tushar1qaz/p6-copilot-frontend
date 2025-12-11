"use client";

import { useState } from "react";
import FileUploader from "@/components/FileUploader";
import { Card } from "@/components/ui/Card";
import { ArrowRight, BarChart2, CheckCircle2, FileClock } from "lucide-react";
import Link from "next/link";

export default function UploadPage() {
    const [projectId, setProjectId] = useState<string | null>(null);

    return (
        <div className="space-y-12 py-8">
            {/* Hero Section */}
            <div className="text-center space-y-4 max-w-2xl mx-auto">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 pb-1">
                    ScheduleIQ
                </h1>
                <p className="text-lg text-slate-600">
                    Schedule intelligence, amplified. AI-powered critical path analysis and DCMA validation in seconds.
                </p>
            </div>

            {/* Upload Area */}
            <div className="relative z-10">
                <FileUploader onUploaded={(id) => setProjectId(id)} />
            </div>

            {/* Next Steps (Conditional) */}
            {projectId && (
                <div className="flex justify-center pt-4 animate-slide-up">
                    <Link
                        href={`/project/${projectId}`}
                        className="group flex items-center gap-2 bg-primary hover:bg-blue-700 text-white px-8 py-3 rounded-full font-semibold shadow-lg shadow-blue-500/25 transition-all text-lg"
                    >
                        View Analysis Results
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>
            )}

            {/* Features Grid */}
            <div className="grid md:grid-cols-3 gap-6 pt-12">
                <FeatureCard
                    icon={BarChart2}
                    title="Health Checks"
                    desc="Automated DCMA 14-point assessment and schedule quality scoring."
                />
                <FeatureCard
                    icon={FileClock}
                    title="Forensic Analysis"
                    desc="Compare schedule updates to identify delays, variances, and logic changes."
                />
                <FeatureCard
                    icon={CheckCircle2}
                    title="Critical Path"
                    desc="Visualize and narrate the driving path to project completion."
                />
            </div>
        </div>
    );
}

function FeatureCard({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) {
    return (
        <Card className="p-6 border-slate-200 bg-white shadow-sm hover:shadow-md transition-all">
            <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center mb-4 text-primary">
                <Icon className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">{title}</h3>
            <p className="text-slate-600 leading-relaxed text-sm">
                {desc}
            </p>
        </Card>
    );
}
