"use client";

import { useState, useEffect } from "react";
import { setupMfa, verifyMfa } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle, ShieldCheck } from "lucide-react";
import QRCode from "react-qr-code";

export default function MfaPage() {
    const [step, setStep] = useState<"setup" | "verify" | "success">("setup");
    const [secret, setSecret] = useState("");
    const [otpauth, setOtpauth] = useState("");
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!user) {
            router.push("/login");
        } else {
            initSetup();
        }
    }, [user, router]);

    async function initSetup() {
        try {
            setLoading(true);
            const data = await setupMfa();
            setSecret(data.secret);
            setOtpauth(data.otpauth_url);
        } catch (err: any) {
            setError("Failed to initialize MFA: " + err.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleVerify(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await verifyMfa(code);
            setStep("success");
            setTimeout(() => {
                router.push("/");
            }, 2000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-200">
            <div className="w-full max-w-md p-8 space-y-8 bg-slate-900/50 rounded-xl border border-white/10 backdrop-blur-sm">

                <div className="text-center">
                    <ShieldCheck className="w-12 h-12 text-blue-500 mx-auto mb-4" />
                    <h1 className="text-2xl font-bold text-white">Setup MFA</h1>
                    <p className="mt-2 text-sm text-slate-400">Secure your account with 2FA</p>
                </div>

                {step === "setup" && (
                    <div className="space-y-6">
                        {loading && <div className="flex justify-center"><Loader2 className="animate-spin text-blue-500" /></div>}

                        {otpauth && (
                            <div className="flex flex-col items-center p-4 bg-white rounded-lg">
                                <QRCode value={otpauth} size={200} />
                            </div>
                        )}

                        <div className="text-center text-sm text-slate-400">
                            Scan this QR code with your authenticator app (e.g. Google Authenticator)
                        </div>

                        <div className="bg-slate-950 p-4 rounded-lg border border-white/10 text-center">
                            <p className="text-xs text-slate-500 uppercase font-bold mb-1">Backup Secret</p>
                            <code className="font-mono text-blue-300">{secret}</code>
                        </div>

                        <button
                            onClick={() => setStep("verify")}
                            className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg"
                        >
                            Next: Verify Code
                        </button>
                    </div>
                )}

                {step === "verify" && (
                    <form onSubmit={handleVerify} className="space-y-6">
                        {error && <div className="text-red-400 text-sm text-center">{error}</div>}

                        <div>
                            <label className="text-sm font-medium text-slate-300">Enter validation code</label>
                            <input
                                type="text"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                className="w-full mt-2 text-center text-2xl tracking-[0.5em] font-mono py-3 bg-slate-950 border border-white/10 rounded-lg focus:outline-none focus:border-blue-500"
                                placeholder="000000"
                                maxLength={6}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading || code.length !== 6}
                            className="w-full py-2.5 bg-green-600 hover:bg-green-500 text-white font-medium rounded-lg flex justify-center"
                        >
                            {loading ? <Loader2 className="animate-spin" /> : "Verify & Enable"}
                        </button>

                        <button
                            type="button"
                            onClick={() => setStep("setup")}
                            className="w-full text-sm text-slate-400 hover:text-white"
                        >
                            Back
                        </button>
                    </form>
                )}

                {step === "success" && (
                    <div className="text-center space-y-4 py-8">
                        <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                        <h2 className="text-xl font-bold text-white">MFA Enabled!</h2>
                        <p className="text-slate-400">Redirecting to dashboard...</p>
                    </div>
                )}

            </div>
        </div>
    );
}
