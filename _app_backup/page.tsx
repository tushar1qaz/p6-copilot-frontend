"use client";

import { useState } from "react";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [projectInfo, setProjectInfo] = useState<any>(null);

  async function uploadXer() {
    if (!file) return alert("Please select a .xer file");

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);

    try {
      const res = await fetch("http://localhost:8000/xer/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setProjectId(data.project_id);
      setProjectInfo(data);
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    }

    setLoading(false);
  }

  async function loadInsights() {
    if (!projectId) return;
    const res = await fetch(`http://localhost:8000/analysis/${projectId}/insights`);
    const json = await res.json();
    setProjectInfo((prev: any) => ({ ...prev, insights: json }));
  }

  async function loadHealth() {
    if (!projectId) return;
    const res = await fetch(`http://localhost:8000/analysis/${projectId}/health`);
    const json = await res.json();
    setProjectInfo((prev: any) => ({ ...prev, health: json }));
  }

  async function loadCriticalPath() {
    if (!projectId) return;
    const res = await fetch(`http://localhost:8000/analysis/${projectId}/critical-path`);
    const json = await res.json();
    setProjectInfo((prev: any) => ({ ...prev, critical: json }));
  }

  return (
    <div className="p-10 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">P6 Copilot</h1>

      {/* Upload Panel */}
      <div className="border p-5 rounded-lg shadow">
        <input
          type="file"
          accept=".xer"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="mb-4"
        />

        <button
          onClick={uploadXer}
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          {loading ? "Uploading..." : "Upload XER"}
        </button>
      </div>

      {/* Project Summary */}
      {projectId && (
        <div className="mt-10 border p-5 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Project Loaded</h2>

          <pre className="bg-gray-100 p-4 rounded text-sm">
            {JSON.stringify(projectInfo, null, 2)}
          </pre>

          <div className="flex gap-4 mt-4">
            <button
              onClick={loadInsights}
              className="bg-green-600 text-white px-4 py-2 rounded"
            >
              Insights
            </button>

            <button
              onClick={loadHealth}
              className="bg-yellow-600 text-white px-4 py-2 rounded"
            >
              Health Check
            </button>

            <button
              onClick={loadCriticalPath}
              className="bg-purple-600 text-white px-4 py-2 rounded"
            >
              Critical Path
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
