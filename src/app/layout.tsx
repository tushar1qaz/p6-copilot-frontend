import type { Metadata } from "next";
import Sidebar from "@/components/Sidebar";
import FloatingChatbot from "@/components/FloatingChatbot";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
    title: "ScheduleIQ",
    description: "Schedule intelligence, amplified",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className="antialiased text-slate-900 bg-background selection:bg-blue-100 selection:text-blue-900 font-sans">
                <AuthProvider>
                    <div className="flex min-h-screen">
                        {/* Fixed Sidebar */}
                        <div className="hidden md:flex flex-col w-64 fixed inset-y-0 z-50">
                            <Sidebar />
                        </div>

                        {/* Main Content Area */}
                        <main className="flex-1 md:pl-64 flex flex-col min-h-screen relative z-10">
                            <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full animate-fade-in">
                                {children}
                            </div>
                        </main>
                    </div>
                    <FloatingChatbot />
                </AuthProvider>
            </body>
        </html >
    );
}
