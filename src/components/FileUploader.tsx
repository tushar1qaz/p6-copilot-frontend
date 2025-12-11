"use client";

import { useState } from "react";
import { Upload, FileUp, CheckCircle, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface FileUploaderProps {
    onUploaded: (projectId: string) => void;
}

export default function FileUploader({ onUploaded }: FileUploaderProps) {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [dragActive, setDragActive] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setError(null);
        }
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
            setError(null);
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setUploading(true);
        setError(null);

        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch("http://localhost:8000/xer/upload", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.detail || "Upload failed");
            }

            const data = await response.json();
            // Data includes project_id
            onUploaded(data.project_id);
            setFile(null); // Reset
        } catch (err: any) {
            setError(err.message);
        } finally {
            setUploading(false);
        }
    };

    return (
        <Card className="w-full max-w-xl mx-auto p-1 overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-pink-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" />

            <div
                className={`relative flex flex-col items-center justify-center p-10 border-2 border-dashed rounded-lg transition-all duration-300 ${dragActive
                    ? "border-primary bg-primary/5 scale-[1.02]"
                    : "border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50"
                    }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    type="file"
                    accept=".xer"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />

                <AnimatePresence mode="wait">
                    {!file ? (
                        <motion.div
                            key="prompt"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="flex flex-col items-center text-center space-y-4"
                        >
                            <div className="p-4 bg-slate-100 rounded-full shadow-sm border border-slate-200">
                                <FileUp className="w-8 h-8 text-primary" />
                            </div>
                            <div>
                                <p className="text-lg font-medium text-slate-900">
                                    Drop your XER file here
                                </p>
                                <p className="text-sm text-slate-500 mt-1">
                                    or click to browse
                                </p>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="selected"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="flex flex-col items-center text-center space-y-4 w-full z-20 pointer-events-none"
                        >
                            <div className="p-4 bg-indigo-50 rounded-full border border-indigo-100">
                                <Upload className="w-8 h-8 text-indigo-600" />
                            </div>
                            <div>
                                <p className="text-lg font-medium text-slate-900 truncate max-w-md px-4">
                                    {file.name}
                                </p>
                                <p className="text-sm text-slate-500 mt-1">
                                    {(file.size / 1024 / 1024).toFixed(2)} MB • Ready to upload
                                </p>
                            </div>

                            <div className="flex gap-3 mt-4 pointer-events-auto">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={(e) => {
                                        e.stopPropagation(); // Prevent triggering file input
                                        setFile(null);
                                    }}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleUpload();
                                    }}
                                    isLoading={uploading}
                                    variant="default"
                                >
                                    Upload Project
                                </Button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {error && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center gap-2 text-red-600 text-sm"
                >
                    <AlertCircle className="w-4 h-4" />
                    {error}
                </motion.div>
            )}
        </Card>
    );
}
