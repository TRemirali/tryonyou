"use client";

import { useState } from "react";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch("http://localhost:8000/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.detail || "Giriş başarısız");
            }

            const data = await res.json();
            localStorage.setItem("token", data.access_token);
            window.location.href = "/dashboard";
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Bir hata oluştu");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 relative">
            {/* Animated Background Orbs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full opacity-15 mesh-gradient" style={{ background: "radial-gradient(circle, var(--color-primary) 0%, transparent 70%)" }} />
                <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full opacity-10 mesh-gradient-delayed" style={{ background: "radial-gradient(circle, var(--color-accent) 0%, transparent 70%)" }} />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full opacity-5" style={{ background: "radial-gradient(circle, var(--color-gradient-mid) 0%, transparent 70%)" }} />
            </div>

            <div className="w-full max-w-md relative z-10 animate-reveal stagger-1">
                {/* Logo */}
                <div className="text-center mb-8">
                    <a href="/" className="inline-flex items-center gap-2 group">
                        <div className="w-10 h-10 rounded-xl animated-gradient flex items-center justify-center transition-transform group-hover:scale-110">
                            <span className="text-white font-bold">TY</span>
                        </div>
                        <span className="text-2xl font-bold text-[var(--color-text-primary)]">
                            Try<span className="gradient-text">OnYou</span>
                        </span>
                    </a>
                </div>

                <div className="glass-card p-8">
                    <h1 className="text-2xl font-bold text-center mb-2">Giriş Yap</h1>
                    <p className="text-sm text-[var(--color-text-muted)] text-center mb-8">Hesabınıza giriş yapın</p>

                    {error && (
                        <div className="mb-4 p-3 rounded-xl text-sm text-red-300 animate-reveal-scale" style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">E-posta</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full px-4 py-3 rounded-xl text-sm bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] input-glow focus:outline-none transition-all placeholder:text-[var(--color-text-muted)]"
                                placeholder="ornek@email.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">Şifre</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full px-4 py-3 rounded-xl text-sm bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-primary)] input-glow focus:outline-none transition-all placeholder:text-[var(--color-text-muted)]"
                                placeholder="••••••••"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-primary btn-shimmer py-3.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50 inline-flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Giriş yapılıyor...
                                </>
                            ) : "Giriş Yap"}
                        </button>
                    </form>

                    <p className="text-center text-sm text-[var(--color-text-muted)] mt-6">
                        Hesabınız yok mu?{" "}
                        <a href="/register" className="text-[var(--color-primary-light)] hover:underline font-medium">
                            Ücretsiz kayıt ol
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
}
