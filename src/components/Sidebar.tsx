"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Network,
    CalendarClock,
    Activity,
    BarChart3,
    Settings,
    PlusCircle
} from "lucide-react";
import { cn } from "@/lib/utils";



export default function Sidebar() {
    const pathname = usePathname();
    // Try to extract project ID from /project/[id]
    const match = pathname.match(/^\/project\/([^\/]+)/);
    const projectId = match ? match[1] : null;

    return (
        <aside className="w-64 h-full bg-card/80 backdrop-blur-xl border-r border-border flex flex-col shadow-sm">
            {/* Logo Area */}
            <div className="h-16 flex items-center px-6 border-b border-border">
                <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                        S
                    </div>
                    <span className="bg-gradient-to-r from-slate-900 to-slate-600 bg-clip-text text-transparent">
                        cheduleIQ
                    </span>
                </div>
            </div>

            {/* Nav Menu */}
            <nav className="flex-1 px-3 py-6 space-y-4">
                <Link
                    href="/"
                    className="flex items-center gap-3 px-3 py-3 w-full bg-primary hover:bg-blue-700 text-primary-foreground rounded-lg shadow-md shadow-blue-900/10 transition-all duration-200 font-medium group"
                >
                    <PlusCircle className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                    New Project
                </Link>

                {pathname === "/" ? (
                    <div className="px-3 py-2 text-sm text-slate-500 text-center italic">
                        Upload a project to view analytics
                    </div>
                ) : (
                    <>
                        <Link
                            href={projectId ? `/project/${projectId}?tab=overview` : "/"}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group",
                                pathname.includes("tab=overview") || !pathname.includes("tab=")
                                    ? "bg-primary/10 text-primary border border-primary/20"
                                    : "text-muted-foreground hover:text-foreground hover:bg-slate-100"
                            )}
                        >
                            <LayoutDashboard className="w-5 h-5 text-indigo-400" />
                            Dashboard
                        </Link>

                        <Link
                            href={projectId ? `/project/${projectId}?tab=health` : "#"}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group text-muted-foreground hover:text-foreground hover:bg-slate-100"
                        >
                            <Activity className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                            Schedule Quality
                        </Link>

                        <Link
                            href={projectId ? `/project/${projectId}?tab=visuals` : "#"}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group text-muted-foreground hover:text-foreground hover:bg-slate-100"
                        >
                            <BarChart3 className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                            Visuals & Gantt
                        </Link>

                        <Link
                            href={projectId ? `/project/${projectId}?tab=chat` : "#"}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group text-muted-foreground hover:text-foreground hover:bg-slate-100"
                        >
                            <CalendarClock className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                            AI Assistant
                        </Link>
                    </>
                )}
            </nav>

            {/* Bottom Section */}
            <div className="p-4 border-t border-border">
                <button className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-slate-100 rounded-lg transition-colors">
                    <Settings className="w-5 h-5" />
                    Settings
                </button>
            </div>
        </aside >
    );
}
