import { FileX } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function SessionExpired() {
    return (
        <div className="flex flex-col items-center justify-center p-12 text-center space-y-4 bg-white rounded-xl border border-slate-200 shadow-sm animate-fade-in">
            <div className="p-4 bg-red-50 rounded-full border border-red-100">
                <FileX className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900">Project Not Found</h3>
            <p className="text-slate-500 max-w-md">
                This project session may have expired or the backend server has restarted. Please upload the file again.
            </p>
            <Link href="/">
                <Button variant="secondary">Go to Upload</Button>
            </Link>
        </div>
    );
}
