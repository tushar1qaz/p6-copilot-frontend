export default function CriticalPath({ text }: { text: string }) {
    return (
        <div className="bg-white shadow rounded p-6 border border-gray-200">
            <h2 className="text-xl font-bold mb-4">Critical Path Narrative</h2>
            <pre className="whitespace-pre-wrap text-gray-800">{text}</pre>
        </div>
    );
}
